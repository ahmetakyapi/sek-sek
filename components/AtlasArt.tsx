import type { BookMap } from '@/components/bookMaps'

/** Deftere ve kapanış sahnesine aynı kıyı, kâğıt ve ülke katmanlarını bas. */
export function BookTerrain({ id, map, tint }: { id: string; map: BookMap; tint: (code: string) => string }) {
  const { w, h, country, home, land } = map
  const countries = Object.entries(country)
  return (
    <g pointerEvents="none" aria-hidden strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}-water`} x2=".24" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#9ccdc6" /><stop offset="1" stopColor="#b6d9ca" />
        </linearGradient>
        <linearGradient id={`${id}-land`} x2=".3" y2="1">
          <stop stopColor="#d5d9b5" /><stop offset=".46" stopColor="#eee3c4" /><stop offset="1" stopColor="#e5caa3" />
        </linearGradient>
        <g id={`${id}-continent`}>
          <path d={land} />
          {/* Avrupa'nın zemin verisi rota ülkelerini içermiyor. */}
          {home && countries.map(([code, path]) => <path d={path} key={code} />)}
        </g>
        <clipPath id={`${id}-relief`}>
          <path d={land} />
          {home && countries.map(([code, path]) => <path d={path} key={code} />)}
        </clipPath>
      </defs>
      <rect x={-w} y={-h} width={3 * w} height={3 * h} fill={`url(#${id}-water)`} />
      <use href={`#${id}-continent`} stroke="#f4f6db" strokeWidth="19" fill="none" opacity=".24" />
      <use href={`#${id}-continent`} stroke="#fffee7" strokeWidth="8" fill="none" opacity=".58" />
      <path d={land} className="eu-c-land" fill={`url(#${id}-land)`} />
      {countries.map(([code, path]) => <path key={code} d={path} className={`be-country ${tint(code)}`} />)}
      <image href={map.relief} width={w} height={h} clipPath={`url(#${id}-relief)`} style={{ mixBlendMode: 'multiply' }} opacity=".34" />
      {map.lakes && <path d={map.lakes} className="bk-lake" />}
      {map.peaks?.map(([x, y], i) => (
        <path key={i} d={`M${x - 12} ${y + 7}l12-16 12 16-12-6z`} fill="#aa8a5c" stroke="#856747" opacity=".55" />
      ))}
    </g>
  )
}
