{
const $=i=>document.getElementById(i),yes=()=>true,no=()=>false,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ic=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,TICK=ic('M5 12.5l5 5L19 7.5');
// Categories never lock
const CATS=[['Animals','M5 4l3 4h8l3-4v9c0 4-3 7-7 7s-7-3-7-7zM9.5 12h.01M14.5 12h.01M11 15.5h2','--c3'],['Landscapes','M3 19l6-10 4 6 2-3 6 7zM17 7h.01','--c1'],['Mandalas','M12 12c-3-3-3-6 0-9 3 3 3 6 0 9zM12 12c3 3 3 6 0 9-3-3-3-6 0-9zM12 12c-3 3-6 3-9 0 3-3 6-3 9 0zM12 12c3-3 6-3 9 0-3 3-6 3-9 0z','--c2'],
['Flowers','M12 13a3 3 0 100-6 3 3 0 000 6zM12 7c0-5 5-4 3 1 5-1 5 4 0 4M12 7c0-5-5-4-3 1-5-1-5 4 0 4M12 13v8M12 19c3 0 4-1 5-3','--c4'],['Food','M5 10h14l-2 10H7zM5 10c0-7 14-7 14 0M12 5V2','--c5'],['Cities','M4 21V9h6v12M10 21V4h6v17M16 21v-9h4v9M13 8h.01M13 12h.01M7 13h.01','--c6'],['Vehicles','M4 16v-4l2-5h12l2 5v4zM4 12h16M7.5 19a2 2 0 100-4M16.5 19a2 2 0 100-4','--c7'],['Space','M12 17a5 5 0 100-10 5 5 0 000 10zM7.5 14C3 17 2 19 4 19c4 0 16-8 16-12 0-2-2-1-4 .5','--c8'],['Fantasy','M5 21V9l3 2 4-4 4 4 3-2v12zM10 21v-4a2 2 0 014 0v4M12 7V3l3 1.5-3 1','--c9'],['Holidays','M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C6 7 7 2 9.5 3.5 11 4.5 12 7 12 7s1-2.5 2.5-3.5C17 2 18 7 12 7','--c10'],['Bugs','M12 7v12M12 9C9 3 3 4 4 9c.5 3 4 3 8 2M12 9c3-6 9-5 8 0-.5 3-4 3-8 2M12 12c-5 0-6 6-3 7 2 .5 3-2 3-3M12 12c5 0 6 6 3 7-2 .5-3-2-3-3','--c11'],['Patterns','M12 3l4.5 4.5L12 12 7.5 7.5zM12 12l4.5 4.5L12 21l-4.5-4.5zM7.5 7.5L12 12l-4.5 4.5L3 12zM16.5 7.5L21 12l-4.5 4.5L12 12z','--c12']];
let store={m:'vibrant',p:{},w:[]};
const LOCK=ic('M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3');
// Inside the apps, progress goes to the phone's own app storage, one entry per picture. In a browser it stays in the browser.
const native=window.Capacitor?.isNativePlatform?.()?window.Capacitor.Plugins:null,keep=native?.Preferences;
const save=()=>{if(keep){keep.set({key:'main',value:JSON.stringify({m:store.m,w:store.w})});if(T){const r=store.p[T.id];r?keep.set({key:'p:'+T.id,value:JSON.stringify(r)}):keep.remove({key:'p:'+T.id})}return}try{localStorage.setItem('cbn1',JSON.stringify(store))}catch{}};
async function recall(){try{if(keep){const{keys}=await keep.keys();await Promise.all(keys.map(async k=>{const v=JSON.parse((await keep.get({key:k})).value);if(k==='main')Object.assign(store,v);else if(k.startsWith('p:')&&v?.f)store.p[k.slice(2)]=v}))}else{const s=JSON.parse(localStorage.getItem('cbn1'));if(s?.p)store=s}}catch{}store.w||=[]}
const buzz=strong=>{if(native)native.Haptics?.impact({style:strong?'MEDIUM':'LIGHT'}).catch(()=>{});else try{navigator.vibrate?.(8)}catch{}};
let PICS=[],here='library',T=null,rec=null,done=new Set(),sel=0,med;
const recOf=id=>store.p[id],medOf=t=>medium(recOf(t.id)?.m||store.m);

/* ---- unlocking: store.w lists every picture ever finished, so starting one over never locks anything again ---- */
// each category starts with OPEN pictures, and every finish there opens STEP more
const STEP=3,openAt=n=>n>=50?5:4;
const needPic=t=>{const a=inCat(t.cat);return Math.max(0,Math.ceil((a.indexOf(t)+1-openAt(a.length))/STEP)-a.filter(x=>store.w.includes(x.id)).length)};
const group={},inCat=c=>group[c]||=PICS.filter(t=>t.cat===c);
const canOpen=t=>!!recOf(t.id)?.f.length||store.w.includes(t.id)||!needPic(t);
let news=[];
function win(){if(store.w.includes(T.id))return;const shut=inCat(T.cat).filter(t=>!canOpen(t));store.w.push(T.id);save();news=shut.filter(canOpen).map(t=>t.name)}

/* ---- artwork: one file per category, fetched the first time it is needed ---- */
const art={};
// Progress from before every patch had its own number. v2 already counted patches, only without the smallest ones
function modern(t){const r=recOf(t.id);if(!r||r.v===3)return;const at=[],all=[];t.sh.forEach((s,i)=>{if(s.o==null)at.push([]);if(s.l){at.at(-1).push(i);all.push(i)}});
 const f=new Set(r.v===2?r.f.filter(i=>t.sh[i]?.l):r.f.flatMap(i=>at[i]||[])),miss=all.filter(i=>!f.has(i));if(miss.length&&store.w.includes(t.id)&&miss.filter(i=>t.sh[i].l[0][2]>=6.5).length<9)miss.forEach(i=>f.add(i));r.f=[...f];r.v=3}
const load=c=>art[c]||=fetch('art/'+c.toLowerCase()+'.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(a=>{const by=new Map(PICS.map(t=>[t.id,t]));for(const t of a){const p=by.get(t.id);if(p){Object.assign(p,t);modern(p)}}}).catch(e=>{delete art[c];throw e});

/* ---- library ---- */
const setup=(c,w,h=w)=>{c.width=w;c.height=h;return c.getContext('2d')};
function thumb(c,t){const g=setup(c,380),r=recOf(t.id),m=medOf(t);g.scale(.38,.38);
 if(r?.f.length){const d=new Set(r.f);return paint(g,t,m,i=>d.has(i),{size:760})}
 paint(g,t,m,no);if(!canOpen(t))return;g.beginPath();g.moveTo(1000,0);g.lineTo(1000,1000);g.lineTo(0,1000);g.clip();paint(g,t,m,yes,{size:760})}
// thumbnails are drawn one per frame, and only once they come near the screen
const queue=new Set();let drawing=false;
let rolling=0;addEventListener('scroll',()=>{rolling=performance.now()},{passive:true,capture:true});
const pump=()=>{if(drawing)return;if(performance.now()-rolling<90){drawing=true;return setTimeout(()=>{drawing=false;pump()},60)}const b=[...queue].find(b=>b.t.sh);if(!b)return;drawing=true;queue.delete(b);requestAnimationFrame(()=>{drawing=false;if(b.isConnected)thumb(b.querySelector('canvas'),b.t);pump()})};
const thumbIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){thumbIO.unobserve(e.target);queue.add(e.target);load(e.target.t.cat).then(pump,()=>{})}},{rootMargin:'350px'});
function tile(t){const b=document.createElement('button'),r=recOf(t.id),n=r?.f.length||0,ok=canOpen(t);b.t=t;b.className='tile';b.disabled=!ok;b.innerHTML='<span><canvas></canvas>'+(n>=t.n?`<em>${TICK}</em>`:n?`<u style="--p:${Math.max(4,n/t.n*100)}%"></u>`:'')+(ok?'':`<i class="lock">${LOCK}</i>`)+'</span>';b.append(t.name);if(!ok){const q=document.createElement('small');q.textContent=`Finish ${needPic(t)} more`;b.append(q)}b.onclick=()=>location.hash=t.id;thumbIO.observe(b);return b}
// textures take a moment to make, so previews appear one per frame
const jobs=[];const later=f=>{if(jobs.push(f)>1)return;const step=()=>{jobs[0]();jobs.shift();if(jobs.length)requestAnimationFrame(step)};requestAnimationFrame(step)};
function mediaButtons(box,get,set,art){box.replaceChildren(...MEDIA.map(m=>{const b=document.createElement('button'),c=document.createElement('canvas');b.append(c,m.name);b.setAttribute('aria-pressed',get()===m.id);
 const[t,x,y,s]=art(),g=setup(c,240,120);g.scale(s,s);g.translate(-x,-y);later(()=>paint(g,t,m,yes,{size:640}));b.onclick=()=>{set(m.id);for(const o of box.children)o.setAttribute('aria-pressed',o===b)};return b}))}
const heroPic=()=>PICS.find(t=>t.id==='fox');
function hero(){const c=$('hero').firstElementChild,g=setup(c,1000,926),t=heroPic();
 // one slice of the picture in each medium
 MEDIA.forEach((m,i)=>{const a=i*200-100,b=a+200;g.save();g.beginPath();g.moveTo(a+90,0);g.lineTo(b+90,0);g.lineTo(b-90,926);g.lineTo(a-90,926);g.clip();g.translate(0,-50);paint(g,t,m,yes);g.restore()});
 g.strokeStyle='#fff';g.lineWidth=7;for(let i=1;i<6;i++){g.beginPath();g.moveTo(i*200-10,0);g.lineTo(i*200-190,926);g.stroke()}}
const slugOf=n=>'in-'+n.toLowerCase(),won=n=>inCat(n).filter(t=>store.w.includes(t.id)).length;
function lists(){queue.clear();
 $('cats').querySelector('.g').replaceChildren(...CATS.map(([n,d,k])=>{const b=document.createElement('button');b.innerHTML=`<i style="--k:var(${k})">${ic(d)}</i><span>${n}</span>`;b.onclick=()=>location.hash=slugOf(n);return b}));
 const on=PICS.filter(t=>recOf(t.id)?.f.length).sort((a,b)=>recOf(b.id).at-recOf(a.id).at).slice(0,30);$('mine').hidden=!on.length;$('mine').querySelector('.row').replaceChildren(...on.map(tile));
 $('shelves').replaceChildren(...CATS.map(([n,,k])=>{const s=document.createElement('section'),a=inCat(n),open=a.filter(canOpen),fresh=open.filter(t=>!store.w.includes(t.id));s.className='shelf';s.style.setProperty('--k',`var(${k})`);
  s.innerHTML=`<div class="in"><header><h2>${n}</h2><button class="more">All ${a.length}</button></header><div class="tiles"></div></div>`;s.querySelector('.more').onclick=()=>location.hash=slugOf(n);s.querySelector('.tiles').append(...[...fresh,...open.filter(t=>!fresh.includes(t))].slice(0,4).map(tile));return s}))}
function shelf([n,,k]){queue.clear();$('shelf').style.setProperty('--k',`var(${k})`);$('shelfName').textContent=n;$('shelfCount').textContent=`${won(n)} of ${inCat(n).length}`;$('shelf').querySelector('.tiles').replaceChildren(...inCat(n).map(tile))}
const opening=()=>{hero();mediaButtons($('homeMedia'),()=>store.m,v=>{store.m=v;save();lists()},()=>[PICS.find(t=>t.id==='hummingbird'),0,300,.6])};
$('hero').onclick=()=>location.hash='fox';

/* ---- coloring screen ---- */
const cv=$('cv'),g=cv.getContext('2d');let A=document.createElement('canvas'),B=document.createElement('canvas'),av=null;
let W=0,H=0,D=1,v={x:0,y:0,s:.4},fit=.4,anim=null,fly=null,raf=0,stale=true,last=0,playing=null;
const isDone=i=>playing?playing.has(i):done.has(i),full=()=>done.size>=T.total;
function render(c){const k=c.getContext('2d');if(c.width!==cv.width||c.height!==cv.height){c.width=cv.width;c.height=cv.height}k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,c.width,c.height);k.setTransform(v.s*D,0,0,v.s*D,v.x*D,v.y*D);paint(k,T,med,isDone,{sel:full()?-1:sel,nums:!full(),px:v.s*D,dpr:D,size:2048,sheet:true})}
const kick=()=>{raf||=requestAnimationFrame(frame)};
const redraw=()=>{stale=true;kick()};
function frame(now){raf=0;if(!T)return;let more=false;
 if(fly){const k=Math.min(1,(now-fly.t)/420),e=1-(1-k)**3;for(const q of'xys')v[q]=fly.a[q]+(fly.b[q]-fly.a[q])*e;if(k<1)more=true;else fly=null;stale=true}
 const moved=!av||av.x!==v.x||av.y!==v.y||av.s!==v.s;
 // while a finger is moving, reuse the last drawing and refresh it a few times a second
 if((stale&&!moved)||(!av)||(moved&&now-last>(ptr.size||fly?110:50))){render(A);av={...v};last=now;stale=false}else if(moved)more=true;
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);const z=v.s/av.s;g.setTransform(z,0,0,z,(v.x-av.x*z)*D,(v.y-av.y*z)*D);g.drawImage(A,0,0);
 if(anim){const k=Math.min(1,(now-anim.t)/anim.ms);if(k<1){more=true;g.beginPath();g.arc(anim.x*av.s*D+av.x*D,anim.y*av.s*D+av.y*D,anim.r*av.s*D*k*k+4,0,7);g.save();g.clip();g.clearRect(0,0,cv.width,cv.height);g.drawImage(B,0,0);g.restore()}else{anim=null;[A,B]=[B,A];if(stale)more=true}}
 if(more)kick()}
function size(){const r=$('stage').getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2.5);cv.width=W*D;cv.height=H*D;fit=Math.min(W,H)/1000*.97;whole();av=null;anim=null;redraw()}
const whole=()=>{v={s:fit,x:(W-1000*fit)/2,y:(H-1000*fit)/2}};
function clamp(q=v){q.s=Math.max(fit*.9,Math.min(fit*14,q.s));const w=1000*q.s,f=(p,L)=>w<=L?(L-w)/2:Math.min(L*.5,Math.max(L*.5-w,p));q.x=f(q.x,W);q.y=f(q.y,H);return q}
const flyTo=b=>{clamp(b);if(calm){v=b;redraw()}else{fly={a:{...v},b,t:performance.now()};kick()}};
const ptr=new Map();let g0=null,moved=0;
const mid=()=>{const p=[...ptr.values()],n=p.length;return{x:p.reduce((a,q)=>a+q.x,0)/n,y:p.reduce((a,q)=>a+q.y,0)/n,d:n>1?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}};
const at=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}fly=null;if(!ptr.size)moved=0;ptr.set(e.pointerId,at(e));if(ptr.size>1)moved=99;g0={...mid(),v:{...v}}};
cv.onpointermove=e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,at(e));const m=mid();moved=Math.max(moved,Math.hypot(m.x-g0.x,m.y-g0.y));if(moved<9)return;if(anim){anim=null;av=null}
 const z=g0.d&&m.d?m.d/g0.d:1,s=Math.max(fit*.9,Math.min(fit*14,g0.v.s*z)),k=s/g0.v.s;v={s,x:m.x-(g0.x-g0.v.x)*k,y:m.y-(g0.y-g0.v.y)*k};clamp();kick()};
const up=e=>{if(!ptr.delete(e.pointerId))return;if(!ptr.size&&moved<9&&e.type==='pointerup')tap(at(e));if(ptr.size)g0={...mid(),v:{...v}};redraw()};
cv.onpointerup=cv.onpointercancel=up;
cv.addEventListener('wheel',e=>{e.preventDefault();fly=null;if(anim){anim=null;av=null}const p=at(e),s=Math.max(fit*.9,Math.min(fit*14,v.s*Math.exp(-e.deltaY*.0022))),k=s/v.s;v={s,x:p.x-(p.x-v.x)*k,y:p.y-(p.y-v.y)*k};clamp();redraw()},{passive:false});

function tap(p){if(playing||full())return;const x=(p.x-v.x)/v.s,y=(p.y-v.y)/v.s,ok=i=>i>=0&&T.sh[i].c===sel&&!done.has(i);let i=hit(T,x,y),want=i;
 // forgive a near miss: look a fingertip's width around the touch
 for(let r=5;!ok(i)&&r<=15;r+=5)for(let a=0;a<8&&!ok(i);a++)i=hit(T,x+Math.cos(a*.785)*r/v.s,y+Math.sin(a*.785)*r/v.s);
 if(ok(i))return color(i,x,y);
 if(want>=0&&!done.has(want)){const b=$('tray').children[T.sh[want].c];b.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});b.classList.remove('nudge');void b.offsetWidth;b.classList.add('nudge')}}
function color(i,x,y){if(anim){anim=null;av=null}if(stale||!av){render(A);av={...v}}
 done.add(i);rec.f.push(i);rec.at=Date.now();store.p[T.id]=rec;save();buzz(full());
 const c=T.sh[i].c;if(left(c)===0&&!full()){let n=c;do n=(n+1)%T.k;while(!left(n));sel=n}
 render(B);stale=false;const m=T.sh[i].l,r=Math.min(1100,Math.max(...m.map(q=>Math.hypot(q[0]-x,q[1]-y)+q[2]*3))+90);anim={x,y,r,t:performance.now(),ms:calm?1:Math.min(520,260+r*.4)};kick();tray();
 if(full()){win();flyTo({s:fit,x:(W-1000*fit)/2,y:(H-1000*fit)/2});setTimeout(finish,650)}}
const left=c=>T.need[c]-T.sh.reduce((n,s,i)=>n+(s.l&&s.c===c&&done.has(i)?1:0),0);
function tray(center=true){$('pct').textContent=Math.floor(done.size/T.total*100)+'%';const box=$('tray');if(box.childElementCount!==T.k)box.replaceChildren(...T.pal.slice(0,T.k).map((_,i)=>{const b=document.createElement('button');b.innerHTML='<b></b>';b.onclick=()=>{sel=i;anim=null;av=null;redraw();tray()};return b}));
 T.pal.slice(0,T.k).forEach((h,i)=>{const b=box.children[i],l=left(i),c=tint(h,med);b.style.setProperty('--k',c);b.style.setProperty('--t',textOn(c));b.style.setProperty('--p',(1-l/T.need[i])*100+'%');b.className=l?'':'done';b.disabled=!l;b.setAttribute('aria-pressed',i===sel&&l>0);b.setAttribute('aria-label',`Color ${i+1}, ${l} left`);const n=b.firstChild;if(l)n.textContent=i+1;else n.innerHTML=TICK});
 if(center){const b=box.children[sel];box.scrollTo({left:b.offsetLeft-box.offsetLeft-box.clientWidth/2+26,behavior:calm?'auto':'smooth'})}}
function finish(){if(!T||!full())return;$('tray').hidden=true;$('float').hidden=true;$('end').hidden=false;$('news').hidden=!news.length;$('news').textContent='Unlocked '+news.join(', ');size()}
$('bReplay').onclick=()=>{if(playing)return;const id=T.id,seq=rec.f,t0=performance.now(),ms=Math.min(6000,seq.length*45);playing=new Set();const step=()=>{if(T?.id!==id){playing=null;return}const n=Math.min(seq.length,Math.ceil((performance.now()-t0)/ms*seq.length));for(let i=playing.size;i<n;i++)playing.add(seq[i]);if(n>=seq.length)playing=null;redraw();if(playing)setTimeout(step,40)};step()};
$('bFit').onclick=()=>flyTo({s:fit,x:(W-1000*fit)/2,y:(H-1000*fit)/2});
let hintN=0;$('bHint').onclick=()=>{const o=T.sh.map((s,i)=>i).filter(i=>T.sh[i].l&&T.sh[i].c===sel&&!done.has(i));if(!o.length)return;const[x,y,r]=T.sh[o[hintN++%o.length]].l[0],s=Math.max(fit*1.6,Math.max(W,H)/950,Math.min(fit*13.5,34/r));flyTo({s,x:W/2-x*s,y:H/2-y*s})};

/* ---- palette and save sheets ---- */
const sheet=n=>{$('veil').hidden=!n;for(const s of['sMedia','sSave'])$(s).hidden=s!==n};
$('veil').onclick=e=>{if(e.target===$('veil'))sheet()};addEventListener('keydown',e=>e.key==='Escape'&&sheet());
$('bMedia').onclick=()=>{mediaButtons($('playMedia'),()=>med.id,id=>{rec.m=id;med=medium(id);if(rec.f.length){store.p[T.id]=rec}else store.m=id;save();anim=null;av=null;redraw();tray(false)},()=>[T,100,290,.3]);sheet('sMedia')};
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
const openSave=()=>{$('out').hidden=true;$('pick').hidden=false;$('msg').textContent='';$('again').textContent='Start over';$('again').hidden=!done.size;for(const[id,f]of[['xMine',i=>done.has(i)],['xRaw',no]]){const k=setup($(id).firstElementChild,360);k.scale(.36,.36);paint(k,T,med,f,{size:2048})}sheet('sSave')};
$('bSave').onclick=$('bSave2').onclick=openSave;
function picture(raw){const S=2048,c=document.createElement('canvas'),n=T.k,per=Math.ceil(n/Math.ceil(n/14)),rows=Math.ceil(n/per),cell=S/per,k=setup(c,S,S+(raw?rows*150+40:0));k.fillStyle='#fff';k.fillRect(0,0,c.width,c.height);k.save();k.scale(S/1000,S/1000);paint(k,T,med,raw?no:i=>done.has(i),{nums:raw,px:S/1000,size:2048});k.restore();
 if(raw)T.pal.slice(0,T.k).forEach((h,i)=>{const x=(i%per+.5)*cell,y=S+95+(i/per|0)*150,q=tint(h,med);k.beginPath();k.arc(x,y,54,0,7);k.fillStyle=q;k.fill();k.lineWidth=3;k.strokeStyle='#8d809b';k.stroke();k.fillStyle=textOn(q);k.font='700 46px Gabarito,system-ui,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(i+1,x,y+2)});return c}
async function out(raw){const c=picture(raw),name=T.id+(raw?'-template':'')+'.png';$('msg').textContent='Saving…';const blob=await new Promise(r=>c.toBlob(r,'image/png'));
 if(native){try{const data=await new Promise((ok,no)=>{const f=new FileReader;f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(blob)});await native.SavePicture.save({data,name});buzz(true);$('msg').textContent='Saved to Photos'}
  catch(e){$('msg').textContent=e?.code==='DENIED'?'Turn on Photos for this app in Settings to save':'Could not save. Your phone may be out of space'}return}
 if(dl)try{await dl.save({filename:name,data:blob});$('msg').textContent='Saved';return}catch(e){}
 const im=new Image;im.alt=T.name;im.src=URL.createObjectURL(blob);im.style.touchAction='auto';$('out').replaceChildren(im);$('out').hidden=false;$('pick').hidden=true;$('msg').textContent='Press and hold the picture to save it'}
$('xMine').onclick=()=>out(false);$('xRaw').onclick=()=>out(true);
$('again').onclick=e=>{if(e.target.textContent==='Start over'){e.target.textContent='Erase all color?';return}const id=T.id;delete store.p[id];save();sheet();open(id)};

/* ---- moving between screens ---- */
async function open(id){const t=PICS.find(t=>t.id===id);T=null;show('play');$('name').textContent=t.name;$('pct').textContent='';$('tray').replaceChildren();$('end').hidden=true;$('float').hidden=true;g.clearRect(0,0,cv.width,cv.height);
 if(!t.sh)try{$('stage').classList.add('wait');await load(t.cat)}catch{$('pct').textContent='Could not load. Check your connection';return}finally{$('stage').classList.remove('wait')}
 if(location.hash.slice(1)!==id)return;
 T=prep(t);const r=recOf(id);rec=r||{f:[],m:store.m,at:0,v:3};done=new Set(rec.f);med=medium(rec.m);sel=0;while(sel<T.k-1&&!left(sel))sel++;news=[];$('news').hidden=true;playing=anim=fly=null;ptr.clear();hintN=0;
 const f=full();$('tray').hidden=$('float').hidden=f;$('end').hidden=!f;tray();size();
 // have the texture ready before the first tap
 if(med.skin&&!rec.f.length)setTimeout(()=>T===t&&skinOf(t,med,2048),350)}
const show=n=>{for(const i of['home','shelf','play'])$(i).hidden=i!==n};
const spot={};addEventListener('scroll',()=>{if($('play').hidden)spot[here]=scrollY},{passive:true});
function route(){const id=location.hash.slice(1),t=PICS.find(t=>t.id===id),c=CATS.find(c=>slugOf(c[0])===id);sheet();
 if(t&&canOpen(t))return open(id);
 T=null;const y=spot[c?id:'library']||0;here=c?id:'library';if(c){shelf(c);show('shelf')}else{lists();show('home')}scrollTo(0,y)}
$('back').onclick=()=>{location.hash=here};$('shelfBack').onclick=()=>{location.hash='library'};addEventListener('hashchange',route);
// Android's Back: close a sheet, then the picture, then the category, then leave
native?.App?.addListener('backButton',()=>{if(!$('veil').hidden)sheet();else if(!$('play').hidden)$('back').click();else if(!$('shelf').hidden)$('shelfBack').click();else native.App.minimizeApp()});
const stageRO=new ResizeObserver(()=>{const r=$('stage').getBoundingClientRect();if(T&&(Math.abs(r.width-W)>1||Math.abs(r.height-H)>1))size()});stageRO.observe($('stage'));
Promise.all([fetch('index.json').then(r=>r.json()),recall()]).then(async([d])=>{PICS=d;const old=new Set(d.filter(t=>recOf(t.id)?.f&&recOf(t.id).v!==3).map(t=>t.cat));await Promise.all([...old].map(c=>load(c).catch(()=>{})));for(const t of d)if((recOf(t.id)?.f.length||0)>=t.n&&!store.w.includes(t.id))store.w.push(t.id);route();try{await load('Animals');opening()}catch{}try{await document.fonts.load('700 20px Gabarito')}catch{}if(T){av=null;redraw()}});
}
