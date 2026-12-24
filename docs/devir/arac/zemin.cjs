// node zemin.cjs out.png city   : shows the 6 part looks + square on another finished city's map
const root='/home/user/sek-sek';const R=(m)=>require(require.resolve(m,{paths:[root]}))
const {chromium}=R('playwright'),esbuild=R('esbuild'),path=require('path'),fs=require('fs')
const [out,city,host='kualalumpur']=process.argv.slice(2)
;(async()=>{
const dir=fs.mkdtempSync(path.join(__dirname,'t-'))
fs.writeFileSync(dir+'/e.ts',`export {TerrainHD} from '${root}/game/terrainDraw'\nexport {ALL_LEVELS} from '${root}/game/levels'\nexport {World} from '${root}/game/sim'\nexport {CITY,buildLayers} from '${root}/game/art'`)
await esbuild.build({entryPoints:[dir+'/e.ts'],bundle:true,format:'iife',globalName:'S',outfile:dir+'/s.js',logLevel:'error'})
fs.writeFileSync(dir+'/i.html','<body><script src="s.js"></script>')
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+dir+'/i.html')
const r=await p.evaluate(([city,host])=>{
const l=S.ALL_LEVELS.find(x=>x.id===host),w=new S.World(l),sc=3,s=S.CITY[city];const parts=l.parts.concat([w.cols-60]);if(parts[0]!==0)parts.unshift(0)
const PW=620,PH=560,cv=document.createElement('canvas');cv.width=PW*4;cv.height=PH*2;const c=cv.getContext('2d')
const L=S.buildLayers(city,2);const t=new S.TerrainHD(w,city,sc)
parts.slice(0,8).forEach((px,n)=>{let col=px+14,row=0;for(let y=0;y<w.rows;y++)if('#'===l.map[y][col]){row=y;if(y>8)break}
const camX=col*16,camY=(row-6)*16;c.save();c.translate((n%4)*PW,Math.floor(n/4)*PH);c.beginPath();c.rect(0,0,PW-4,PH-4);c.clip()
const g=c.createLinearGradient(0,0,0,PH);s.sky.forEach((k,i)=>g.addColorStop(i/2,k));c.fillStyle=g;c.fillRect(0,0,PW,PH)
for(const k of ['far','mid','near'])c.drawImage(L[k],-n*90,-250,1920,900)
t.prime(camX,camY,PW,PH);t.draw(c,camX,camY,PW,PH);c.fillStyle='#fff';c.font='16px sans-serif';c.fillText(city+' '+n,8,20);c.restore()})
return [cv.toDataURL('image/png'),parts]},[city,host])
fs.writeFileSync(out,Buffer.from(r[0].split(',')[1],'base64'));await b.close();fs.rmSync(dir,{recursive:true});console.log(out,r[1].join(' '))})()
