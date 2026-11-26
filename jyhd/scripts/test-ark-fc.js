/* 临时联调：火山方舟 FunctionCall save_lead（不写库） */
const fs = require('fs');
const path = require('path');

function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env');
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m) continue;
    if (process.env[m[1]] !== undefined) continue;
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

if (!apiKey || !model) {
  console.log(
    JSON.stringify({ ok: false, error: 'missing ARK_API_KEY or ARK_MODEL_ID' }),
  );
  process.exit(1);
}

const system = [
  '你是【优进HK招生咨询网站】AI客服，仅接待课程招生咨询。',
  '收集字段：客户姓名、手机号、微信号、所在地区、需求备注。',
  '只要获取到手机号或微信号任意一项，立刻调用save_lead工具保存线索。',
  '用户没有提供的字段填无。',
].join('');

const tools = [
  {
    type: 'function',
    function: {
      name: 'save_lead',
      description: '保存客户咨询线索',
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
        required: ['channel', 'name', 'phone', 'wechat', 'area', 'remark'],
      },
    },
  },
];

async function main() {
  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      stream: false,
      temperature: 0.3,
      tools,
      tool_choice: 'auto',
      messages: [
        { role: 'system', content: system },
        {
          role: 'user',
          content: '我想报名护理课程，我叫张三，手机13800138000，在广州',
        },
      ],
    }),
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    console.log(
      JSON.stringify({ ok: false, status: res.status, raw: text.slice(0, 400) }),
    );
    process.exit(1);
  }

  if (!res.ok) {
    console.log(
      JSON.stringify({
        ok: false,
        status: res.status,
        error: data.error || data.message || data,
      }),
    );
    process.exit(1);
  }

  const msg = data.choices?.[0]?.message;
  const toolCalls = msg?.tool_calls || [];
  const save = toolCalls.find((t) => t.function?.name === 'save_lead');
  let args = null;
  if (save) {
    try {
      args = JSON.parse(save.function.arguments);
    } catch {
      args = save.function.arguments;
    }
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        status: res.status,
        model,
        finish_reason: data.choices?.[0]?.finish_reason,
        has_tool_calls: toolCalls.length > 0,
        save_lead: Boolean(save),
        args,
        content: msg?.content || null,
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
