// node sahne2.cjs out.png city N : N scenes per letter (last = square)
const root='/home/user/sek-sek';const R=(m)=>require(require.resolve(m,{paths:[root]}))
const {chromium}=R('playwright'),esbuild=R('esbuild'),path=require('path'),fs=require('fs')
const [out,city,N]=process.argv.slice(2)
;(async()=>{
const dir=fs.mkdtempSync(path.join(__dirname,'t-'))
fs.writeFileSync(dir+'/e.ts',`export {scenePaint} from '${root}/game/streetScenes'`)
await esbuild.build({entryPoints:[dir+'/e.ts'],bundle:true,format:'iife',globalName:'S',outfile:dir+'/s.js',logLevel:'error'})
fs.writeFileSync(dir+'/i.html','<body><script src="s.js"></script>')
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+dir+'/i.html')
const url=await p.evaluate(([city,n])=>{const cv=document.createElement('canvas');const W=400,H=330;cv.width=W*(n/2+1|0)+W;cv.height=H*4;const c=cv.getContext('2d');c.fillStyle='#a8c0cc';c.fillRect(0,0,cv.width,cv.height)
const half=Math.ceil(n/2)
const put=(ch,i,x,y,k)=>{const f=S.scenePaint(city,ch,i,i===n-1);c.fillStyle='#6a5048';c.fillRect(x-60*k,y,120*k,6);if(!f){c.fillText('yok',x,y);return}c.save();c.translate(x,y);c.scale(k,k);f(c);c.restore()}
for(let i=0;i<n;i++){put('z',i,200+(i%half)*W,H*(1+Math.floor(i/half))-30,3.2);put('t',i,200+(i%half)*W,H*(3+Math.floor(i/half))-30,4)}
put('s',0,200+half*W,H-30,3.6);put('l',0,200+half*W,H*2-30,4.4)
return cv.toDataURL('image/png')},[city,+N])
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));await b.close();fs.rmSync(dir,{recursive:true});console.log(out)})()
