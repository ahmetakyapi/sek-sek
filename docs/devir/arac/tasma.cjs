// Sokak sahnelerinin tabani basilan kenardan tasiyor mu: node tasma.cjs sehir...
const root='/home/user/sek-sek';const R=(m)=>require(require.resolve(m,{paths:[root]}))
const {chromium}=R('playwright'),esbuild=R('esbuild'),path=require('path'),fs=require('fs')
const ids=process.argv.slice(2)
;(async()=>{
const dir=fs.mkdtempSync(path.join(__dirname,'t-'))
fs.writeFileSync(dir+'/e.ts',`export {scenePaint} from '${root}/game/streetScenes'
export {World} from '${root}/game/sim'
export {ALL_LEVELS} from '${root}/game/levels'`)
await esbuild.build({entryPoints:[dir+'/e.ts'],bundle:true,format:'iife',globalName:'S',outfile:dir+'/s.js',logLevel:'error',alias:{'@':root}})
fs.writeFileSync(dir+'/i.html','<body><script src="s.js"></script>')
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+dir+'/i.html')
const rows=await p.evaluate((ids)=>{
const T=16,out=[],K=3,cache=new Map()
const base=(f)=>{if(cache.has(f))return cache.get(f)
 const cv=document.createElement('canvas');cv.width=112*K;cv.height=88*K;const c=cv.getContext('2d',{willReadFrequently:true});c.scale(K,K);c.translate(56,84);c.lineCap='round';c.lineJoin='round';f(c)
 const d=c.getImageData(0,(84-3)*K,112*K,3*K).data;let a=1e9,z=-1e9
 for(let y=0;y<3*K;y++)for(let x=0;x<112*K;x++)if(d[(y*112*K+x)*4+3]>140){a=Math.min(a,x);z=Math.max(z,x)}
 const r=[a/K-56,(z+1)/K-56];cache.set(f,r);return r}
for(const id of ids){const lv=S.ALL_LEVELS.find(l=>l.id===id);if(!lv){out.push(id+' yok');continue}
 const w=new S.World(lv);const at=(x,y)=>(lv.map[y]||'')[x]||' '
 const solid=(x,y)=>'#XIi=~'.includes(at(x,y))&&at(x,y)!==' '
 const starts=lv.parts||[]
 for(const d of w.decor){if(!'sltz'.includes(d.ch))continue
  const square=!!w.arrival&&d.tx*T>=w.arrival.x-8*T;let part=0;for(const q of starts)if(d.tx>=q)part++
  const f=S.scenePaint(id,d.ch,part,square);if(!f)continue
  const [a,z]=base(f)
  let l=d.tx,r=d.tx
  while(solid(l-1,d.ty+1)&&!solid(l-1,d.ty)&&d.tx-l<6)l--
  while(solid(r+1,d.ty+1)&&!solid(r+1,d.ty)&&r-d.tx<6)r++
  const wallL=solid(l-1,d.ty),wallR=solid(r+1,d.ty)
  const left=(l-d.tx)*T-8,right=(r-d.tx+1)*T-8
  const ol=wallL?0:Math.max(0,left-a),or=wallR?0:Math.max(0,z-right)
  out.push(`${id} ${d.ch} parca ${square?'meydan':part} sutun ${d.tx},${d.ty} taban [${a.toFixed(0)}..${z.toFixed(0)}] kenar [${left}${wallL?' duvar':''}..${right}${wallR?' duvar':''}] tasma sol ${ol.toFixed(0)} sag ${or.toFixed(0)}${ol>3||or>3?'   <<<':''}`)}
}
return out},ids)
console.log(rows.join('\n'));await b.close();fs.rmSync(dir,{recursive:true})})()
