import type { BookMap } from '@/components/bookMaps'

/** Deftere ve kapanış sahnesine aynı kıyı, kâğıt ve ülke katmanlarını bas. */
export function BookTerrain({ id, map, tint }: { id: string; map: BookMap; tint: (code: string) => string }) {
  const { w, h, country, home, land } = map
  const countries = Object.entries(country)
  const water = `url(#${id}-water)`
  return (
    <g pointerEvents="none" aria-hidden strokeLinejoin="round">
      <defs>
        {/* Açık deniz koyu, kıyı sığı açık; dalga çizgileri aynı degradeyle kesilir (kullanıcı alanı). */}
        <radialGradient id={`${id}-water`} cx={w * 0.42} cy={h * 0.4} r={Math.max(w, h) * 0.78} gradientUnits="userSpaceOnUse">
          <stop stopColor="#b9dccf" /><stop offset=".62" stopColor="#a3cfc6" /><stop offset="1" stopColor="#86b9b4" />
        </radialGradient>
        <linearGradient id={`${id}-land`} x2=".3" y2="1">
          <stop stopColor="#cdd8a6" /><stop offset=".45" stopColor="#ece2bf" /><stop offset="1" stopColor="#e2c398" />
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
      <rect x={-w} y={-h} width={3 * w} height={3 * h} fill={water} />
      {/* Eski haritaların kıyı dalgası: iki ince çizgi, araları denizle silinir. */}
      <use href={`#${id}-continent`} stroke="#3f6f69" strokeWidth="44" fill="none" opacity=".16" />
      <use href={`#${id}-continent`} stroke={water} strokeWidth="41" fill="none" />
      <use href={`#${id}-continent`} stroke="#3f6f69" strokeWidth="26" fill="none" opacity=".2" />
      <use href={`#${id}-continent`} stroke={water} strokeWidth="23" fill="none" />
      <use href={`#${id}-continent`} stroke="#d4ebdc" strokeWidth="14" fill="none" opacity=".55" />
      <use href={`#${id}-continent`} stroke="#fffee7" strokeWidth="6" fill="none" opacity=".7" />
      <path d={land} className="eu-c-land" fill={`url(#${id}-land)`} />
      {countries.map(([code, path]) => <path key={code} d={path} fill={`url(#${id}-land)`} className={`be-country ${tint(code)}`} />)}
      <image href={map.relief} width={w} height={h} clipPath={`url(#${id}-relief)`} style={{ mixBlendMode: 'multiply' }} opacity=".5" />
      {/* Kıyının iç gölgesi karayı kâğıttan kaldırır. */}
      <use href={`#${id}-continent`} clipPath={`url(#${id}-relief)`} stroke="#8c6a42" strokeWidth="7" fill="none" opacity=".22" />
      {map.lakes && <path d={map.lakes} className="bk-lake" />}
      {/* Kutunun dışındaki şehirlerin küçük ekleri: kesik çizgili çerçeve (haritada kartografik ek). */}
      {map.insets?.map(([x, y, bw, bh]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={bw} height={bh} rx="10" fill="none" stroke="#3f6f69" strokeWidth="2" strokeDasharray="7 5" opacity=".7" />
      ))}
      {map.peaks?.map(([x, y], i) => (
        <g key={i} opacity=".7">
          <path d={`M${x - 13} ${y + 7}l13-17 13 17z`} fill="#b8986a" stroke="#7c6043" strokeWidth="1.2" />
          <path d={`M${x} ${y - 10}l13 17h-7l-6-8z`} fill="#8f7150" />
          <path d={`M${x - 4} ${y - 5}l4-5 4 5-2 1-2-2-2 2z`} fill="#fff6e2" />
        </g>
      ))}
    </g>
  )
}
