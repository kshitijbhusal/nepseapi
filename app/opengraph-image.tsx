import { ImageResponse } from 'next/og';

export const alt = 'NEPSEAPI — NEPSE, but you can finally build on it';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  const candles = [
    { c: '#f87171', h: 140, b: 80, t: 60 },
    { c: '#ffffff', h: 200, b: 120, t: 30 },
    { c: '#34d399', h: 230, b: 110, t: 0 },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          background: '#050505',
          color: '#fff',
          padding: 80,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 720 }}>
          <div style={{ fontSize: 28, letterSpacing: 8, color: 'rgba(255,255,255,0.5)' }}>NEPSEAPI</div>
          <div style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.05, marginTop: 24 }}>
            NEPSE, but you can finally build on it.
          </div>
          <div style={{ fontSize: 30, color: 'rgba(255,255,255,0.6)', marginTop: 28 }}>
            Nepal Stock Exchange data as a clean JSON API
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 70, height: 260, marginRight: 30 }}>
          {candles.map((k, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: k.t }}>
              <div style={{ width: 6, height: k.h, background: k.c, borderRadius: 3, position: 'relative', display: 'flex', justifyContent: 'center' }}>
                <div style={{ position: 'absolute', top: (k.h - k.b) / 2, width: 48, height: k.b, background: k.c, borderRadius: 8 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
