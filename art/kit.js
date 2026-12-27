// Shorthand for drawing hundreds of pictures. P paints, C clips; both belong to the picture being drawn.
let P,C;
const h2=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b,t)=>{a=h2(a);b=h2(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const dk=(c,k=.26)=>mix(c,'#23123f',k),lt=(c,k=.36)=>mix(c,'#fff8e6',k),lum=c=>{const[r,g,b]=h2(c);return(r*.3+g*.59+b*.11)/255};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const ids=new Set();
function Pic(cat,name,fn){let id=slug(name);if(T_.some(t=>t.id===id)||ids.has(id)||id==='library'||id==='play'||id==='home')id=slug(cat)+'-'+id;ids.add(id);DEC=1;
 pic(id,name,cat,(p,c)=>{let h=7;for(const q of id)h=(h*31+q.charCodeAt(0))%2147483000;seed=h+1;rnd();rnd();P=p;C=c;fn()});DEC=10}
const pick=a=>a[Math.floor(rnd()*a.length)],rr=(a,b)=>a+(b-a)*rnd(),X=(n,f)=>{for(let i=0;i<n;i++)f(i)};
const at=(d,x,y,s=1,r=0,sx=1)=>T(d,{x,y,s,r,sx});
const bb=d=>{let a=1e9,b=1e9,c=-1e9,e=-1e9;for(const[,...q]of d)for(let i=0;i<q.length;i+=2){a=Math.min(a,q[i]);c=Math.max(c,q[i]);b=Math.min(b,q[i+1]);e=Math.max(e,q[i+1])}return{x:a,y:b,w:c-a,h:e-b,X:c,Y:e,cx:(a+c)/2,cy:(b+e)/2}};
const rrect=(x,y,w,h,r=20)=>{r=Math.min(r,w/2,h/2);const k=r*.45;return[['M',x+r,y],['L',x+w-r,y],['C',x+w-k,y,x+w,y+k,x+w,y+r],['L',x+w,y+h-r],['C',x+w,y+h-k,x+w-k,y+h,x+w-r,y+h],['L',x+r,y+h],['C',x+k,y+h,x,y+h-k,x,y+h-r],['L',x,y+r],['C',x,y+k,x+k,y,x+r,y],['Z']]};
const ln=(pts,w0,w1=w0)=>{const n=pts.length,A=[],B=[];pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=(w0+(w1-w0)*i/(n-1))/2,nx=-(b[1]-a[1])/l*w,ny=(b[0]-a[0])/l*w;A.push([q[0]+nx,q[1]+ny]);B.push([q[0]-nx,q[1]-ny])});return band(A,B)};
const arc=(x,y,R,r,a,b,n=14)=>{const o=[];X(n+1,i=>{const t=a+(b-a)*i/n;o.push([x+Math.cos(t)*R,y+Math.sin(t)*R])});for(let i=n;i>=0;i--){const t=a+(b-a)*i/n;o.push([x+Math.cos(t)*r,y+Math.sin(t)*r])}return poly(o)};
const heart=(x,y,s,r=0)=>at([['M',0,80],['C',-120,-10,-90,-90,-40,-85],['C',-15,-82,0,-62,0,-45],['C',0,-62,15,-82,40,-85],['C',90,-90,120,-10,0,80],['Z']],x,y,s,r);
const drop=(x,y,s,r=0)=>at([['M',0,-100],['C',20,-50,62,-10,62,35],['C',62,78,30,100,0,100],['C',-30,100,-62,78,-62,35],['C',-62,-10,-20,-50,0,-100],['Z']],x,y,s,r);
const rp=(r0,r1,w,n=0)=>{const L=r1-r0;return[['M',0,-r0],['C',-w*.5,-r0-L*.25,-w,-r0-L*.5,-w*.95,-r1+L*.24],['C',-w*.9,-r1,-w*.35,-r1-L*.04,0,-r1+L*n],['C',w*.35,-r1-L*.04,w*.9,-r1,w*.95,-r1+L*.24],['C',w,-r0-L*.5,w*.5,-r0-L*.25,0,-r0],['Z']]};
// object with a darker side away from the light
const O=(c,d,s=.13)=>{const b=bb(d),w=Math.max(13,Math.min(b.w,b.h)*s);P(dk(c),d);C(d,()=>P(c,at(d,-w,-w*.55)))};
const strp=(d,cs,n,a=0)=>{const b=bb(d),D=(Math.abs(Math.cos(a))*b.h+Math.abs(Math.sin(a))*b.w)/2,h=2*D/n;C(d,()=>X(n,i=>P(cs[i%cs.length],at(rect(-1500,-D+i*h,3000,h+1),b.cx,b.cy,1,a))))};
const tile=(d,cs,s,k=1)=>{const b=bb(d);C(d,()=>voro(grid(b.x-s,b.y-s,b.X+s,b.Y+s,s,.5),[b.x-s,b.y-s,b.X+s,b.Y+s]).forEach((v,i)=>v.length>2&&P(cs[i%cs.length],poly(k<1?inset(v,k):v))))};
const scl=(d,cs,s)=>{const b=bb(d);C(d,()=>{const m=Math.ceil(b.h/(s*.62))+1;for(let r=m;r>=0;r--)for(let x=b.x-s+(r%2)*s/2,i=0;x<b.X+s;x+=s,i++)P(cs[(r+i*2)%cs.length],at([['M',-s/2,-s*.7],['L',s/2,-s*.7],['L',s/2,0],['C',s/2,s*.4,s*.2,s*.55,0,s*.6],['C',-s*.2,s*.55,-s/2,s*.4,-s/2,0],['Z']],x,b.y+r*s*.62))})};
const dot=(d,c,r,g)=>{const b=bb(d);C(d,()=>{let k=0;for(let y=b.y+g*.4;y<b.Y+r;y+=g*.86,k++)for(let x=b.x+g*.3+(k%2)*g/2;x<b.X+r;x+=g)P(c,ell(x,y,r))})};
const lf=(x,y,r,s,c)=>{const h=f=>[['M',0,0],['C',f*70,-40,f*70,-130,0,-200],['L',0,0],['Z']];P(c,at(h(-1),x,y,s,r));P(dk(c),at(h(1),x,y,s,r))};
const cld=(x,y,s,c='#ffffff')=>{P(dk(c,.12),cloud(x+12*s,y+14*s,s));P(c,cloud(x,y,s))};
const eye=(x,y,r,c)=>{if(c)P(c,ell(x,y,r*1.5));P('!#1d1724',ell(x,y,r));P('!#ffffff',ell(x-r*.32,y-r*.35,r*.34))};
const M2=(f,c=500)=>{f(d=>d);f(d=>mv(d,(x,y)=>[2*c-x,y]))};
const ros=(x,y,n,r0,r1,w,cs,rot=0,ins)=>X(n,i=>{const r=rot+i*TAU/n;P(cs[i%cs.length],at(petal(r0,r1,w),x,y,1,r));if(ins)P(ins,at(petal(r0+(r1-r0)*.15,r0+(r1-r0)*.68,w*.42),x,y,1,r))});
const FULL=rect(-5,-5,1010,1010);
/* backgrounds */
const B={
 rays:(cs,x=500,y=500,n=20,r=0)=>{P(cs[0],FULL);X(n,i=>{if(cs[i%cs.length]!==cs[0])P(cs[i%cs.length],wedge(x,y,1500,r+i*TAU/n,r+(i+1)*TAU/n))})},
 rings:(cs,x=500,y=500,a=620,b=300)=>{P(cs[0],FULL);const m=cs.length-1;cs.slice(1).forEach((c,i)=>P(c,ell(x,y,a+(b-a)*(m>1?i/(m-1):0))))},
 waves:(cs,amp=26)=>{const n=cs.length,h=1010/n;P(cs[0],FULL);X(n-1,i=>P(cs[i+1],hill([-10,190,400,610,820,1010].map((x,j)=>[x,(i+1)*h+Math.sin(j*1.7+i*1.3)*amp]))))},
 glass:(cs,s=190)=>tile(FULL,cs,s),
 diam:(cs,s=200)=>{P(cs[0],FULL);for(let y=0;y<=1000;y+=s)for(let x=(y/s%2)*s/2;x<=1050;x+=s){P(cs[1],poly([[x,y-s/2],[x+s/2,y],[x,y+s/2],[x-s/2,y]]));if(cs[2])P(cs[2],ell(x,y,s*.13))}},
 dots:(cs,g=170,r=26)=>{P(cs[0],FULL);let k=0;for(let y=30;y<1040;y+=g*.86,k++)for(let x=20+(k%2)*g/2;x<1040;x+=g)P(cs[1+(k+(x/g|0))%(cs.length-1)],ell(x,y,r))},
 scal:(cs,s=200)=>scl(FULL,cs,s),
 stripes:(cs,n=10,a=Math.PI/2)=>strp(FULL,cs,n,a),
 frame:(cs)=>{P(cs[0],FULL);M2(m=>{for(const v of[0,1]){const q=d=>m(v?mv(d,(x,y)=>[x,1000-y]):d);X(4,i=>P(cs[1+i%2],q(at(petal(20,250-i%2*40,40),20,20,1,Math.PI*(.56+i*.125)))));P(cs[2],q(ell(20,20,48)))}});P(cs[1],ell(500,500,470));P(cs[3]||cs[2],ell(500,500,425))},
 room:(wall,table,s=150)=>{B.stripes(wall,1000/s|0);P(dk(table,.18),rect(-5,735,1010,280));P(table,rect(-5,760,1010,250));P(lt(table,.25),ell(500,880,430,70))},
 wood:(c)=>{X(6,i=>{const y=i*168;P(i%2?c:lt(c,.14),rect(-5,y,1010,169));const s=i*331%700;P(dk(c,.16),ell(s+130,y+84,90,17));P(dk(c,.16),rect((s+480)%1000,y,16,168))})},
 night:(cs,n=12)=>{B.waves(cs);X(n,i=>P('#fff0bd',star((i*377+90)%1000,(i*211+60)%600,20+i%3*7,8)))},
 sky:(cs,cl=3)=>{B.waves(cs,16);X(cl,i=>cld((i*390+170)%1000,90+i*131%260,.8+i%2*.35))},
 leaves:(cs,g)=>{P(cs[0],FULL);P(cs[1],ell(500,500,440));X(18,i=>{const a=i*TAU/18;lf(500+Math.cos(a)*560,500+Math.sin(a)*560,a-Math.PI/2+(i%2?.35:-.35),.95,g[i%g.length])})}};
const ground=(c,y=800)=>{P(c,hill([[-10,y],[250,y-22],[520,y+10],[780,y-18],[1010,y]]));P(dk(c,.14),hill([[-10,y+100],[250,y+80],[520,y+115],[780,y+82],[1010,y+110]]))};
const PAL=[['#3a1d5c','#7b2d7f','#c2408f','#ff7fa5','#ff9e7a','#ffd08a','#1f7a8c','#8fdcc0'],['#0b3550','#1b7a78','#3dbb9a','#b9ecc8','#2b4c9b','#6fa8e8','#f2c14e','#5b2a86'],['#8c1c2e','#c93a2b','#f07a2b','#ffc94a','#fff0c9','#2a7f86','#7cc9bd','#5a1a3c'],['#27408b','#4169b8','#7fa6e3','#dce9fb','#6b4fb0','#a78bda','#d9c8f3','#4fa6c4'],['#1f4d3a','#3b8a57','#8cc665','#e3ef9f','#f5a83c','#d9552b','#7a2f2a','#fdeecb'],['#4a2338','#8f3b55','#d96c75','#f7b2a1','#fde4cf','#6d8a96','#a9c9cc','#33475b'],['#14213d','#28527a','#5fa8d3','#cae9ff','#fca311','#ffd97a','#e85d4c','#8d2f4f'],['#2d1e4f','#5d3fa8','#9b6be0','#d9b8ff','#ff6fb0','#ffc2dd','#37c5c9','#c1f5ee'],['#5a2a1a','#a34f2b','#db8a4a','#f6cf93','#fff3dc','#46735c','#8fb996','#2b4038'],['#06404a','#0f7f86','#4cc0b4','#c6f0df','#ff8a5c','#ffc7a6','#e0426b','#7a1f4d'],['#40205e','#7d3c98','#e75a7c','#f9a26c','#fbe3a1','#57b894','#2c6e7f','#cdeccf'],['#1c2b4a','#3f5f8a','#9fb8d4','#eef3f8','#c8a25a','#f1dca7','#8a3b46','#d98880']];
