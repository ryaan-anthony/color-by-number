// Drawing engine: turns a template plus a list of filled areas into a picture, in any of six media.
const MEDIA=[
 {id:'vibrant',name:'Vibrant',lch:(l,c,h)=>[l,c*1.14,h]},
 {id:'ink',name:'Dark ink',skin:1,lch:(l,c,h)=>[.2+.72*l**1.5,c*.95,h]},
 {id:'pastel',name:'Pastel',skin:2,lch:(l,c,h)=>[.2+.76*l,c*1.08,h]},
 {id:'water',name:'Watercolor',skin:3,lch:(l,c,h)=>[.2+.77*l,c*1.02,h]},
 {id:'pencil',name:'Pencil',skin:4,lch:(l,c,h)=>[.1+.86*l,c*1.02,h]},
 {id:'fiber',name:'Fiber',skin:5,lch:(l,c,h)=>[.1+.84*l,c*.98,h]}];
const medium=id=>MEDIA.find(m=>m.id===id)||MEDIA[0];
// hex -> OKLCH -> hex, easing colour down until it fits the screen
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4, gam=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
function toLch(x){const[r,g,b]=[1,3,5].map(i=>lin(parseInt(x.slice(i,i+2),16)/255)),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),
 a=1.9779984951*l-2.428592205*m+.4505937099*s,q=.0259040371*l+.7827717662*m-.808675766*s;return[.2104542553*l+.793617785*m-.0040720468*s,Math.hypot(a,q),Math.atan2(q,a)]}
function toHex(L,C,h){for(let i=0;;i++){const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3,
 v=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(gam);
 if(i>20||v.every(x=>x>-.004&&x<1.004))return'#'+v.map(x=>Math.round(Math.min(1,Math.max(0,x))*255).toString(16).padStart(2,'0')).join('');C*=.93}}
const memo={};
const tint=(hex,m)=>memo[m.id+hex]??=toHex(...m.lch(...toLch(hex)));
const shade=(hex,k)=>memo[k+hex]??=(([l,c,h])=>toHex(l*k,c,h))(toLch(hex));
const textOn=hex=>toLch(hex)[0]>.66?'#2a1838':'#ffffff';

// A shape that shows as several patches is listed once per patch: o points at the shape, z is the zone that patch is cut from.
function prep(t){if(t.P)return t;t.K=t.clips.map(d=>new Path2D(d));t.P=[];t.Z=[];t.B={};t.sh.forEach((s,i)=>{t.P[i]=s.o!=null?t.P[s.o]:new Path2D(s.d);if(s.z){t.Z[i]=new Path2D(s.z);(t.B[s.o??i]||=[]).push(i)}});t.need=t.pal.map(()=>0);t.sh.forEach(s=>s.l&&t.need[s.c]++);t.total=t.need.reduce((a,b)=>a+b,0);return t}
const checks=new WeakMap(); // the grey squares that mark the chosen number
const marked=g=>{let p=checks.get(g);if(!p){const c=document.createElement('canvas');c.width=c.height=12;const k=c.getContext('2d');k.fillStyle='#d3cbdc';k.fillRect(0,0,12,12);k.fillStyle='#b3a7c2';k.fillRect(0,0,6,6);k.fillRect(6,6,6,6);checks.set(g,p=g.createPattern(c,'repeat'))}return p};
// done: index => true when the area is coloured. The caller has already scaled g so the picture is 1000 units wide.
function paint(g,t,m,done,{sel=-1,nums=false,px=1,dpr=1,size=1024,sheet=false}={}){prep(t);let k=-1;g.save();g.beginPath();g.rect(0,0,1000,1000);g.clip();g.fillStyle='#fff';g.fillRect(0,0,1000,1000);g.lineJoin='round';
 const sp=marked(g);sp.setTransform(new DOMMatrix().scale(1/px));
 let skin=null;if(m.skin&&t.sh.some((s,i)=>s.c>=0&&done(s.f??i))){const c=skinOf(t,m,size);if(c){skin=g.createPattern(c,'no-repeat');skin.setTransform(new DOMMatrix().scale(1000/c.width))}}
 // uncoloured parts show the same paper or cloth
 let blank='#fff';if(sheet&&m.skin){const c=sheetOf(m);if(c){blank=g.createPattern(c,'no-repeat');blank.setTransform(new DOMMatrix().scale(1000/c.width))}}
 const isOn=(s,i)=>s.c<0||done(s.f??i),grey=Math.max(1.1,.75*dpr/px),
  // colour stays inside the grey line until everything is coloured; then neighbours may overlap a hair, which hides the seams
  all=t.sh.every(isOn),rim=all?(m.skin===1?4.2:m.skin?2.2:1.4):Math.min(1.4,grey*.75),state=i=>{const s=t.sh[i];return isOn(s,i)?2:s.f==null&&s.c===sel?1:0};
 t.sh.forEach((s,i)=>{const c=s.k??-1;if(c!==k){if(k>=0)g.restore();if(c>=0){g.save();g.clip(t.K[c])}k=c}
  const p=t.P[i],on=isOn(s,i),z=t.Z[i];
  // a shape that runs on behind something is drawn bare and whole first, then each patch of it is coloured where it shows
  if(z){const B=t.B[s.o??i],a=state(B[0]),whole=all||a<2&&B.every(j=>state(j)===a);if(whole){if(s.o!=null)return}else{if(s.o==null)draw(s,i,p,false,true);if(state(i)){g.save();g.clip(z);draw(s,i,p,on);g.restore()}return}}
  draw(s,i,p,on)});
  function draw(s,i,p,on,bare){if(on){const col=s.c<0?s.x:tint(t.pal[s.c],m);g.fillStyle=skin||col;g.fill(p);g.strokeStyle=skin||shade(col,.84);g.lineWidth=rim;g.stroke(p)}
  else{const f=s.f!=null?t.sh[s.f].c:s.c;g.fillStyle=blank;g.fill(p);if(!bare&&f===sel&&s.f==null){g.fillStyle=sp;g.fill(p)}g.strokeStyle='#8d809b';g.lineWidth=grey;g.stroke(p)}}
 if(k>=0)g.restore();
 if(nums){g.textAlign='center';g.textBaseline='middle';t.sh.forEach((s,i)=>{if(!s.l||done(i))return;const n=String(s.c+1);for(const[x,y,r]of s.l){const z=Math.min(r*(n.length>1?1:1.25),30);if(z*px/dpr<5.5)continue;g.font=`700 ${z}px Gabarito,system-ui,sans-serif`;g.fillStyle=s.c===sel?'#1b1024':'#6f6180';g.fillText(n,x,y+z*.05)}})}
 g.restore()}
const hitCtx=document.createElement('canvas').getContext('2d');
function hit(t,x,y){if(x<0||y<0||x>1000||y>1000)return-1;for(let i=t.sh.length-1;i>=0;i--){const s=t.sh[i];if((s.k==null||hitCtx.isPointInPath(t.K[s.k],x,y))&&(!t.Z[i]||hitCtx.isPointInPath(t.Z[i],x,y))&&hitCtx.isPointInPath(t.P[i],x,y))return s.c<0?-1:s.f??i}return-1}
