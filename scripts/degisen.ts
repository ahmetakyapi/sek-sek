/**
 * Değişene göre doğrulama (14 Aralık 2026, kullanıcı: "ilerde sadece dokunduğu yerlerin testlerini koştursun"): değişen dosyalardan
 * hangi vitest dosyalarının ve hangi şehirlerin etkilendiğini bulur, yalnız onları koşar. Yerelde ve CI'da aynı kural.
 *
 *   npx tsx scripts/degisen.ts                 planı yazar, etkilenen testleri ve şehirleri koşar (npm run test:degisen)
 *   npx tsx scripts/degisen.ts --plan          yalnız planı yazar, hiçbir şey koşmaz
 *   npx tsx scripts/degisen.ts --test          yalnız testler (CI) · --sehir yalnız şehirler (verify-levels, verify-respawn, bossbot)
 *   npx tsx scripts/degisen.ts --taban <ref>   karşılaştırma tabanı (varsayılan: origin/main ile ortak ata)
 *   npx tsx scripts/degisen.ts --hepsi         bütün testler, bütün şehirler (motor değişikliğinde yayın öncesi, ya da elle)
 *
 * Değişen dosyalar: tabandan bu yana commit'ler + commit'lenmemiş değişiklikler + izlenmeyen yeni dosyalar.
 * Test seçimi import çizgesiyle: bir test, değişen dosyayı **doğrudan** içe aktarıyorsa (`@/…`, göreli yol, `import()`, `require`;
 * `tests/` altındaki yardımcıları üstünden de) ya da kaynağında o yolu dize olarak okuyorsa (`readFileSync('game/render.ts')`,
 * `../drizzle`) koşar. Dolaylı zincir izlenmez (15 Aralık 2026, kullanıcı: "sadece ilgili tutarlı testleri koşsun, gereksiz test
 * koşmasın"): `sim.ts` değişince 37 değil 12 test koşar. Şehir verisi (`cities/`, `finales/`, `stories/`) yalnız `DATA_TESTS`'i koşar.
 * Yapılandırma (package.json, kilit dosyası, tsconfig, vitest ayarı, CI, bu seçici) değişirse bütün testler koşar.
 * Şehir seçimi `ci-cities.ts` ile aynı: şehir dosyası değişen şehir + motor değiştiyse nöbetçiler; her birinde bölüm çözücüsü,
 * yeniden doğuş ve boss botu (dört bot) koşar.
 */
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

/** her defterden çözücüsü kısa süren birer şehir: motor değişikliği her kitapta en az bir kez oynanır */
export const SENTINELS = ['istanbul', 'edirne', 'atina', 'meksiko', 'seul']
/** bunlar değişirse fizik, boss ya da çözücü bütün şehirleri etkiler (heroMoves, heroTurn yalnız çizimdir: çözücüye girmez) */
export const ENGINE = [
  /^game\/(sim|boss|levels|types|features|extensions|assists|challenges|medals)\.ts$/,
  /^scripts\/(verify-levels|verify-respawn|bossbot|verify-chase|solver[^/]*)\.ts$/,
  /^scripts\/lib\//,
]
/** bunlar değişirse bütün testler koşar: test ortamının ve seçicinin kendisi */
const WHOLE = [/^package(-lock)?\.json$/, /^tsconfig\.json$/, /^vitest\.config\.[cm]?[jt]s$/, /^scripts\/degisen\.ts$/, /^\.github\/workflows\//]
const CODE = /\.(ts|tsx|js|cjs|mjs)$/
const DIRS = ['game', 'lib', 'components', 'app', 'scripts', 'tests']

const git = (...args: string[]) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' })
const lines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean)

/** varsayılan taban: origin/main (yoksa main) ile ortak ata */
export function defaultBase(): string {
  for (const ref of ['origin/main', 'main']) {
    try {
      return git('merge-base', 'HEAD', ref).trim()
    } catch {
      /* sıradaki */
    }
  }
  return 'HEAD'
}

/** tabandan bu yana değişen bütün dosyalar (commit'li, commit'siz, izlenmeyen) */
export function changedFiles(base: string): string[] {
  const set = new Set<string>([
    ...lines(git('diff', '--name-only', `${base}...HEAD`)),
    ...lines(git('diff', '--name-only', 'HEAD')),
    ...lines(git('ls-files', '--others', '--exclude-standard')),
  ])
  return [...set].sort()
}

/** şehir denetimine girecek şehirler: şehre ait dosyası değişenler, motor değiştiyse nöbetçiler de */
export function citiesFor(files: string[], ids: string[]): string[] {
  const picked = new Set<string>()
  for (const f of files) {
    const m = f.match(/^game\/(cities|finales|stories)\/([a-z]+)\.ts$/)
    if (m && ids.includes(m[2])) picked.add(m[2])
  }
  if (files.some((f) => ENGINE.some((re) => re.test(f)))) for (const s of SENTINELS) if (ids.includes(s)) picked.add(s)
  return [...picked]
}

function walk(dir: string, out: string[]) {
  if (!existsSync(dir)) return
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (CODE.test(name)) out.push(relative(ROOT, p))
  }
}

const IMPORT = /(?:from\s*|import\s*\(\s*|require\s*\(\s*|^\s*import\s+)['"]([^'"]+)['"]/gm
const EXTS = ['', '.ts', '.tsx', '.js', '.cjs', '.mjs', '/index.ts', '/index.tsx']

function resolveImport(from: string, spec: string): string | null {
  let base: string
  if (spec.startsWith('@/')) base = join(ROOT, spec.slice(2))
  else if (spec.startsWith('.')) base = resolve(ROOT, dirname(from), spec)
  else return null
  for (const e of EXTS) {
    const p = base + e
    if (existsSync(p) && statSync(p).isFile()) return relative(ROOT, p)
  }
  return null
}

/** şehir verisi değişince koşan testler: her şehrin haritasını, metnini ve diyaloğunu dolaşanlar */
export const DATA_TESTS = ['tests/sim.test.ts', 'tests/story.test.ts', 'tests/checkText.test.ts', 'tests/books.test.ts', 'tests/courses.test.ts']
const DATA = /^game\/(cities|finales|stories)\//

/** Değişen dosyalara göre koşacak testler. deps: testin doğrudan okuduğu dosyalar (kendisi ve tests/ yardımcıları dahil) */
export function pickTests(graph: Map<string, { deps: Set<string>; paths: string[] }>, touched: string[]): string[] {
  return [...graph]
    .filter(([t, g]) => touched.some((f) => g.deps.has(f) || g.paths.some((p) => f === p || f.startsWith(p + '/')) || (DATA.test(f) && DATA_TESTS.includes(t))))
    .map(([t]) => t)
    .sort()
}

/** test dosyası → doğrudan okuduğu yerel dosyalar (tests/ yardımcılarının okudukları dahil) ve kaynağında dize olarak geçen yollar */
function testDeps(): Map<string, { deps: Set<string>; paths: string[] }> {
  const files: string[] = []
  for (const d of DIRS) walk(join(ROOT, d), files)
  const edges = new Map<string, string[]>()
  const src = new Map<string, string>()
  for (const f of files) {
    const text = readFileSync(join(ROOT, f), 'utf8')
    src.set(f, text)
    const to: string[] = []
    for (const m of text.matchAll(IMPORT)) {
      const r = resolveImport(f, m[1])
      if (r) to.push(r)
    }
    edges.set(f, to)
  }
  const out = new Map<string, { deps: Set<string>; paths: string[] }>()
  for (const t of files.filter((f) => /^tests\/.*\.test\.ts$/.test(f))) {
    // testin kendisi ve tests/ altındaki yardımcıları; bunların doğrudan importları (daha derin zincir izlenmez)
    const deps = new Set<string>([t])
    const stack = [t]
    while (stack.length)
      for (const n of edges.get(stack.pop()!) ?? []) {
        if (deps.has(n)) continue
        deps.add(n)
        if (n.startsWith('tests/')) stack.push(n)
      }
    // fs ile okunan yollar: 'game/render.ts', '../drizzle' gibi dize sabitleri
    const paths: string[] = []
    for (const d of deps) {
      if (!d.startsWith('tests/')) continue
      for (const m of src.get(d)!.matchAll(/['"`](?:\.\.\/)?((?:game|lib|components|app|scripts|drizzle|public)(?:\/[\w.\-/]*)?)['"`]/g)) paths.push(m[1].replace(/\/$/, ''))
    }
    out.set(t, { deps, paths })
  }
  return out
}

export interface Plan {
  base: string
  files: string[]
  /** null: bütün testler */
  tests: string[] | null
  cities: string[]
  why: string
}

export function plan(base: string, all: boolean, ids: string[]): Plan {
  const files = changedFiles(base)
  if (all) return { base, files, tests: null, cities: ids, why: '--hepsi' }
  const cities = citiesFor(files, ids)
  const whole = files.find((f) => WHOLE.some((re) => re.test(f)))
  const engine = files.some((f) => ENGINE.some((re) => re.test(f)))
  if (whole) return { base, files, tests: null, cities, why: `${whole} değişti: bütün testler` }
  const graph = testDeps()
  const touched = files.filter((f) => CODE.test(f) || f.startsWith('drizzle/') || f.startsWith('public/'))
  const tests = pickTests(graph, touched)
  return { base, files, tests, cities, why: engine ? 'motor değişti: nöbetçi şehirler de' : 'import çizgesi' }
}

async function runCities(cities: string[]): Promise<boolean> {
  const out = mkdtempSync(join(tmpdir(), 'seksek-degisen-'))
  console.log(`\nşehirler (${cities.length}): ${cities.join(' ')} · günlükler ${out}`)
  // her şehir için bölüm çözücüsü, yeniden doğuş ve boss botu; dört şehir aynı anda
  const one = (c: string) =>
    new Promise<boolean>((done) => {
      const p = spawn('sh', ['-c', `npx tsx scripts/verify-levels.ts ${c} && npx tsx scripts/verify-respawn.ts ${c} && npx tsx scripts/bossbot.ts ${c}`], { cwd: ROOT })
      let log = ''
      p.stdout.on('data', (d) => (log += d))
      p.stderr.on('data', (d) => (log += d))
      p.on('close', (code) => {
        writeFileSync(join(out, `${c}.log`), log)
        const ok = code === 0 && !/^FAIL/m.test(log)
        console.log(`${ok ? '✓' : '✗'} ${c}`)
        if (!ok) console.log(log.split('\n').slice(-30).join('\n'))
        done(ok)
      })
    })
  const queue = [...cities]
  let ok = true
  const worker = async () => {
    for (let c = queue.shift(); c; c = queue.shift()) if (!(await one(c))) ok = false
  }
  await Promise.all([worker(), worker(), worker(), worker()])
  return ok
}

async function main() {
  const args = process.argv.slice(2)
  const flag = (f: string) => args.includes(f)
  const at = args.indexOf('--taban')
  const base = at >= 0 ? args[at + 1] : defaultBase()
  const { ALL_LEVELS } = await import('../game/levels')
  const ids = ALL_LEVELS.map((l) => l.id)
  const p = plan(base, flag('--hepsi'), ids)
  const onlyTest = flag('--test')
  const onlyCity = flag('--sehir')
  console.log(`taban ${p.base.slice(0, 10)} · ${p.files.length} değişen dosya · ${p.why}`)
  if (!onlyCity) console.log(`testler: ${p.tests === null ? 'hepsi' : p.tests.length ? p.tests.join(' ') : 'yok'}`)
  if (!onlyTest) console.log(`şehirler: ${p.cities.length ? p.cities.join(' ') : 'yok'}`)
  if (flag('--plan')) return
  let ok = true
  if (!onlyCity && (p.tests === null || p.tests.length)) {
    const r = spawnSync('npx', ['vitest', 'run', ...(p.tests ?? [])], { cwd: ROOT, stdio: 'inherit' })
    ok = r.status === 0
  }
  if (!onlyTest && p.cities.length) ok = (await runCities(p.cities)) && ok
  process.exit(ok ? 0 : 1)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main()
