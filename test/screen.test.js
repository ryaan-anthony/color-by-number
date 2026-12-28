// Plays the real screens in a phone-sized browser, with a stand-in for the phone's own storage, haptics and Photos
const {chromium,webkit}=require('playwright'),A=require('assert'),http=require('http'),fs=require('fs'),path=require('path');
const G=path.join(__dirname,'../game'),TYPE={html:'text/html',js:'text/javascript',json:'application/json',woff2:'font/woff2',jpg:'image/jpeg',txt:'text/plain'};
const shots=process.env.SHOTS;if(shots)fs.mkdirSync(shots,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(G,q.url.split(/[?#]/)[0].replace(/\/$/,'/index.html'));if(!f.startsWith(G)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':TYPE[f.split('.').pop()]});fs.createReadStream(f).pipe(r)});
const index=JSON.parse(fs.readFileSync(G+'/index.json')),art={};for(const t of index)(art[t.cat]||=new Map(JSON.parse(fs.readFileSync(`${G}/art/${t.cat.toLowerCase()}.json`)).map(t=>[t.id,t])));
const phone=()=>{ // the native side, kept in localStorage so that it outlives a reload
 if(location.protocol==='about:')return;
 const K='native:',ls=localStorage;window.calls=[];const L={};window.pressBack=()=>L.backButton();
 window.Capacitor={isNativePlatform:()=>true,Plugins:{Preferences:{keys:async()=>({keys:Object.keys(ls).filter(k=>k.startsWith(K)).map(k=>k.slice(K.length))}),get:async({key})=>({value:ls.getItem(K+key)}),set:async({key,value})=>ls.setItem(K+key,value),remove:async({key})=>ls.removeItem(K+key)},
  Haptics:{impact:async()=>{}},App:{addListener:(n,f)=>L[n]=f,minimizeApp:()=>calls.push('left')},SavePicture:{save:async o=>{if(window.deny)throw{code:'DENIED'};calls.push(o)}}}}};
(async()=>{await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/`,B=await(process.env.BROWSER==='webkit'?webkit:chromium).launch({...(process.env.CHROME&&{executablePath:process.env.CHROME}),...(process.env.BROWSER!=='webkit'&&{args:process.env.FAST?['--disable-gpu','--disable-software-rasterizer']:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})}),bad=[];
 const ctx=await B.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true});await ctx.addInitScript(phone);const g=await ctx.newPage();g.setDefaultTimeout(240000); // build machines draw the textures without a graphics chip
 g.on('pageerror',e=>bad.push(String(e)));g.on('response',r=>{if(r.status()>=400)bad.push(r.url())});g.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&!r.url().startsWith(U))bad.push('outside request '+r.url())});
 const wait=ms=>g.waitForTimeout(ms),shot=async n=>{if(shots)await g.screenshot({path:`${shots}/${n}.png`})},hash=h=>g.evaluate(h=>{location.hash=h},h),pct=()=>g.innerText('#pct');
 const open=async id=>{await hash(id);await g.waitForSelector('#tray button, #end:not([hidden])',{state:'attached'});await wait(350)};
 const play=async(t,part=1)=>{await open(t.id);const q=await g.locator('#stage').boundingBox(),k=Math.min(q.width,q.height)/1000*.97;let left=Math.ceil(t.sh.filter(s=>s.l).length*part);
  for(let c=0;c<t.k&&left;c++){await g.locator('#tray button').nth(c).evaluate(b=>b.disabled||b.click());for(const s of t.sh)if(s.l&&s.c===c&&left){await g.mouse.click(q.x+(q.width-1000*k)/2+s.l[0][0]*k,q.y+(q.height-1000*k)/2+s.l[0][1]*k);left--}}await wait(1000);
  // specks smaller than a pixel at this zoom: do as a person would, and let the hint zoom in on them
  for(let i=0;part===1&&i<15&&await pct()!=='100%';i++){await g.click('#bHint');await wait(700);await g.mouse.click(q.x+q.width/2,q.y+q.height/2);await wait(700)}};
 await g.goto(U);await g.waitForSelector('#homeMedia button');await wait(900);A.ok(await g.evaluate(()=>[...document.querySelectorAll('#hero img,#homeMedia img')].filter(i=>i.naturalWidth>300).length===7),'a preview is missing');await shot('1-home');
 // FAST=1: played in flat color, for machines without a graphics chip. The virtual phones and a plain run cover the textures
 if(process.env.FAST){await ctx.addInitScript(()=>{const f=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k==='webgl2'?null:f.call(this,k,...a)}});await g.evaluate(()=>{GL=null;skins.clear();for(const k in blanks)delete blanks[k]})}
 A.equal(await g.locator('.shelf').count(),12);A.ok(await g.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'sideways scroll');
 // locked pictures stay shut, even by link
 await hash('hibiscus');await wait(300);A.ok(await g.isVisible('#home'));
 // one full picture in each category, a different medium each time; each opens three more
 let n=0;for(const c in art){const t=[...art[c].values()][n%4];await open(t.id);await g.click('#bMedia');await g.locator('#playMedia button').nth(n%6).click();await g.evaluate(()=>pressBack());A.ok(!(await g.isVisible('#veil')));
  await play(t);A.equal(await pct(),'100%',t.id);A.equal((await g.innerText('#news')).split(',').length,3,t.id+' should open three');await shot('finished-'+c.toLowerCase());
  await hash('in-'+c.toLowerCase());await wait(500);A.equal(await g.locator('#shelf .tile:not(:disabled)').count(),(art[c].size>=50?5:4)+3,c);if(n<2)await shot('category-'+c.toLowerCase());n++;console.log(c,'ok:',t.name)}
 // progress survives the app being closed, part-way through a picture
 const half=[...art.Food.values()][1];await play(half,.5);const p=await pct();A.notEqual(p,'0%');await g.goto('about:blank');await g.goto(U+'#'+half.id);await g.waitForSelector('#tray button');A.equal(await pct(),p);await shot('part-way');
 // the hint always leads to an area of the chosen number
 for(let i=0;i<5;i++){const a=await g.evaluate(()=>document.querySelector('#tray [aria-pressed=true]')?.ariaLabel);await g.click('#bHint');await wait(650);const q=await g.locator('#stage').boundingBox();await g.mouse.click(q.x+q.width/2,q.y+q.height/2);await wait(450);A.notEqual(await g.evaluate(()=>document.querySelector('#tray [aria-pressed=true]')?.ariaLabel),a,'the hint missed')}
 // saving, both ways, and being told no
 await g.click('#bSave');await g.click('#xMine');await g.waitForFunction(()=>msg.textContent==='Saved to Photos');await g.click('#xRaw');await g.waitForFunction(()=>calls.length===2);
 for(const[o,h]of(await g.evaluate(()=>calls)).map((o,i)=>[o,i])){const b=Buffer.from(o.data,'base64');A.equal(b.readUInt32BE(16),2048);A.ok(b.readUInt32BE(20)>=2048+(h?100:0));if(shots)fs.writeFileSync(`${shots}/export-${h?'template':'picture'}.png`,b)}
 await g.evaluate(()=>{window.deny=1});await g.click('#xMine');await g.waitForFunction(()=>/Settings/.test(msg.textContent));
 // Back: sheet, picture, category, out
 await g.evaluate(()=>{pressBack()});A.ok(await g.isHidden('#veil'));await hash('in-food');await wait(300);await open(half.id);await g.evaluate(()=>pressBack());await wait(300);A.ok(await g.isVisible('#shelf'));await g.evaluate(()=>pressBack());await wait(300);A.ok(await g.isVisible('#home'));await g.evaluate(()=>pressBack());A.equal((await g.evaluate(()=>calls)).at(-1),'left');
 // starting over empties the picture but keeps what it opened
 const f=[...art.Animals.values()][0];await open(f.id);await g.click('#bSave');await g.click('#again');await g.click('#again');await wait(400);A.equal(await pct(),'0%');await g.goto('about:blank');await g.goto(U+'#in-animals');await wait(700);A.equal(await g.locator('#shelf .tile:not(:disabled)').count(),7);
 // every number in every picture answers a tap
 const miss=await g.evaluate(async()=>{const out=[];let n=0;for(const c of new Set((await(await fetch('index.json')).json()).map(t=>t.cat)))for(const t of await(await fetch(`art/${c.toLowerCase()}.json`)).json()){prep(t);t.sh.forEach((s,i)=>{if(s.l){n++;const[x,y]=s.l[0];if(hit(t,x+1,y+1)!==i&&hit(t,x,y)!==i)out.push(t.id)}})}return{n,out}});A.deepEqual(miss.out,[]);
 // what a tap really changes on screen: colour one area at a time and look at every pixel that moved
 const wide=await g.evaluate(async()=>{const out=[],N=700,c=document.createElement('canvas');c.width=c.height=N;const k=c.getContext('2d',{willReadFrequently:true}),q=new Int32Array(N*N);k.scale(N/1000,N/1000);let n=0;
  const cats=[...new Set((await(await fetch('index.json')).json()).map(t=>t.cat))];for(const c of cats){const a=await(await fetch(`art/${c.toLowerCase()}.json`)).json();for(let z=0;z<3;z++){const t=prep(a[(z*13+5)%a.length]),done=new Set(),shot=()=>{paint(k,t,{id:'test',lch:()=>[.5,.2,1]},i=>done.has(i));return k.getImageData(0,0,N,N).data},own=t.sh.map((s,i)=>i).filter(i=>t.sh[i].l),step=Math.max(1,own.length/12|0);let was=shot();
   for(let u=0;u<own.length;u+=step){done.add(own[u]);const now=shot(),hit=new Uint8Array(N*N);for(let j=0;j<N*N;j++)hit[j]=Math.abs(now[j*4]-was[j*4])+Math.abs(now[j*4+1]-was[j*4+1])+Math.abs(now[j*4+2]-was[j*4+2])>24;let parts=0;for(let s=0;s<N*N;s++){if(!hit[s])continue;let h=0,e=0;q[e++]=s;hit[s]=0;while(h<e){const j=q[h++];for(const o of[j-1,j+1,j-N,j+N,j-N-1,j-N+1,j+N-1,j+N+1])if(o>=0&&o<N*N&&hit[o]){hit[o]=0;q[e++]=o}}if(e>12)parts++}n++;if(parts>1)out.push(t.id+':'+own[u]+'x'+parts);was=now}}}return{n,out}});console.log('one tap at a time:',wide.n,'tries,',wide.out.length,'coloured more than one patch',wide.out.join(' '));A.deepEqual(wide.out,[]);
 // one tap, one patch: no numbered area may show up in two separate places
 const apart=await g.evaluate(async()=>{const out=[],N=1000,c=document.createElement('canvas');c.width=c.height=N;const k=c.getContext('2d',{willReadFrequently:true}),q=new Int32Array(N*N);
  for(const c of new Set((await(await fetch('index.json')).json()).map(t=>t.cat)))for(const t of await(await fetch(`art/${c.toLowerCase()}.json`)).json()){prep(t);k.clearRect(0,0,N,N);
   t.sh.forEach((s,i)=>{const n=i+1;k.save();if(s.k!=null)k.clip(t.K[s.k]);if(t.Z[i])k.clip(t.Z[i]);k.fillStyle=`rgb(${n&255},${n>>8},${(n*89+31)&255})`;k.fill(t.P[i]);k.restore()});
   const a=k.getImageData(0,0,N,N).data,id=new Int16Array(N*N),seen=new Uint8Array(N*N),n=[];for(let j=0;j<N*N;j++){const v=a[j*4]|a[j*4+1]<<8;if(v&&v<=t.sh.length&&((v*89+31)&255)===a[j*4+2])id[j]=v}
   for(let s=0;s<N*N;s++){const me=id[s];if(seen[s]||!me||!t.sh[me-1].l)continue;let h=0,e=0,core=false;q[e++]=s;seen[s]=1;while(h<e){const j=q[h++],x=j%N;if(!core&&x>3&&x<N-3&&j>3*N&&j<N*N-3*N){core=true;for(let y=-3;y<4&&core;y++)for(let x=-3;x<4;x++)if(id[j+y*N+x]!==me){core=false;break}}
     for(const o of[x?j-1:-1,x<N-1?j+1:-1,j-N,j+N])if(o>=0&&o<N*N&&!seen[o]&&id[o]===me){seen[o]=1;q[e++]=o}}if(core)n[me]=(n[me]||0)+1}
   n.forEach((v,i)=>{if(v>1)out.push(t.id+':'+(i-1)+'x'+v)})}return out});A.deepEqual(apart,[]);
 A.deepEqual(bad,[]);console.log('all',miss.n,'areas can be tapped');await B.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
