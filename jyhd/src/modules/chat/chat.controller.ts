import { Body, Controller, Get, Post, Res } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { ChatService } from './chat.service';
import { ChatRequestDto, EndChatDto } from './dto/chat.dto';

@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('config')
  getConfig() {
    return this.chatService.getPublicConfig();
  }

  /**
   * SSE 流式对话：每个 text chunk 立刻 write+flush，禁止后端攒包。
   * 事件：start | delta | done | error
   */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post()
  async chatStream(
    @Body() dto: ChatRequestDto,
    @Res({ passthrough: false }) res: Response,
  ): Promise<void> {
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    // 禁止代理/中间层猜测编码压缩 SSE
    res.setHeader('Content-Encoding', 'identity');

    const sock = res.socket;
    if (sock && typeof sock.setNoDelay === 'function') {
      sock.setNoDelay(true);
    }

    if (
      typeof (res as Response & { flushHeaders?: () => void }).flushHeaders ===
      'function'
    ) {
      (res as Response & { flushHeaders: () => void }).flushHeaders();
    }

    const flush = () => {
      const r = res as Response & { flush?: () => void };
      if (typeof r.flush === 'function') r.flush();
    };

    const write = (payload: Record<string, unknown>) => {
      if (res.writableEnded) return;
      // 每个分片立即写出，不积攒
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
      flush();
    };

    write({ type: 'start' });

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': ping\n\n');
        flush();
      }
    }, 15000);

    try {
      await this.chatService.chatStream(dto, {
        delta: (text) => write({ type: 'delta', text }),
        reset: () => write({ type: 'reset' }),
        done: (meta) =>
          write({ type: 'done', leadSaved: Boolean(meta?.leadSaved) }),
        error: (message) => write({ type: 'error', message }),
      });
    } catch (err) {
      write({
        type: 'error',
        message: err instanceof Error ? err.message : '对话服务异常',
      });
    } finally {
      clearInterval(heartbeat);
      if (!res.writableEnded) {
        res.end();
      }
    }
  }

  /** 结束对话：一次性提取线索并入库推送 */
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('end')
  endChat(@Body() dto: EndChatDto) {
    return this.chatService.endChat(dto);
  }
}
