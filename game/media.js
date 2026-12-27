// Real media are made of marks, so that is how these are made: every area is hatched, painted or stitched stroke by stroke,
// each stroke with its own start, lift, pressure and small mistakes, over a sheet whose surface catches the pigment.
// One picture in one medium is made once, kept, and then revealed area by area.
const NOISE=`precision highp float;precision highp int;precision highp sampler2D;precision highp usampler2D;
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,f.x),mix(h2(i+vec2(0,1)).x,h2(i+1.).x,f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;p=mat2(.82,.57,-.57,.82)*p;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+17.3;a*=.5;}return s/.97;}
vec2 wob(vec2 p){return vec2(vn(p/31.+3.)-.5,vn(p/31.+80.)-.5)*3.2+vec2(vn(p/9.+30.)-.5,vn(p/9.+60.)-.5)*1.1;}
`;
// the sheet's surface: r tooth (1 = high spot), g broad cockle, b fibres, a weave
const SHEET=NOISE+`in vec2 uv;out vec4 o;uniform int M;
void main(){vec2 p=uv*1000.;float t=0.,c=vn(p/140.)*.6+vn(p/47.+9.)*.4,f=0.;
 vec2 w=p+vec2(vn(p/7.),vn(p/7.+40.))*3.;
 if(M==3||M==1){float a=vn(mat2(.8,.6,-.6,.8)*w/5.2),b=vn(mat2(.45,-.89,.89,.45)*w/2.9+11.),e=vn(p/1.4+5.);t=.4*a+.36*b+.24*e;}                      // cold-pressed, dimpled
 else if(M==2){float a=vn(mat2(.8,.6,-.6,.8)*w/3.),b=vn(mat2(.45,-.89,.89,.45)*w/1.5+8.),e=vn(p/.8+4.);t=.34*a+.4*b+.26*e;}                      // sanded pastel paper
 else{float a=vn(mat2(.8,.6,-.6,.8)*w/1.9),b=vn(mat2(.45,-.89,.89,.45)*p/1.05+8.),e=vn(p/4.5+30.);t=.38*a+.42*b+.2*e;}                                                    // drawing paper
 for(int k=0;k<3;k++){float A=float(k)*1.13+.4;vec2 q=mat2(cos(A),sin(A),-sin(A),cos(A))*(p+vec2(vn(p/23.+float(k)*9.)*16.));f=max(f,smoothstep(.86,.97,vn(vec2(q.x/26.,q.y/.95)+float(k)*50.)));}
 o=vec4(clamp((t-.5)*1.9+.5,0.,1.),c,f,1.);}`;
// everything that lies under the strokes: bare paper or cloth, and wet washes
const WASH=NOISE+`in vec2 uv;out vec4 o;uniform sampler2D C,D,R,H;uniform usampler2D I;uniform int M,bare;uniform float px;
vec3 dens(vec3 c,float d){return pow(clamp(c,.012,.995),vec3(max(d,0.)));}
float ridge(vec2 p){return 1.-abs(fbm(p)*2.-1.);}
void main(){vec2 p=uv*1000.;vec4 s=texture(H,uv);float e=1./1000.;
 float lit=(texture(H,uv+vec2(e,e)).r-texture(H,uv-vec2(e,e)).r);
 vec3 paper=vec3(.982,.972,.945)-(.5-s.g)*.014-lit*(M==4?.045:.085)-s.b*.018;
 if(M==2)paper=vec3(.86,.815,.74)-(.5-s.g)*.03-lit*.07-s.b*.06;
 if(M==5){ // linen: over and under, uneven yarns
  vec2 q=p+vec2(vn(p/40.)-.5,vn(p/40.+20.)-.5)*5.;float P=5.4;vec2 c=q/P,i=floor(c),f=c-i-.5;float over=mod(i.x+i.y,2.),ax=over>.5?f.x:f.y,al=over>.5?f.y:f.x,id=over>.5?i.x:i.y+300.;
  float wd=.36+.13*h1(id+7.)+.08*(vn(vec2(id*9.,(over>.5?q.y:q.x)/17.))-.5),y=ax/wd,r=sqrt(max(0.,1.-y*y)),h=r*cos(al*2.6);float yarn=.82+.24*vn(vec2(ax*26.+id*5.,al*4.+(over>.5?i.y:i.x)*4.))+.1*(h1(id)-.5);
  paper=mix(vec3(.5,.44,.36),vec3(.93,.885,.8)*yarn*(.72+.34*h-.12*y),smoothstep(.0,.35,h));}
 if(bare==1){o=vec4(M==2?mix(paper,vec3(1.),.45):M==5?mix(paper,vec3(1.),.68):paper,1.);return;}
 vec3 col=paper;
 if(M==3||M==1){ // a wash, laid with a loaded brush and left to dry
  vec2 u=(p+wob(p))/1000.;int a=int(texture(I,u).r);vec4 A=texelFetch(R,ivec2(a,0),0),B=texelFetch(R,ivec2(a,1),0);vec3 c=texture(C,u).rgb;float d=max(texture(D,u).r-.5,0.),r1=A.z,r2=A.w,r3=h1(r1*91.+r2*17.),ext=max(12.,min(B.z,B.w));
  vec2 z=p-B.xy;float T=1.35+(r1-.5)*1.7;vec2 dir=vec2(cos(T),sin(T));float g=clamp(dot(z,dir)/(length(B.zw)+8.),-1.,1.);
  vec2 q=p/86.+r1*40.;q+=1.3*vec2(fbm(q+3.),fbm(q+19.));float cloud=fbm(q)-.5,small=fbm(p/21.+q*.6)-.5;
  float wet=smoothstep(9.,34.,ext);
  float K=.8+.3*g+wet*cloud*1.7+small*.4;
  // brush direction left in the wash
  float ax=A.x+(r3-.5)*.5;vec2 b=vec2(cos(ax)*p.x+sin(ax)*p.y,-sin(ax)*p.x+cos(ax)*p.y);K+=(vn(vec2(b.x/120.,b.y/7.)+r2*70.)-.5)*.2;
  // a second, smaller layer once the first is dry: hard edge, darker rim
  float gl=fbm(p/(38.+40.*r2)+vec2(r2*90.,r1*31.)+vec2(0,g*.9))+g*.16-.53,fw=.012;float on=wet*smoothstep(-fw,fw,gl);K+=on*.3+wet*.4*exp(-abs(gl-.012)/.011)*step(0.,gl+.008)*(.4+.6*vn(p/14.));
  // a bloom where a drop ran back
  if(r3>.62&&ext>26.){vec2 bc=B.xy+(vec2(h1(r1*7.),h1(r2*9.))-.5)*B.zw*.9;float bd=length(p-bc),an=atan(p.y-bc.y,p.x-bc.x),br=ext*(.34+.22*r2)*(1.+.42*(fbm(vec2(an*2.2+9.,r1*50.)+p/60.)-.5)+.16*(vn(p/5.)-.5));float x=bd-br;K-=.36*smoothstep(3.,-br*.7,x)*(.7+.6*vn(p/11.));K+=.42*exp(-abs(x)/2.3)*(.35+.65*vn(p/9.+4.));}
  // pigment carried to the drying edge
  float rim=vn(p/19.+r2*30.);K+=(.62*exp(-d/1.5)+.26*exp(-d/6.))*(.3+.95*rim);
  float lum=dot(c,vec3(.3,.6,.1));K+=(.5-s.r)*.42*(.5+.7*(1.-lum))+(vn(p/1.1)-.5)*.13;
  // skipped slivers of paper, and dry brush where the bristles ran out
  float gap=2.*smoothstep(.7,.84,vn(p/85.+r1*20.))*smoothstep(8.,22.,ext),cov=gap<.05?1.:smoothstep(gap-.5,gap+.5,d+(s.r-.5)*.5);
  float dry=smoothstep(.55,1.,-g+.35*(vn(vec2(b.x/60.,b.y/4.)+r1*9.)-.5))*step(.7,r2)*wet;cov*=1.-dry*smoothstep(.62,.38,s.r);
  // neighbouring pigment on the same brush
  float sat=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));vec3 w=c*mix(vec3(1.),mix(vec3(1.1,.98,.86),vec3(.9,.99,1.12),smoothstep(-.22,.22,cloud+(r3-.5)*.3)),smoothstep(.03,.3,sat));
  float strong=M==1?1.18:.98;col=paper*mix(vec3(1.),dens(mix(c,w,.75),K*strong),cov);
  // specks flicked off the brush
  vec2 gi=floor(p/83.),gf=h2(gi+5.);if(gf.x>.8){vec2 sc=(gi+.2+.6*h2(gi+9.))*83.;float sr=1.+3.*gf.y*gf.y,sd=length(p-sc)+(vn(p/2.)-.5)*1.2-sr;vec3 k=texture(C,h2(gi+31.)).rgb;col*=mix(vec3(1.),dens(k,.5),smoothstep(.5,-.5,sd)*(.55+.45*exp(-abs(sd))));}
 }else if(M==2){ // first pastel layer, rubbed in with a finger
  vec2 u=(p+wob(p)*1.7+(vec2(vn(p/2.),vn(p/2.+9.))-.5)*4.)/1000.;vec3 c=texture(C,u).rgb;float k=.5+.4*(fbm(p/60.)-.5);col=mix(paper,c,clamp(k+.35*(s.r-.5),0.,1.)*.86);
 }else if(M==4){vec3 c=texture(C,(p+wob(p))/1000.).rgb;col=paper*mix(vec3(1.),c,.16);} // colour dust rubbed into the paper
 else if(M==5){vec3 c=texture(C,uv).rgb;float d=texture(D,uv).r;col=c*.66*(.9+.2*s.r);}
 o=vec4(col,1.);}`;
// one instance = one mark: a curved ribbon from a to b
const MARKV=`#version 300 es
`+NOISE+`layout(location=0)in vec4 ab;layout(location=1)in vec4 k;layout(location=2)in vec4 l;layout(location=3)in vec4 c;uniform int M;uniform float px;
out vec2 q;out vec2 w;flat out vec4 K;flat out vec4 C;flat out vec2 T;flat out float kind;
void main(){float u=float(gl_VertexID>>1)/8.,v=float(gl_VertexID&1)*2.-1.;vec2 a=ab.xy,b=ab.zw,m=k.xy;vec2 p=mix(mix(a,m,u),mix(m,b,u),u),t=mix(m-a,b-m,u);t=length(t)>1e-4?normalize(t):vec2(1,0);
 float W=k.z*.5,pad=M==5?W*.75+.8:.9/px+.4;kind=l.w;p+=vec2(-t.y,t.x)*v*(W+pad);if(kind>.5)p+=wob(p);
 q=vec2(l.x+u*length(b-a),v*(W+pad));w=p;K=vec4(l.y,W,k.w,l.z);C=c;T=t;gl_Position=vec4(p.x/500.-1.,1.-p.y/500.,0,1);}`;
const MARKF=NOISE+`in vec2 q;in vec2 w;flat in vec4 K;flat in vec4 C;flat in vec2 T;flat in float kind;out vec4 o;uniform sampler2D H;uniform int M;uniform float px;
void main(){float s=q.x,L=K.x,W=K.y,P=K.z,z=K.w,v=q.y/W;vec4 pa=texture(H,w/1000.);float tooth=pa.r,aa=.7/px;
 if(M==4||(M==3&&kind>.5)){ // a wax or graphite point, dragged over the tooth
  float n=vn(vec2(s/13.,z*97.)),wide=.72+.4*vn(vec2(s/19.,z*31.)),x=abs(v)/wide;
  float lift=smoothstep(-.5,W*1.1+4.*h1(z*3.),s)*smoothstep(-.5,W*1.5+9.*h1(z*7.),L-s);
  float pr=P*(.7+.5*n)*(.42+.58*lift)*(1.-.62*x*x*x);
  float grain=vn(vec2(s/9.,q.y*1.7+z*60.))*.2;                          // the point's own scratches
  float g=smoothstep(-.3,.42,pr+grain-.02-(1.-tooth)*.62)*smoothstep(1.06,.7,x);
  g*=.86+.2*vn(w/1.2);
  o=vec4(mix(vec3(1.),C.rgb,clamp(g,0.,1.)),1.);
 }else if(M==2){ // the side of a chalk stick: broken edges, streaks where grit caught, powder in the hollows
  float edge=1.-abs(v)+(vn(vec2(s/3.2,z*40.+sign(v)*9.))-.5)*.34;
  float str=.6*vn(vec2(s/70.+z*20.,q.y/1.15+z*90.))+.4*vn(vec2(s/28.,q.y/2.9+z*50.));
  float lift=smoothstep(-1.,7.,s+(vn(vec2(q.y/2.,z*70.))-.5)*9.)*smoothstep(-1.,12.,L-s+(vn(vec2(q.y/1.7,z*30.))-.5)*16.);
  float pr=P*(.45+.85*str)*(.5+.5*lift)*(.75+.5*vn(vec2(s/24.,z*11.)));
  float g=smoothstep(-.12,.2,pr-(1.-tooth)*.74)*smoothstep(0.,.16,edge)*lift;
  float powder=.22*P*smoothstep(0.,.5,edge)*lift;float a=clamp(max(g*.95,powder),0.,1.);
  vec3 c=C.rgb*(.965+.07*vn(w/1.3))+(str-.5)*.035;o=vec4(c*a,a);
 }else if(M==1){ // a dip pen: swells with pressure, starves, and feathers a touch into the paper
  float sw=.5+.5*vn(vec2(s/26.,z*41.))+.22*(vn(vec2(s/6.,z*13.))-.5),tp=kind>.5?smoothstep(-2.,7.,s)*smoothstep(-2.,11.,L-s):smoothstep(-1.,5.,s)*smoothstep(0.,L*.55,L-s);
  float hw=W*sw*(.25+.75*tp)+(vn(w/1.6)-.5)*.5+(tooth-.5)*.35,x=hw-abs(q.y);float a=smoothstep(-aa,aa,x);
  float skip=smoothstep(.2,.42,tooth+P*.6-.25+.3*vn(vec2(s/34.,z*77.)));a*=mix(skip,1.,kind>.5?.75:.35);a*=.86+.14*smoothstep(0.,1.2,abs(x));
  o=vec4(mix(vec3(1.),C.rgb,a),1.);
 }else{ // a stitch of stranded cotton, lit from the upper left, with its shadow on whatever is under it
  float e=min(s,L-s),end=smoothstep(-.2,W*1.5,e),hw=W*(.72+.28*end)*(.93+.14*vn(vec2(s/11.,z*30.)));float y=q.y/hw,r=sqrt(max(0.,1.-y*y));
  vec2 n2=vec2(-T.y,T.x);float dark=.22*smoothstep(1.75,.9,abs(q.y-dot(n2,vec2(.6,.8))*W*.28)/hw)*smoothstep(-1.,1.5,e+1.);
  float a=smoothstep(aa,-aa,abs(q.y)-hw)*smoothstep(-.3,.5,e);
  float ang=asin(clamp(y,-1.,1.)),ply=ang*1.9+s*.42/W+z*6.28,st=.5+.5*cos(ply*2.),fil=vn(vec2(ang*7.+s*.9/W+z*40.,s/7.));
  vec3 N=normalize(vec3(n2*y*.95,r+.18));N.xy+=n2*(sin(ply*2.))*.2;N.xy-=T*(smoothstep(W*2.,0.,s)-smoothstep(W*2.,0.,L-s))*.28;N=normalize(N);
  float df=max(0.,dot(N,normalize(vec3(-.5,-.62,.72)))),th=dot(vec3(T,0.),normalize(vec3(-.3,-.42,1.1))),sp=pow(max(0.,1.-th*th),14.)*pow(r,3.)*(.35+.65*fil);
  vec3 c=C.rgb*(.7+.47*df)*(.91+.13*st)*(.92+.15*fil)*(.88+.12*end);c+=(.07+.24*C.rgb)*sp*smoothstep(.2,.8,df+.1);
  // a few loose fibres
  o=vec4(c*a,a+(1.-a)*dark);}
}`;
let GL;
function gl2(){if(GL!==undefined)return GL;GL=null;try{const c=document.createElement('canvas'),g=c.getContext('webgl2',{antialias:false,preserveDrawingBuffer:true,alpha:false});if(!g)return null;
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},V='#version 300 es\n',FULL=V+'out vec2 uv;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;uv=vec2(q.x,1.-q.y);gl_Position=vec4(q*2.-1.,0,1);}';
 const prog=(v,f)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,v));g.attachShader(p,sh(g.FRAGMENT_SHADER,V+f));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);'CDRIH'.split('').forEach((n,i)=>g.uniform1i(g.getUniformLocation(p,n),i));const u={};for(const n of['M','bare','px'])u[n]=g.getUniformLocation(p,n);return{p,u}};
 g.pixelStorei(g.UNPACK_ALIGNMENT,1);const tex=[0,1,2,3,4].map(i=>{const x=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,x);const f=i==2||i==3?g.NEAREST:g.LINEAR;for(const[k,v]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,f],[g.TEXTURE_MAG_FILTER,f]])g.texParameteri(g.TEXTURE_2D,k,v);return x});
 const none=g.createVertexArray(),vao=g.createVertexArray(),buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,64,i*16);g.vertexAttribDivisor(i,1)}
 GL={c,g,tex,none,vao,buf,fb:g.createFramebuffer(),sheet:prog(FULL,SHEET),wash:prog(FULL,WASH),mark:prog(MARKV,MARKF),H:''}}catch(e){console.warn(e)}return GL}

// Which area each point belongs to, how far it is from that area's edge, and the size and lie of every area
const lay={};
function layOf(t,N){if(lay[N]?.t===t)return lay[N];const c=lay[N]?.c||document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d',{willReadFrequently:true}),k=N/1000;g.setTransform(k,0,0,k,0,0);
 t.sh.forEach((s,i)=>{if(s.o!=null)return;const n=i+1;g.fillStyle=`rgb(${n&255},${n>>8|(n*37+11&63)<<2},${(n*89+31)&255})`;if(s.k!=null){g.save();g.clip(t.K[s.k]);g.fill(t.P[i]);g.restore()}else g.fill(t.P[i])});
 const a=g.getImageData(0,0,N,N).data,n=t.sh.length+1,id=new Uint16Array(N*N),d=new Float32Array(N*N),Z=new Float64Array(n*8),R=new Float32Array(n*8),box=new Int16Array(n*4);for(let i=0;i<n;i++)box[i*4]=box[i*4+1]=N;
 for(let y=0,j=0;y<N;y++)for(let x=0;x<N;x++,j++){const v=a[j*4]|(a[j*4+1]&3)<<8;id[j]=v<n&&((v*89+31)&255)===a[j*4+2]&&(v*37+11&63)===a[j*4+1]>>2?v:x?id[j-1]:y?id[j-N]:0;const z=id[j]*8,b=id[j]*4;Z[z]++;Z[z+1]+=x;Z[z+2]+=y;Z[z+3]+=x*x;Z[z+4]+=y*y;Z[z+5]+=x*y;if(x<box[b])box[b]=x;if(y<box[b+1])box[b+1]=y;if(x>box[b+2])box[b+2]=x;if(y>box[b+3])box[b+3]=y}
 const u=1/k,E=.5*u,A=.96*u,G=1.36*u;d.fill(1e3);
 for(let j=0;j<N*N;j++){const v=id[j];if((j+1)%N&&id[j+1]!==v)d[j]=d[j+1]=E;if(j+N<N*N&&id[j+N]!==v)d[j]=d[j+N]=E}
 for(let y=1;y<N;y++)for(let x=1,j=y*N+1;x<N-1;x++,j++)d[j]=Math.min(d[j],d[j-1]+A,d[j-N]+A,d[j-N-1]+G,d[j-N+1]+G);
 for(let y=N-2;y>=0;y--)for(let x=N-2,j=y*N+N-2;x>0;x--,j--)d[j]=Math.min(d[j],d[j+1]+A,d[j+N]+A,d[j+N+1]+G,d[j+N-1]+G);
 const areas=[];
 for(let i=0;i<n;i++){const z=i*8,m=Z[z]||1,x=Z[z+1]/m,y=Z[z+2]/m,xx=Z[z+3]/m-x*x,yy=Z[z+4]/m-y*y,xy=Z[z+5]/m-x*y,r=i*4,q=n*4+r,f=v=>(v=Math.sin(v)*43758.5453)-Math.floor(v),h=Math.hypot((xx-yy)/2,xy),ax=.5*Math.atan2(2*xy,xx-yy);
  R[r]=ax;R[r+2]=f(i*12.9898+1);R[r+3]=f(i*78.233+2);R[q]=x*u;R[q+1]=y*u;R[q+2]=2*Math.sqrt(xx)*u;R[q+3]=2*Math.sqrt(yy)*u;
  if(i&&Z[z]>6)areas.push({i,x:x*u,y:y*u,ax,major:4*Math.sqrt((xx+yy)/2+h)*u,minor:4*Math.sqrt(Math.max(0,(xx+yy)/2-h))*u,n:Z[z]*u*u,b:[box[r]*u,box[r+1]*u,(box[r+2]+1)*u,(box[r+3]+1)*u]})}
 return lay[N]={t,c,id,d,R,n,N,k,areas}}

// ---- making marks ----
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const drift=(x,y,s)=>(Math.sin(x*.021+s)+Math.sin(y*.017+s*2.3)+Math.sin((x+y)*.0113+s*4.1))/3; // slow wandering, -1..1
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
class Marks{constructor(){this.a=new Float32Array(1<<16);this.n=0}
 add(x0,y0,mx,my,x1,y1,w,press,s0,len,seed,kind,c){let a=this.a;const o=this.n*16;if(o+16>a.length){a=new Float32Array(a.length*2);a.set(this.a);this.a=a}a[o]=x0;a[o+1]=y0;a[o+2]=x1;a[o+3]=y1;a[o+4]=mx;a[o+5]=my;a[o+6]=w;a[o+7]=press;a[o+8]=s0;a[o+9]=len;a[o+10]=seed;a[o+11]=kind;a[o+12]=c[0];a[o+13]=c[1];a[o+14]=c[2];a[o+15]=1;this.n++}
 shuffle(from,r){const a=this.a,t=new Float32Array(16);for(let i=this.n-1;i>from;i--){const j=from+Math.floor(r()*(i-from+1));t.set(a.subarray(i*16,i*16+16));a.copyWithin(i*16,j*16,j*16+16);a.set(t,j*16)}}}
// straight passes across an area at one angle; put(x0,y0,x1,y1) gets every pass, already cut to length
function passes(L,A,th,gap,min,max,r,put,lap=.12){const{id,N,k}=L,c=Math.cos(th),s=Math.sin(th),cx=(A.b[0]+A.b[2])/2,cy=(A.b[1]+A.b[3])/2,hx=(A.b[2]-A.b[0])/2,hy=(A.b[3]-A.b[1])/2,al=Math.abs(hx*c)+Math.abs(hy*s)+2,ac=Math.abs(hx*s)+Math.abs(hy*c),st=A.minor<14?1:2;
 for(let v=-ac+gap*r()*.8;v<ac;v+=gap*(.72+.56*r())){let from=null;const ox=cx-v*s,oy=cy+v*c;for(let u=-al;;u+=st){const x=(ox+u*c)*k|0,y=(oy+u*s)*k|0,on=u<=al&&x>=0&&y>=0&&x<N&&y<N&&id[y*N+x]===A.i;if(on){if(from===null)from=u}else if(from!==null){let a=from-.5,b=u-st*.5;from=null;
   while(b-a>.6){let e=a+min+(max-min)*r();if(b-e<min*.55)e=b;put(ox+a*c,oy+a*s,ox+e*c,oy+e*s,a===from,e===b);if(e>=b)break;a=e-(e-a)*lap*r()*2}}if(u>al)break}}}
const lean=(L,A,r,wild=.35)=>A.major/Math.max(1,A.minor)>1.7?A.ax+(r()-.5)*wild*.6:-.88+(r()-.5)*wild*1.6;
// hand-drawn outlines: walk each visible edge, lifting the pen now and then
let probe;
function outlines(t){if(t.edge)return t.edge;const out=[];probe||=document.createElementNS('http://www.w3.org/2000/svg','path');t.sh.forEach((s,i)=>{if(s.o!=null)return;for(const d of s.d.match(/[Mm][^Mm]*/g)||[]){if(d[0]==='m')return out.push({i,p:walk(s.d)});out.push({i,p:walk(d)})}});return t.edge=out;
 function walk(d){probe.setAttribute('d',d);const n=probe.getTotalLength(),m=Math.max(2,Math.ceil(n/4.5)),p=new Float32Array(m*2+2);for(let j=0;j<=m;j++){const q=probe.getPointAtLength(n*j/m);p[j*2]=q.x;p[j*2+1]=q.y}return p}}
function contour(M,L,t,r,w,press,col,o={}){const{id,N,k}=L,K=t.sh;for(const{i,p}of outlines(t)){const A=i+1,m=p.length/2-1,c=typeof col==='function'?col(i):col;if(!c)continue;
  const seen=j=>{const x=p[j*2]*k,y=p[j*2+1]*k;if(x<2||y<2||x>N-3||y>N-3)return false;for(const[a,b]of[[0,0],[2,0],[-2,0],[0,2],[0,-2]])if(id[(y+b|0)*N+(x+a|0)]===A)return true;return false};
  let j=0;while(j<m){while(j<m&&!seen(j))j++;let e=j;const lim=j+(o.run||26)*(.5+r())|0;while(e<m&&e<lim&&seen(e+1))e++;const n=e-j;if(n>=1){let len=0;for(let q=j;q<e;q++)len+=Math.hypot(p[q*2+2]-p[q*2],p[q*2+3]-p[q*2+1]);const seed=r(),dx=(r()-.5)*(o.off||.7),dy=(r()-.5)*(o.off||.7),pr=press*(.75+.5*r());let s0=0;
    for(let q=j;q<e;q+=2){const z=Math.min(e,q+2),x0=p[q*2]+dx,y0=p[q*2+1]+dy,x1=p[z*2]+dx,y1=p[z*2+1]+dy,mx=z-q>1?2*(p[q*2+2]+dx)-(x0+x1)/2:(x0+x1)/2,my=z-q>1?2*(p[q*2+3]+dy)-(y0+y1)/2:(y0+y1)/2;M.add(x0,y0,mx,my,x1,y1,w,pr,s0,len,seed,1,c);s0+=Math.hypot(x1-x0,y1-y0)}}
   j=Math.max(e,j+1)}}}
// a slightly bowed stroke, as a hand swings it, turned a little more freely when there is room
function stroke(M,L,A,x0,y0,x1,y1,w,press,r,c,{bow=.035,turn=.3,over=1.6,seed=A.i}={}){over*=.8;let mx=(x0+x1)/2,my=(y0+y1)/2,dx=(x1-x0)/2,dy=(y1-y0)/2;const h=Math.hypot(dx,dy)||.1,room=Math.min(1,(L.d[(my*L.k|0)*L.N+(mx*L.k|0)]||0)/24),a=drift(mx,my,seed)*turn*room+(r()-.5)*.09,ca=Math.cos(a),sa=Math.sin(a);[dx,dy]=[dx*ca-dy*sa,dx*sa+dy*ca];
 const g=1+(r()*1.35-.62)*over/h,b=(bow+.03*(r()-.5))*h*2;M.add(mx-dx*g,my-dy*g,mx-dy/h*b,my+dx/h*b,mx+dx*g,my+dy*g,w,press,0,h*2*g,r(),0,c)}
const kin=(hex,l,c,h)=>memo[`k${l},${c},${h}${hex}`]??=(([L,C,H])=>rgb(toHex(Math.min(.99,Math.max(.06,L+l*(l<0&&L>.86?1-(L-.86)*4.6:1))),Math.max(0,C*c),H+h)))(toLch(hex));
const root=(c,n)=>c.map(v=>Math.max(.004,v)**(1/n));
// which side of the area is in shade: 0 light .. 1 dark
const side=(A,x,y)=>Math.min(1,Math.max(0,.5+((x-A.x)*.5+(y-A.y)*.8)/Math.max(18,A.major*.75)));

const MAKE={
 4(M,L,t,hexOf){ // coloured pencil: a light first pass, a second across it, a darker pencil in the shade, then the edge
  for(const A of L.areas){const r=rng(A.i*977+5),x=hexOf(A.i-1),a=lean(L,A,r),big=Math.min(1,A.minor/60),w=Math.min(6.6,3.4+A.minor*.05),lum=toLch(x)[0];
   const base=root(kin(x,.02,1,.05),1.9),main=root(kin(x,-.005,1.04,-.03),1.75),deep=root(kin(x,-.13,1.05,-.16),2.1),glow=root(kin(x,.05,1.05,.22),2.4);
   passes(L,A,a,w*.62,26+big*22,58+big*66,r,(p,q,u,v)=>stroke(M,L,A,p,q,u,v,w*(1+.25*r()),.62+.2*drift(p,q,A.i),r,r()<.2?glow:base));
   passes(L,A,a+.24+.3*r(),w*.72,22+big*18,46+big*54,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2);stroke(M,L,A,p,q,u,v,w*(.8+.35*r()),.5+.3*k+.14*drift(p,q,A.i+9),r,main)});
   if(A.minor>13)passes(L,A,a-.5-.3*r(),w*.8,14+big*12,30+big*34,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2)+.16*drift(p,q,A.i+3);if(k>.52+.2*r())stroke(M,L,A,p,q,u,v,w*.8,.3+.5*(k-.4),r,deep)})}
  contour(M,L,t,rng(7),3,.7,i=>root(kin(hexOf(i),-.12,1.05,-.05),1.7),{run:22,off:1.5})},
 2(M,L,t,hexOf){ // soft pastel: broad side strokes, then the stick turned on its edge for lights and darks
  for(const A of L.areas){const r=rng(A.i*773+3),x=hexOf(A.i-1),a=lean(L,A,r,.6),big=Math.min(1,A.minor/90),w=Math.min(24,4+A.minor*.26),mid=[kin(x,0,1.04,0),kin(x,.022,1,.05),kin(x,-.025,1.06,-.05)],lt=[kin(x,.07,.92,.07),kin(x,.05,1.05,.14)],dk=[kin(x,-.075,1.03,-.08),kin(x,-.11,.95,-.16)];
   passes(L,A,a,w*.6,30+big*30,60+big*90,r,(p,q,u,v)=>stroke(M,L,A,p,q,u,v,w*(.8+.4*r()),.74+.2*drift(p,q,A.i),r,mid[r()*3|0],{over:1.9,turn:.4}));
   if(A.minor>12){const n=Math.min(11,2.5+A.minor*.09);
    passes(L,A,a+(r()-.5)*.7,n*1.25,18+big*16,34+big*52,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2)+.2*drift(p,q,A.i+3),z=r();if(k>.6&&z<.75)stroke(M,L,A,p,q,u,v,n*(.7+.6*r()),.5+.25*r(),r,dk[r()*2|0],{over:1.7,turn:.5});else if(k<.42&&z<.62)stroke(M,L,A,p,q,u,v,n*(.7+.6*r()),.52+.3*r(),r,lt[r()*2|0],{over:1.7,turn:.5});else if(z>.86)stroke(M,L,A,p,q,u,v,n*(.6+.5*r()),.6,r,mid[1+r()*2|0],{over:2,turn:.6})})}}
  contour(M,L,t,rng(9),3.6,.5,i=>r01(i)<.8?kin(hexOf(i),-.15,1,-.2):null,{run:18,off:2.4})},
 3(M,L,t){contour(M,L,t,rng(11),2,.36,[.6,.59,.61],{run:40,off:1.4})}, // the pencil sketch under the paint
 1(M,L,t,hexOf){ // dip pen over ink wash: hatching on the shaded side, crossed where it is darkest, then the line
  const ink=[.075,.06,.085];
  for(const A of L.areas){if(A.minor<11)continue;const r=rng(A.i*577+1),l=toLch(hexOf(A.i-1))[0],a=lean(L,A,r,.4)+(A.major/A.minor>1.7?1.2:0),dark=.68-.36*l;const g=4.6+1.5*l+(A.minor>200?2:0);
   passes(L,A,a,g,20,64,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2)+.2*drift(p,q,A.i);if(k>1-dark+.12*r())stroke(M,L,A,p,q,u,v,1.5+.9*k,.5,r,ink,{bow:.05,turn:.22,over:1.4})},.02);
   if(A.minor>24)passes(L,A,a+.75,g*1.1,14,40,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2)+.2*drift(p,q,A.i);if(k>1.24-dark+.12*r())stroke(M,L,A,p,q,u,v,1.7,.5,r,ink,{bow:.05,turn:.22,over:1.2})},.02);
   for(let z=A.n/1500*(1-l*.4)|0;z>0;z--){const x=A.b[0]+(A.b[2]-A.b[0])*r(),y=A.b[1]+(A.b[3]-A.b[1])*r();if(L.id[(y*L.k|0)*L.N+(x*L.k|0)]===A.i&&side(A,x,y)<.55)M.add(x,y,x+.6,y,x+1.2,y+.3,2.1+1.5*r(),1,3,12,r(),0,ink)}}
  contour(M,L,t,rng(13),4.4,.9,ink,{run:60,off:.9})},
 5(M,L,t,hexOf){ // stranded cotton: satin stitch in narrow shapes, long-and-short in wide ones
  for(const A of L.areas){const r=rng(A.i*379+2),x=hexOf(A.i-1),w=A.minor<16?3.4:4.6,satin=A.minor<64,a=satin?A.ax+Math.PI/2+(r()-.5)*.24:lean(L,A,r,1.1),tone=[-.035,-.015,0,.012,.03].map(l=>kin(x,l,1.02,l*2)),lo=kin(x,-.075,1.04,-.1),hi=kin(x,.05,1,.08),from=M.n;
   passes(L,A,a,w*.7,satin?90:34,satin?120:74,r,(p,q,u,v)=>{const k=side(A,(p+u)/2,(q+v)/2)+.16*drift(p,q,A.i)+(r()-.5)*.3;stroke(M,L,A,p,q,u,v,w*(.92+.2*r()),1,r,k>.86?lo:k<.16?hi:tone[r()*5|0],{bow:.012,turn:satin?.08:.3,over:1.3})},.16);
   if(!satin)M.shuffle(from,r)}}};
const r01=i=>{const v=Math.sin(i*41.7+3)*9631.7;return v-Math.floor(v)};

const skins=new Map(),flat=document.createElement('canvas');
function stage(m,N){let G=gl2();if(G?.g.isContextLost()){GL=undefined;G=gl2()}if(!G||G.g.isContextLost())return null;const{g}=G;G.c.width!==N&&(G.c.width=G.c.height=N);g.viewport(0,0,N,N);g.disable(g.BLEND);
 // the sheet is the same for every picture, so it is only made when the paper or the size changes
 if(G.H!==m.skin+':'+N){g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,G.tex[4]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,N,N,0,g.RGBA,g.UNSIGNED_BYTE,null);g.bindTexture(g.TEXTURE_2D,null);g.bindFramebuffer(g.FRAMEBUFFER,G.fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,G.tex[4],0);
  g.bindVertexArray(G.none);g.useProgram(G.sheet.p);g.uniform1i(G.sheet.u.M,m.skin);
  // drawn upside down so that it lines up with the picture when read back
  g.drawArrays(g.TRIANGLES,0,3);g.bindFramebuffer(g.FRAMEBUFFER,null);g.bindTexture(g.TEXTURE_2D,G.tex[4]);G.H=m.skin+':'+N}
 g.useProgram(G.wash.p);g.uniform1i(G.wash.u.M,m.skin);g.uniform1f(G.wash.u.px,N/1000);return G}
const copyOf=(G,N)=>{const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d').drawImage(G.c,0,0);return c};
// the empty sheet, for the parts not coloured yet
const blanks={};
function sheetOf(m){if(blanks[m.id])return blanks[m.id];const G=stage(m,1024);if(!G)return null;const{g}=G;g.uniform1i(G.wash.u.bare,1);g.bindVertexArray(G.none);g.drawArrays(g.TRIANGLES,0,3);return blanks[m.id]=copyOf(G,1024)}
function skinOf(t,m,N){const key=t.id+m.id+N;let c=skins.get(key);if(c){skins.delete(key);skins.set(key,c);return c}const G=stage(m,N);if(!G)return null;const{g}=G,F=1024,L=layOf(t,F);
 const hexOf=i=>{const s=t.sh[i];return s.c<0?s.x:tint(t.pal[s.c],m)};
 flat.width=flat.height=F;const k=flat.getContext('2d');k.setTransform(F/1000,0,0,F/1000,0,0);k.lineWidth=1.4;t.sh.forEach((s,i)=>{if(s.o!=null)return;k.save();if(s.k!=null)k.clip(t.K[s.k]);k.fillStyle=k.strokeStyle=hexOf(i);k.fill(t.P[i]);k.stroke(t.P[i]);k.restore()});
 const up=(i,f)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,G.tex[i]);f()};
 up(0,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,flat));up(1,()=>g.texImage2D(g.TEXTURE_2D,0,g.R16F,F,F,0,g.RED,g.FLOAT,L.d));up(2,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,L.n,2,0,g.RGBA,g.FLOAT,L.R));up(3,()=>g.texImage2D(g.TEXTURE_2D,0,g.R16UI,F,F,0,g.RED_INTEGER,g.UNSIGNED_SHORT,L.id));
 g.uniform1i(G.wash.u.bare,0);g.bindVertexArray(G.none);g.drawArrays(g.TRIANGLES,0,3);
 const M=new Marks;MAKE[m.skin](M,L,t,hexOf);
 g.useProgram(G.mark.p);g.uniform1i(G.mark.u.M,m.skin);g.uniform1f(G.mark.u.px,N/1000);g.bindVertexArray(G.vao);g.bindBuffer(g.ARRAY_BUFFER,G.buf);g.bufferData(g.ARRAY_BUFFER,M.a.subarray(0,M.n*16),g.STREAM_DRAW);g.enable(g.BLEND);
 if(m.skin===2||m.skin===5)g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);else g.blendFunc(g.DST_COLOR,g.ZERO);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,18,M.n);g.disable(g.BLEND);
 c=copyOf(G,N);c.marks=M.n;
 // keep a couple of full pictures and a handful of small ones
 skins.set(key,c);const same=[...skins.keys()].filter(x=>skins.get(x).width===N);while(same.length>(N>1500?2:6)){const x=same.shift();skins.get(x).width=0;skins.delete(x)}
 return c}
