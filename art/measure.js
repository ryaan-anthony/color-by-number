// Finds where each number goes, drops hidden shapes, and joins slivers too small to tap to a neighbour
window.measure=()=>{const N=500,out=[];const cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d',{willReadFrequently:true});
for(const t of PICS){const id=new Int16Array(N*N).fill(-1);const P=t.clips.map(d=>new Path2D(d));
 t.sh.forEach((s,i)=>{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);g.save();g.scale(N/1000,N/1000);if(s.k!=null)g.clip(P[s.k]);g.fill(new Path2D(s.d));g.restore();const a=g.getImageData(0,0,N,N).data;for(let k=0;k<N*N;k++)if(a[k*4+3]>127)id[k]=i});
 // distance to nearest different id (chamfer)
 const D=new Float32Array(N*N);for(let k=0;k<N*N;k++){const x=k%N,y=k/N|0;let v=1e9;if(!x||!y||x==N-1||y==N-1)v=1;else for(const[o,w]of[[-1,1],[-N,1],[-N-1,1.41],[-N+1,1.41]])v=Math.min(v,id[k+o]===id[k]?D[k+o]+w:.5);D[k]=v}
 for(let k=N*N-1;k>=0;k--){const x=k%N,y=k/N|0;if(!x||!y||x==N-1||y==N-1)continue;let v=D[k];for(const[o,w]of[[1,1],[N,1],[N+1,1.41],[N-1,1.41]])v=Math.min(v,id[k+o]===id[k]?D[k+o]+w:.5);D[k]=v}
 const seen=new Uint8Array(N*N),L=t.sh.map(()=>[]);
 for(let k=0;k<N*N;k++){if(seen[k]||id[k]<0)continue;const q=[k],me=id[k];seen[k]=1;let b=k;while(q.length){const c=q.pop();if(D[c]>D[b])b=c;const x=c%N;for(const n of[x?c-1:-1,x<N-1?c+1:-1,c-N,c+N])if(n>=0&&n<N*N&&!seen[n]&&id[n]===me){seen[n]=1;q.push(n)}}
  L[me].push([b%N*2,(b/N|0)*2,Math.round(D[b]*20)/10])}
 const sh=[];let drop=0,tiny=0;t.sh.forEach((s,i)=>{const l=L[i].sort((a,b)=>b[2]-a[2]);if(!l.length){drop++;return}
  if(s.c>=0){if(l[0][2]<6.5){tiny++;s={...s,q:i}}else s={...s,l:l.filter((q,j)=>!j||q[2]>9)}}sh.push(s)});
 // slivers too small to tap are coloured along with the neighbour they touch most
 const pos=new Map();t.sh.forEach((s,i)=>L[i].length&&pos.set(i,pos.size));
 sh.forEach(s=>{if(s.q==null)return;const n={};for(let k=N;k<N*N-N;k++)if(id[k]===s.q)for(const o of[-2,2,-2*N,2*N,-1,1,-N,N]){const j=id[k+o];if(j>=0&&j!==s.q&&sh[pos.get(j)]?.l)n[j]=(n[j]||0)+1}
  const e=Object.entries(n).sort((a,b)=>b[1]-a[1])[0];delete s.q;if(e)s.f=pos.get(+e[0]);else{s.x=t.pal[s.c];s.c=-1}});
 // renumber colours by use
 const m=[],np=[];sh.forEach(s=>{if(s.c>=0){let j=m.indexOf(s.c);if(j<0){j=m.push(s.c)-1;np.push(t.pal[s.c])}s.c=j}});
 out.push({...t,pal:np,sh,_:[drop,tiny]})}return out};
// Folds near-identical colours together so the row of numbers stays short
window.fold=()=>{ // fold near-identical colours together so the number strip stays short
 const L=x=>{const f=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,[r,g,b]=[1,3,5].map(i=>f(parseInt(x.slice(i,i+2),16)/255)),l=Math.cbrt(.4122*r+.5363*g+.0514*b),m=Math.cbrt(.2119*r+.6807*g+.1074*b),s=Math.cbrt(.0883*r+.2817*g+.63*b);return[.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s]};
 for(const t of PICS){let lim=.028,map;do{const rep=[];map=t.pal.map(c=>{const a=L(c),k=rep.find(j=>{const b=L(t.pal[j]);return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])<lim});if(k==null){rep.push(t.pal.indexOf(c));return t.pal.indexOf(c)}return k});lim+=.006}while(new Set(map).size>26);t.sh.forEach(s=>{if(s.c>=0)s.c=map[s.c]})}};
// Draws a contact sheet to look over
window.sheet=(T)=>{const S=250,W=7,c=document.createElement('canvas');c.width=S*W;c.height=S*Math.ceil(T.length/W);const g=c.getContext('2d');T.forEach((t,i)=>{g.save();g.translate(i%W*S,(i/W|0)*S);g.save();g.beginPath();g.rect(0,0,S-5,S-5);g.clip();g.scale(S/1000,S/1000);const P=t.clips.map(d=>new Path2D(d));t.sh.forEach(s=>{g.save();if(s.k!=null)g.clip(P[s.k]);const p=new Path2D(s.d);g.fillStyle=s.c<0?s.x:t.pal[s.c];g.fill(p);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1.5;g.stroke(p);g.restore()});g.restore();g.fillStyle='#fff';g.fillRect(0,0,26,17);g.fillStyle='#000';g.font='bold 13px sans-serif';g.fillText(i+1,3,13);g.restore()});return c.toDataURL('image/jpeg',.88)};
