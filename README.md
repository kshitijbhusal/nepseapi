This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## API v1 (read-only)

Reads the Neon `nepse-ochlv` database. Set `DATABASE_URL` and `API_KEYS` (see `.env.example`), then send the key as `x-api-key`.

| Endpoint | What it returns |
|---|---|
| `GET /api/v1` | Endpoint index (no key needed) |
| `GET /api/v1/stocks?search=` | Symbols with company names |
| `GET /api/v1/stocks/{symbol}` | Name, history range, latest daily bar |
| `GET /api/v1/prices/{symbol}?from=&to=&limit=&order=` | Daily OHLCV (limit default 250, max 5000) |
| `GET /api/v1/market/{YYYY-MM-DD\|latest}` | Every symbol's bar for one day |
| `GET /api/v1/summary?from=&to=&limit=&order=` | Daily market turnover, shares, transactions |

`meta.data_as_of` on price responses shows the latest trade date in the DB.

## Daily data updates

`GET /api/cron/ingest` pulls NEPSE daily prices from NepaliPaisa (ported from the
`nepse-ochlv` pipeline) and upserts `daily_price` and `daily_market_summary`.
Vercel Cron runs it every day at 10:00 UTC (3:45 PM NPT), after the 3 PM close.
With no params it refreshes the last stored day and fills everything up to today.
Manual backfill: `?start=YYYY-MM-DD&end=YYYY-MM-DD` with an API key; a response
with `next` means call again from that date. Set `CRON_SECRET` in Vercel to lock
the route to Vercel Cron plus API keys.
