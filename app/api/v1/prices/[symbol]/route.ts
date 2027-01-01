import { ApiError, handler, ok, parseDate, parseLimit, parseOrder, parseSymbol } from '@/lib/api';
import { dataAsOf, getPrices } from '@/lib/queries';

export const GET = handler(
  async (req, { params }: { params: Promise<{ symbol: string }> }) => {
    const sp = req.nextUrl.searchParams;
    const symbol = parseSymbol((await params).symbol);
    const from = parseDate(sp.get('from'), 'from');
    const to = parseDate(sp.get('to'), 'to');
    if (from && to && from > to) throw new ApiError(400, 'from must be on or before to');
    const limit = parseLimit(sp.get('limit'), 250, 5000);
    const order = parseOrder(sp.get('order'));
    const [rows, asOf] = await Promise.all([getPrices(symbol, from, to, limit, order), dataAsOf()]);
    return ok(rows, { symbol, count: rows.length, limit, data_as_of: asOf });
  },
);
