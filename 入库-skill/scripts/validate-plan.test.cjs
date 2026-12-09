'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { validatePlan } = require('./validate-plan.cjs');
function item(patch = {}) { return { excelRow: 1224, no: 'JT5552678798706', sku: 'RXL-XXL48', d: 1, e: 0, qty: 1, dqty: 1, source: 'sheet-readback', afterSaleCount: 1, applyQty: 2, kind: 'return', ...patch }; }
function plan(items = [item()]) { return { batch: 'test', warehouse: '南昌仓', profileId: 1, spaceName: '聚水潭入库-南昌仓', sheetFileId: 'sheet-id', readbackAt: '2026-12-05T00:00:00+08:00', items }; }
test('表1申2允许部分收货', () => assert.deepEqual(validatePlan(plan()), []));
test('数量相等允许', () => assert.deepEqual(validatePlan(plan([item({ d: 2, qty: 2, dqty: 2 })])), []));
test('qty不等于D+E拒绝', () => assert.ok(validatePlan(plan([item({ qty: 2 })])).length));
test('表数量大于申请数拒绝', () => assert.ok(validatePlan(plan([item({ d: 3, qty: 3, dqty: 3 })])).length));
test('数量差>=2拒绝', () => assert.ok(validatePlan(plan([item({ applyQty: 3 })])).length));
test('换货正确入口允许', () => assert.deepEqual(validatePlan(plan([item({ kind: 'exchange', originalNo: '777463819909271', entry: '收货确认退货单' })])), []));
test('换货超过2包拒绝', () => assert.ok(validatePlan(plan([item({ kind: 'exchange', originalNo: 'x', entry: '收货确认退货单', d: 3, qty: 3, dqty: 3, applyQty: 3 })])).length));
test('重复Excel行拒绝', () => assert.ok(validatePlan(plan([item(), item({ no: 'OTHER' })])).length));
test('缺元数据拒绝', () => { const p = plan(); delete p.profileId; delete p.sheetFileId; assert.ok(validatePlan(p).length >= 2); });
