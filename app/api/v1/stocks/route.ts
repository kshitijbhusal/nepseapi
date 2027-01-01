import { handler, ok } from '@/lib/api';
import { listStocks } from '@/lib/queries';

export const GET = handler(async (req) => {
  const search = req.nextUrl.searchParams.get('search')?.trim() || null;
  const rows = await listStocks(search);
  return ok(rows, { count: rows.length });
});
