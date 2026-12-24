// node bak.cjs <friends|layers> out.png ids...
const root='/home/user/sek-sek';const R=(m)=>require(require.resolve(m,{paths:[root]}))
const {chromium}=R('playwright'),esbuild=R('esbuild'),path=require('path'),fs=require('fs'),os=require('os')
const [mode,out,...ids]=process.argv.slice(2)
;(async()=>{
const dir=fs.mkdtempSync(path.join(__dirname,'t-'))
fs.writeFileSync(dir+'/e.ts',`export {drawFriend,paintKeepsake,drawKeepsake} from '${root}/game/enemyDraw'\nexport {buildLayers,CITY} from '${root}/game/art'`)
await esbuild.build({entryPoints:[dir+'/e.ts'],bundle:true,format:'iife',globalName:'S',outfile:dir+'/s.js',logLevel:'error'})
fs.writeFileSync(dir+'/i.html','<body><script src="s.js"></script>')
const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('HATA',e.message));await p.goto('file://'+dir+'/i.html')
const url=await p.evaluate(([mode,ids])=>{
const cv=document.createElement('canvas');const c=cv.getContext('2d')
if(mode==='friends'){cv.width=ids.length*420;cv.height=560
ids.forEach((id,i)=>{const an=S.CITY[id].animal;const x=i*420;c.fillStyle=['#8fc4e8','#3a3048','#d8b888','#a8c8a0'][i%4];c.fillRect(x,0,418,560)
S.drawFriend(c,an,x+110,260,10,.35,false);S.drawFriend(c,an,x+310,260,10,.45,true);S.drawFriend(c,an,x+60,360,3,.35,false);S.drawFriend(c,an,x+130,360,4,.35,true)
S.paintKeepsake(c,id,x+110,460,11);S.drawKeepsake(c,id,x+260,460,4,.3);S.drawKeepsake(c,id,x+340,460,3,.3)})}
else{const k=2;cv.width=640*k;cv.height=ids.length*300*k*3
ids.forEach((id,i)=>{const L=S.buildLayers(id,k),s=S.CITY[id].sky;[['far'],['far','mid'],['far','mid','near']].forEach((ls,j)=>{const y=(i*3+j)*300*k;const g=c.createLinearGradient(0,y,0,y+300*k*.8);g.addColorStop(0,s[0]);g.addColorStop(.55,s[1]);g.addColorStop(1,s[2]);c.fillStyle=g;c.fillRect(0,y,cv.width,300*k);for(const l of ls)c.drawImage(L[l],0,y,640*k,300*k)})})}
return cv.toDataURL('image/png')},[mode,ids])
fs.writeFileSync(out,Buffer.from(url.split(',')[1],'base64'));await b.close();fs.rmSync(dir,{recursive:true});console.log(out)})()
