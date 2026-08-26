export const TICKERS = [
  { sym: 'NABIL', price: '1,284.50', chg: '+1.8%', dir: 'up' },
  { sym: 'NLIC', price: '842.10', chg: '-0.6%', dir: 'down' },
  { sym: 'HRL', price: '512.00', chg: '+0.2%', dir: 'up' },
  { sym: 'UPPER', price: '298.40', chg: '-1.1%', dir: 'down' },
  { sym: 'NTC', price: '870.90', chg: '+0.4%', dir: 'up' },
  { sym: 'ADBL', price: '344.60', chg: '+2.3%', dir: 'up' },
  { sym: 'SCB', price: '401.20', chg: '-0.3%', dir: 'down' },
  { sym: 'CIT', price: '2,150.00', chg: '+0.9%', dir: 'up' },
  { sym: 'NRIC', price: '710.30', chg: '-0.8%', dir: 'down' },
  { sym: 'GBIME', price: '198.70', chg: '+1.2%', dir: 'up' },
] as const;

export const FEATURES = [
  {
    title: 'Live quotes',
    desc: 'Price ticks streamed as they print on the trading floor, not five minutes later.',
  },
  {
    title: 'Historical OHLC',
    desc: 'Daily and intraday candles going back years, ready to backtest against.',
  },
  {
    title: 'Floorsheet & depth',
    desc: 'Transaction-level trades and order book snapshots, for when the summary isn\u2019t enough.',
  },
  {
    title: 'Company fundamentals',
    desc: 'Balance sheets, ratios, and disclosures pulled out of PDFs and into JSON.',
  },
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