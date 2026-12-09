// decide-hold.cjs —— 暂不申诉判定的确定性算术助手（只做算式，不做正文解析）
// 用法：node decide-hold.cjs --batch cases.json
//
// 口径（2026-12-09 用户口头指令）：
//   1) 包数相符 → 不套包数公式，只核金额：退款 ≤ 实收 即可点
//   2) 包数不符 → 应退 = (实收 - 平台优惠) × 收回包数 / 订单总包数；退款 ≤ 应退 可点
//   3) 备注无包数 → pending，放着不动
//   4) 平台优惠必须取订单详情页「平台优惠(元)」单列；售后详情页的「共优惠」是合并数，不能直接用
//
// 交叉校验：包数相符时若已知平台优惠，额外算 recv - platform，与退款对比，
// 用于回答"就算套公式是不是也刚好"。

const fs = require('fs');
const round2 = (x) => Math.round(x * 100) / 100;

function decide(c) {
  const recv = Number(c.recv);
  const refund = Number(c.refund);
  const discount = Number(c.discount || 0);
  const discountType = c.discountType || 'mixed';
  const recvPacks = c.recvPacks === null || c.recvPacks === undefined ? null : Number(c.recvPacks);
  const totalPacks = Number(c.totalPacks);
  const platform = c.platform !== null && c.platform !== undefined
    ? Number(c.platform)
    : (discountType === 'platform' ? discount : null);

  const warns = [];
  if (platform === null) warns.push('平台优惠未单列：请打开 orders/detail?type=4399&sn=<orderSn> 取「平台优惠(元)」，勿用合并优惠');

  if (recvPacks === null || recvPacks === 0) {
    return { id: c.id, rule: 'no_packs', expect: null, refund, diff: null, cross: null,
      verdict: 'pending', reason: '验货备注无包数，无法确认，放着不动等入库', warns };
  }

  if (recvPacks === totalPacks) {
    const expect = round2(recv);
    const diff = round2(refund - expect);
    const cross = platform === null ? null : round2(recv - platform);
    const crossHit = cross === null ? null : (Math.abs(round2(cross - refund)) <= 0.01);
    return { id: c.id, rule: 'amount_only', expect, refund, diff, cross, crossHit,
      verdict: diff > 0.01 ? 'multi_refund' : 'holdable',
      reason: diff > 0.01
        ? `包数相符，退款比实收多 ${diff}`
        : `包数相符，退款未超过实收（差 ${diff}）${cross === null ? '' : `；交叉校验 实收−平台优惠=${cross}，与退款${crossHit ? '正好相等' : '相差 ' + round2(refund - cross)}`}`,
      warns };
  }

  const base = platform === null ? round2(recv - discount) : round2(recv - platform);
  const expect = round2(base * (recvPacks / totalPacks));
  const diff = round2(refund - expect);
  return { id: c.id, rule: 'packs_mismatch', base, expect, refund, diff, cross: null,
    verdict: diff > 0.01 ? 'multi_refund' : 'holdable',
    reason: diff > 0.01
      ? `收 ${recvPacks}/${totalPacks} 包，应退 ${expect}，实退多 ${diff}`
      : `收 ${recvPacks}/${totalPacks} 包，应退 ${expect}，实退未超（差 ${diff}）`,
    warns };
}

const argv = process.argv.slice(2);
const get = (k) => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; };

let cases;
if (get('batch')) cases = JSON.parse(fs.readFileSync(get('batch'), 'utf8'));
else cases = [{
  id: get('id'), refund: get('refund'), recv: get('recv'),
  discount: get('discount'), discountType: get('discount-type'), platform: get('platform'),
  recvPacks: get('recv-packs') === 'null' ? null : get('recv-packs'),
  totalPacks: get('total-packs')
}];

const out = cases.map(decide);
out.forEach(r => {
  console.log(`[${r.verdict}] ${r.id} | rule=${r.rule} | 应退=${r.expect === null ? '-' : r.expect} | 实退=${r.refund} | 差=${r.diff === null ? '-' : r.diff} | ${r.reason}`);
  if (r.warns.length) console.log('   ⚠ ' + r.warns.join(' / '));
});
if (get('json')) fs.writeFileSync(get('json'), JSON.stringify(out, null, 1), 'utf8');
