/**
 * Değişene göre doğrulama (14 Aralık 2026, kullanıcı: "ilerde sadece dokunduğu yerlerin testlerini koştursun"): değişen dosyalardan
 * hangi vitest dosyalarının ve hangi şehirlerin etkilendiğini bulur, yalnız onları koşar. Yerelde ve CI'da aynı kural.
 *
 *   npx tsx scripts/changed.ts                 planı yazar, etkilenen testleri ve şehirleri koşar (npm run test:degisen)
 *   npx tsx scripts/changed.ts --plan          yalnız planı yazar, hiçbir şey koşmaz
 *   npx tsx scripts/changed.ts --test          yalnız testler (CI) · --sehir yalnız şehirler (verify-levels, verify-respawn, bossbot)
 *   npx tsx scripts/changed.ts --taban <ref>   karşılaştırma tabanı (varsayılan: origin/main ile ortak ata)
 *   npx tsx scripts/changed.ts --hepsi         bütün testler, bütün şehirler (motor değişikliğinde yayın öncesi, ya da elle)
 *
 * Değişen dosyalar: tabandan bu yana commit'ler + commit'lenmemiş değişiklikler + izlenmeyen yeni dosyalar.
 * Test seçimi import çizgesiyle: bir test, değişen dosyayı **doğrudan** içe aktarıyorsa (`@/…`, göreli yol, `import()`, `require`;
 * `tests/` altındaki yardımcıları üstünden de) ya da kaynağında o yolu dize olarak okuyorsa (`readFileSync('game/render.ts')`,
 * `../drizzle`) koşar. Dolaylı zincir izlenmez (15 Aralık 2026, kullanıcı: "sadece ilgili tutarlı testleri koşsun, gereksiz test
 * koşmasın"): `sim.ts` değişince 37 değil 12 test koşar. Şehir verisi (`cities/`, `finales/`, `stories/`) yalnız `DATA_TESTS`'i koşar.
 * Yapılandırma (package.json, kilit dosyası, tsconfig, vitest ayarı, CI, bu seçici) değişirse bütün testler koşar.
 * Şehir seçimi `ci-cities.ts` ile aynı: şehir dosyası değişen şehir + motor değiştiyse nöbetçiler; her birinde bölüm çözücüsü,
 * yeniden doğuş ve boss botu (dört bot) koşar.
 * Makine payı: vitest `--maxWorkers` ve şehir adımları boştaki çekirdek kadar (`JOBS` ile sabitlenir, `scripts/runner.ts`).
 * Motor ya da parkur üretici değişince önümüzdeki 8 günün Günün Parkurları da çözücüyle koşar (`scripts/daily-parts.ts --gun`).
 * Yavaş test muhafızı: çözücü testi olmayan tek bir test 5 sn'yi (yükle ölçeklenir) aşarsa koşu düşer (`scripts/slow-test.ts`).
 */
import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { defaultJobs, mark, runJobs, type Job } from './runner'
import { guard } from './slow-test'

const ROOT = fileURLToPath(new URL('..', import.meta.url))

/** her defterden bölüm çözücüsü kısa süren (≤ 20 sn) şehirler: motor değişikliği her kitapta en az bir kez oynanır. Şehir büyüyüp
 * yavaşlarsa değiştir (21 Aralık 2026: İstanbul, Edirne, Atina, Meksiko dakikalar sürüyordu); süreyi `time … verify-levels.ts <id>` söyler */
export const SENTINELS = ['sinop', 'bursa', 'roma', 'rio', 'seul']
/** bunlar değişirse fizik, boss ya da çözücü bütün şehirleri etkiler (heroMoves, heroTurn yalnız çizimdir: çözücüye girmez) */
export const ENGINE = [
  /^game\/(sim|boss|levels|types|features|extensions|assists|challenges|medals)\.ts$/,
  /^scripts\/(verify-levels|verify-respawn|bossbot|verify-chase|solver[^/]*)\.ts$/,
  /^scripts\/lib\//,
]
/** bunlar değişirse bütün testler koşar: test ortamının ve seçicinin kendisi */
const WHOLE = [/^package(-lock)?\.json$/, /^tsconfig\.json$/, /^vitest\.config\.[cm]?[jt]s$/, /^scripts\/degisen\.ts$/, /^\.github\/workflows\//]
/** Günün Parkurları: üretici ya da parça havuzu değişince (motorla birlikte de) önümüzdeki günlerin haritaları çözücüyle denenir */
export const DAILY = /^(game\/gunlukPar(kur|calar)|scripts\/gunluk-parca)\.ts$/
/** denenecek gün sayısı (günde üç harita; ~3 sn/gün) */
const DAILY_DAYS = 8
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
export function citiesFor(files: string[], ids: string[], dataOnly: ReadonlySet<string> = new Set()): string[] {
  const picked = new Set<string>()
  for (const f of files) {
    const m = f.match(/^game\/(cities|finales|stories)\/([a-z]+)\.ts$/)
    if (m && ids.includes(m[2])) picked.add(m[2])
  }
  if (files.some((f) => ENGINE.some((re) => re.test(f)) && !dataOnly.has(f))) for (const s of SENTINELS) if (ids.includes(s)) picked.add(s)
  return [...picked]
}

/** değişen şehirlerin kimlikleri: `game/cities|finales|stories/<id>.ts` dosyası değişenler (listede olmasa da: yeni şehir) */
export const cityIdsOf = (files: string[]) =>
  [...new Set(files.flatMap((f) => f.match(/^game\/(?:cities|finales|stories)\/([a-z]+)\.ts$/)?.[1] ?? []))].filter((id) => id !== 'index' && id !== 'types')

/**
 * Kayıt dosyası farkı yalnız şehir verisi mi (18 Aralık 2026, kullanıcı: "şehir eklemek ve testler hızlı olsun"): yeni şehir
 * `levels.ts`, `boss.ts`, `types.ts`, `features.ts`, `medals.ts`, `art.ts`... gibi **motor sayılan** kayıt dosyalarına satır ekler;
 * bu fizik değişikliği değildir ama dosya adı yüzünden bütün testleri ve nöbetçi şehirleri çalıştırırdı. `git diff -U0` çıktısının
 * her parçası (hunk) ya yalnız değişen şehrin kimliğini anan satırlardan oluşuyorsa ya da kaynakta o şehrin kendi bloğunun
 * (`id: 'x'` ile açılan nesne, `x: {` / `x: [` ile açılan tablo girişi) içine düşüyorsa şehir verisidir. Tek satır dışarıda kalırsa
 * dosya motor sayılır (güvenli yön).
 */
export function cityDataOnly(diff: string, source: string, ids: string[]): boolean {
  if (!ids.length) return false
  const mention = new RegExp(`(?<![a-z])(?:${ids.join('|')})`, 'i')
  const src = source.split('\n')
  const indent = (l: string) => l.length - l.trimStart().length
  const closes = (l: string) => /^[}\])]/.test(l.trim())
  const blocks: [number, number][] = []
  for (let i = 0; i < src.length; i++) {
    const t = src[i].trim()
    const a = t.match(/^id:\s*'([a-z]+)'/)
    const b = t.match(/^'?([a-z]+)'?:\s*[[{(]$/)
    let open = -1
    if (a && ids.includes(a[1])) {
      open = i - 1
      while (open >= 0 && (src[open].trim() === '' || indent(src[open]) >= indent(src[i]))) open--
    } else if (b && ids.includes(b[1])) open = i
    if (open < 0) continue
    let k = open + 1
    while (k < src.length && !(indent(src[k]) === indent(src[open]) && closes(src[k]))) k++
    if (k < src.length) blocks.push([open + 1, k + 1])
  }
  // parçanın bütün satırları (bitişik iki şehir bloğuna yayılabilir) değişen şehirlerin bloklarının birleşimine düşmeli
  const covered = new Set<number>()
  for (const [x, y] of blocks) for (let l = x; l <= y; l++) covered.add(l)
  const inBlock = (from: number, n: number) => Array.from({ length: Math.max(n, 1) }, (_, i) => from + i).every((l) => covered.has(l))
  let hunks = 0
  let ok = true
  let cur: { from: number; n: number; mentions: boolean; plus: number; minus: number; minusMention: boolean } | null = null
  // yerinde değişen satır (ör. `type CityKey = 'a' | 'b'` sonuna yeni kimlik): eski satır kimliği anmaz ama yeni satır anar
  const close = () => {
    if (!cur) return
    hunks++
    const inPlace = cur.minus > 0 && cur.minus <= cur.plus
    if (!(cur.mentions && (cur.minusMention || inPlace || cur.minus === 0)) && !inBlock(cur.from, cur.n)) ok = false
  }
  for (const line of diff.split('\n')) {
    const h = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/)
    if (h) {
      close()
      cur = { from: Number(h[1]), n: h[2] === undefined ? 1 : Number(h[2]), mentions: true, plus: 0, minus: 0, minusMention: true }
    } else if (cur && /^[+-]/.test(line) && !/^(\+\+\+|---)/.test(line)) {
      const body = line.slice(1)
      if (!body.trim()) continue
      if (line[0] === '+') {
        cur.plus++
        if (!mention.test(body)) cur.mentions = false
      } else {
        cur.minus++
        if (!mention.test(body)) cur.minusMention = false
      }
    }
  }
  close()
  return hunks > 0 && ok
}

/** değişen kod dosyalarından farkı yalnız yeni/değişen şehrin verisi olanlar (kayıt dosyaları) */
export function dataOnlyFiles(base: string, files: string[]): Set<string> {
  const ids = cityIdsOf(files)
  const out = new Set<string>()
  if (!ids.length) return out
  for (const f of files) {
    if (!CODE.test(f) || /^game\/(cities|finales|stories)\//.test(f) || /^(scripts|tests)\//.test(f) || !existsSync(join(ROOT, f))) continue
    let diff = ''
    try {
      diff = git('diff', '-U0', base, '--', f)
    } catch {
      continue
    }
    if (diff && cityDataOnly(diff, readFileSync(join(ROOT, f), 'utf8'), ids)) out.add(f)
  }
  return out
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

/** şehir verisi değişince koşan testler: her şehrin haritasını, metnini ve diyaloğunu dolaşanlar, şehir başına kısa tabloları (sürüm notu, şehir bilgisi, bayrak ve boss sözü, madalya) denetleyenler */
export const DATA_TESTS = ['tests/sim.test.ts', 'tests/story.test.ts', 'tests/checkText.test.ts', 'tests/books.test.ts', 'tests/courses.test.ts', 'tests/cityChanges.test.ts', 'tests/cityFacts.test.ts', 'tests/messageLane.test.ts', 'tests/bossMemory.test.ts', 'tests/antiCheat.test.ts']
const DATA = /^game\/(cities|finales|stories)\//

/** Değişen dosyalara göre koşacak testler. deps: testin doğrudan okuduğu dosyalar (kendisi ve tests/ yardımcıları dahil) */
export function pickTests(graph: Map<string, { deps: Set<string>; paths: string[] }>, touched: string[], dataChanged = touched.some((f) => DATA.test(f))): string[] {
  return [...graph]
    .filter(([t, g]) => (dataChanged && DATA_TESTS.includes(t)) || touched.some((f) => g.deps.has(f) || g.paths.some((p) => f === p || f.startsWith(p + '/'))))
    .map(([t]) => t)
    .sort()
}

/** test dosyası → doğrudan okuduğu yerel dosyalar (tests/ yardımcılarının okudukları dahil) ve kaynağında dize olarak geçen yollar */
/** Testin fs ile okuduğu yollar ('game/render.ts', '../drizzle', '.claude/rules', 'CLAUDE.md'): bu dizeler değişince test koşar.
 * `.claude` ve kök belgeler 19 Aralık 2026'da eklendi: ajan dosyalarını denetleyen test belge değişince de seçilsin. */
export const PATH_LITERAL = /['"`](?:\.\.\/)?((?:game|lib|components|app|scripts|drizzle|public|\.claude|(?:CLAUDE|AGENTS|REVIEW)\.md)(?:\/[\w.\-/]*)?)['"`]/g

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
      for (const m of src.get(d)!.matchAll(PATH_LITERAL)) paths.push(m[1].replace(/\/$/, ''))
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
  /** Günün Parkurları denensin mi */
  daily: boolean
  why: string
}

export function plan(base: string, all: boolean, ids: string[]): Plan {
  const files = changedFiles(base)
  if (all) return { base, files, tests: null, cities: ids, daily: true, why: '--hepsi' }
  const data = dataOnlyFiles(base, files)
  const cities = citiesFor(files, ids, data)
  const whole = files.find((f) => WHOLE.some((re) => re.test(f)))
  const engine = files.some((f) => ENGINE.some((re) => re.test(f)) && !data.has(f))
  const daily = engine || files.some((f) => DAILY.test(f))
  if (whole) return { base, files, tests: null, cities, daily, why: `${whole} değişti: bütün testler` }
  const graph = testDeps()
  // kayıt dosyalarının yalnız şehir verisi olan farkları şehir verisi sayılır: o dosyayı içe aktaran her test değil, DATA_TESTS koşar
  const touched = files.filter((f) => (CODE.test(f) || f.startsWith('drizzle/') || f.startsWith('public/')) && !data.has(f))
  const tests = pickTests(graph, touched, files.some((f) => DATA.test(f)) || data.size > 0)
  const why = engine ? 'motor değişti: nöbetçi şehirler de' : data.size ? `şehir verisi: ${data.size} kayıt dosyasının farkı yalnız şehre ait (motor değişmedi)` : 'import çizgesi'
  return { base, files, tests, cities, daily, why }
}

async function runCities(cities: string[], daily: boolean, workers: number): Promise<boolean> {
  const out = mkdtempSync(join(tmpdir(), 'seksek-degisen-'))
  console.log(`\nşehirler (${cities.length}): ${cities.join(' ')} · günlükler ${out}`)
  // iş birimi (şehir, adım) çifti; süreç sayısı makinenin boş çekirdeğinden, yük kapısı ve süre sınırı scripts/runner.ts'te
  const STEPS = [['verify-levels', 'bölüm'], ['verify-respawn', 'doğuş'], ['bossbot', 'boss']] as const
  const jobs: Job[] = cities.flatMap((c) => STEPS.map(([script, label]) => ({ group: c, label, script, args: [c] })))
  if (daily) {
    const today = new Date().toISOString().slice(0, 10)
    for (let i = 0; i < 4; i++) jobs.push({ group: 'gunluk', label: `parkur ${i + 1}/4`, script: 'daily-parts', args: ['--gun', today, `--n=${DAILY_DAYS}`, `--pay=${i}/4`] })
  }
  const res = await runJobs(jobs, {
    jobs: workers,
    timeoutSec: Number(process.env.ADIM_SURE ?? 1200),
    onDone: (r) => {
      writeFileSync(join(out, `${r.group}.${r.label.replace('/', '-')}.log`), r.log)
      console.log(`${mark(r.status)} ${r.group} · ${r.label} (${r.sec.toFixed(0)} sn)`)
      if (r.status !== 'ok') console.log(r.log.split('\n').slice(-30).join('\n'))
    },
  })
  return res.every((r) => r.status === 'ok')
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
  if (!onlyTest) console.log(`şehirler: ${p.cities.length ? p.cities.join(' ') : 'yok'}${p.daily ? ` · Günün Parkurları (${DAILY_DAYS} gün)` : ''}`)
  if (flag('--plan')) return
  // testlerin kendi yükü dinmeden ölçülürse şehirler tek işe düşer: sayı baştan, makine boşken alınır (aşırı yükte koşucu yine bekler)
  const jobs = defaultJobs()
  let ok = true
  if (!onlyCity && (p.tests === null || p.tests.length)) {
    // worker count follows the machine's free cores; the JSON report feeds the slow test guard (scripts/slow-test.ts)
    const report = join(mkdtempSync(join(tmpdir(), 'seksek-vitest-')), 'rapor.json')
    const r = spawnSync('npx', ['vitest', 'run', `--maxWorkers=${jobs}`, '--reporter=default', '--reporter=json', `--outputFile.json=${report}`, ...(p.tests ?? [])], {
      cwd: ROOT,
      stdio: 'inherit',
    })
    ok = r.status === 0
    ok = guard(report, ROOT) && ok
  }
  if (!onlyTest && (p.cities.length || p.daily)) ok = (await runCities(p.cities, p.daily, jobs)) && ok
  process.exit(ok ? 0 : 1)
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) void main()
