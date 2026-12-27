/**
 * Runs one TypeScript script: waits for a machine-wide slot (slots.mjs), bundles it with esbuild, runs it with plain node.
 *
 *   node scripts/run.mjs scripts/verify-levels.ts panama
 *   node scripts/run.mjs --sure=100 /path/to/deneme.ts args…     (time limit in seconds; counted from the start, not from the queue)
 *   node scripts/run.mjs -e "import { LEVELS } from './game/levels'; console.log(LEVELS.length)"
 *   --uzun: a job of minutes (solver steps of verify-all); leaves room for short ones
 *
 * Why not `npx tsx`: tsx wraps every function to keep its name and hooks every module load. The same solver search costs 7.5 s of CPU
 * with tsx and 5.5 s bundled (23 Dec 2026; whole checks gain 1.2 to 1.4 times), and start-up falls from 0.7 s to 0.2 s.
 * Exit code: the script's own; 124 when the time limit ended it.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { build } from 'esbuild' // comes with tsx
import { takeSlot } from './slots.mjs'

const args = process.argv.slice(2)
let sure = 0
let long = false
while (args[0]?.startsWith('--')) {
  const a = args.shift()
  if (a === '--uzun') long = true
  else if (a.startsWith('--sure=')) sure = Number(a.slice(7))
}
const inline = args[0] === '-e'
if (inline) args.shift()
const entry = args.shift()
if (!entry) {
  console.error('kullanım: node scripts/run.mjs [--sure=sn] [--uzun] <betik.ts | -e "kod"> [argüman…]')
  process.exit(2)
}

const free = await takeSlot('is', long)
// inside node_modules: outside packages still resolve, git and the dev server do not see it
const dir = fileURLToPath(new URL('../node_modules/.cache/seksek-kos', import.meta.url))
mkdirSync(dir, { recursive: true })
const out = join(dir, `${process.pid}.mjs`)
// the real path: esbuild reports modules that way, and on macOS the temp folder is a symlink
const path = inline ? join(process.cwd(), 'kos-e.ts') : existsSync(entry) ? realpathSync(entry) : resolve(entry)
/** in one file `import.meta.url` would be the bundle's: every module keeps its own, so "am I the main script" and file paths still work */
const ownMeta = {
  name: 'own-meta',
  setup(b) {
    b.onLoad({ filter: /\.(ts|tsx|mjs)$/ }, ({ path: p }) => {
      if (p.includes('/node_modules/')) return undefined
      const src = readFileSync(p, 'utf8')
      if (!src.includes('import.meta.')) return undefined
      const contents = src
        .replaceAll('import.meta.url', JSON.stringify(pathToFileURL(p).href))
        .replaceAll('import.meta.dirname', JSON.stringify(dirname(p)))
      return { contents, loader: p.endsWith('x') ? 'tsx' : 'ts', resolveDir: dirname(p) }
    })
  },
}
const clean = () => rmSync(out, { force: true })
process.once('exit', clean)
try {
  await build({
    ...(inline ? { stdin: { contents: entry, resolveDir: process.cwd(), loader: 'ts', sourcefile: 'kos-e.ts' } } : { entryPoints: [path] }),
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    packages: 'external',
    outfile: out,
    sourcemap: 'inline',
    sourcesContent: false,
    logLevel: 'error',
    tsconfig: fileURLToPath(new URL('../tsconfig.json', import.meta.url)),
    banner: { js: `process.argv[1] = ${JSON.stringify(path)};` },
    plugins: [ownMeta],
  })
} catch {
  process.exit(1)
}

const p = spawn(process.execPath, ['--enable-source-maps', out, ...args], { stdio: 'inherit', env: { ...process.env, SIRA: '0' } })
let timedOut = false
const timer = sure > 0 && setTimeout(() => {
  timedOut = true
  p.kill('SIGTERM')
  setTimeout(() => p.kill('SIGKILL'), 3000).unref()
}, sure * 1000)
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.on(s, () => p.kill(s))
p.on('close', (code, signal) => {
  clearTimeout(timer)
  free()
  if (timedOut) console.error(`TIMEOUT: ${sure} sn sınırı aşıldı`)
  process.exit(timedOut ? 124 : (code ?? (signal === 'SIGTERM' ? 143 : 137)))
})
