import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeSnapshot, renderMarkdown, toNumber } from '../src/watchdog.js';

test('toNumber accepts formatted VND strings', () => {
  assert.equal(toNumber('90.501 VND'), 90.501);
  assert.equal(toNumber('2'), 2);
  assert.equal(toNumber(null), 0);
});

test('flags urgent orders and out-of-stock SKUs as red', () => {
  const analysis = analyzeSnapshot({
    shopName: 'Nelly Signature',
    visitors7d: 285,
    skuOrders7d: 7,
    urgentOrders: 2,
    ordersToShip: 2,
    outOfStock: 1,
  });

  assert.equal(analysis.status, 'RED');
  assert.deepEqual(
    analysis.actions.map((action) => action.code),
    ['NOTIFY_OWNER_URGENT_ORDER', 'NOTIFY_OWNER_STOCKOUT'],
  );
});

test('renders an ops-ready markdown summary', () => {
  const analysis = analyzeSnapshot({
    shopName: 'Nelly Signature',
    date: '2026-05-15',
    visitors7d: 100,
    skuOrders7d: 5,
  });
  const markdown = renderMarkdown(analysis);

  assert.match(markdown, /TikTok Shop SLA Summary/);
  assert.match(markdown, /Visitor-to-order proxy/);
  assert.match(markdown, /SAFE_TO_SCALE_CONTENT/);
});
