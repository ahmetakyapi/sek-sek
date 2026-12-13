/**
 * Çizici profili: üretim derlemesinde bir şehri oynar (koşu, zıplama, dash), `Renderer`ın her yöntemini sarar ve kare başına
 * süreyi, en pahalı yöntemleri ve 14 ms'yi aşan karelerin dökümünü basar. Tarayıcı kare aralığı gürültülüyken (yazılımla
 * çizim, paralel işler) neyin pahalı olduğunu bulmanın güvenilir yolu budur (13 Aralık 2026: şehir insanları kare başına 10 ms).
 *
 *   npm run build && npx next start -p 3200      (ayrı uçbirimde)
 *   node scripts/profile-render.cjs <şehir> [--port=3200] [--dpr=2] [--g=rich|smooth|auto] [--top=25] [--pos=dusman|cpN]
 *   --kapat=paintRimLite,drawDecor: verilen çizici yöntemleri boşa çıkar (aynı koşulda açık/kapalı karşılaştırması)
 *   --pos=dusman: oyuncu düşmanın en kalabalık olduğu ekranın soluna konur (düşman çizimi ölçülsün); cpN N'inci bayrak
 */
const { chromium } = require('playwright')
const city = process.argv[2] || 'istanbul'
const flag = (f,d)=>{const x=process.argv.find(a=>a.startsWith('--'+f+'='));return x?x.split('=')[1]:d}
;(async()=>{
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport:{width:1512,height:860}, deviceScaleFactor: Number(flag('dpr','2')) })
  const pg = await ctx.newPage()
  pg.on('pageerror', e=>console.log('ERR', e.message))
  const all = ['atina','roma','paris','amsterdam','prag','viyana','barselona','lizbon','londra','berlin','venedik','budapeste','newyork','meksiko','havana','rio','buenosaires','cusco','tokyo','kyoto','seul','pekin','bangkok','semerkant']
  const done = { timeMs: 90000, deaths: 0, items: [false,false,false] }
  const save = { character:'uktun', heroSeen:{lina:true,teo:true,defne:true,ayaz:true,lale:true}, skippedName:true, seenStory:true, tutorial:false, mapVersion:999, migrated:true, accountVersion:2, sfx:false, music:false, keyHints:false, unlocked:99, best:Object.fromEntries(all.map(c=>[c,done])), lang:'tr', graphics: flag('g','rich') }
  await pg.addInitScript(s=>localStorage.setItem('seksek:v1', JSON.stringify(s)), save)
  await pg.goto(`http://localhost:${flag('port','3200')}/?debug&sehir=${city}`)
  await pg.waitForTimeout(3000)
  const BOOKS={avrupa:all.slice(0,12),amerika:all.slice(12,18),asya:all.slice(18)}
  const bk=Object.keys(BOOKS).find(k=>BOOKS[k].includes(city))
  if (bk) { await pg.getByRole('button',{name:new RegExp({avrupa:'Avrupa',amerika:'Amerika',asya:'Asya'}[bk])}).first().click(); await pg.waitForTimeout(600); await pg.locator(`li[data-city="${city}"] button`).click() }
  else await pg.getByRole('button',{name:/Devam|Başla|Yolculu/}).first().click()
  await pg.waitForTimeout(800)
  await pg.getByRole('button',{name:/^(Başla)$/}).click()
  await pg.waitForTimeout(2500)
  const pos = flag('pos', '')
  if (pos) await pg.evaluate((pos) => {
    const w = window.__mk.world(); const p = w.player; w.kill = () => {}
    let x = p.x, y = p.y
    if (pos.startsWith('cp')) { const c = w.checkpoints[Number(pos.slice(2))]; x = c.x - 40; y = c.y + c.h - p.h }
    else if (pos === 'dusman' && w.enemies.length) {
      // 480 px'lik pencerede en çok düşman: oyuncu pencerenin soluna, düşmanın tabanına
      let best = w.enemies[0], n = 0
      for (const e of w.enemies) { const k = w.enemies.filter((f) => f.x >= e.x && f.x < e.x + 480).length; if (k > n) { n = k; best = e } }
      x = best.x - 60; y = best.y + best.h - p.h - 2
    }
    p.x = x; p.y = y; w.spawn = { x, y }
  }, pos)
  if (pos) await pg.waitForTimeout(1200)
  await pg.evaluate((off)=>{
    const R = window.__mk.renderer(); const P = Object.getPrototypeOf(R)
    for (const n of off) P[n] = function(){}
    window.__prof = {}; window.__frames=[]; window.__cur={}; window.__worst=[]
    const names = Object.getOwnPropertyNames(P).filter(n=>typeof P[n]==='function' && n!=='constructor')
    for (const n of names) { const f = P[n]; R[n] = function(...a){ const t=performance.now(); try { return f.apply(this,a) } finally { const d=performance.now()-t; const q=window.__prof[n]||(window.__prof[n]={t:0,c:0}); q.t+=d; q.c++; if(n!=='render'){window.__cur[n]=(window.__cur[n]||0)+d} else { window.__frames.push(d); if(d>14) window.__worst.push([d,Object.entries(window.__cur).filter(x=>x[1]>1.5).map(x=>x[0]+':'+x[1].toFixed(1)).join(' ')]); window.__cur={} } } } }
    // atmosfer ve zemin de ayrı nesneler olabilir
    for (const k of ['atmos','atmosphere','terrain']) { const o=R[k]; if(!o) continue; const Q=Object.getPrototypeOf(o); for (const n of Object.getOwnPropertyNames(Q)) { if(typeof Q[n]!=='function'||n==='constructor') continue; const f=Q[n]; o[n]=function(...a){const t=performance.now(); try{return f.apply(this,a)}finally{const q=window.__prof[k+'.'+n]||(window.__prof[k+'.'+n]={t:0,c:0}); q.t+=performance.now()-t; q.c++}} } }
  }, flag('kapat','').split(',').filter(Boolean))
  const kb = pg.keyboard
  await kb.down('ArrowRight')
  for (let i=0;i<14;i++){ await pg.waitForTimeout(250); await kb.press(i%3===2?'KeyX':'KeyZ') }
  await kb.up('ArrowRight')
  const r = await pg.evaluate(()=>{const f=window.__frames.slice().sort((a,b)=>a-b);return {n:f.length, avg:f.reduce((a,b)=>a+b,0)/f.length, p50:f[Math.floor(f.length*.5)], p95:f[Math.floor(f.length*.95)], max:f[f.length-1], prof:window.__prof, px: document.querySelector('canvas').width*document.querySelector('canvas').height, worst: window.__worst.sort((a,b)=>b[0]-a[0]).slice(0,8)}})
  console.log(`${city} kare ${r.n} ort ${r.avg.toFixed(2)} p50 ${r.p50.toFixed(2)} p95 ${r.p95.toFixed(2)} max ${r.max.toFixed(1)} ms · ${(r.px/1e6).toFixed(2)} Mpx`)
  const rows = Object.entries(r.prof).filter(([n])=>n!=='render').map(([n,q])=>[n,q.t/r.n,q.c/r.n]).sort((a,b)=>b[1]-a[1]).slice(0,Number(flag('top','25')))
  for (const [n,t,c] of rows) console.log(`  ${t.toFixed(3).padStart(7)} ms/kare  ${c.toFixed(1).padStart(6)}×  ${n}`)
  for (const [d,t] of r.worst) console.log('  KÖTÜ', d.toFixed(1), t)
  await b.close()
})()
