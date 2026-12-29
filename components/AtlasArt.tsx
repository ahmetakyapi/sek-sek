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
          <stop stopColor="#aedbd0" /><stop offset=".6" stopColor="#82bfbc" /><stop offset="1" stopColor="#4f959c" />
        </radialGradient>
        <linearGradient id={`${id}-land`} x2=".3" y2="1">
          <stop stopColor="#cdd8a6" /><stop offset=".45" stopColor="#ece2bf" /><stop offset="1" stopColor="#e2c398" />
        </linearGradient>
        {/* açık denizin fırça dalgaları: kıyı bantlarının altında kalır, şehir adına karışmayacak kadar siliktir */}
        <pattern id={`${id}-waves`} width="92" height="64" patternUnits="userSpaceOnUse">
          <path d="M10 18q6 -6 12 0t12 0M56 48q6 -6 12 0t12 0" fill="none" stroke="#f2fbf0" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M14 24q5 -4 10 0M60 54q5 -4 10 0" fill="none" stroke="#2f6d70" strokeWidth="1.1" strokeLinecap="round" />
        </pattern>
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
      <rect x={-w} y={-h} width={3 * w} height={3 * h} fill={`url(#${id}-waves)`} opacity=".34" />
      <path d={Array.from({ length: 25 }, (_, i) => `M${-w} ${(i - 8) * 130 + 60}H${2 * w}M${(i - 8) * 130 + 40} ${-h}V${2 * h}`).join('')} fill="none" stroke="#f6fff2" strokeWidth="1" opacity=".26" />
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
      {map.ships?.map(([x, y], i) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})${i % 2 ? ' scale(-1 1)' : ''}`} strokeLinecap="round">
          <path d="M-36 9q7 -5 14 0t14 0 14 0 14 0M-24 15q6 -4 12 0t12 0 12 0" fill="none" stroke="#f4fff6" strokeWidth="2" opacity=".75" />
          <path d="M-20 -2Q0 3 21 -4 17 9 8 10H-9Q-17 8 -20 -2z" fill="#7a4a2b" stroke="#372b21" strokeWidth="1.5" />
          <path d="M-7 -2V-36M9 -3V-28" stroke="#372b21" strokeWidth="1.8" />
          <path d="M-6 -34Q12 -24 -5 -7 0 -21 -6 -34zM10 -27Q23 -19 11 -7 14 -17 10 -27z" fill="#fff6e2" stroke="#6b5338" strokeWidth="1.2" />
          <path d="M-8 -33Q-23 -20 -19 -7L-8 -8z" fill="#f3dfb8" stroke="#6b5338" strokeWidth="1.2" />
          <path d="M-7 -36l11 -3 -11 -4z" fill="#c0492b" />
        </g>
      ))}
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
