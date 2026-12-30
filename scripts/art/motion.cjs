/**
 * Hareket şeridi: gerçek `World` (1/120 sn) ve gerçek `Renderer` (heroAnim) ile bir hareketi oynatır, oyuncuyu kare kare
 * yan yana dizer. "Dönüş kâğıt gibi mi, poz sıçrıyor mu, ışık yer değiştiriyor mu" sorusunun cevabı bu şerittir: sunucu,
 * tarayıcı zamanlaması ve kare atlaması karışmaz, aynı kod hep aynı şeridi verir.
 *
 *   node scripts/art/motion.cjs [çıktı.png] [--kim=lina,memo] [--ne=donus,yavas,dur,zipla] [--sehir=istanbul] [--boy=230] [--kit={"head":"kasket"}]
 *
 * ne: baca (iki duvar arasında üst üste zıplama) · duvar (tek duvarda tırmanış) · donus (tam koşuda sağdan sola) · hizli (art arda sağ sol) · yavas (dururken dönüş) · dur (koş, bırak, bekle) · zipla (zıpla, in) · dash
 *     halat (tutun, tırman, bırak) · yuzme (kulaç, durma, yükselme)
 *     ters (yerçekimi döner: takla, tavanda koşu, geri) · kucuk (küçülür, büyür)
 *     canli (boss ya da düşman dönüşü: --kim=istanbul,rize,ram,hedgehog; şehir kimliği boss'u, tür adı düşmanı seçer)
 *     hamle (boss hamleleri: her satır bir hamle, gerçek `updateBoss` ile işaret → saldırı → yorgunluk → vuruş; --kim=roma,taipei [--hamle=crush,pull];
 *     arenayı kullanan hamleler (skip, shadow, snare, rally, swipe, summon) dokuz geniş karede, zemin işaretleri ve cevabı oynayan yolcuyla çizilir)
 *     kos (tam koşuda bir adım çevrimi) · yuru (şehir insanının ve sahnenin yürüyüşü: gaitInto 0,45) · dans (her dans bir satır: --dans=ters,robot; ilk 8 vuruştan 14 an; ters:16 bütün döngü)
 *     set (Mağaza setleri, her set bir satır: yan, üç çeyrek, ön, arka, koşu, zıplama, dash, dans; --set=korsan,opera --kare=10; sahibi olan set kendi yolcusunda)
 *     arka (arkadan: her sırt eşyası, her saç başlıksız ve bereyle; --boy=150 --kare=14)
 *     suzul (süzülme ve kanat çırpışı)
 *     --kare=7: satırda kare sayısı (az kare, büyük boy)
 *     aci (yaw 0 → 1 → aynalı 0: bütün yolcularda göz, saç, şapka, çanta denetimi)
 */
const { chromium } = require('playwright')
const esbuild = require('esbuild')
const path = require('path')
const fs = require('fs')
const os = require('os')

const root = path.join(__dirname, '..', '..')
const args = process.argv.slice(2)
const val = (f, d) => (args.find((a) => a.startsWith(`--${f}=`)) || `=${d}`).split('=')[1]
const out = args.find((a) => !a.startsWith('--')) || path.join(os.tmpdir(), 'seksek-hareket.png')
const who = val('kim', 'uktun,memo,lina').split(',')
const what = val('ne', 'donus,yavas,dur,zipla').split(',')

;(async () => {
  const DANCES = fs.readFileSync(path.join(root, 'game', 'dances.ts'), 'utf8').match(/DANCE_IDS = \[(.*?)\]/)[1].replace(/[' ]/g, '')
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-hareket-'))
  const g = (f) => JSON.stringify(path.join(root, 'game', f))
  fs.writeFileSync(path.join(dir, 'entry.ts'), `export { Renderer } from ${g('render')}\nexport { World, ROPE, SWIM } from ${g('sim')}\nexport { ALL_LEVELS } from ${g('levels')}\nexport { danceInto, danceYaw, newFront } from ${g('dances')}\nexport { emptyInput } from ${g('types')}\nexport { CHARACTERS } from ${g('characters')}\nexport { drawBoss } from ${g('bossDraw')}\nexport { BOSSES, makeBoss, updateBoss, touchBoss, bossCues, bossShadow, skipRope, bounceOrb, kickMinion } from ${g('boss')}\nexport { drawBossAura, drawBossCues, drawBossShots } from ${g('bossFx')}\nexport { drawEnemy } from ${g('enemyDraw')}\nexport { facingOf, TURN_SEC } from ${g('facing')}\nexport { drawHeroRear } from ${g('heroTurn')}\nexport { drawHero, POSES, newPose, copyPose, gaitInto, soarInto, LOOKS } from ${g('heroDraw')}\nexport { NO_KIT, ACCESSORIES } from ${g('accessories')}\nexport { HAIR_STYLES } from ${g('looks')}\nexport { OUTFIT_SETS } from ${g('sets')}\n`)
  await esbuild.build({ entryPoints: [path.join(dir, 'entry.ts')], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'error', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"' } })
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><body style="margin:0;background:#4a5a70"><canvas id="c"></canvas><script src="s.js"></script>')
  const b = await chromium.launch()
  const pg = await b.newPage()
  pg.on('console', (m) => m.text().startsWith('YANDI') && console.log(m.text()))
  pg.on('pageerror', (e) => console.log('HATA', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  const info = await pg.evaluate(
    ({ who, what, city, size, kit, moves, cols }) => {
      // girdi: kare numarasına göre; `from` ile `to` arası her `every`. kare şeride girer
      const MOVES = {
        donus: { from: 70, to: 84, every: 1, inp: (f) => ({ right: f < 70, left: f >= 70 }) },
        // iki elin parmağı art arda sağ sol: 9 karede bir yön değişir (27 Aralık 2026: kollar her seferinde savruluyordu)
        hizli: { from: 60, to: 88, every: 2, inp: (f) => ({ right: f < 30 || Math.floor((f - 30) / 9) % 2 === 1, left: f >= 30 && Math.floor((f - 30) / 9) % 2 === 0 }) },
        yavas: { from: 60, to: 74, every: 1, inp: (f) => ({ left: f >= 60 }) },
        dur: { from: 58, to: 114, every: 4, inp: (f) => ({ right: f < 60 }) },
        zipla: { from: 58, to: 114, every: 4, inp: (f) => ({ right: true, jump: f >= 58 && f < 80, jumpPressed: f === 58 }) },
        // yan yana iki duvar (3 karo ara): zıplama tuşuna üst üste basılır; duvarlar şeritte görünür, karakter bacadaki yerinde
        baca: { from: 34, to: 62, every: 4, inp: (f) => ({ jump: true, jumpPressed: f >= 6 && (f - 6) % 14 === 0 }), solid: (dx) => dx <= -2 || dx >= 2 },
        // tek duvarda tırmanış: duvara basılı, üst üste zıplama
        duvar: { from: 34, to: 62, every: 4, inp: (f) => ({ right: true, jump: true, jumpPressed: f >= 6 && (f - 6) % 16 === 0 }), solid: (dx) => dx >= 2 },
        kos: { from: 80, to: 80 + 28, every: Math.round(28 / cols), inp: () => ({ right: true }) },
        dash: { from: 58, to: 86, every: 2, inp: (f) => ({ right: true, dashPressed: f === 60 }) },
        // tutunma ve su: halata zıpla, tırman, bırak · suya gir, kulaç at, dur
        halat: { from: 4, to: 100, every: 7, inp: (f) => ({ up: f > 3 && f < 70, right: f >= 70, jump: f >= 70 && f < 84, jumpPressed: f === 70 }), at: (dx, dy) => (dx === 0 && dy > 0 && dy < 12 ? S.ROPE : 0) },
        yuzme: { from: 4, to: 114, every: 8, inp: (f) => ({ right: f < 80, up: f > 60 && f < 80 }), at: (dx, dy) => (dy > -9 && dy < 5 ? S.SWIM : 0) },
        // hâller: yerçekimi döner (havada takla, tavanda baş aşağı koşu, geri dönüş) ve küçülüp büyüme
        ters: { from: 58, to: 142, every: 3, inp: () => ({ right: true }), roof: 5, on: (f, w) => { if (f === 60 || f === 112) { w.player.inv = !w.player.inv; w.player.grounded = false } } },
        kucuk: { from: 58, to: 114, every: 4, inp: (f) => ({ right: f < 64 || f > 78 }), on: (f, w) => { if (f === 60 || f === 92) w.resize(w.player, f === 60) } },
      }
      const lv = S.ALL_LEVELS.find((l) => l.id === city)
      const cell = size * (what.some((w) => w.startsWith('dans')) ? 1.05 : 0.92), W = cols * cell
      const cv = document.getElementById('c')
      cv.width = W
      // sahneli hamle: çizilecek kareler [durum, hamle içi sayaç (n; null: fark etmez), o durumda geçen sn] ve oyuncunun cevabı (dir, zıpla, dash)
      const SCENE = {
        skip: { at: [['warn', 0, 0.3], ['warn', 0, 0.95], ['attack', 0, 0.45], ['attack', 0, 0.74], ['attack', 1, 0.02], ['attack', 1, 0.5], ['tired', null, 0.1], ['tired', null, 0.9], ['hurt', null, 0.1]], x: 250, act: (b) => ({ dir: 0, jump: (S.skipRope(b)?.next ?? 9) < 0.27 }) },
        // savurma, kademe 3: iki vuruştan çekilir, son vuruşun dalgasını atlar
        swipe: { tier: 3, x: 130, at: [['warn', 0, 0.2], ['warn', 0, 0.8], ['attack', 1, 0.08], ['warn', 1, 0.4], ['attack', 2, 0.08], ['warn', 2, 0.5], ['attack', 3, 0.05], ['attack', 3, 0.17], ['tired', null, 0.5]], act: (b, p, m, host) => {
          const w = host.projectiles.find((q) => q.kind === 'wave')
          return { dir: p.x > 4 && b.state === 'warn' ? -1 : 0, jump: !!w && Math.abs(w.x - p.x) < 50 }
        } },
        // yürüyüş: gelen ilk yaratığa basar, boss'a fırlatır
        summon: { x: 90, at: [['warn', null, 0.3], ['warn', null, 0.6], ['attack', null, 0.05], ['attack', null, 0.3], ['tired', null, 0.04], ['tired', null, 0.4], ['tired', null, 1], ['hurt', null, 0.1]], act: (b, p, m, host) => {
          const q = host.projectiles.find((q) => q.kind === 'minion')
          if (q && p.vy > 0 && p.x < q.x + q.w && p.x + 12 > q.x && p.y + 14 > q.y - 2) { S.kickMinion(q, b, host); p.vy = -260 }
          return { dir: 0, jump: !!q && q.kind === 'minion' && Math.abs(q.x - p.x) < Math.abs(q.vx) * 0.52 && Math.sign(p.x - q.x) === Math.sign(q.vx) }
        } },
        shadow: { top: 200, at: [['warn', 0, 0.25], ['warn', 0, 0.9], ['attack', 0, 0.5], ['attack', 0, 1.3], ['attack', 0, 2], ['attack', 0, 2.8], ['tired', null, 0.12], ['tired', null, 0.9], ['hurt', null, 0.1]], x: 120, act: (b, p, m) => {
          if (p.x > 300) m.dir = -1
          if (p.x < 30) m.dir = 1
          const s = S.bossShadow(b)
          return b.state === 'tired' ? { dir: 0 } : { dir: (m.dir ??= 1), jump: !!s && b.state === 'attack' && Math.abs(s.x - p.x) < 60 && Math.sign(s.x - p.x) === m.dir }
        } },
        snare: { at: [['warn', 0, 0.3], ['warn', 0, 0.9], ['warn', 1, 0.2], ['warn', 1, 0.7], ['attack', 1, 0.25], ['attack', 1, 0.5], ['tired', null, 0.03], ['tired', null, 0.9], ['hurt', null, 0.1]], x: 128, act: (b) => ({ dir: b.n === 1 && b.state !== 'tired' && (b.state === 'attack' || b.timer < 0.45) ? 1 : 0 }) },
        rally: { at: [['warn', 0, 0.3], ['warn', 0, 0.75], ['attack', 1, 0.2], ['attack', 1, 0.5], ['attack', 1, 0.85], ['attack', 1, 1.02], ['tired', null, 0.1], ['tired', null, 0.9], ['hurt', null, 0.1]], x: 60, act: (b, p, m, host) => ({ dir: 0, dash: host.projectiles.some((q) => q.kind === 'orb' && Math.abs(q.x - p.x) < 34) }) },
      }
      const movesOf = (id) => (moves.length ? moves : [...S.BOSSES[id].moves, S.BOSSES[id].fury].filter(Boolean))
      cv.height = (what[0] === 'hamle' ? who.reduce((n, id) => n + movesOf(id).reduce((m, mv) => m + (SCENE[mv] ? 3 : 1), 0), 0) : what[0] === 'arka' ? who.length * (Math.ceil(S.ACCESSORIES.filter((a) => a.slot === 'back').length / cols) + Math.ceil((Object.keys(S.HAIR_STYLES).length * 2) / cols)) : who.length * what.length) * size * 1.25
      const c = cv.getContext('2d')
      c.fillStyle = '#6f7f92'
      c.fillRect(0, 0, cv.width, cv.height)
      let row = 0
      for (const id of who)
        for (const w of what) {
          if (w === 'aci') {
            const y = row++ * size * 1.25 + size * 1.14
            for (let i = 0; i < 13; i++) {
              const yaw = 1 - Math.abs(i - 6) / 6
              S.drawHero(c, id, S.POSES.idle, i * cell + cell / 2, y, size, i > 6, 0.4, { yaw, acc: { ...S.NO_KIT, ...kit } })
            }
            c.fillStyle = '#fff'
            c.font = '14px sans-serif'
            c.fillText(`${id} · yaw`, 8, y - size * 1.14 + 16)
            continue
          }
          if (w.startsWith('set:')) {
            const y = row++ * size * 1.25 + size * 1.14
            const st = S.OUTFIT_SETS.find((x) => x.id === w.slice(4))
            const acc = { ...S.NO_KIT, head: st.head ?? S.NO_KIT.head, face: st.face ?? S.NO_KIT.face, back: st.back ?? S.NO_KIT.back, look: st.look }
            const idle = S.POSES.idle
            const gait = (ph) => S.gaitInto(S.newPose(), ph, 1)
            const dance = (dn, t) => S.danceInto(S.copyPose(S.newPose(), idle), S.newFront(), dn, t)
            ;[[idle, 0], [idle, 0.42], [idle, 1], 'arka', [gait(0.05), 0.12], [gait(0.3), 0.12], [S.POSES.jump, 0.2], [S.POSES.dash, 0], [dance('ters', 0.26), 1], [dance('zeybek', 1), 1]].forEach((v, i) => {
              const x = i * cell + cell / 2
              if (v === 'arka') S.drawHeroRear(c, st.for ?? id, idle, x, y, size, 0.4, { acc })
              else S.drawHero(c, st.for ?? id, v[0], x, y, size, false, 0.4, { yaw: v[1], acc })
            })
            c.fillStyle = '#fff'
            c.font = '14px sans-serif'
            c.fillText(`${st.for ?? id} · ${st.id}`, 8, y - size * 1.14 + 16)
            continue
          }
          if (w === 'arka') {
            const backs = S.ACCESSORIES.filter((a) => a.slot === 'back').map((a) => ({ back: a.id }))
            const styles = Object.keys(S.HAIR_STYLES).flatMap((hs) => [{ look: { hs } }, { look: { hs }, head: 'bere' }])
            for (const list of [backs, styles])
              for (let at = 0; at < list.length; at += cols) {
                const y = row++ * size * 1.25 + size * 1.14
                list.slice(at, at + cols).forEach((k, i) => S.drawHeroRear(c, id, S.POSES.idle, i * cell + cell / 2, y, size, 0.4, { acc: { ...S.NO_KIT, ...k } }))
              }
            continue
          }
          if (w === 'yuru' || w === 'suzul' || w.startsWith('dans:')) {
            const y = row++ * size * 1.25 + size * 1.14
            c.fillStyle = '#4b5666'
            c.fillRect(6, y, W - 12, 3)
            for (let i = 0; i < cols; i++) {
              const pose = S.newPose()
              let opts = { yaw: 0, moving: true, flow: 0.4 }
              if (w === 'yuru') S.gaitInto(pose, i / cols, 0.45)
              else if (w === 'suzul') {
                S.copyPose(pose, S.POSES.apex)
                S.soarInto(pose, (i / cols) * Math.PI * 2, 1, 0.7, 0.8)
                opts = { yaw: 0.2, moving: true, flow: 1 }
              }
              else {
                S.copyPose(pose, S.POSES.idle)
                const [, dn, len8 = '8'] = w.split(':')
                const at = ((i / cols) * Number(len8) * 60) / 116
                S.danceInto(pose, S.newFront(), dn, at)
                opts = { yaw: S.danceYaw(dn, at), moving: false }
              }
              S.drawHero(c, id, pose, i * cell + cell / 2, y, size, false, i / 6, { ...opts, acc: { ...S.NO_KIT, ...kit } })
            }
            c.fillStyle = '#fff'
            c.font = '14px sans-serif'
            c.fillText(`${id} · ${w}`, 8, y - size * 1.14 + 16)
            continue
          }
          if (w === 'hamle') {
            // boss hamlesi: durum başına birkaç kare (işaret 3, saldırı 4, yorgunluk 3, vuruş 4); oyuncu 90 px sağda durur
            const AT = { warn: [0.05, 0.4, 0.7], attack: [0.03, 0.12, 0.3, 0.6], tired: [0.05, 0.4, 1.1], hurt: [0.02, 0.12, 0.3, 0.6] }
            for (const mv of movesOf(id)) {
              if (SCENE[mv]) {
                const { at, x: x0, act, top = 150, tier = 2 } = SCENE[mv]
                const wide = W / 3, tall = size * 1.25, L = 336, sc = Math.min(wide / L, tall / top)
                const boss = S.makeBoss({ ...S.BOSSES[id], moves: [mv], tier }, 210, 100, 0, L - S.BOSSES[id].w)
                const player = { x: x0, y: 86, w: 12, h: 14, vx: 0, vy: 0, dead: false, dashTime: 0 }
                const host = { player, projectiles: [], events: [] }
                const mem = {}
                let k = 0, key = '', since = 0, face = 1
                for (let f = 0; f < 120 * 20 && k < at.length; f++) {
                  const dt = 1 / 120
                  const a = act(boss, player, mem, host)
                  if (a.dir) face = a.dir
                  if (a.dash && player.dashTime <= 0 && !mem.dashed) { mem.dashed = true; player.dashTime = 0.14; face = 1 }
                  player.dashTime = Math.max(0, player.dashTime - dt)
                  player.vx = player.dashTime > 0 ? face * 285 : (a.dir ?? 0) * 100
                  if (a.jump && player.y >= 86) player.vy = -312
                  player.vy += 980 * dt
                  player.x = Math.min(L - 14, Math.max(2, player.x + player.vx * dt))
                  player.y = Math.min(86, player.y + player.vy * dt)
                  if (player.y >= 86) player.vy = Math.min(0, player.vy)
                  for (const q of host.projectiles) {
                    q.x += q.vx * dt
                    if (q.life !== undefined) q.life -= dt
                    if (q.kind === 'orb' && player.dashTime > 0 && q.x < player.x + 12 && q.x + q.w > player.x) S.bounceOrb(q, host)
                  }
                  host.projectiles = host.projectiles.filter((q) => (q.life ?? 1) > 0)
                  S.updateBoss(boss, host, dt)
                  const hit = S.touchBoss(boss, host)
                  if (hit === 'kill') console.log('YANDI', mv, boss.state, boss.n, f / 120)
                  const now = `${boss.state}:${boss.n}`
                  if (now !== key) { key = now; since = 0 } else since += dt
                  if (boss.state === 'tired' && since > 1.1) {
                    S.touchBoss(boss, { ...host, player: { ...player, x: boss.x + 4, y: boss.y - 10, vy: 120 }, prevFeet: boss.y })
                    continue
                  }
                  const [st, n, sec] = at[k]
                  if (boss.state !== st || (n !== null && boss.n !== n) || since < sec) continue
                  const ox = (k % 3) * wide, oy = (row + Math.floor(k / 3)) * tall
                  const t = f / 120
                  c.save()
                  c.beginPath()
                  c.rect(ox + 4, oy + 4, wide - 8, tall - 8)
                  c.clip()
                  c.fillStyle = '#a9b6bd'
                  c.fillRect(ox, oy, wide, tall)
                  const fy = oy + tall - 16
                  c.fillStyle = '#7a6248'
                  c.fillRect(ox, fy, wide, 20)
                  const cx = -ox / sc - (wide / sc - L) / 2, cy = 100 - fy / sc
                  if (st === 'warn' || (mv === 'snare' && st === 'attack')) S.drawBossCues(c, boss, S.bossCues(boss, host), cx, cy, sc, t)
                  S.drawBossAura(c, boss, cx, cy, sc, t, false)
                  S.drawBoss(c, id, boss, (boss.x + boss.w / 2 - cx) * sc, (boss.y + boss.h - cy) * sc, sc, t, true, false)
                  S.drawBossAura(c, boss, cx, cy, sc, t, true)
                  S.drawBossShots(c, host.projectiles, cx, cy, sc, t, id, '#e8a64a', false)
                  S.drawHero(c, 'uktun', player.y < 85 ? S.POSES.jump ?? S.POSES.idle : S.POSES.idle, (player.x + 6 - cx) * sc, (player.y + 14 - cy) * sc, 24 * sc, face < 0, t, { yaw: 0, acc: S.NO_KIT })
                  c.fillStyle = '#1e1626'
                  c.font = '13px sans-serif'
                  c.fillText(`${mv} · ${st} ${boss.n} · ${since.toFixed(2)} sn`, ox + 12, oy + 22)
                  c.restore()
                  k++
                }
                row += 3
                continue
              }
              const y = row++ * size * 1.25 + size * 1.14
              const def = { ...S.BOSSES[id], moves: [mv], tier: Math.max(2, S.BOSSES[id].tier) }
              const boss = S.makeBoss(def, 200, 100, 0, 400)
              const host = { player: { x: 290, y: 86, w: 12, h: 14, vx: 0, vy: 0, dead: false, dashTime: 0 }, projectiles: [], events: [] }
              let n = 0, at = '', since = 0, k = 0
              for (let f = 0; f < 120 * 16 && n < cols; f++) {
                S.updateBoss(boss, host, 1 / 120)
                if (boss.state !== at) { at = boss.state; since = 0; k = 0 } else since += 1 / 120
                if (at === 'tired' && since > 1.2) { S.touchBoss(boss, { ...host, player: { ...host.player, x: boss.x + 4, y: boss.y - 10, vy: 120 }, prevFeet: boss.y }) }
                const slot = { warn: 0, attack: 3, tired: 7, hurt: 10 }[at]
                // kısa süren evrenin karesi boş geçer: sütunlar satırlar arasında hizalı kalır
                if (slot === undefined || k >= AT[at].length || since < AT[at][k] || slot + k < n) continue
                n = slot + k
                const x = n * cell + cell / 2
                const sc = size / (boss.h * 1.9)
                c.fillStyle = '#4b5666'
                c.fillRect(n * cell + 6, y, cell - 12, 3)
                if (!boss.hidden) S.drawBoss(c, id, boss, x, y - Math.min((100 - boss.h - boss.y) * sc, size * 0.35), sc, f / 120, true, false)
                c.fillStyle = '#fff'
                c.font = '12px sans-serif'
                c.fillText(`${mv} ${at} ${since.toFixed(2)}`, n * cell + 8, y - size * 1.14 + 14)
                n++
                k++
              }
            }
            continue
          }
          if (w === 'canli') {
            // boss (şehir kimliği) ya da düşman (tür adı): soldan sağa dönüş, 60 karede bir şerit
            const y = row++ * size * 1.25 + size * 1.14
            const boss = S.BOSSES[id] ? S.makeBoss(S.BOSSES[id], 100, 100, 0, 400) : null
            const e = { kind: 'ground', state: 'idle', w: 12, h: 10, phase: 0.3, timer: 0 }
            const who = boss ?? e
            if (boss) boss.state = 'move'
            S.facingOf(who, -1, 0, 1)
            for (let i = 0; i < cols; i++) {
              const t = 1 + i / 60
              const f = S.facingOf(who, i < 1 ? -1 : 1, t, boss ? S.TURN_SEC.boss : S.TURN_SEC.enemy)
              const x = i * cell + cell / 2
              if (boss) S.drawBoss(c, id, Object.assign(boss, { dir: i < 1 ? -1 : 1 }), x, y, size / (boss.h * 1.7), t, true, false, f)
              else S.drawEnemy(c, id, e, x, y, size / 16, f.dir, t, false, 0, f.yaw)
            }
            continue
          }
          const m = MOVES[w]
          const world = new S.World(lv)
          world.enemies.length = 0
          world.turrets.length = 0
          // düz zemin: 60 sütunluk boş oda (harita ne olursa olsun aynı hareket)
          const R = new S.Renderer(document.createElement('canvas'), 'rich')
          R.character = S.CHARACTERS[id] ?? R.character
          R.world = world
          R.accessory = { ...S.NO_KIT, ...kit }
          const y0 = Math.floor((world.player.y + world.player.h) / 16 + 0.01)
          const x0 = Math.floor((world.player.x + world.player.w / 2) / 16)
          world.tile = (x, y) => (y >= y0 || (m.roof && y < y0 - m.roof) || (m.solid && m.solid(x - x0)) ? (m.at?.(x - x0, y0 - y) || 1) : m.at?.(x - x0, y0 - y) || 0)
          const y = row * size * 1.25
          let n = 0
          for (let f = 0; f < m.to; f++) {
            const inp = { ...S.emptyInput(), ...m.inp(f) }
            m.on?.(f, world)
            world.step(1 / 120, inp)
            world.step(1 / 120, { ...inp, jumpPressed: false, dashPressed: false })
            R.t += 1 / 60
            R.frameDt = 1 / 60
            const p = world.player
            const a = R.heroAnim(p, true)
            if (f < m.from || (f - m.from) % m.every || n >= (m.solid ? cols / 2 : cols)) continue
            R.scale = size / 31 / 1.25
            const h = { look: id, pose: a.pose, x: 0, y: 0, flip: a.flip, alpha: 1, ghost: false, moving: a.moving, sx: a.kx, sy: a.ky, rot: a.rot, pivot: a.pivot, flow: a.flow, acc: R.accessory, rim: 'light', yaw: a.yaw, chain: a.chain, size: a.size, turn: a.turn, axis: a.axis }
            const t = document.createElement('canvas')
            const oy = R.paintHero(h, t)
            if (m.solid) {
              // duvarlı sahne iki hücre genişliktedir; karakter duvarların arasındaki gerçek yerinde durur
              const k = R.scale
              const mid = (n * 2 + 1) * cell
              c.fillStyle = '#4b5666'
              if (m.solid(-2)) c.fillRect(mid - 30 * k, y, 6 * k, size * 1.2)
              c.fillRect(mid + 24 * k, y, 6 * k, size * 1.2)
              c.drawImage(t, mid + (p.x + p.w / 2 + a.dx - (x0 * 16 + 8)) * k - t.width / 2, y + size * 1.14 - oy + a.dy * k)
              n++
              continue
            }
            const lift = Math.min(0, (p.y + p.h - y0 * 16) * R.scale) * 0.35
            c.fillStyle = '#4b5666'
            c.fillRect(n * cell + 6, y + size * 1.14, cell - 12, 3)
            c.drawImage(t, n * cell + cell / 2 - t.width / 2 + a.dx * R.scale, y + size * 1.14 - oy + lift + a.dy * R.scale)
            n++
          }
          c.fillStyle = '#fff'
          c.font = '14px sans-serif'
          c.fillText(`${id} · ${w}`, 8, y + 16)
          row++
        }
      return { W: cv.width, H: cv.height }
    },
    { who, what: what.flatMap((w) => (w === 'dans' ? val('dans', DANCES).split(',').map((d) => `dans:${d}`) : w === 'set' ? val('set', '').split(',').map((d) => `set:${d}`) : [w])), cols: Number(val('kare', '14')), moves: val('hamle', '').split(',').filter(Boolean), city: val('sehir', 'istanbul'), size: Number(val('boy', '180')), kit: JSON.parse(val('kit', '{}')) },
  )
  await pg.setViewportSize({ width: Math.ceil(info.W), height: Math.ceil(info.H) })
  await pg.locator('#c').screenshot({ path: out })
  await b.close()
  fs.rmSync(dir, { recursive: true, force: true })
  console.log(out)
})()
