import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Ajan dosyalarının tazeliği (19 Aralık 2026). CLAUDE.md, `.claude/rules`, skill'ler, ajanlar ve komutlar koda dosya
 * yoluyla atıf yapar; dosya taşınınca ya da silinince kural sessizce eskir ve ajan var olmayan yere bakar. Kural
 * dosyasının `paths:` kalıbı hiçbir dosyayı yakalamazsa kural hiç yüklenmez. Bu test ikisini kırmızıya çevirir.
 * Ayrıca uzun oturum kurulumunun (deny listesi, Stop kancası, salt okur ajanlar) sessizce gevşemesini yakalar.
 */
const ROOT = path.resolve(__dirname, '..')
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8')
const md = (dir: string) =>
  existsSync(path.join(ROOT, dir)) ? readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.md')).map((f) => `${dir}/${f}`) : []

const skillDirs = readdirSync(path.join(ROOT, '.claude/skills')).filter((d) => existsSync(path.join(ROOT, '.claude/skills', d, 'SKILL.md')))
const skills = skillDirs.map((d) => `.claude/skills/${d}/SKILL.md`)
const rules = md('.claude/rules')
const agents = md('.claude/agents')
const commands = md('.claude/commands')
const docs = ['CLAUDE.md', 'AGENTS.md', 'REVIEW.md', '.claude/proje-haritasi.md', '.claude/memory/MEMORY.md', ...rules, ...skills, ...agents, ...commands]

/** YAML ön bilgisinin düz `anahtar: değer` satırları (bu depodaki ön bilgiler tek düzeyli; `paths:` listesi ayrıca okunur). */
function front(text: string): Record<string, string> {
  const m = text.match(/^---\n([\s\S]*?)\n---/)
  if (!m) return {}
  const out: Record<string, string> = {}
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z-]+):\s*(.*)$/)
    if (kv) out[kv[1]] = kv[2].replace(/^["']|["']$/g, '')
  }
  return out
}

/** Ters tırnak içindeki depo yolları: bilinen kök dizinle başlayan, joker ya da yer tutucu taşımayanlar. */
function referencedPaths(text: string): string[] {
  const roots = /^(app|components|lib|game|tests|scripts|public|docs|drizzle|assets|ios|\.claude|\.github)\//
  const out = new Set<string>()
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    for (let ref of m[1].split(/\s+/)) {
      ref = ref.replace(/^\.\//, '').replace(/^["'(]+/, '').replace(/[),.;:'"]+$/, '')
      if (!roots.test(ref) || /[*{}<>|$]|\.\.\./.test(ref)) continue
      out.add(ref.replace(/[:#].*$/, '').replace(/\/$/, ''))
    }
  }
  return [...out]
}

function listFiles(dir = '.', acc: string[] = []): string[] {
  for (const name of readdirSync(path.join(ROOT, dir))) {
    if (['node_modules', '.next', '.git', 'Pods', 'DerivedData'].includes(name)) continue
    const rel = dir === '.' ? name : `${dir}/${name}`
    if (statSync(path.join(ROOT, rel)).isDirectory()) listFiles(rel, acc)
    else acc.push(rel)
  }
  return acc
}

/** `paths:` kalıbı → RegExp (`**`, `*`, `{a,b}`). */
function globToRegExp(glob: string): RegExp {
  let re = ''
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i]
    if (ch === '*' && glob[i + 1] === '*') {
      re += '.*'
      i++
      if (glob[i + 1] === '/') i++
    } else if (ch === '*') re += '[^/]*'
    else if (ch === '{') {
      const end = glob.indexOf('}', i)
      re += `(${glob.slice(i + 1, end).split(',').join('|')})`
      i = end
    } else re += ch.replace(/[.+?^$()|[\]\\]/g, '\\$&')
  }
  return new RegExp(`^${re}$`)
}

describe('ajan dosyaları', () => {
  it('CLAUDE.md 200 satırı geçmez (her oturumda yüklenir; uzadıkça uyum düşer)', () => {
    const n = read('CLAUDE.md').trimEnd().split('\n').length
    expect(n, `CLAUDE.md ${n} satır: dizine özgü kuralı .claude/rules'a, prosedürü skill'e taşı`).toBeLessThanOrEqual(200)
  })

  it.each(docs)('%s: atıf yapılan her depo yolu var', (doc) => {
    const base = path.dirname(doc)
    const missing = referencedPaths(read(doc)).filter((ref) => !existsSync(path.join(ROOT, ref)) && !existsSync(path.join(ROOT, base, ref)))
    expect(missing, `${doc} var olmayan yollara atıf yapıyor`).toEqual([])
  })

  it.each(skillDirs)('skill %s: ad klasörle aynı, açıklama var, 500 satırın altında', (dir) => {
    const text = read(`.claude/skills/${dir}/SKILL.md`)
    const f = front(text)
    expect(f.name).toBe(dir)
    expect((f.description ?? '').length, 'açıklama skill\'in seçilmesini sağlar; tetik ifadeleri yaz').toBeGreaterThan(60)
    expect(text.split('\n').length).toBeLessThan(500)
  })

  it.each(skillDirs.filter((d) => d !== 'reference-to-game'))('skill %s: "Bitti" tanımı taşır', (dir) => {
    expect(read(`.claude/skills/${dir}/SKILL.md`)).toMatch(/^## Bitti/m)
  })

  it('her kural dosyasının paths: kalıpları en az bir dosyayı yakalar', () => {
    const files = listFiles()
    const dead: string[] = []
    for (const rule of rules) {
      const block = read(rule).match(/^---\n([\s\S]*?)\n---/)?.[1] ?? ''
      const globs = [...block.matchAll(/^\s+-\s+"?([^"\n]+)"?$/gm)].map((m) => m[1])
      expect(globs.length, `${rule}: paths: yok, kural her oturumda yüklenir`).toBeGreaterThan(0)
      for (const g of globs) if (!files.some((f) => globToRegExp(g).test(f))) dead.push(`${rule}: ${g}`)
    }
    expect(dead, 'hiçbir dosyayı yakalamayan kalıp: dosya taşındıysa kalıbı güncelle').toEqual([])
  })

  it.each(agents)('%s: ad, tetikli açıklama ve araç listesi var', (file) => {
    const f = front(read(file))
    expect(f.name).toBe(path.basename(file, '.md'))
    expect((f.description ?? '').length).toBeGreaterThan(60)
    expect(f.tools, 'açık araç listesi: rol yalnız işinin aracını alır').toBeTruthy()
  })

  it('salt okur ajanlar (doğrulayıcı, kod inceleyici) dosya yazamaz', () => {
    for (const name of ['verifier', 'kod-inceleyici']) {
      const tools = front(read(`.claude/agents/${name}.md`)).tools ?? ''
      expect(tools, `${name} kendi bulduğunu düzeltirse inceleme bağımsızlığını yitirir`).not.toMatch(/\b(Edit|Write|NotebookEdit)\b/)
    }
  })

  it.each(commands)('%s: açıklama taşır', (file) => {
    expect((front(read(file)).description ?? '').length).toBeGreaterThan(20)
  })

  it('CLAUDE.md görev tablosundaki her /yetenek bir skill ya da komut', () => {
    const names = new Set([...skillDirs, ...commands.map((c) => path.basename(c, '.md'))])
    const used = [...read('CLAUDE.md').matchAll(/`\/([a-z-]+)[ `]/g)].map((m) => m[1]).filter((n) => !['code-review'].includes(n))
    expect(used.filter((n) => !names.has(n))).toEqual([])
  })
})

describe('uzun oturum kurulumu', () => {
  const settings = JSON.parse(read('.claude/settings.json')) as {
    permissions: { deny: string[]; ask: string[] }
    hooks: { Stop: Array<{ hooks: Array<{ command: string; timeout?: number }> }> }
  }

  it('geri alınamayan komutlar deny listesinde (auto modda tek fren budur)', () => {
    for (const rule of ['Bash(git reset --hard*)', 'Bash(git clean *)', 'Bash(git restore *)', 'Bash(git push --force*)', 'Bash(gh pr merge *)', 'Bash(drizzle-kit push*)', 'Read(.env.local)']) {
      expect(settings.permissions.deny).toContain(rule)
    }
  })

  it('denetimi yapan dosyaların düzenlenmesi onay ister', () => {
    for (const rule of ['Edit(.claude/hooks/**)', 'Edit(.claude/settings*.json)', 'Edit(scripts/check.sh)']) {
      expect(settings.permissions.ask).toContain(rule)
    }
  })

  it('Stop kancası kayıtlı, var olan betiği çağırır ve 10 dakikayla sınırlı', () => {
    const hook = settings.hooks.Stop.flatMap((h) => h.hooks).find((h) => h.command.includes('on-stop.sh'))
    expect(hook).toBeTruthy()
    expect(hook!.timeout).toBeLessThanOrEqual(600)
    expect(existsSync(path.join(ROOT, '.claude/hooks/on-stop.sh'))).toBe(true)
    expect(existsSync(path.join(ROOT, 'scripts/check.sh'))).toBe(true)
  })

  it('AGENTS.md CLAUDE.md\'ye, REVIEW.md\'ye ve check.sh\'e yönlendirir', () => {
    const a = read('AGENTS.md')
    for (const s of ['CLAUDE.md', 'REVIEW.md', 'scripts/check.sh']) expect(a).toContain(s)
  })
})
