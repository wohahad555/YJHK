/**
 * 联调：方舟 stream=true，验证文本分片与 tool_calls 分片可解析
 * 运行：node scripts/test-ark-stream.js
 */
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    let v = m[2];
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    process.env[m[1]] = v;
  }
}

loadEnv();

const apiKey = (process.env.ARK_API_KEY || '').trim();
const baseUrl = (
  process.env.ARK_BASE_URL || 'https://ark.cn-beijing.volces.com/api/v3'
).replace(/\/$/, '');
const model = (process.env.ARK_MODEL_ID || '').trim();

async function main() {
  if (!apiKey || !model) {
    console.log(JSON.stringify({ ok: false, error: 'missing env' }));
    process.exit(1);
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      model,
      stream: true,
      temperature: 0.3,
      tools: [
        {
          type: 'function',
          function: {
            name: 'save_lead',
            description: '保存线索',
            parameters: {
              type: 'object',
              properties: {
                channel: { type: 'string' },
                name: { type: 'string' },
                phone: { type: 'string' },
                wechat: { type: 'string' },
                area: { type: 'string' },
                remark: { type: 'string' },
              },
              required: [
                'channel',
                'name',
                'phone',
                'wechat',
                'area',
                'remark',
              ],
            },
          },
        },
      ],
      tool_choice: 'auto',
      messages: [
        {
          role: 'system',
          content:
            '你是招生客服。拿到手机号后立刻调用 save_lead。没有的字段填无。',
        },
        {
          role: 'user',
          content: '我想报名，我叫李四，手机13900139000',
        },
      ],
    }),
  });

  if (!res.ok) {
    console.log(
      JSON.stringify({ ok: false, status: res.status, body: await res.text() }),
    );
    process.exit(1);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let deltaCount = 0;
  let toolDeltaCount = 0;
  let finishReason = null;
  let args = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\n/);
    buffer = lines.pop() || '';
    for (const line of lines) {
      const t = line.trim();
      if (!t.startsWith('data:')) continue;
      const p = t.slice(5).trim();
      if (!p || p === '[DONE]') continue;
      let j;
      try {
        j = JSON.parse(p);
      } catch {
        continue;
      }
      const c = j.choices?.[0];
      if (!c) continue;
      if (c.finish_reason) finishReason = c.finish_reason;
      const d = c.delta || {};
      if (d.content) deltaCount += 1;
      if (d.tool_calls) {
        toolDeltaCount += 1;
        for (const tc of d.tool_calls) {
          if (tc.function?.arguments) args += tc.function.arguments;
        }
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        finishReason,
        deltaCount,
        toolDeltaCount,
        argsPreview: args.slice(0, 120),
        hasSaveLeadArgs: args.includes('13900139000') || args.includes('phone'),
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.log(JSON.stringify({ ok: false, error: e.message }));
  process.exit(1);
});
