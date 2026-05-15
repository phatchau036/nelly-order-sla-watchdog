export function toNumber(value) {
  if (value === null || value === undefined || value === '') return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const normalized = String(value).replace(/[^\d.-]/g, '');
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function analyzeSnapshot(snapshot) {
  const metrics = {
    shopName: snapshot.shopName || 'Unknown shop',
    date: snapshot.date || new Date().toISOString().slice(0, 10),
    gmv7d: toNumber(snapshot.gmv7d),
    customers7d: toNumber(snapshot.customers7d),
    skuOrders7d: toNumber(snapshot.skuOrders7d),
    visitors7d: toNumber(snapshot.visitors7d),
    ordersToShip: toNumber(snapshot.ordersToShip),
    urgentOrders: toNumber(snapshot.urgentOrders),
    returns: toNumber(snapshot.returns),
    rejectedProducts: toNumber(snapshot.rejectedProducts),
    lowStock: toNumber(snapshot.lowStock),
    outOfStock: toNumber(snapshot.outOfStock),
    negativeReviews: toNumber(snapshot.negativeReviews),
  };

  const actions = [];

  if (metrics.urgentOrders > 0) {
    actions.push({
      code: 'NOTIFY_OWNER_URGENT_ORDER',
      severity: 'red',
      message: `${metrics.urgentOrders} urgent order(s) need owner attention before traffic scaling.`,
    });
  }

  if (metrics.ordersToShip > metrics.urgentOrders) {
    actions.push({
      code: 'CLEAR_SHIPPING_QUEUE',
      severity: 'yellow',
      message: `${metrics.ordersToShip} total order(s) are waiting for shipment.`,
    });
  }

  if (metrics.outOfStock > 0) {
    actions.push({
      code: 'NOTIFY_OWNER_STOCKOUT',
      severity: 'red',
      message: `${metrics.outOfStock} SKU(s) are out of stock. Notify owner; do not edit stock/listing automatically.`,
    });
  }

  if (metrics.lowStock > 0) {
    actions.push({
      code: 'CHECK_LOW_STOCK',
      severity: 'yellow',
      message: `${metrics.lowStock} SKU(s) are low stock. Avoid over-promising live bundles.`,
    });
  }

  if (metrics.rejectedProducts > 0) {
    actions.push({
      code: 'FIX_PRODUCT_REJECTION',
      severity: 'red',
      message: `${metrics.rejectedProducts} rejected product(s) need listing fixes.`,
    });
  }

  if (metrics.negativeReviews > 0) {
    actions.push({
      code: 'QUALITY_REVIEW',
      severity: 'yellow',
      message: `${metrics.negativeReviews} negative review(s) found. Fix root cause before scale.`,
    });
  }

  if (actions.length === 0) {
    actions.push({
      code: 'SAFE_TO_SCALE_CONTENT',
      severity: 'green',
      message: 'No fulfillment or stock blocker found. Scale content cautiously.',
    });
  }

  const visitorToOrderRate = metrics.visitors7d > 0
    ? metrics.skuOrders7d / metrics.visitors7d
    : 0;
  const aov = metrics.skuOrders7d > 0
    ? metrics.gmv7d / metrics.skuOrders7d
    : 0;

  const status = actions.some((action) => action.severity === 'red')
    ? 'RED'
    : (actions.some((action) => action.severity === 'yellow') ? 'YELLOW' : 'GREEN');

  return {
    metrics,
    status,
    visitorToOrderRate,
    aov,
    actions,
  };
}

export function renderMarkdown(analysis) {
  const { metrics, actions } = analysis;
  const percent = (analysis.visitorToOrderRate * 100).toFixed(2);
  const aov = Math.round(analysis.aov);

  return [
    `# TikTok Shop SLA Summary - ${metrics.shopName}`,
    '',
    `Date: \`${metrics.date}\``,
    `Status: \`${analysis.status}\``,
    '',
    '## Metrics',
    '',
    '| Metric | Value |',
    '|---|---:|',
    `| GMV 7d | ${metrics.gmv7d.toLocaleString('vi-VN')} VND |`,
    `| Customers 7d | ${metrics.customers7d} |`,
    `| SKU orders 7d | ${metrics.skuOrders7d} |`,
    `| Visitors 7d | ${metrics.visitors7d} |`,
    `| Visitor-to-order proxy | ${percent}% |`,
    `| AOV proxy | ${aov.toLocaleString('vi-VN')} VND |`,
    `| Orders to ship | ${metrics.ordersToShip} |`,
    `| Urgent orders | ${metrics.urgentOrders} |`,
    `| Out of stock SKUs | ${metrics.outOfStock} |`,
    `| Negative reviews | ${metrics.negativeReviews} |`,
    '',
    '## Actions',
    '',
    '| Severity | Code | Message |',
    '|---|---|---|',
    ...actions.map((action) => `| ${action.severity} | ${action.code} | ${action.message} |`),
    '',
  ].join('\n');
}
