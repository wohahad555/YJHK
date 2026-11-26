import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface ArkChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string | null;
  tool_calls?: ArkToolCall[];
  tool_call_id?: string;
}

export interface ArkToolCall {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string;
  };
}

export interface ArkChatResult {
  content: string | null;
  toolCalls: ArkToolCall[];
  finishReason: string | null;
  rawMessage: Record<string, unknown> | null;
}

/** 流式解析事件（不对前端暴露 tool JSON） */
export type ArkStreamEvent =
  | { type: 'delta'; text: string }
  | { type: 'tool_call_detected' }
  | {
      type: 'finished';
      toolCalls: ArkToolCall[];
      finishReason: string | null;
      content: string;
    };

@Injectable()
export class ArkService {
  private readonly logger = new Logger(ArkService.name);

  constructor(private readonly config: ConfigService) {}

  /** 开发联调：打印每个模型 chunk；生产可用 ARK_STREAM_DEBUG=0 关闭 */
  private streamDebugEnabled(): boolean {
    const raw = (this.config.get<string>('ARK_STREAM_DEBUG') || '').trim();
    if (raw === '0' || raw === 'false') return false;
    if (raw === '1' || raw === 'true') return true;
    return this.config.get<string>('NODE_ENV') !== 'production';
  }

  private getCredentials() {
    const apiKey = (this.config.get<string>('ARK_API_KEY') || '').trim();
    const baseUrl = (
      this.config.get<string>('ARK_BASE_URL') ||
      'https://ark.cn-beijing.volces.com/api/v3'
    ).replace(/\/$/, '');
    const modelId = (this.config.get<string>('ARK_MODEL_ID') || '').trim();

    if (!apiKey || !modelId) {
      throw new ServiceUnavailableException(
        '火山方舟未配置：请在服务器 .env 填写 ARK_API_KEY 与 ARK_MODEL_ID',
      );
    }

    return { apiKey, baseUrl, modelId };
  }

  async chatCompletions(params: {
    messages: ArkChatMessage[];
    temperature: number;
    maxTokens: number;
    tools?: unknown[];
  }): Promise<ArkChatResult> {
    let content = '';
    let toolCalls: ArkToolCall[] = [];
    let finishReason: string | null = null;

    for await (const ev of this.streamChatCompletions(params)) {
      if (ev.type === 'delta') {
        content += ev.text;
      } else if (ev.type === 'finished') {
        toolCalls = ev.toolCalls;
        finishReason = ev.finishReason;
        if (!content && ev.content) content = ev.content;
      }
    }

    if (!content.trim() && !toolCalls.length) {
      throw new BadGatewayException('火山方舟未返回有效回复');
    }

    return {
      content: content.trim() || null,
      toolCalls,
      finishReason,
      rawMessage: null,
    };
  }

  /**
   * 消费方舟 SSE（stream=true）。
   * 一旦出现 tool_calls 分片，停止继续对外 yield 文本 delta。
   */
  async *streamChatCompletions(params: {
    messages: ArkChatMessage[];
    temperature: number;
    maxTokens: number;
    tools?: unknown[];
  }): AsyncGenerator<ArkStreamEvent> {
    const { apiKey, baseUrl, modelId } = this.getCredentials();
    const url = `${baseUrl}/chat/completions`;

    // 必须 stream:true，否则方舟一次性返回全文，无打字机效果
    // 豆包默认开启深度思考；未显式关闭时思维链会占 token 并拖慢首包。
    // thinking.type=disabled 时 reasoning_effort 仅允许 minimal。
    // service_tier=fast 需在方舟控制台开通低延迟；未开通会直接 400，故默认不传。
    const body: Record<string, unknown> = {
      model: modelId,
      messages: params.messages,
      temperature: params.temperature,
      max_tokens: params.maxTokens,
      stream: true,
      thinking: { type: 'disabled' },
      reasoning_effort: 'minimal',
    };
    const serviceTier = (
      this.config.get<string>('ARK_SERVICE_TIER') || ''
    ).trim();
    if (serviceTier) {
      body.service_tier = serviceTier;
    }
    if (params.tools?.length) {
      body.tools = params.tools;
      body.tool_choice = 'auto';
    }

    const debug = this.streamDebugEnabled();
    if (debug) {
      this.logger.log(
        `[ArkStream] stream=true model=${modelId} msgs=${params.messages.length} ` +
          `thinking=disabled reasoning_effort=minimal` +
          (serviceTier ? ` service_tier=${serviceTier}` : ' service_tier=(omit)'),
      );
    }

    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          Accept: 'text/event-stream',
        },
        body: JSON.stringify(body),
      });
    } catch {
      throw new BadGatewayException('无法连接火山方舟服务，请稍后重试');
    }

    if (!response.ok) {
      const raw = await response.text();
      let message = `火山方舟请求失败 (${response.status})`;
      try {
        const data = JSON.parse(raw) as {
          error?: { message?: string };
          message?: string;
        };
        message =
          data.error?.message ||
          (typeof data.message === 'string' ? data.message : null) ||
          message;
      } catch {
        /* ignore */
      }
      throw new BadGatewayException(message);
    }

    if (!response.body) {
      throw new BadGatewayException('火山方舟未返回流式响应体');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    let sawToolCalls = false;
    let finishReason: string | null = null;
    let contentAcc = '';
    let chunkIndex = 0;
    const toolAcc = new Map<
      number,
      { id: string; name: string; arguments: string }
    >();

    const ensureTool = (index: number) => {
      let row = toolAcc.get(index);
      if (!row) {
        row = { id: '', name: '', arguments: '' };
        toolAcc.set(index, row);
      }
      return row;
    };

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue;
          if (!trimmed.startsWith('data:')) continue;

          const payload = trimmed.slice(5).trim();
          if (!payload || payload === '[DONE]') {
            if (debug && payload === '[DONE]') {
              this.logger.log(
                `[ArkStream] 收到 [DONE] 共 textChunks=${chunkIndex} finish=${finishReason}`,
              );
            }
            continue;
          }

          let json: Record<string, unknown>;
          try {
            json = JSON.parse(payload) as Record<string, unknown>;
          } catch {
            continue;
          }

          const choices = json.choices as
            | Array<{
                finish_reason?: string | null;
                delta?: {
                  content?: string | null;
                  tool_calls?: Array<{
                    index?: number;
                    id?: string;
                    type?: string;
                    function?: { name?: string; arguments?: string };
                  }>;
                };
              }>
            | undefined;
          const choice = choices?.[0];
          if (!choice) continue;

          if (choice.finish_reason) {
            finishReason = choice.finish_reason;
          }

          const delta = choice.delta;
          if (!delta) continue;

          if (Array.isArray(delta.tool_calls) && delta.tool_calls.length) {
            if (!sawToolCalls) {
              sawToolCalls = true;
              if (debug) {
                this.logger.log('[ArkStream] chunk: tool_calls 开始');
              }
              yield { type: 'tool_call_detected' };
            }
            for (const tc of delta.tool_calls) {
              const idx = typeof tc.index === 'number' ? tc.index : 0;
              const row = ensureTool(idx);
              if (tc.id) row.id = tc.id;
              if (tc.function?.name) row.name = tc.function.name;
              if (typeof tc.function?.arguments === 'string') {
                row.arguments += tc.function.arguments;
              }
            }
            continue;
          }

          if (typeof delta.content === 'string' && delta.content) {
            contentAcc += delta.content;
            chunkIndex += 1;
            // 定位用：多条陆续打印 = 流式正常；一条打完整文 = 未开 stream
            if (debug) {
              const preview =
                delta.content.length > 80
                  ? `${delta.content.slice(0, 80)}…`
                  : delta.content;
              this.logger.log(
                `[ArkStream] chunk#${chunkIndex} len=${delta.content.length} text=${JSON.stringify(preview)}`,
              );
            }
            if (!sawToolCalls) {
              // 立刻向上游 yield，由 Controller 马上 SSE 写出，禁止攒包
              yield { type: 'delta', text: delta.content };
            }
          }
        }
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        /* ignore */
      }
    }

    if (debug) {
      this.logger.log(
        `[ArkStream] 流结束 textChunks=${chunkIndex} totalChars=${contentAcc.length} finish=${finishReason || '-'}`,
      );
    }

    const toolCalls: ArkToolCall[] = [...toolAcc.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, row]) => ({
        id: row.id || `call_${Date.now()}`,
        type: 'function' as const,
        function: {
          name: row.name,
          arguments: row.arguments,
        },
      }))
      .filter((t) => t.function.name);

    yield {
      type: 'finished',
      toolCalls,
      finishReason,
      content: contentAcc,
    };
  }
}
