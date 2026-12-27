// The six looks. For each picture, the finished artwork is worked out once in the chosen material (on the phone's graphics
// chip), and areas then reveal their part of it as they are coloured. The material knows where it is: how far from the edge
// of an area, which way the area runs, and where its middle is.
const LOOK=`#version 300 es
precision highp float;precision highp int;precision highp usampler2D;
uniform sampler2D C,D,R;uniform usampler2D I;uniform int M;in vec2 uv;out vec4 o;
uvec2 pcg(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;v.x+=v.y*1664525u;v.y+=v.x*1664525u;v^=v>>16u;return v;}
vec2 h2(vec2 p){return vec2(pcg(uvec2(ivec2(p)+30000)))/4294967295.;}
float h1(float x){return h2(vec2(x,7.)).x;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+1.).x,f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s/.97;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float tooth(vec2 p){return .5*vn(p/5.4)+.32*vn(p/2.7+9.)+.18*vn(p/1.35+4.);}
vec3 bend(vec3 c,float w){return clamp(c*vec3(1.+.09*w,1.,1.-.12*w),0.,1.);} // warmer or cooler
void main(){
 vec2 p=uv*1000.;vec3 c=texture(C,uv).rgb;float d=texture(D,uv).r;int id=int(texelFetch(I,ivec2(uv*vec2(textureSize(I,0))),0).r);
 vec4 a=texelFetch(R,ivec2(id,0),0),b=texelFetch(R,ivec2(id,1),0);vec2 rh=a.zw;vec2 mid=(p-b.xy)/max(b.zw,8.);
 vec2 e=vec2(1.5/1000.,0);vec2 gd=vec2(texture(D,uv+e.xy).r-texture(D,uv-e.xy).r,texture(D,uv+e.yx).r-texture(D,uv-e.yx).r)/3.;
 vec3 col=c;
 if(M==3){ // watercolor: thin washes on cold-pressed paper
  float t=tooth(p),lit=t-tooth(p+1.3);vec2 w=vec2(fbm(p/85.),fbm(p/85.+31.))-.5;
  float pool=fbm(p/135.+rh*40.+w*1.9),gap=max(0.,(fbm(p/19.+rh*11.)-.57)*9.+(vn(p/3.)-.5)*.8);
  float dd=d-gap,cover=smoothstep(-.25,.85,dd);
  float dir=dot(mid,normalize(vec2(.35+rh.x*.5,1.)));
  float q=.2+1.25*pool+.17*dir;
  q+=(.75*exp(-max(dd,0.)/1.25)+.28*exp(-max(dd,0.)/5.))*(.45+vn(p/14.+rh*7.));       // pigment dries darkest at the rim
  float bl=fbm(p/62.+rh*23.+w*2.4)+(vn(p/4.)-.5)*.045+(vn(p/9.)-.5)*.05;               // blooms where wet met damp
  q+=.42*smoothstep(.035,0.,abs(bl-.6))-.34*smoothstep(.6,.72,bl);
  q*=1.+(.62*(.52-t)*1.5)*(.5+rh.y*.5);                                                // pigment settles in the hollows
  vec3 pc=min(bend(c,(fbm(p/110.+rh*9.)-.5)*2.2),.972);
  vec3 paper=vec3(.988,.979,.957)*(1.+lit*.16);
  col=paper*mix(vec3(1),pow(pc,vec3(max(q,.08))),cover);
  float pen=smoothstep(.95,.35,d)*smoothstep(.25,.6,vn(p/7.)+.25*vn(p/1.2));col*=1.-.3*pen; // the pencil drawing underneath
 }else if(M==1){ // ink: wet washes, then a nib
  float t=tooth(p*1.25),lit=t-tooth(p*1.25+1.2);vec2 w=vec2(fbm(p/70.),fbm(p/70.+31.))-.5;
  float pool=fbm(p/120.+rh*40.+w*2.6),side=dot(mid,vec2(.62,.78));
  float bl=fbm(p/75.+rh*23.+w*3.2)+(vn(p/5.)-.5)*.03;
  float q=.42+1.15*pool+.22*side+.5*exp(-d/7.)+.4*smoothstep(.03,0.,abs(bl-.57))-.25*smoothstep(.57,.7,bl);
  q*=1.+.4*(.5-t);
  vec3 paper=vec3(.965,.94,.88)*(1.+lit*.12);col=paper*pow(min(bend(c,(pool-.5)*-1.6),.96),vec3(max(q,.12)));
  float n=0.,big=smoothstep(14.,34.,min(b.z,b.w));
  for(int k=0;k<2;k++){vec2 z=rot(-.78+(k==1?1.25:0.)+(rh.x-.5)*.3)*p;float s=k==0?7.4:8.6,v=z.y/s+(vn(z/vec2(60.,26.))-.5)*1.1,ln=floor(v),f=abs(v-ln-.5)*s;
   float r=h1(ln+float(k)*91.+rh.y*300.),dark=side*.55+(pool-.5)*1.5+(vn(vec2(z.x/38.+r*70.,ln))-.5)*.75-(k==0?.12:.5);
   float th=clamp(dark*2.6,0.,1.)*(.95+.5*r)*(.75+.5*vn(vec2(z.x/9.,ln)));
   n=max(n,smoothstep(th+.35,th-.35,f+(vn(p/1.1)-.5)*.5)*smoothstep(.02,.12,dark)*smoothstep(2.,5.,d));}
  n*=big*(.72+.28*smoothstep(.3,.6,vn(p/1.6)));
  float wd=.9+2.1*fbm(p/38.+3.)+.5*(vn(p/6.)-.5),line=smoothstep(wd+.45,wd-.45,d+(vn(p/.95)-.5)*.75+(vn(p/2.6+8.)-.5)*.6);
  float dry=.9+.1*vn(p/2.);col=mix(col,vec3(.055,.045,.075)*(1.+.6*pool),max(n*.86,line*dry));
 }else if(M==4){ // colored pencil: strokes of wax catching on the paper's tooth
  float t=.36*vn(p/1.7)+.4*vn(p/.95+5.)+.24*vn(p/3.4+2.);t=clamp((t-.5)*1.6+.5,0.,1.);
  float ang=mix(-.92,a.x+1.57,.0)+(rh.x-.5)*.75,side=dot(mid,vec2(.6,.8)),P=0.;
  for(int k=0;k<3;k++){float s=k==0?3.7:k==1?4.6:3.1;vec2 z=rot(ang+(k==1?.42:k==2?-.2:0.))*(p+vec2(k)*37.);z.y+=z.x*z.x*.00006*(rh.y-.5);
   float v=z.y/s+(fbm(z/vec2(85.,34.)+rh*8.)-.5)*3.2,ln=floor(v),f=v-ln,r=h1(ln+float(k)*57.+rh.y*400.);
   float len=vn(vec2(z.x/(34.+40.*r)+r*90.,ln*3.7)),pr=smoothstep(.12,.62,len)*(.55+.6*r);
   P+=(1.-pow(abs(2.*f-1.),2.2))*pr*(k==0?.52:k==1?.3:.24);}
  float turn=vn(p/80.+rh*30.);
  P=.27+P*.95+.26*(turn-.5)+.13*side+.3*exp(-d/3.2)*(.4+vn(p/16.));
  float cover=smoothstep(-.3,1.1,d-max(0.,(vn(p/11.+rh*5.)-.6)*4.5));
  float dep=(.2+.8*smoothstep(t*.98-.3,t*.98+.24,P))*cover;
  float wax=smoothstep(.62,1.05,P);
  vec3 paper=vec3(.985,.977,.96)*(1.+(t-.5)*.035);
  vec3 pc=min(bend(c,(turn-.5)*1.2),.96);
  col=paper*mix(vec3(1),pow(pc,vec3(1.12+.5*wax)),dep*(.86+.14*wax));
  col=mix(col,col*.72,smoothstep(1.1,.2,d)*smoothstep(.2,.7,1.-t*.7));
 }else if(M==2){ // soft pastel: powder dragged over rough toned paper, then smudged a little
  float t=.34*vn(p/2.3)+.36*vn(p/1.15+7.)+.3*vn(p/4.6+3.);t=clamp((t-.5)*2.1+.5,0.,1.);
  vec2 jit=(vec2(vn(p/1.3+50.),vn(p/1.3+90.))-.5)*7.;vec3 cs=mix(c,texture(C,uv+jit/1000.).rgb,smoothstep(5.,0.,d)*.8);    // powder strays over the edges
  float side=dot(mid,vec2(.55,.83)),A=-.75+(rh.x-.5)*1.1,P=0.,tone=0.;
  for(int k=0;k<2;k++){vec2 z=rot(A+float(k)*.55)*(p+float(k)*61.);z.y+=(vn(z/vec2(140.,90.)+rh*9.)-.5)*9.;float w=k==0?24.:17.,v=z.y/w+rh.y*3.,ln=floor(v),f=v-ln,r=h1(ln+rh.y*500.+float(k)*77.);
   float len=smoothstep(.22,.6,vn(vec2(z.x/(70.+60.*r)+r*70.,ln*2.3))),body=smoothstep(0.,.3,f)*smoothstep(1.,.7,f)*len;
   float drag=.6*vn(vec2(z.x/26.+r*20.,z.y/1.5))+.4*vn(vec2(z.x/12.,z.y/.8));
   P+=body*(k==0?.26:.17)*(.55+.9*drag);tone+=body*(r-.5)*(.5+drag);}
  float cloud=fbm(p/75.+rh*12.)-.5;
  P+=.4+.42*cloud+.1*side;
  float dust=smoothstep(t-.17,t+.2,P),rub=.52+.2*cloud;
  vec3 paper=vec3(.87,.835,.78)*(.93+.14*t);
  vec3 pc=mix(cs,vec3(1.,.99,.97),.03);pc=mix(bend(pc,cloud*1.5),tone>0.?vec3(1.,.985,.95):pc*pc*.8,clamp(abs(tone)*.62,0.,.42));
  col=mix(mix(paper,pc,rub),pc*(1.03-.1*t),dust);
  col*=1.-.07*side;col+=(h2(floor(p*2.)).x-.5)*.022;
 }else if(M==5){ // embroidery: rows of twisted thread, raised, catching the light
  float A=a.x+1.5708+(rh.x-.5)*.22;if(max(b.z,b.w)>330.)A=.35+(rh.x-.5)*.5;
  vec2 z=rot(A)*p;z.y+=(fbm(p/170.+rh*5.)-.5)*22.;float s=6.6,v=z.y/s,ln=floor(v),f=v-ln,r=h1(ln+rh.y*700.),r2=h1(ln*2.3+rh.x*900.);
  float L=74.+46.*r,u=z.x/L+r2*7.,st=floor(u),g=u-st;float q=h2(vec2(ln+rh.y*700.,st)).x;
  f=clamp(f+(q-.5)*.16,0.,1.);float y=2.*f-1.,round_=sqrt(max(0.,1.-y*y));
  float en=min(g,1.-g)*L,dip=smoothstep(-1.2,2.6,en);
  float tw=sin((z.x*1.15+f*s*1.35)*1.55+q*6.),ply=.5+.5*tw,hair=vn(vec2(z.x/7.,z.y*2.7));
  vec2 along=vec2(cos(A),-sin(A)),light=normalize(vec2(-.6,-.8));
  float sheen=pow(abs(dot(vec2(-along.y,along.x),light)),1.5);
  float hi=exp(-pow((y+.28)/.34,2.))*(.35+.65*sheen)*dip*(.55+.45*vn(vec2(g*3.+q*9.,ln)));
  float sh=.36+.64*round_;sh*=.86+.14*ply;sh*=.93+.14*hair;sh*=.74+.26*dip;
  float rim=exp(-d/4.5),up=dot(gd,-light);sh*=1.-.5*exp(-d/1.5);sh*=1.+rim*up*.42;
  sh*=1.+(q-.5)*.15;
  vec3 tc=bend(c,(q-.5)*.5);
  col=pow(tc,vec3(1.+(1.-round_)*.55))*sh*1.14+hi*mix(tc,vec3(1),.55)*.42*(.8+.2*ply);
  float fuzz=smoothstep(.86,.97,vn(rot(A+.6)*p*vec2(.5,2.2)+rh*50.));col=mix(col,min(tc*1.25+.06,1.),fuzz*.3*round_);
 }
 o=vec4(clamp(col,0.,1.),1.);}`;

let GL;const gl2=()=>{if(GL!==undefined)return GL;GL=null;try{const c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false});if(!g)return null;
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,`#version 300 es
 out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0,1);}`));g.attachShader(p,sh(g.FRAGMENT_SHADER,LOOK));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));
 g.useProgram(p);'CDRI'.split('').forEach((n,i)=>g.uniform1i(g.getUniformLocation(p,n),i));g.pixelStorei(g.UNPACK_ALIGNMENT,1);c.addEventListener('webglcontextlost',()=>{GL=undefined;skins.clear()});
 GL={c,g,M:g.getUniformLocation(p,'M'),tex:[0,1,2,3].map(i=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,i<2?g.LINEAR:g.NEAREST],[g.TEXTURE_MAG_FILTER,i<2?g.LINEAR:g.NEAREST]])g.texParameteri(g.TEXTURE_2D,k,v);return x})}}catch(e){console.warn(e)}return GL};

// Which area each point belongs to, how far it is from that area's edge, and the lie of every area
const lay={};
function layOf(t,N){if(lay[N]?.t===t)return lay[N];const c=lay[N]?.c||document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true}),k=N/1000;g.setTransform(k,0,0,k,0,0);
 t.sh.forEach((s,i)=>{if(s.o!=null)return;const n=i+1;g.fillStyle=`rgb(${n&255},${n>>8},${(n*89+31)&255})`;if(s.k!=null){g.save();g.clip(t.K[s.k]);g.fill(t.P[i]);g.restore()}else g.fill(t.P[i])});
 const a=g.getImageData(0,0,N,N).data,n=t.sh.length+1,id=new Uint16Array(N*N),d=new Float32Array(N*N),Z=new Float64Array(n*8),R=new Float32Array(n*8);
 for(let y=0,j=0;y<N;y++)for(let x=0;x<N;x++,j++){const v=a[j*4]|a[j*4+1]<<8;id[j]=v<n&&((v*89+31)&255)===a[j*4+2]?v:x?id[j-1]:y?id[j-N]:0;const z=id[j]*8;Z[z]++;Z[z+1]+=x;Z[z+2]+=y;Z[z+3]+=x*x;Z[z+4]+=y*y;Z[z+5]+=x*y}
 const u=1/k,E=.5*u,A=.96*u,G=1.36*u;d.fill(1e3);
 for(let j=0;j<N*N;j++){const v=id[j];if((j+1)%N&&id[j+1]!==v)d[j]=d[j+1]=E;if(j+N<N*N&&id[j+N]!==v)d[j]=d[j+N]=E}
 for(let y=1;y<N;y++)for(let x=1,j=y*N+1;x<N-1;x++,j++)d[j]=Math.min(d[j],d[j-1]+A,d[j-N]+A,d[j-N-1]+G,d[j-N+1]+G);
 for(let y=N-2;y>=0;y--)for(let x=N-2,j=y*N+N-2;x>0;x--,j--)d[j]=Math.min(d[j],d[j+1]+A,d[j+N]+A,d[j+N+1]+G,d[j+N-1]+G);
 for(let i=0;i<n;i++){const z=i*8,m=Z[z]||1,x=Z[z+1]/m,y=Z[z+2]/m,xx=Z[z+3]/m-x*x,yy=Z[z+4]/m-y*y,xy=Z[z+5]/m-x*y,r=i*4,q=n*4+r,f=v=>(v=Math.sin(v)*43758.5453)-Math.floor(v);
  R[r]=.5*Math.atan2(2*xy,xx-yy);R[r+1]=0;R[r+2]=f(i*12.9898+1);R[r+3]=f(i*78.233+2);R[q]=x*u;R[q+1]=y*u;R[q+2]=2*Math.sqrt(xx)*u;R[q+3]=2*Math.sqrt(yy)*u}
 return lay[N]={t,c,id,d,R,n}}
const skins=new Map(),flat=document.createElement('canvas');
function skinOf(t,m,N){const key=t.id+m.id+N;let c=skins.get(key);if(c){skins.delete(key);skins.set(key,c);return c}let G=gl2();if(G?.g.isContextLost()){GL=undefined;G=gl2()}if(!G||G.g.isContextLost())return null;const{g}=G,F=Math.min(N,1024),L=layOf(t,F);
 flat.width=flat.height=N;const k=flat.getContext('2d');k.setTransform(N/1000,0,0,N/1000,0,0);k.lineWidth=1.4;t.sh.forEach((s,i)=>{if(s.o!=null)return;k.save();if(s.k!=null)k.clip(t.K[s.k]);k.fillStyle=k.strokeStyle=s.c<0?s.x:tint(t.pal[s.c],m);k.fill(t.P[i]);k.stroke(t.P[i]);k.restore()});
 const up=(i,f)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,G.tex[i]);f()};
 up(0,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,flat));up(1,()=>g.texImage2D(g.TEXTURE_2D,0,g.R16F,F,F,0,g.RED,g.FLOAT,L.d));up(2,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,L.n,2,0,g.RGBA,g.FLOAT,L.R));up(3,()=>g.texImage2D(g.TEXTURE_2D,0,g.R16UI,F,F,0,g.RED_INTEGER,g.UNSIGNED_SHORT,L.id));
 G.c.width=G.c.height=N;g.viewport(0,0,N,N);g.uniform1i(G.M,m.skin);g.drawArrays(g.TRIANGLES,0,3);
 c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(G.c,0,0);
 // keep a couple of full pictures and a handful of small ones
 skins.set(key,c);const same=[...skins.keys()].filter(x=>x.endsWith(''+N)&&skins.get(x).width===N);while(same.length>(N>1500?2:6)){const x=same.shift();skins.get(x).width=0;skins.delete(x)}
 return c}
