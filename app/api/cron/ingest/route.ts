import type { NextRequest } from 'next/server';
import { ApiError, parseDate, requireKey } from '@/lib/api';
import { addDays, afterIngest, ingestRange, lastTradeDate, todayNpt } from '@/lib/ingest';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/ingest
 * Vercel Cron calls this daily at 09:20 UTC (3:05 PM NPT), just after the NEPSE close. With no params it
 * re-fetches the last stored trading day and fills every day after it up to
 * today (NPT), so missed runs heal themselves. Manual backfill:
 * ?start=YYYY-MM-DD&end=YYYY-MM-DD with header Authorization: Bearer $CRON_SECRET; if time runs out the
 * response gives `next` to continue from.
 */
function authorize(req: NextRequest): string {
  const secret = process.env.CRON_SECRET;
  const isCron = (req.headers.get('user-agent') ?? '').startsWith('vercel-cron');
  if (secret) {
    // Locked: only holders of CRON_SECRET (Vercel Cron sends it automatically)
    // can run ingest. Early-access API keys are read-only and no longer work here.
    if (req.headers.get('authorization') === `Bearer ${secret}`) return isCron ? 'cron' : 'manual';
    throw new ApiError(401, 'Unauthorized');
  }
  if (isCron) return 'cron';
  requireKey(req);
  return 'manual';
}

export async function GET(req: NextRequest) {
  try {
    const trigger = authorize(req);
    const p = req.nextUrl.searchParams;
    const today = todayNpt();
    let start = parseDate(p.get('start'), 'start');
    const end = parseDate(p.get('end'), 'end') ?? today;
    if (!start) {
      const last = await lastTradeDate();
      start = last ?? addDays(today, -7);
    }
    if (end < start) throw new ApiError(400, 'end must be on or after start');
    const { results, next } = await ingestRange(start, end > today ? today : end, 40_000);
    await afterIngest(trigger, start, end, results);
    const summary = {
      ok: results.filter((r) => r.status === 'ok').length,
      skipped: results.filter((r) => r.status === 'skipped').length,
      empty: results.filter((r) => r.status === 'empty').length,
      errors: results.filter((r) => r.status === 'error').length,
    };
    return Response.json(
      { data: { start, end, next, summary, results }, meta: { ran_at: new Date().toISOString() } },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (e) {
    if (e instanceof ApiError) return Response.json({ error: e.message }, { status: e.status });
    console.error(e);
    return Response.json({ error: 'Ingest failed' }, { status: 500 });
  }
}
