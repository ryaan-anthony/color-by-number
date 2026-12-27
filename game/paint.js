// Drawing engine: turns a template plus a list of filled areas into a picture, in any of six media.
const MEDIA=[
 {id:'vibrant',name:'Vibrant',lch:(l,c,h)=>[l,c*1.14,h]},
 {id:'ink',name:'Dark ink',lch:(l,c,h)=>[.13+.76*l**1.9,c*.86,h],line:['#120d1a',3.2]},
 {id:'pastel',name:'Pastel',lch:(l,c,h)=>[.6+.36*l,c*.66,h],line:['#ffffff',2.6]},
 {id:'water',name:'Watercolor',lch:(l,c,h)=>[.3+.68*l,c*.88,h],edge:.55},
 {id:'pencil',name:'Pencil',lch:(l,c,h)=>[.14+.84*l,c*.9,h],turn:1},
 {id:'fiber',name:'Fiber',lch:(l,c,h)=>[.1+.84*l,c*.95,h],turn:1}];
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

// Repeating textures laid over the flat colour
const tex={};
function texture(id){if(id in tex)return tex[id];const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;
 const wrap=f=>{for(const x of[-N,0,N])for(const y of[-N,0,N]){g.save();g.translate(x,y);f();g.restore()}};
 const noise=(cell,seed)=>{const n=N/cell,v=[...Array(n*n)].map(()=>r());return(x,y)=>{const X=x/cell,Y=y/cell,i=X|0,j=Y|0,f=t=>t*t*(3-2*t),u=f(X-i),w=f(Y-j),q=(a,b)=>v[(b%n)*n+a%n];return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-w)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*w}};
 const px=f=>{const d=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=f(x,y),k=(y*N+x)*4;d.data[k]=d.data[k+1]=d.data[k+2]=v>0?255:20;d.data[k+3]=Math.min(255,Math.abs(v)*255)}g.putImageData(d,0,0)};
 if(id==='water'){const a=noise(64),b=noise(32),e=noise(8);px((x,y)=>{const v=a(x,y)*.6+b(x,y)*.4;const q=(v-.42)*1.1;return(q<0?q*.22:q)+(e(x,y)-.5)*.05})}
 else if(id==='pastel'){const a=noise(4),b=noise(32);px((x,y)=>{const v=a(x,y)*.7+r()*.5;return v>.8?.42:v<.3?-.05:(b(x,y)-.5)*.2})}
 else if(id==='pencil'){for(let i=0;i<430;i++){const x=r()*N,y=r()*N,l=50+r()*90,w=.8+r()*1.7,k=r();wrap(()=>{g.strokeStyle=k<.66?`rgba(255,255,255,${.2+k*.45})`:'rgba(20,10,40,.17)';g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y-l*.12);g.stroke()})}}
 else if(id==='ink'){for(let y=0;y<N;y+=8){g.strokeStyle='rgba(10,5,20,.34)';g.lineWidth=1.3+r()*1.1;const j=r()*3;wrap(()=>{g.beginPath();g.moveTo(0,y+j);g.lineTo(N,y+j+N);g.stroke()})}for(let i=0;i<50;i++){g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(r()*N,r()*N,r()*2,0,7);g.fill()}}
 else if(id==='fiber'){const h=16,w=32;for(let row=0;row<N/h;row++)for(let i=-1;i<N/w+1;i++){const x=i*w+(row%2)*w/2,y=row*h;for(let t=0;t<4;t++){g.strokeStyle=['rgba(10,0,25,.36)','rgba(255,255,255,.1)','rgba(255,255,255,.36)','rgba(10,0,25,.14)'][t];g.lineWidth=t?3.4:2.4;g.lineCap='round';g.beginPath();g.moveTo(x+2,y+2+t*3.7);g.quadraticCurveTo(x+w/2,y-.5+t*3.7,x+w-3,y+3+t*3.7);g.stroke()}}}
 else return tex[id]=null;
 return tex[id]=c}

function prep(t){if(t.P)return t;t.K=t.clips.map(d=>new Path2D(d));t.P=t.sh.map(s=>new Path2D(s.d));t.need=t.pal.map(()=>0);t.sh.forEach(s=>s.l&&t.need[s.c]++);t.total=t.need.reduce((a,b)=>a+b,0);return t}
const pats=new WeakMap();
const pattern=(g,id)=>{let m=pats.get(g);if(!m)pats.set(g,m={});if(id in m)return m[id];if(id==='sel'){const c=document.createElement('canvas');c.width=c.height=12;const k=c.getContext('2d');k.fillStyle='#d3cbdc';k.fillRect(0,0,12,12);k.fillStyle='#b3a7c2';k.fillRect(0,0,6,6);k.fillRect(6,6,6,6);return m[id]=g.createPattern(c,'repeat')}const c=texture(id);return m[id]=c&&g.createPattern(c,'repeat')};
// done: index => true when the area is coloured. The caller has already scaled g so the picture is 1000 units wide.
function paint(g,t,m,done,{sel=-1,nums=false,px=1,dpr=1}={}){prep(t);let k=-1;g.save();g.beginPath();g.rect(0,0,1000,1000);g.clip();g.fillStyle='#fff';g.fillRect(0,0,1000,1000);g.lineJoin='round';
 const tx=pattern(g,m.id),sp=pattern(g,'sel');if(sp)sp.setTransform(new DOMMatrix().scale(1/px));
 t.sh.forEach((s,i)=>{const c=s.k??-1;if(c!==k){if(k>=0)g.restore();if(c>=0){g.save();g.clip(t.K[c])}k=c}
  const p=t.P[i],ink=s.c<0,on=ink||done(s.f??i);
  if(on){const col=ink?s.x:tint(t.pal[s.c],m);g.fillStyle=col;g.fill(p);
   if(tx&&!ink){tx.setTransform(new DOMMatrix().translate(i*83%256,i*47%256).rotate(m.turn?i*67%180-20:0).scale(m.id==='fiber'?.8:m.id==='water'?1.5:1));g.fillStyle=tx;g.fill(p)}
   if(m.line&&!ink){g.strokeStyle=m.line[0];g.lineWidth=m.line[1]}else{g.strokeStyle=shade(col,.84);g.lineWidth=m.edge?3:1.4;g.globalAlpha=m.edge||1}g.stroke(p);g.globalAlpha=1}
  else{const f=s.f!=null?t.sh[s.f].c:s.c;g.fillStyle='#fff';g.fill(p);if(f===sel&&s.f==null){g.fillStyle=sp;g.fill(p)}g.strokeStyle='#8d809b';g.lineWidth=Math.max(1.1,.75*dpr/px);g.stroke(p)}});
 if(k>=0)g.restore();
 if(nums){g.textAlign='center';g.textBaseline='middle';t.sh.forEach((s,i)=>{if(!s.l||done(i))return;const n=String(s.c+1);for(const[x,y,r]of s.l){const z=Math.min(r*(n.length>1?1:1.25),30);if(z*px/dpr<5.5)continue;g.font=`700 ${z}px Gabarito,system-ui,sans-serif`;g.fillStyle=s.c===sel?'#1b1024':'#6f6180';g.fillText(n,x,y+z*.05)}})}
 g.restore()}
const hitCtx=document.createElement('canvas').getContext('2d');
function hit(t,x,y){if(x<0||y<0||x>1000||y>1000)return-1;for(let i=t.sh.length-1;i>=0;i--){const s=t.sh[i];if((s.k==null||hitCtx.isPointInPath(t.K[s.k],x,y))&&hitCtx.isPointInPath(t.P[i],x,y))return s.c<0?-1:s.f??i}return-1}
