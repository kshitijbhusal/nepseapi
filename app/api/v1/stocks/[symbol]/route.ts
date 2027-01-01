import { ApiError, handler, ok, parseSymbol } from '@/lib/api';
import { getStock } from '@/lib/queries';

export const GET = handler(
  async (_req, { params }: { params: Promise<{ symbol: string }> }) => {
    const symbol = parseSymbol((await params).symbol);
    const stock = await getStock(symbol);
    if (!stock) throw new ApiError(404, `Unknown symbol ${symbol}`);
    return ok(stock);
  },
);
