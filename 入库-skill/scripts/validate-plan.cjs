'use strict';

const fs = require('fs');

function isInt(v) { return Number.isInteger(v); }
function nonEmpty(v) { return typeof v === 'string' && v.trim().length > 0; }

function validatePlan(plan) {
  const errors = [];
  const err = (path, message) => errors.push({ path, message });
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) {
    return [{ path: '$', message: 'plan 必须是对象' }];
  }
  for (const key of ['batch', 'warehouse', 'spaceName', 'sheetFileId', 'readbackAt']) {
    if (!nonEmpty(plan[key])) err(key, '必填且不能为空');
  }
  if (!(typeof plan.profileId === 'string' || typeof plan.profileId === 'number')) {
    err('profileId', '必填，禁止用 Space ID 代替');
  }
  if (!Array.isArray(plan.items) || plan.items.length === 0) {
    err('items', '至少一行');
    return errors;
  }
  const rows = new Set();
  const nos = new Set();
  plan.items.forEach((item, i) => {
    const p = `items[${i}]`;
    if (!item || typeof item !== 'object') { err(p, '必须是对象'); return; }
    if (!isInt(item.excelRow) || item.excelRow < 2) err(`${p}.excelRow`, '必须是从 2 开始的 Excel 行号');
    if (!nonEmpty(item.no)) err(`${p}.no`, '单号必填');
    if (!nonEmpty(item.sku)) err(`${p}.sku`, '货号必填');
    if (nonEmpty(item.sku) && item.sku.toUpperCase().includes('BBT')) err(`${p}.sku`, 'BBT 交人工');
    if (nonEmpty(item.no) && /^(母|子)DPK/.test(item.no)) err(`${p}.no`, '子母件交人工');
    if (!isInt(item.d) || item.d < 0) err(`${p}.d`, '必须是登记表 D 的非负整数');
    if (!isInt(item.e) || item.e < 0) err(`${p}.e`, '必须是登记表 E 的非负整数');
    if (item.source !== 'sheet-readback') err(`${p}.source`, '只能为 sheet-readback');
    if (isInt(item.d) && isInt(item.e)) {
      if (item.qty !== item.d + item.e) err(`${p}.qty`, 'qty 必须等于 D+E');
      if (item.qty <= 0) err(`${p}.qty`, '0 件不入库');
    }
    if (item.dqty !== item.qty) err(`${p}.dqty`, 'dqty 必须等于 qty');
    if (item.afterSaleCount !== 1) err(`${p}.afterSaleCount`, '多售后单或查无均交人工');
    if (!isInt(item.applyQty) || item.applyQty <= 0) err(`${p}.applyQty`, '预检申请数必须为正整数');
    const kind = item.kind || 'return';
    if (!['return', 'exchange'].includes(kind)) err(`${p}.kind`, '只能为 return/exchange');
    if (isInt(item.qty) && item.qty > 0) {
      const max = kind === 'exchange' ? 2 : 4;
      if (item.qty > max) err(`${p}.qty`, `${kind === 'exchange' ? '换货超过2包' : '普通退货超过4包'}，交人工`);
      if (isInt(item.applyQty) && item.applyQty > 0) {
        if (item.qty > item.applyQty) err(`${p}.qty`, '表数量大于申请数，交人工');
        if (Math.abs(item.qty - item.applyQty) >= 2) err(`${p}.qty`, '与申请数相差>=2，交人工');
      }
    }
    if (kind === 'exchange') {
      if (!nonEmpty(item.originalNo)) err(`${p}.originalNo`, '换货必须有原发货单号');
      if (item.entry !== '收货确认退货单') err(`${p}.entry`, '换货只能勾收货确认退货单');
    }
    if (isInt(item.excelRow)) {
      if (rows.has(item.excelRow)) err(`${p}.excelRow`, 'Excel 行重复');
      rows.add(item.excelRow);
    }
    const uniqueNo = kind === 'exchange' ? `exchange:${item.originalNo}` : `return:${item.no}`;
    if (nos.has(uniqueNo)) err(`${p}.no`, '本批单号重复，禁止重复收货');
    nos.add(uniqueNo);
  });
  return errors;
}

function main() {
  const file = process.argv[2];
  if (!file) {
    console.error('用法: node validate-plan.cjs <plan.json>');
    process.exitCode = 2;
    return;
  }
  let plan;
  try { plan = JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) {
    console.log(JSON.stringify({ ok: false, errors: [{ path: file, message: e.message }] }, null, 2));
    process.exitCode = 1;
    return;
  }
  const errors = validatePlan(plan);
  console.log(JSON.stringify({ ok: errors.length === 0, itemCount: Array.isArray(plan.items) ? plan.items.length : 0, errors }, null, 2));
  if (errors.length) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { validatePlan };
