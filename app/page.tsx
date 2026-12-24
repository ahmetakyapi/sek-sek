import Game from '@/components/Game'
import JsonLd from '@/components/JsonLd'
import { gameDescription } from '@/lib/game-description'
import { SITE } from '@/lib/site'

const game = {
  '@type': 'VideoGame',
  name: 'Sek-Sek',
  url: `${SITE}/`,
  image: `${SITE}/opengraph-image.png`,
  description: gameDescription,
  genre: 'Platform',
  inLanguage: ['tr', 'en'],
  gamePlatform: 'Web',
  playMode: ['SinglePlayer', 'CoOp', 'MultiPlayer'],
  applicationCategory: 'Game',
  operatingSystem: 'Any',
  offers: { '@type': 'Offer', price: 0, priceCurrency: 'TRY' },
}

export default function Page() {
  return (
    <>
      <JsonLd data={game} />
      <Game />
    </>
  )
}
