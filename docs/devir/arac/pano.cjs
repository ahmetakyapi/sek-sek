const root='/home/user/sek-sek';const R=(m)=>require(require.resolve(m,{paths:[root]}))
const {chromium}=R('playwright'),esbuild=R('esbuild'),path=require('path'),fs=require('fs')
const [out,...kinds]=process.argv.slice(2)
;(async()=>{
const dir=fs.mkdtempSync(path.join(__dirname,'p-'))
const src=fs.readFileSync(root+'/game/interiors.ts','utf8').replace(/from '\.\//g,`from '${root}/game/`)+'\nexport { PANEL }\n'
fs.writeFileSync(dir+'/e.ts',src)
await esbuild.build({entryPoints:[dir+'/e.ts'],bundle:true,format:'iife',globalName:'S',outfile:dir+'/s.js',logLevel:'error'})
fs.writeFileSync(dir+'/i.html','<body><script src="s.js"></script>')
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+dir+'/i.html')
const url=await p.evaluate((ks)=>{const k=1.6,cv=document.createElement('canvas');cv.width=960*k;cv.height=(384*k+10)*ks.length;const c=cv.getContext('2d')
ks.forEach((n,i)=>{for(let q=0;q<3;q++){const o=document.createElement('canvas');o.width=320*k;o.height=384*k;const d=o.getContext('2d');d.scale(k,k);S.PANEL[n](d);c.drawImage(o,q*320*k,i*(384*k+10))}})
return cv.toDataURL('image/png')},kinds)
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));await b.close();fs.rmSync(dir,{recursive:true});console.log(out)})()
