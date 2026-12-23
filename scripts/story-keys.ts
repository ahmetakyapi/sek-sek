/**
 * Diyaloğu olan şehir insanlarının adları (`game/stories/keys.ts`) diyalogların kendisinden yazılır: oyunun ilk yükü 200 KB'lık
 * diyalog metnini değil yalnız adları taşır. Diyalog ekleyince koş:  npx tsx scripts/story-keys.ts
 */
import { writeFileSync } from 'node:fs'
import { STORIES } from '../game/stories'

const keys = Object.keys(STORIES)
writeFileSync(
  new URL('../game/stories/keys.ts', import.meta.url),
  `/** Diyaloğu olan şehir insanları. Elle yazılmaz: \`npx tsx scripts/story-keys.ts\` (\`tests/story.test.ts\` güncelliğini denetler). */\nexport const STORY_KEYS: readonly string[] = [\n${keys.map((k) => `  ${JSON.stringify(k)},`).join('\n')}\n]\n`,
)
console.log(`${keys.length} ad yazıldı`)
