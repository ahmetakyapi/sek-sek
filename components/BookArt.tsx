import type { BookId } from '@/game/types'
import { cityThumb, scenePosition } from '@/game/paintings'
import { LEVELS, WORLD_BOOKS } from '@/game/levels'

/** Her defterin kapağında ilk durağın boyalı manzarası. */
export default function BookArt({ book }: { book?: BookId }) {
  const id = WORLD_BOOKS.find((b) => b.id === book)?.levels[0]?.id ?? LEVELS[0].id
  return (
    <span className="book-art relative" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" className="absolute inset-0 h-full w-full object-cover" src={cityThumb(id)} style={{ objectPosition: scenePosition(id) }} />
    </span>
  )
}
