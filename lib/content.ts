export const SITE_URL = 'https://nepseapi.com';

export const LIVE_FEATURES = [
  {
    title: 'Daily price history',
    desc: 'Open, high, low, close, volume and turnover for every listed symbol, back to April 2010.',
  },
  {
    title: 'Full market days',
    desc: 'Every symbol\u2019s bar for any trading day in one call, ready for screeners and heatmaps.',
  },
  {
    title: 'Market summary',
    desc: 'Daily NEPSE turnover, shares traded and transactions across the whole exchange.',
  },
  {
    title: 'Daily updates',
    desc: 'End-of-day data lands every trading day, shortly after the 3 PM close.',
  },
  {
    title: 'Stock list & search',
    desc: 'Symbols and company names, searchable, so you never hardcode a ticker list again.',
  },
] as const;

export const COMING_FEATURES = [
  { title: 'Webhooks', desc: 'Get pinged when the day\u2019s data lands, a price crosses your level, or a company posts news.' },
  { title: 'Live quotes', desc: 'Price ticks during market hours.' },
  { title: 'Floorsheet & depth', desc: 'Transaction-level trades and order book snapshots.' },
  { title: 'Company fundamentals', desc: 'Balance sheets, ratios and disclosures as JSON.' },
] as const;

export const AUDIENCE = [
  {
    title: 'Developers & builders',
    desc: 'Trading bots, portfolio trackers, side projects that needed real data to feel real.',
  },
  {
    title: 'University researchers',
    desc: 'Studying Nepal\u2019s capital markets without re-scraping the same pages every semester.',
  },
  {
    title: 'Data analysts & scientists',
    desc: 'Modeling, forecasting, and backtesting against a market that finally has an interface.',
  },
  {
    title: 'Fintech & finance enthusiasts',
    desc: 'Anyone who\u2019s ever wanted to ship something on top of NEPSE and hit a wall.',
  },
] as const;

export const EMAIL = 'kshitijbhusal64@gmail.com';
export const TWITTER_HANDLE = '@steezcodes';
export const TWITTER_URL = 'https://x.com/steezcodes';