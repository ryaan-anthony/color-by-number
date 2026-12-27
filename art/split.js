// A shape with something in front of it can show as several separate patches. This gives each patch its own area, so that
// one tap never colours two places at once. A patch repeats its shape (o) and is cut out by a zone (z) that reaches halfway
// to the shape's other patches, always underneath whatever is in front.
window.split=t=>{const N=1000,cv=window._c||=Object.assign(document.createElement('canvas'),{width:N,height:N}),g=cv.getContext('2d',{willReadFrequently:true});g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);
 const K=t.clips.map(d=>new Path2D(d)),P=t.sh.map(s=>new Path2D(s.d));t.sh.forEach((s,i)=>{const n=i+1;g.fillStyle=`rgb(${n&255},${n>>8},${(n*89+31)&255})`;g.save();if(s.k!=null)g.clip(K[s.k]);g.fill(P[i]);g.restore()});
 const a=g.getImageData(0,0,N,N).data,id=new Int16Array(N*N).fill(-1);for(let j=0;j<N*N;j++){const v=a[j*4]|a[j*4+1]<<8;if(v&&v<=t.sh.length&&((v*89+31)&255)===a[j*4+2])id[j]=v-1}
 // distance to the edge, then the patches
 const D=new Float32Array(N*N),near=(j,k,w)=>Math.min(D[j],id[k]===id[j]?D[k]+w:.5);
 for(let y=0,j=0;y<N;y++)for(let x=0;x<N;x++,j++){D[j]=!x||!y||x===N-1||y===N-1?1:1e9;if(D[j]>1){D[j]=near(j,j-1,1);D[j]=near(j,j-N,1);D[j]=near(j,j-N-1,1.41);D[j]=near(j,j-N+1,1.41)}}
 for(let y=N-2;y>0;y--)for(let x=N-2,j=y*N+x;x>0;x--,j--){D[j]=near(j,j+1,1);D[j]=near(j,j+N,1);D[j]=near(j,j+N+1,1.41);D[j]=near(j,j+N-1,1.41)}
 const comp=new Int32Array(N*N).fill(-1),C=[],q=new Int32Array(N*N);
 // two parts joined only by a hairline look separate, so thick parts are found first and thin edges join whichever is nearest
 const flood=min=>{for(let s0=0;s0<N*N;s0++){if(comp[s0]>=0||id[s0]<0||D[s0]<min)continue;let h=0,e=0,b=s0;const me=id[s0],c=C.length;q[e++]=s0;comp[s0]=c;while(h<e){const j=q[h++],x=j%N;if(D[j]>D[b])b=j;for(const k of[x?j-1:-1,x<N-1?j+1:-1,j-N,j+N])if(k>=0&&k<N*N&&comp[k]<0&&id[k]===me&&D[k]>=min){comp[k]=c;q[e++]=k}}C.push({s:me,n:e,b,r:D[b]})}};
 flood(1.9);const core=new Uint8Array(N*N);for(let j=0;j<N*N;j++)core[j]=comp[j]>=0;{let h=0,e=0;for(let j=0;j<N*N;j++)if(comp[j]>=0)q[e++]=j;while(h<e){const j=q[h++],x=j%N;for(const k of[x?j-1:-1,x<N-1?j+1:-1,j-N,j+N])if(k>=0&&k<N*N&&comp[k]<0&&id[k]===id[j]){comp[k]=comp[j];C[comp[j]].n++;q[e++]=k}}}flood(0);
 const by=t.sh.map(()=>[]);C.forEach((c,i)=>{c.i=i;by[c.s].push(c)});
 const out=[],lab=new Int16Array(N*N);
 t.sh.forEach((s,i)=>{const {l,f,...base}=s;let ps=by[i].sort((a,b)=>b.n-a.n);if(s.c<0){out.push(base);return}
  const keep=ps.filter((c,k)=>!k||c.r>=2.2&&c.n>40),first=out.length;if(!keep.length){out.push({...base,dead:1});return}
  const at=c=>[c.b%N,c.b/N|0,Math.round(c.r*10)/10];let zone=null;
  // a zone hugs what can be seen, so that colour never peeks out where the shape runs on behind something else
  const far=()=>{const x=window._g||=document.createElement('canvas').getContext('2d'),b=keep[0],M=6;for(let y=4;y<N;y+=8)for(let u=4;u<N;u+=8){if(id[y*N+u]===i||!x.isPointInPath(P[i],u,y)||s.k!=null&&!x.isPointInPath(K[s.k],u,y))continue;let near=false;for(let dy=-M;dy<=M&&!near;dy+=3)for(let dx=-M;dx<=M;dx+=3){const v=y+dy,w=u+dx;if(v>=0&&w>=0&&v<N&&w<N&&id[v*N+w]===i){near=true;break}}if(!near)return true}return false};
  if(keep.length>1||far()){let x0=N,y0=N,x1=0,y1=0;for(let j=0;j<N*N;j++){lab[j]=-1;if(id[j]===i){const x=j%N,y=j/N|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
   x0=Math.max(0,x0-4);y0=Math.max(0,y0-4);x1=Math.min(N-1,x1+4);y1=Math.min(N-1,y1+4);const lvl=window._l||=new Uint8Array(N*N);const num=new Map(keep.map((c,k)=>[c.i,k]));let h=0,e=0;
   for(let y=y0;y<=y1;y++)for(let x=x0,j=y*N+x;x<=x1;x++,j++){const k=num.get(comp[j]);if(k!=null&&id[j]===i&&(core[j]||keep[k].r<1.9)){lab[j]=k;lvl[j]=0;q[e++]=j}}
   // first along thin points of the patch itself, though not down a long hairline, then a little way under whatever is in front
   for(const[max,own]of[[14,true],[4,false]]){h=0;if(!own)for(let n=0;n<e;n++)lvl[q[n]]=0;while(h<e){const j=q[h++],x=j%N,y=j/N|0;if(lvl[j]>=max)continue;for(const[k,ok]of[[j-1,x>x0],[j+1,x<x1],[j-N,y>y0],[j+N,y<y1]])if(ok&&lab[k]<0&&(!own||id[k]===i)){lab[k]=lab[j];lvl[k]=lvl[j]+1;q[e++]=k}}}
   const L=(x,y)=>x<x0||y<y0||x>x1||y>y1?-1:lab[y*N+x];
   zone=keep.map((_,k)=>{const E=new Map(),add=(a,b,c,d)=>{const z=a+','+b;(E.get(z)||E.set(z,[]).get(z)).push([c,d])};for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(L(x,y)===k){if(L(x,y-1)!==k)add(x,y,x+1,y);if(L(x+1,y)!==k)add(x+1,y,x+1,y+1);if(L(x,y+1)!==k)add(x+1,y+1,x,y+1);if(L(x-1,y)!==k)add(x,y+1,x,y)}
    let d='';while(E.size){const st=E.keys().next().value;let p=st,R=[];do{const o=E.get(p),n=o.pop();if(!o.length)E.delete(p);R.push(p.split(',').map(Number));p=n+''}while(p!==st&&E.has(p));
     const far=(a,b)=>{let m=0,at=-1;const[ax,ay]=R[a],[bx,by]=R[b],w=Math.hypot(bx-ax,by-ay)||1;for(let i=a+1;i<b;i++){const v=ax===bx&&ay===by?Math.hypot(R[i][0]-ax,R[i][1]-ay):Math.abs((R[i][0]-ax)*(by-ay)-(R[i][1]-ay)*(bx-ax))/w;if(v>m){m=v;at=i}}return[m,at]},keepP=new Set([0,R.length-1]),S=[[0,R.length-1]];
     while(S.length){const[a,b]=S.pop(),[m,at]=far(a,b);if(m>1.3){keepP.add(at);S.push([a,at],[at,b])}}const F=[...keepP].sort((a,b)=>a-b).map(i=>R[i]);if(F.length>2)d+=F.map((v,i)=>(i?'L':'M')+v.map(n=>n<=0?-9:n>=N?N+9:n).join(' ')).join('')+'Z'}return d})}
  keep.forEach((c,k)=>{const e=k?{c:s.c,o:first,...(s.k!=null&&{k:s.k})}:{...base};if(zone)e.z=zone[k];if(c.r>=1.9)e.l=[at(c)];out.push(e)})});
 // nothing is ever coloured along with something else: a sliver too thin to touch is simply printed in its colour
 out.forEach(s=>{if(s.c>=0&&!s.l){s.x=t.pal[s.c];s.c=-1}});
 for(const s of out)delete s.dead;return{...t,sh:out}};
