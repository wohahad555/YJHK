/**
 * 不连库：校验线索字段规范化与联系方式校验逻辑
 * 运行：node scripts/test-save-lead-logic.js
 */
const {
  filterModelOutput,
  hasValidContact,
  normalizeLeadField,
} = require('../dist/modules/chat/content-filter');

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

assert(normalizeLeadField('') === '无', 'empty -> 无');
assert(normalizeLeadField(' 无 ') === '无', '无 -> 无');
assert(normalizeLeadField('张三') === '张三', 'name ok');
assert(hasValidContact('13800138000', '无') === true, 'phone ok');
assert(hasValidContact('无', 'wx_abc') === true, 'wechat ok');
assert(hasValidContact('无', '无') === false, 'both empty fail');
assert(hasValidContact('123', '无') === false, 'bad phone fail');
assert(
  !filterModelOutput('正常招生咨询回复').includes('无法展示'),
  'normal pass',
);
assert(
  filterModelOutput('涉及赌博内容').includes('无法展示'),
  'blocked filtered',
);

console.log(JSON.stringify({ ok: true, message: 'save_lead 本地校验通过' }));
