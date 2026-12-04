import { BATI } from './bati'
import { DEFTER2A } from './defter2a'
import { DEFTER2B } from './defter2b'
import { DEFTER2C } from './defter2c'
import { DEFTER2D } from './defter2d'
import { GUNEYDOGU } from './guneydogu'
import { IC } from './ic'
import { KARADENIZ } from './karadeniz'
import { STORY_KUTAHYA } from './kutahya'
import { STORY_SAMSUN } from './samsun'
import { STORY_ISPARTA } from './isparta'
import { STORY_KAHRAMANMARAS } from './kahramanmaras'
import { STORY_MANISA } from './manisa'
import { STORY_BOLU } from './bolu'
import { STORY_ERZINCAN } from './erzincan'
import { STORY_TEKIRDAG } from './tekirdag'
import { STORY_GUMUSHANE } from './gumushane'
import { STORY_TUNCELI } from './tunceli'
import { STORY_BURDUR } from './burdur'
import { STORY_AKSARAY } from './aksaray'
import { STORY_HAKKARI } from './hakkari'
import type { Talk } from './types'

export * from './types'

/** Bütün konuşmalar, şehir insanının (Türkçe) adıyla. Dosyalar bölgeye göre bölünür; yenisi buraya eklenir. */
export const STORIES: Record<string, Talk> = { ...BATI, ...IC, ...GUNEYDOGU, ...KARADENIZ, ...DEFTER2A, ...DEFTER2B, ...DEFTER2C, ...DEFTER2D, ...STORY_KUTAHYA, ...STORY_SAMSUN, ...STORY_ISPARTA, ...STORY_KAHRAMANMARAS, ...STORY_MANISA, ...STORY_BOLU, ...STORY_ERZINCAN, ...STORY_TEKIRDAG, ...STORY_GUMUSHANE, ...STORY_TUNCELI, ...STORY_BURDUR, ...STORY_AKSARAY, ...STORY_HAKKARI }

export const STORY_KEYS = Object.keys(STORIES)
export const talkOf = (name: string): Talk | undefined => (Object.hasOwn(STORIES, name) ? STORIES[name] : undefined)
