import type { Look } from '@/game/heroDraw'

/** Defterdeki sabit portre. Giyilen kombini gösteren alanlarda canlı Portrait kullanılır. */
export default function ArtPortrait({ id }: { id: Look }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/resimler/yolcu/${id}.webp`} alt="" width={448} height={448} className="block aspect-square w-full rounded-[inherit] object-cover" />
}
