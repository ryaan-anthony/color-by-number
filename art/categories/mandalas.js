{const N='Rose window,Tidepool,Ember,Glacier,Orchard,Dusty rose,Harbor light,Neon bloom,Terracotta,Coral reef,Sherbet,Porcelain,Midnight star,Lagoon,Bonfire,Hydrangea,Fern wheel,Tea rose,Compass,Jellyfish,Saffron,Papaya,Plum pie,Gilded plate,Moonflower,Kingfisher,Firework,Frostbite,Meadow ring,Shell,Carousel top,Violet hour,Copper sun,Sea glass,Berry tart,Silver key,Water lily,Pinwheel star,Marigold,Snowdrop,Garden gate,Velvet,Lantern,Candy wheel,Amber,Opal'.split(',');
N.forEach((nm,q)=>Pic('Mandalas',nm,()=>{const cs=PAL[q%12],v=q/12|0;let under=cs[0];
 const pk=(u,no)=>{let c;for(let i=0;i<40;i++){c=pick(cs);if(Math.abs(lum(c)-lum(u))>.17&&c!==no)break}return c};
 const mode=(q*5+v)%6,n0=[12,16,10,18,14,8,20][q%7];
 if(mode===0){B.rays([cs[0],cs[1]],500,500,n0*2)}else if(mode===1){P(cs[1],FULL);for(const[x,y]of[[0,0],[1000,0],[0,1000],[1000,1000]]){ros(x,y,16,90,250,34,[cs[2],cs[3]],.2,cs[4]);P(cs[5],ell(x,y,95));P(cs[0],ell(x,y,52))}}
 else if(mode===2){B.diam([cs[0],cs[1],cs[3]],166)}else if(mode===3){P(cs[4],FULL);for(const[x,y]of[[0,0],[1000,0],[0,1000],[1000,1000]])[210,160,110,60].forEach((r,i)=>P(cs[i%4],ell(x,y,r)))}
 else if(mode===4){P(cs[0],FULL);P(cs[2],poly([[500,-60],[1060,500],[500,1060],[-60,500]]));P(cs[1],poly([[500,20],[980,500],[500,980],[20,500]]))}else B.scal([cs[0],cs[1],dk(cs[1])],143);
 let R=478,n=n0,first=true;
 const disc=r=>{const c=pk(under);P(c,ell(500,500,r));under=c};if(mode!==4)disc(R);else R=455;
 let last='';while(R>62){const kinds=['petal','petal2','tri','dots','seg','dia','round','drop','arch'].filter(k=>k!==last&&!(R<170&&(k==='seg'||k==='dots'||k==='arch'))&&!(first&&(k==='seg'||k==='dots')));const k=pick(kinds);last=k;first=false;
  const a=pk(under),b=pk(a,under),c=pk(b,a);
  const ring=(t,L,w,cols,ins,o=0)=>X(n,i=>{const r=(i+o)*TAU/n;cols.forEach((cc,j)=>{const e=j*.26;P(cc,at(t(R-L+L*e*.5,R-L*e*.75,w*(1-j*.32)),500,500,1,r))})});
  if(R<=125){const m=n>12?n/2:n;const L=R*.86,w=Math.min(Math.PI*R*.6/m,40);X(m,i=>P(i%2&&m%2===0?b:a,at(petal(R*.14,R*.95,w),500,500,1,i*TAU/m)));P(c,ell(500,500,R*.3));break}
  const w0=Math.PI*R/n;
  if(k==='petal'||k==='petal2'){const L=Math.min(rr(130,190),R*.62);if(k==='petal2')ring(petal,L*.9,Math.min(w0*.9,L*.42),[c],0,.5);ring(petal,L,Math.min(w0*.86,L*.42),[a,b,c].slice(0,w0>40?3:2));R-=L*.82}
  else if(k==='round'){const L=Math.min(rr(110,160),R*.55);ring(rp,L,Math.min(w0*.92,L*.5),[a,b,c].slice(0,w0>40?3:2));R-=L*.85}
  else if(k==='arch'){const L=Math.min(110,R*.4);X(n,i=>{P(a,at(ell(0,-R+L*.5,Math.min(w0*.86,L*.55),L*.5),500,500,1,i*TAU/n));P(b,at(ell(0,-R+L*.6,Math.min(w0*.5,L*.32),L*.3),500,500,1,i*TAU/n))});R-=L*.72}
  else if(k==='drop'){const L=Math.min(rr(100,140),R*.5);X(n,i=>{const r=i*TAU/n;P(a,at(drop(0,0,L/200*Math.min(1,w0*.9/(L*.31))),500+Math.sin(r)*(R-L*.55),500-Math.cos(r)*(R-L*.55),1,r+Math.PI));P(b,at(ell(0,-R+L*.36,Math.min(17,w0*.35)),500,500,1,r))});R-=L*.95}
  else if(k==='tri'){const L=Math.min(rr(75,120),R*.42);X(n,i=>{const r=(i+.5)*TAU/n,t=(w,z)=>poly([[0,-R+L*z*.6],[w,-R+L-L*z*.3],[-w,-R+L-L*z*.3]]);P(a,at(t(w0*.92,0),500,500,1,r));if(w0>38)P(b,at(t(w0*.46,.62),500,500,1,r))});R-=L*.86}
  else if(k==='dots'){const e=Math.min(w0*.62,24);X(n,i=>{P(a,at(ell(0,-R+e+9,e),500,500,1,i*TAU/n));if(e>19)P(b,at(ell(0,-R+e+9,e*.5),500,500,1,i*TAU/n))});R-=e*2+16}
  else if(k==='seg'){const L=rr(36,58);X(n*2,i=>P(i%2?a:b,arc(500,500,R,R-L,i*Math.PI/n,(i+1)*Math.PI/n,4)));R-=L}
  else{const L=Math.min(rr(90,130),R*.45),w=Math.min(w0*.8,L*.45);X(n,i=>[a,b,c].slice(0,w>28?3:2).forEach((cc,j)=>{const e=1-j*.36;P(cc,at(poly([[0,-L/2*e],[w*e,0],[0,L/2*e],[-w*e,0]]),500+Math.sin(i*TAU/n)*(R-L/2),500-Math.cos(i*TAU/n)*(R-L/2),1,i*TAU/n))}));R-=L*.92}
  disc(R);if(R<300&&n>12)n=n%3===0?n*2/3:n/2;
 }}))}
