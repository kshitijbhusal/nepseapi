/**
 * Daily NEPSE ingest, ported from Kshitij's nepse-ochlv pipeline
 * (backup-ubuntu/nepse-ochlv/src/ingest.ts). Same source (NepaliPaisa
 * GetTodaySharePrice), same date rule (skip when the API's tradeDate differs
 * from the requested date), same daily_price upsert and market-summary
 * aggregation. Runs inside the Vercel app so it uses the existing DATABASE_URL.
 */
import { sql } from './db';

const API_URL = 'https://nepalipaisa.com/api/GetTodaySharePrice';
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 3;
const RETRY_BASE_DELAY_MS = 1_000;
const REQUEST_DELAY_MS = 300;

type Raw = Record<string, unknown>;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  const n = typeof v === 'number' ? v : parseFloat(String(v));
  return Number.isFinite(n) ? n : null;
}
function int(v: unknown): number | null {
  const n = num(v);
  return n === null ? null : Math.round(n);
}
function ts(v: unknown): string | null {
  if (typeof v !== 'string' || v.trim() === '') return null;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? null : v;
}

export function addDays(date: string, days: number): string {
  const d = new Date(date + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Today's date in Nepal (UTC+05:45). */
export function todayNpt(): string {
  return new Date(Date.now() + (5 * 60 + 45) * 60_000).toISOString().slice(0, 10);
}

function extractStocks(json: unknown): Raw[] {
  if (Array.isArray(json)) return json as Raw[];
  if (json && typeof json === 'object') {
    for (const value of Object.values(json as Raw)) {
      if (typeof value === 'string') {
        try {
          const f = extractStocks(JSON.parse(value));
          if (f.length) return f;
        } catch {}
      } else if (value && typeof value === 'object') {
        const f = extractStocks(value);
        if (f.length) return f;
      }
    }
  }
  return [];
}

async function fetchStocks(date: string): Promise<Raw[]> {
  const url = `${API_URL}?stockSymbol=&tradeDate=${date}`;
  let last: unknown;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: ctl.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return extractStocks(await res.json());
    } catch (e) {
      last = e;
      if (attempt < MAX_RETRIES) await sleep(RETRY_BASE_DELAY_MS * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`failed after ${MAX_RETRIES} attempts: ${msg(last)}`);
}

export type DayResult =
  | { date: string; status: 'ok'; rows: number }
  | { date: string; status: 'skipped'; apiDate: string }
  | { date: string; status: 'empty' }
  | { date: string; status: 'error'; error: string };

export async function ingestDate(date: string): Promise<DayResult> {
  let stocks: Raw[];
  try {
    stocks = await fetchStocks(date);
  } catch (e) {
    return { date, status: 'error', error: msg(e) };
  }
  const rows = stocks.filter(
    (s) =>
      typeof s.stockSymbol === 'string' && s.stockSymbol.trim() !== '' &&
      typeof s.tradeDate === 'string' && s.tradeDate.trim() !== '',
  );
  if (rows.length === 0) return { date, status: 'empty' };
  const apiDate = String(rows[0].tradeDate).slice(0, 10);
  if (apiDate !== date) return { date, status: 'skipped', apiDate };

  const bySymbol = new Map<string, Raw>();
  for (const r of rows) bySymbol.set(String(r.stockSymbol), r);
  const unique = [...bySymbol.values()];

  const params: unknown[] = [];
  const tuples: string[] = [];
  for (const s of unique) {
    const open = num(s.openingPrice);
    const vals = [
      String(s.stockSymbol), date,
      open === 0 ? null : open, num(s.maxPrice), num(s.minPrice), num(s.closingPrice),
      num(s.previousClosing), num(s.volume), num(s.amount), int(s.noOfTransactions),
      num(s.differenceRs), num(s.percentChange), num(s.ltv), ts(s.asOfDate),
    ];
    const base = params.length;
    params.push(...vals);
    const ph = vals.map((_, i) => `$${base + i + 1}`);
    ph[1] += '::date';
    ph[13] += '::timestamp';
    tuples.push(`(${ph.join(', ')}, now())`);
  }

  const totalAmount = unique.reduce((a, s) => a + (num(s.amount) ?? 0), 0);
  const totalShares = unique.reduce((a, s) => a + (num(s.volume) ?? 0), 0);
  const totalTx = unique.reduce((a, s) => a + (int(s.noOfTransactions) ?? 0), 0);

  const db = sql();
  await db.transaction([
    db.query(
      `INSERT INTO "daily_price" ("symbol","tradeDate","openingPrice","maxPrice","minPrice","closingPrice",
        "previousClosing","volume","amount","noOfTransactions","differenceRs","percentChange","ltv","asOfDate","createdAt")
       VALUES ${tuples.join(', ')}
       ON CONFLICT ("symbol","tradeDate") DO UPDATE SET
        "openingPrice"=EXCLUDED."openingPrice","maxPrice"=EXCLUDED."maxPrice","minPrice"=EXCLUDED."minPrice",
        "closingPrice"=EXCLUDED."closingPrice","previousClosing"=EXCLUDED."previousClosing","volume"=EXCLUDED."volume",
        "amount"=EXCLUDED."amount","noOfTransactions"=EXCLUDED."noOfTransactions","differenceRs"=EXCLUDED."differenceRs",
        "percentChange"=EXCLUDED."percentChange","ltv"=EXCLUDED."ltv","asOfDate"=EXCLUDED."asOfDate"`,
      params,
    ),
    db.query(
      `INSERT INTO "daily_market_summary" ("tradeDate","totalAmount","totalShares","totalTransactions","createdAt")
       VALUES ($1::date,$2,$3,$4,now())
       ON CONFLICT ("tradeDate") DO UPDATE SET "totalAmount"=EXCLUDED."totalAmount",
        "totalShares"=EXCLUDED."totalShares","totalTransactions"=EXCLUDED."totalTransactions"`,
      [date, totalAmount, totalShares, totalTx],
    ),
  ]);
  return { date, status: 'ok', rows: unique.length };
}

/** Ingest an inclusive date range, stopping early when the time budget runs out. */
export async function ingestRange(start: string, end: string, budgetMs: number) {
  const began = Date.now();
  const results: DayResult[] = [];
  let next: string | null = null;
  for (let d = start; d <= end; d = addDays(d, 1)) {
    if (Date.now() - began > budgetMs) {
      next = d;
      break;
    }
    results.push(await ingestDate(d));
    await sleep(REQUEST_DELAY_MS);
  }
  return { results, next };
}

export async function lastTradeDate(): Promise<string | null> {
  const rows = (await sql()`SELECT max("tradeDate")::text AS d FROM daily_price`) as { d: string | null }[];
  return rows[0]?.d ?? null;
}

/** Record closed/open days, refresh the symbol list and log the run. Never throws. */
export async function afterIngest(trigger: string, start: string, end: string, results: DayResult[]) {
  const db = sql();
  const summary = {
    ok: results.filter((r) => r.status === 'ok').length,
    skipped: results.filter((r) => r.status === 'skipped').length,
    errors: results.filter((r) => r.status === 'error').length,
  };
  try {
    const cal = results.filter((r) => r.status === 'ok' || r.status === 'skipped');
    if (cal.length) {
      const params: unknown[] = [];
      const tuples = cal.map((r) => {
        params.push(r.date, r.status === 'ok');
        return `($${params.length - 1}::date, $${params.length}, now())`;
      });
      await db.query(
        `INSERT INTO trading_calendar (date, is_open, updated_at) VALUES ${tuples.join(', ')}
         ON CONFLICT (date) DO UPDATE SET is_open = EXCLUDED.is_open, updated_at = now()`,
        params,
      );
    }
    if (summary.ok > 0) await db.query('REFRESH MATERIALIZED VIEW CONCURRENTLY symbol_directory');
    await db.query(
      `INSERT INTO ingest_runs (trigger, start_date, end_date, ok, skipped, errors, detail)
       VALUES ($1, $2::date, $3::date, $4, $5, $6, $7::jsonb)`,
      [trigger, start, end, summary.ok, summary.skipped, summary.errors,
       JSON.stringify(results.filter((r) => r.status !== 'skipped'))],
    );
  } catch (e) {
    console.error('afterIngest failed', e);
  }
}
