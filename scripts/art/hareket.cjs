/**
 * Hareket şeridi: gerçek `World` (1/120 sn) ve gerçek `Renderer` (heroAnim) ile bir hareketi oynatır, oyuncuyu kare kare
 * yan yana dizer. "Dönüş kâğıt gibi mi, poz sıçrıyor mu, ışık yer değiştiriyor mu" sorusunun cevabı bu şerittir: sunucu,
 * tarayıcı zamanlaması ve kare atlaması karışmaz, aynı kod hep aynı şeridi verir.
 *
 *   node scripts/art/hareket.cjs [çıktı.png] [--kim=lina,memo] [--ne=donus,yavas,dur,zipla] [--sehir=istanbul] [--boy=230] [--kit={"head":"kasket"}]
 *
 * ne: baca (iki duvar arasında üst üste zıplama) · duvar (tek duvarda tırmanış) · donus (tam koşuda sağdan sola) · yavas (dururken dönüş) · dur (koş, bırak, bekle) · zipla (zıpla, in) · dash
 *     halat (tutun, tırman, bırak) · yuzme (kulaç, durma, yükselme)
 *     ters (yerçekimi döner: takla, tavanda koşu, geri) · kucuk (küçülür, büyür)
 *     canli (boss ya da düşman dönüşü: --kim=istanbul,rize,ram,hedgehog; şehir kimliği boss'u, tür adı düşmanı seçer)
 *     hamle (boss hamleleri: her satır bir hamle, gerçek `updateBoss` ile işaret → saldırı → yorgunluk → vuruş; --kim=roma,taipei [--hamle=crush,pull])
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
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'seksek-hareket-'))
  const g = (f) => JSON.stringify(path.join(root, 'game', f))
  fs.writeFileSync(path.join(dir, 'entry.ts'), `export { Renderer } from ${g('render')}\nexport { World, ROPE, SWIM } from ${g('sim')}\nexport { ALL_LEVELS } from ${g('levels')}\nexport { emptyInput } from ${g('types')}\nexport { CHARACTERS } from ${g('characters')}\nexport { drawBoss } from ${g('bossDraw')}\nexport { BOSSES, makeBoss, updateBoss, touchBoss } from ${g('boss')}\nexport { drawEnemy } from ${g('enemyDraw')}\nexport { facingOf, TURN_SEC } from ${g('facing')}\nexport { drawHero, POSES, LOOKS } from ${g('heroDraw')}\nexport { NO_KIT } from ${g('accessories')}\n`)
  await esbuild.build({ entryPoints: [path.join(dir, 'entry.ts')], bundle: true, format: 'iife', globalName: 'S', outfile: path.join(dir, 's.js'), logLevel: 'error', alias: { '@': root }, define: { 'process.env.NODE_ENV': '"production"' } })
  fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><body style="margin:0;background:#4a5a70"><canvas id="c"></canvas><script src="s.js"></script>')
  const b = await chromium.launch()
  const pg = await b.newPage()
  pg.on('pageerror', (e) => console.log('HATA', e.message))
  await pg.goto('file://' + path.join(dir, 'index.html'))
  const info = await pg.evaluate(
    ({ who, what, city, size, kit, moves }) => {
      // girdi: kare numarasına göre; `from` ile `to` arası her `every`. kare şeride girer
      const MOVES = {
        donus: { from: 70, to: 84, every: 1, inp: (f) => ({ right: f < 70, left: f >= 70 }) },
        yavas: { from: 60, to: 74, every: 1, inp: (f) => ({ left: f >= 60 }) },
        dur: { from: 58, to: 114, every: 4, inp: (f) => ({ right: f < 60 }) },
        zipla: { from: 58, to: 114, every: 4, inp: (f) => ({ right: true, jump: f >= 58 && f < 80, jumpPressed: f === 58 }) },
        // yan yana iki duvar (3 karo ara): zıplama tuşuna üst üste basılır; duvarlar şeritte görünür, karakter bacadaki yerinde
        baca: { from: 34, to: 62, every: 4, inp: (f) => ({ jump: true, jumpPressed: f >= 6 && (f - 6) % 14 === 0 }), solid: (dx) => dx <= -2 || dx >= 2 },
        // tek duvarda tırmanış: duvara basılı, üst üste zıplama
        duvar: { from: 34, to: 62, every: 4, inp: (f) => ({ right: true, jump: true, jumpPressed: f >= 6 && (f - 6) % 16 === 0 }), solid: (dx) => dx >= 2 },
        dash: { from: 58, to: 86, every: 2, inp: (f) => ({ right: true, dashPressed: f === 60 }) },
        // tutunma ve su: halata zıpla, tırman, bırak · suya gir, kulaç at, dur
        halat: { from: 4, to: 100, every: 7, inp: (f) => ({ up: f > 3 && f < 70, right: f >= 70, jump: f >= 70 && f < 84, jumpPressed: f === 70 }), at: (dx, dy) => (dx === 0 && dy > 0 && dy < 12 ? S.ROPE : 0) },
        yuzme: { from: 4, to: 114, every: 8, inp: (f) => ({ right: f < 80, up: f > 60 && f < 80 }), at: (dx, dy) => (dy > -9 && dy < 5 ? S.SWIM : 0) },
        // hâller: yerçekimi döner (havada takla, tavanda baş aşağı koşu, geri dönüş) ve küçülüp büyüme
        ters: { from: 58, to: 142, every: 3, inp: () => ({ right: true }), roof: 5, on: (f, w) => { if (f === 60 || f === 112) { w.player.inv = !w.player.inv; w.player.grounded = false } } },
        kucuk: { from: 58, to: 114, every: 4, inp: (f) => ({ right: f < 64 || f > 78 }), on: (f, w) => { if (f === 60 || f === 92) w.resize(w.player, f === 60) } },
      }
      const lv = S.ALL_LEVELS.find((l) => l.id === city)
      const cols = 14, cell = size * 0.92, W = cols * cell
      const cv = document.getElementById('c')
      cv.width = W
      const movesOf = (id) => (moves.length ? moves : [...S.BOSSES[id].moves, S.BOSSES[id].fury].filter(Boolean))
      cv.height = (what[0] === 'hamle' ? who.reduce((n, id) => n + movesOf(id).length, 0) : who.length * what.length) * size * 1.25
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
          if (w === 'hamle') {
            // boss hamlesi: durum başına birkaç kare (işaret 3, saldırı 4, yorgunluk 3, vuruş 4); oyuncu 90 px sağda durur
            const AT = { warn: [0.05, 0.4, 0.7], attack: [0.03, 0.12, 0.3, 0.6], tired: [0.05, 0.4, 1.1], hurt: [0.02, 0.12, 0.3, 0.6] }
            for (const mv of movesOf(id)) {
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
    { who, what, moves: val('hamle', '').split(',').filter(Boolean), city: val('sehir', 'istanbul'), size: Number(val('boy', '180')), kit: JSON.parse(val('kit', '{}')) },
  )
  await pg.setViewportSize({ width: Math.ceil(info.W), height: Math.ceil(info.H) })
  await pg.locator('#c').screenshot({ path: out })
  await b.close()
  fs.rmSync(dir, { recursive: true, force: true })
  console.log(out)
})()
