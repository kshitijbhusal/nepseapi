import { ApiError, handler, ok, parseDate } from '@/lib/api';
import { getMarketDay } from '@/lib/queries';

export const GET = handler(
  async (_req, { params }: { params: Promise<{ date: string }> }) => {
    const raw = (await params).date;
    const date = raw === 'latest' ? null : parseDate(raw, 'date');
    const { date: day, rows } = await getMarketDay(date);
    if (rows.length === 0) throw new ApiError(404, `No trading data for ${day ?? raw}`);
    return ok(rows, { date: day, count: rows.length });
  },
);
