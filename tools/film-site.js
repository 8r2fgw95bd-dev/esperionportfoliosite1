// films a page on a fake clock, so slow rendering still gives smooth video. node rec2.js name startY pxPerFrame frames shopY
const {chromium}=require('playwright');(async()=>{const [,,name,y0,px,nf,shop]=process.argv;const fs=require('fs');fs.mkdirSync('rec/'+name,{recursive:true});
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:800}});p.on('pageerror',e=>console.log(name,e.message));
await p.addInitScript(()=>{let t=1000,id=1,q=new Map(),T=new Map();const D=Date.now();performance.now=()=>t;Date.now=()=>D+t;window.requestAnimationFrame=f=>{q.set(++id,f);return id};window.cancelAnimationFrame=i=>q.delete(i);
window.setTimeout=(f,ms=0,...a)=>{T.set(++id,[t+(+ms||0),f,a,0]);return id};window.clearTimeout=window.clearInterval=i=>T.delete(i);window.setInterval=(f,ms=0,...a)=>{T.set(++id,[t+ms,f,a,ms||16]);return id};
window.__step=ms=>{t+=ms;for(const[i,x]of[...T])if(x[0]<=t){x[3]?x[0]=t+x[3]:T.delete(i);try{typeof x[1]==='function'&&x[1](...x[2])}catch(e){console.error(e)}}const r=[...q.values()];q.clear();for(const f of r)try{f(t)}catch(e){console.error(e)}}});
await p.goto('file:///tmp/w/m/'+name+'.html');await p.waitForTimeout(700);
await p.addStyleTag({content:'.sk,.hs,.note{visibility:hidden!important}'});
for(let i=0;i<150;i++){await p.evaluate(()=>__step(16.7));if(i%12==0)await p.waitForTimeout(40)}
const go=y=>p.evaluate(y=>{if(y!=null)scrollTo({top:y,behavior:'instant'});__step(20.8);__step(20.8)},y);
if(+y0){for(let y=0;y<+y0;y+=60)await go(y);for(let k=0;k<20;k++)await go(+y0)}
let i=0;const T=Date.now(),shot=()=>p.screenshot({path:`rec/${name}/${String(i++).padStart(4,'0')}.jpg`,type:'jpeg',quality:90});
for(let k=0;k<+nf;k++){const y=+y0+Math.max(0,k-8)*+px;await go(y);await shot()}
if(+shop){await go(+shop);for(let k=0;k<14;k++)await go(+shop);for(let k=0;k<30;k++){await go(+shop+k*18);await shot()}}
console.log(name,i,((Date.now()-T)/1000).toFixed(1)+'s');await b.close()})()
