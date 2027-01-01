export function GET() {
  return Response.json({
    name: 'NEPSEAPI',
    version: 'v1',
    auth: 'Send your key as the x-api-key header (or ?api_key=).',
    endpoints: {
      'GET /api/v1/stocks?search=': 'All listed symbols with company names',
      'GET /api/v1/stocks/{symbol}': 'One stock: name, history range, latest daily bar',
      'GET /api/v1/prices/{symbol}?from=&to=&limit=&order=':
        'Daily OHLCV for a symbol (dates YYYY-MM-DD, limit max 5000, order asc|desc)',
      'GET /api/v1/market/{date|latest}': 'Every symbol\'s daily bar for one trading day',
      'GET /api/v1/summary?from=&to=&limit=&order=': 'Daily market totals: turnover, shares, transactions',
    },
  });
}
