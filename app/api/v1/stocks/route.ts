import { ApiError, handler, ok } from '@/lib/api';
import { listStocks } from '@/lib/queries';

export const GET = handler(async (req) => {
  const search = req.nextUrl.searchParams.get('search')?.trim() || null;
  const a = req.nextUrl.searchParams.get('active');
  if (a !== null && a !== 'true' && a !== 'false') throw new ApiError(400, 'active must be true or false');
  const rows = await listStocks(search, a === null ? null : a === 'true');
  return ok(rows, { count: rows.length });
});
