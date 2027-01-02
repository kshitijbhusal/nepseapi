import { sql } from './db';

export type Row = Record<string, unknown>;

const PRICE_COLS = `
  symbol,
  "tradeDate"::text   AS date,
  "openingPrice"      AS open,
  "maxPrice"          AS high,
  "minPrice"          AS low,
  "closingPrice"      AS close,
  "previousClosing"   AS previous_close,
  volume,
  amount              AS turnover,
  "noOfTransactions"  AS transactions,
  "differenceRs"      AS change,
  "percentChange"     AS percent_change,
  -- Data-quality flags, computed on read. Empty array = row looks clean.
  array_remove(ARRAY[
    CASE WHEN "closingPrice" IS NULL OR "closingPrice" = 0 THEN 'zero_close' END,
    CASE WHEN "maxPrice" < "minPrice" THEN 'high_below_low' END,
    CASE WHEN "closingPrice" > 0 AND ("closingPrice" > "maxPrice" OR "closingPrice" < "minPrice")
         THEN 'close_outside_range' END,
    CASE WHEN volume IS NULL OR volume = 0 THEN 'zero_volume' END
  ], NULL)             AS flags`;

async function q(text: string, params: unknown[] = []): Promise<Row[]> {
  return (await sql().query(text, params)) as Row[];
}

/** Latest trade date in the dataset, so clients can see how fresh it is. */
export async function dataAsOf(): Promise<string | null> {
  const rows = await q(`SELECT max("tradeDate")::text AS d FROM daily_price`);
  return (rows[0]?.d as string) ?? null;
}

const STOCK_COLS = `symbol, company_name, sector_name AS sector, instrument_type,
  first_date::text AS first_date, last_date::text AS last_date, active`;

/** All symbols that have ever traded, from the symbol_directory materialized view. */
export function listStocks(search: string | null, active: boolean | null) {
  const where: string[] = [];
  const params: unknown[] = [];
  if (search) {
    params.push(`%${search}%`);
    where.push(`(symbol ILIKE $${params.length} OR company_name ILIKE $${params.length} OR sector_name ILIKE $${params.length})`);
  }
  if (active !== null) {
    params.push(active);
    where.push(`active = $${params.length}`);
  }
  return q(
    `SELECT ${STOCK_COLS} FROM symbol_directory
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY symbol`,
    params,
  );
}

export async function getStock(symbol: string) {
  const [stock] = await q(
    `SELECT ${STOCK_COLS} FROM symbol_directory WHERE symbol = $1`,
    [symbol],
  );
  const [latest] = await q(
    `SELECT ${PRICE_COLS} FROM daily_price WHERE symbol = $1
     ORDER BY "tradeDate" DESC LIMIT 1`,
    [symbol],
  );
  const [range] = await q(
    `SELECT min("tradeDate")::text AS first_date, max("tradeDate")::text AS last_date,
            count(*)::int AS trading_days
     FROM daily_price WHERE symbol = $1`,
    [symbol],
  );
  if (!stock && !latest) return null;
  return {
    symbol,
    company_name: (stock?.company_name as string) ?? null,
    sector: (stock?.sector as string) ?? null,
    instrument_type: (stock?.instrument_type as string) ?? null,
    active: (stock?.active as boolean) ?? null,
    history: range,
    latest: latest ?? null,
  };
}

export function getPrices(
  symbol: string,
  from: string | null,
  to: string | null,
  limit: number,
  order: 'asc' | 'desc',
) {
  const dir = order === 'asc' ? 'ASC' : 'DESC';
  return q(
    `SELECT ${PRICE_COLS} FROM daily_price
     WHERE symbol = $1
       AND ($2::date IS NULL OR "tradeDate" >= $2::date)
       AND ($3::date IS NULL OR "tradeDate" <= $3::date)
     ORDER BY "tradeDate" ${dir}
     LIMIT $4`,
    [symbol, from, to, limit],
  );
}

export async function getMarketDay(date: string | null) {
  const day = date ?? (await dataAsOf());
  if (!day) return { date: null, rows: [] as Row[] };
  const rows = await q(
    `SELECT ${PRICE_COLS} FROM daily_price WHERE "tradeDate" = $1::date ORDER BY symbol`,
    [day],
  );
  return { date: day, rows };
}

export function getSummary(
  from: string | null,
  to: string | null,
  limit: number,
  order: 'asc' | 'desc',
) {
  const dir = order === 'asc' ? 'ASC' : 'DESC';
  return q(
    `SELECT "tradeDate"::text AS date,
            "totalAmount"       AS turnover,
            "totalShares"       AS shares_traded,
            "totalTransactions" AS transactions
     FROM daily_market_summary
     WHERE ($1::date IS NULL OR "tradeDate" >= $1::date)
       AND ($2::date IS NULL OR "tradeDate" <= $2::date)
     ORDER BY "tradeDate" ${dir}
     LIMIT $3`,
    [from, to, limit],
  );
}

/** Top symbols by turnover on the latest trading day, for the homepage ticker. */
export async function getTicker(n = 16) {
  const rows = await q(
    `SELECT symbol, "closingPrice" AS close, "percentChange" AS pct, "tradeDate"::text AS date
     FROM daily_price
     WHERE "tradeDate" = (SELECT max("tradeDate") FROM daily_price)
     ORDER BY amount DESC NULLS LAST
     LIMIT $1`,
    [n],
  );
  return rows as { symbol: string; close: number; pct: number; date: string }[];
}

/** Headline numbers for the homepage. */
export async function getStats() {
  const [r] = await q(
    `SELECT count(DISTINCT symbol)::int AS symbols,
            min("tradeDate")::text AS first_date,
            max("tradeDate")::text AS last_date,
            count(*)::int AS rows
     FROM daily_price`,
  );
  return r as { symbols: number; first_date: string; last_date: string; rows: number };
}
