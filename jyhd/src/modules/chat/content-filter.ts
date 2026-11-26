/** 简单输出过滤，拦截明显违规/敏感片段 */
const BLOCKED_PATTERNS: RegExp[] = [
  /赌博/i,
  /色情/i,
  /毒品/i,
  /枪支/i,
  /爆炸物/i,
  /血腥暴力/i,
];

export function filterModelOutput(text: string): string {
  const raw = String(text || '').trim();
  if (!raw) return '抱歉，暂时无法回复，请稍后再试或联系人工老师。';
  for (const re of BLOCKED_PATTERNS) {
    if (re.test(raw)) {
      return '抱歉，该内容无法展示。我仅提供课程招生咨询服务，请问有什么课程问题可以帮您？';
    }
  }
  return raw;
}

export function normalizeLeadField(value: unknown, fallback = '无'): string {
  const s = String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
  if (!s || s === '无' || s.toLowerCase() === 'null' || s === 'undefined') {
    return fallback;
  }
  return s.slice(0, 500);
}

/** 是否具备有效联系方式（手机号或微信号） */
export function hasValidContact(phone: string, wechat: string): boolean {
  const p = normalizeLeadField(phone);
  const w = normalizeLeadField(wechat);
  if (p !== '无' && /^1[3-9]\d{9}$/.test(p.replace(/\s|-/g, ''))) {
    return true;
  }
  // 微信号：非「无」、长度合理
  if (w !== '无' && w.length >= 2 && w.length <= 40) {
    return true;
  }
  return false;
}
