# nelly-order-sla-watchdog

Tiny TikTok Shop operations watchdog for small food sellers.

It turns a manual Seller Center snapshot into clear fulfillment and stock actions:

- Notify the owner about urgent orders before scaling traffic.
- Notify the owner about out-of-stock SKUs.
- Watch negative feedback before pushing more content.
- Export a daily Markdown summary for an ops board.

This project was built from a real small-shop workflow, but the sample data is aggregated and anonymized. It does not scrape TikTok Seller Center, store cookies, or collect buyer data.

## Quick Start

```powershell
npm test
npm run demo
```

The demo reads:

```text
data/sample-seller-snapshot.json
```

and writes:

```text
exports/daily-summary.md
```

## Input Format

```json
{
  "shopName": "Nelly Signature",
  "date": "2026-05-15",
  "gmv7d": 90501,
  "customers7d": 7,
  "skuOrders7d": 7,
  "visitors7d": 285,
  "ordersToShip": 2,
  "urgentOrders": 2,
  "returns": 0,
  "rejectedProducts": 0,
  "lowStock": 0,
  "outOfStock": 1,
  "negativeReviews": 0
}
```

## Decision Rules

| Signal | Action |
|---|---|
| `urgentOrders > 0` | `NOTIFY_OWNER_URGENT_ORDER` |
| `outOfStock > 0` | `NOTIFY_OWNER_STOCKOUT` |
| `rejectedProducts > 0` | `FIX_PRODUCT_REJECTION` |
| `negativeReviews > 0` | `QUALITY_REVIEW` |
| no risk | `SAFE_TO_SCALE_CONTENT` |

## What This Does Not Do

- No scraping.
- No TikTok login/session handling.
- No buyer-level CRM.
- No fake GMV forecasting.
- No PII storage.

## Why It Can Earn Real Stars

Small sellers often need a simple daily control board more than a complex BI tool. This repo stays narrow, practical, and privacy-safe.

## License

MIT
