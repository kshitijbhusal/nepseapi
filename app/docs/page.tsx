import type { Metadata } from 'next';
import { EMAIL } from '../../lib/content';

export const metadata: Metadata = {
  title: 'Docs',
  description: 'NEPSEAPI v1 reference: endpoints, auth, parameters and examples.',
};

const mono = { fontFamily: 'var(--font-mono)' } as const;
const BASE = 'https://nepseapi.com/api/v1';

type Param = { name: string; desc: string };
type Endpoint = {
  path: string;
  title: string;
  desc: string;
  auth: boolean;
  params?: Param[];
  example: string;
  response: string;
};

const RANGE_PARAMS: Param[] = [
  { name: 'from', desc: 'Start date, YYYY-MM-DD (inclusive).' },
  { name: 'to', desc: 'End date, YYYY-MM-DD (inclusive).' },
  { name: 'limit', desc: 'Rows to return. Default 250, max 5000.' },
  { name: 'order', desc: 'desc (newest first, default) or asc.' },
];

const BAR = `{
  "symbol": "NABIL",
  "date": "2026-08-26",
  "open": null,
  "high": 542,
  "low": 534.9,
  "close": 536.8,
  "previous_close": 540.6,
  "volume": 42608,
  "turnover": 22894494.4,
  "transactions": 476,
  "change": -3.8,
  "percent_change": -0.7,
  "flags": []
}`;

const ENDPOINTS: Endpoint[] = [
  {
    path: '/api/v1',
    title: 'Index',
    desc: 'Lists every endpoint and how auth works. No key needed.',
    auth: false,
    example: `curl ${BASE}`,
    response: `{ "name": "NEPSEAPI", "version": "v1", "endpoints": { ... } }`,
  },
  {
    path: '/stocks',
    title: 'List stocks',
    desc: 'Every symbol that has traded since 2010, with company name, sector, first and last trade date, and whether it traded in the last 30 days.',
    auth: true,
    params: [
      { name: 'search', desc: 'Optional. Filters by symbol, company name or sector, e.g. bank.' },
      { name: 'active', desc: 'Optional. true for symbols trading now, false for delisted or merged ones.' },
    ],
    example: `curl -H "x-api-key: $KEY" "${BASE}/stocks?search=bank"`,
    response: `{
  "data": [{ "symbol": "NABIL", "company_name": "Nabil Bank Limited", "sector": "Commercial Banks",
    "instrument_type": "Equity", "first_date": "2010-04-15", "last_date": "2027-01-01", "active": true }],
  "meta": { "count": 1 }
}`,
  },
  {
    path: '/stocks/{symbol}',
    title: 'One stock',
    desc: 'Company name, how much history exists, and the latest daily bar. 404 for an unknown symbol.',
    auth: true,
    example: `curl -H "x-api-key: $KEY" ${BASE}/stocks/NABIL`,
    response: `{
  "data": {
    "symbol": "NABIL",
    "company_name": "Nabil Bank Limited",
    "history": { "first_date": "2010-04-15", "last_date": "2026-08-26", "trading_days": 3701 },
    "latest": { ...daily bar }
  },
  "meta": {}
}`,
  },
  {
    path: '/prices/{symbol}',
    title: 'Daily prices',
    desc: 'Daily OHLCV bars for one symbol. meta.data_as_of is the latest trade date in the database.',
    auth: true,
    params: RANGE_PARAMS,
    example: `curl -H "x-api-key: $KEY" "${BASE}/prices/NABIL?from=2026-08-01&to=2026-08-26&order=asc"`,
    response: `{
  "data": [${BAR.replace(/\n/g, '\n  ')}],
  "meta": { "symbol": "NABIL", "count": 1, "limit": 250, "data_as_of": "2026-08-26" }
}`,
  },
  {
    path: '/market/{date}',
    title: 'Market day',
    desc: 'Every symbol’s daily bar for one trading day. Use a date (YYYY-MM-DD) or latest. 404 if the market didn’t trade that day.',
    auth: true,
    example: `curl -H "x-api-key: $KEY" ${BASE}/market/latest`,
    response: `{
  "data": [ ...one daily bar per symbol ],
  "meta": { "date": "2026-08-26", "count": 348 }
}`,
  },
  {
    path: '/summary',
    title: 'Market summary',
    desc: 'Daily totals for the whole market: turnover, shares traded and transactions.',
    auth: true,
    params: RANGE_PARAMS,
    example: `curl -H "x-api-key: $KEY" "${BASE}/summary?limit=5"`,
    response: `{
  "data": [{ "date": "2026-08-26", "turnover": 4773857657.46, "shares_traded": 13582320, "transactions": 61442 }],
  "meta": { "count": 1, "limit": 5 }
}`,
  },
];

const ERRORS: [string, string][] = [
  ['400', 'Bad input, e.g. a malformed date or limit.'],
  ['401', 'Missing or invalid API key.'],
  ['404', 'Unknown symbol, or no trading on that date.'],
  ['500', 'Something broke on our side.'],
];

function Code({ children }: { children: string }) {
  return (
    <pre
      className="mt-3 overflow-x-auto rounded-lg border border-white/10 bg-white/[0.03] p-4 text-xs leading-relaxed text-white/70"
      style={mono}
    >
      {children}
    </pre>
  );
}

export default function Docs() {
  return (
    <div className="py-16">
      <p className="text-xs font-medium tracking-[0.3em] text-white/40" style={mono}>
        DOCS
      </p>
      <h1 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">API reference · v1</h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
        Read-only JSON over HTTPS. Every response is{' '}
        <span style={mono} className="text-white/80">{'{ data, meta }'}</span>, and all
        endpoints are <span style={mono} className="text-white/80">GET</span>.
      </p>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Base URL</h2>
        <Code>{BASE}</Code>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Authentication</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
          Send your key in the <span style={mono} className="text-white/80">x-api-key</span> header,
          or as an <span style={mono} className="text-white/80">api_key</span> query parameter. Keys
          are issued during early access, email{' '}
          <a href={`mailto:${EMAIL}?subject=NEPSEAPI%20early%20access`} className="text-white underline underline-offset-4">
            {EMAIL}
          </a>{' '}
          to get one.
        </p>
        <Code>{`curl -H "x-api-key: YOUR_KEY" ${BASE}/stocks/NABIL`}</Code>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Data coverage</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">
          Daily end-of-day bars for every listed symbol from 2010-04-15 to the latest
          trading day, plus daily market totals. New data lands every trading day around 3:05 PM NPT; check{' '}
          <span style={mono} className="text-white/80">meta.data_as_of</span> for the latest date.
          The opening price is not published by our source and returns{' '}
          <span style={mono} className="text-white/80">null</span>. Each price row carries{' '}
          <span style={mono} className="text-white/80">flags</span>, empty when the row looks clean, otherwise any of{' '}
          <span style={mono} className="text-white/80">zero_close</span>,{' '}
          <span style={mono} className="text-white/80">close_outside_range</span>,{' '}
          <span style={mono} className="text-white/80">high_below_low</span>,{' '}
          <span style={mono} className="text-white/80">zero_volume</span>.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Endpoints</h2>
        <div className="mt-6 space-y-6">
          {ENDPOINTS.map((e) => (
            <div key={e.path} className="rounded-2xl border border-white/10 bg-[#0b0b0b] p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="rounded bg-emerald-400/10 px-2 py-0.5 text-xs font-semibold text-emerald-300"
                  style={mono}
                >
                  GET
                </span>
                <span className="text-sm text-white sm:text-base" style={mono}>
                  {e.path}
                </span>
                {!e.auth && <span className="text-xs text-white/40">no key</span>}
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{e.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-white/55">{e.desc}</p>
              {e.params && (
                <table className="mt-4 w-full text-left text-sm">
                  <tbody>
                    {e.params.map((p) => (
                      <tr key={p.name} className="border-t border-white/10">
                        <td className="py-2 pr-4 align-top text-white/80" style={mono}>
                          {p.name}
                        </td>
                        <td className="py-2 text-white/55">{p.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <p className="mt-5 text-xs tracking-[0.2em] text-white/40" style={mono}>
                EXAMPLE
              </p>
              <Code>{e.example}</Code>
              <Code>{e.response}</Code>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold tracking-tight sm:text-xl">Errors</h2>
        <p className="mt-3 text-sm text-white/60">
          Errors return <span style={mono} className="text-white/80">{'{ "error": "message" }'}</span> with
          one of these status codes:
        </p>
        <table className="mt-4 w-full max-w-2xl text-left text-sm">
          <tbody>
            {ERRORS.map(([code, msg]) => (
              <tr key={code} className="border-t border-white/10">
                <td className="py-2 pr-6 text-white/80" style={mono}>
                  {code}
                </td>
                <td className="py-2 text-white/55">{msg}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-sm text-white/40">Responses are cached for up to 5 minutes.</p>
      </section>
    </div>
  );
}
