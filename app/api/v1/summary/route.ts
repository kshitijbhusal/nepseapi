import { ApiError, handler, ok, parseDate, parseLimit, parseOrder } from '@/lib/api';
import { getSummary } from '@/lib/queries';

export const GET = handler(async (req) => {
  const sp = req.nextUrl.searchParams;
  const from = parseDate(sp.get('from'), 'from');
  const to = parseDate(sp.get('to'), 'to');
  if (from && to && from > to) throw new ApiError(400, 'from must be on or before to');
  const limit = parseLimit(sp.get('limit'), 250, 5000);
  const order = parseOrder(sp.get('order'));
  const rows = await getSummary(from, to, limit, order);
  return ok(rows, { count: rows.length, limit });
});
