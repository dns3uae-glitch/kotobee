// العالم: التضاريس والبحر والسماء والمدينة والسور والنخيل
(function(){
'use strict';
const T=THREE,K=window.K={};
const CELL=3.125,OX=-925,OZ=-807.5; // الركن الشمالي الغربي بوحدات اللعبة (كل وحدة 4 أمتار تقريباً، والخلية نصف خلية الخريطة بعد نحت الأودية)
K.P=(px,py)=>[(px-570)*2.5,(py-423)*2.5];
K.rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1507);
const rr=(a,b)=>a+K.rnd()*(b-a);K.rr=rr;
K.clamp=(v,a,b)=>v<a?a:v>b?b:v;K.lerp=(a,b,t)=>a+(b-a)*t;K.ss=(a,b,x)=>{x=K.clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* ---------- الارتفاعات ---------- */
const HW=HM.w,HH=HM.h,H=new Float32Array(HW*HH);
{const s=atob(HM.b);for(let i=0;i<H.length;i++){let v=s.charCodeAt(i*2)|(s.charCodeAt(i*2+1)<<8);if(v>32767)v-=65536;H[i]=v/50}}
K.H=H;
K.hAt=(x,z)=>{let u=(x-OX)/CELL,v=(z-OZ)/CELL;
 if(u<0)u=0;if(v<0)v=0;if(u>=HW-1.001){if(x>640)return -24;u=HW-1.001}if(v>=HH-1.001)v=HH-1.001;
 const i=u|0,j=v|0,a=u-i,b=v-j,k=j*HW+i;
 return a+b<=1?H[k]+(H[k+1]-H[k])*a+(H[k+HW]-H[k])*b:H[k+HW+1]+(H[k+HW]-H[k+HW+1])*(1-a)+(H[k+1]-H[k+HW+1])*(1-b)};
K.slope=(x,z)=>{const e=2;return Math.hypot(K.hAt(x+e,z)-K.hAt(x-e,z),K.hAt(x,z+e)-K.hAt(x,z-e))/(2*e)};
/* ---------- دمج الأشكال ---------- */
const M=new T.Matrix4,Q=new T.Quaternion,E=new T.Euler,V=new T.Vector3,S3=new T.Vector3,N3=new T.Matrix3,C=new T.Color;
class Mix{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[];this.r=[]}
 add(g,o={}){E.set(o.rx||0,o.ry||0,o.rz||0);Q.setFromEuler(E);const s=o.s||1;S3.set(o.sx||s,o.sy||s,o.sz||s);V.set(o.x||0,o.y||0,o.z||0);M.compose(V,Q,S3);
  if(o.m)M.premultiply(o.m);N3.getNormalMatrix(M);C.set(o.c===undefined?0xffffff:o.c);
  const P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,b=this.p.length/3,us=o.us||1,vs=o.vs||us;
  for(let i=0;i<P.count;i++){V.fromBufferAttribute(P,i).applyMatrix4(M);this.p.push(V.x,V.y,V.z);let sh=1;if(o.ao)sh=o.ao+(1-o.ao)*K.clamp((V.y-(o.y0||0))/(o.y1||1),0,1);this.c.push(C.r*sh,C.g*sh,C.b*sh);V.fromBufferAttribute(N,i).applyMatrix3(N3).normalize();this.n.push(V.x,V.y,V.z);this.u.push(U?U.getX(i)*us:0,U?U.getY(i)*vs:0);const z=o.rm||this.rm||[.86,0];this.r.push(z[0],z[1])}
  const I=g.index;if(I)for(let i=0;i<I.count;i++)this.i.push(b+I.getX(i));else for(let i=0;i<P.count;i++)this.i.push(b+i);return this}
 box(w,h,d,o={}){const g=new T.BoxGeometry(w,h,d);if(o.tile){const u=g.attributes.uv,f=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const q=f[i>>2];u.setXY(i,u.getX(i)*q[0]/o.tile,u.getY(i)*q[1]/o.tile)}}return this.add(g,o)}
 sph(x,y,z,o={}){return this.add(new T.SphereGeometry(1,o.q||10,o.q2||8),{...o,sx:x,sy:y,sz:z})}
 cyl(a,b,h,o={}){return this.add(new T.CylinderGeometry(a,b,h,o.q||8,1,!!o.open),o)}
 lathe(pts,o={}){return this.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),o.q||12),o)}
 geo(){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));g.setAttribute('rm',new T.Float32BufferAttribute(this.r,2));g.setIndex(this.i);return g}}
K.Mix=Mix;
/* ---------- خامات مرسومة برمجياً ---------- */
function tex(n,f,srgb=true,rep=true){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);const t=new T.CanvasTexture(c);if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const wrapDraw=(n,x,y,r,f)=>{for(const a of[-n,0,n])for(const b of[-n,0,n])if(x+a>-r&&x+a<n+r&&y+b>-r&&y+b<n+r)f(x+a,y+b)};
K.tex={
 leaf:()=>tex(512,(g,n)=>{g.clearRect(0,0,n,n);g.fillStyle='rgba(112,128,70,.012)';g.fillRect(0,0,n,n);g.lineCap='round';for(let k=0;k<74;k++){const y=n-10-k*6.6,L=246*Math.sin(Math.PI*Math.min(1,(k+12)/90))**.62*rr(.84,1.05);for(const s of[-1,1]){const v=rr(-24,20),dr=rr(66,104),x1=n/2+s*L,y1=y-dr;g.fillStyle=`rgb(${128+v|0},${140+v|0},${84+v*.6|0})`;g.beginPath();g.moveTo(n/2,y+2.2);g.quadraticCurveTo(n/2+s*L*.5,y-dr*.36+2.6,x1,y1);g.quadraticCurveTo(n/2+s*L*.5,y-dr*.36-2.4,n/2,y-2);g.fill()}}g.strokeStyle='#b09a62';g.lineWidth=8;g.beginPath();g.moveTo(n/2,n);g.lineTo(n/2,8);g.stroke()},true,false),
 flame:()=>tex(128,(g,n)=>{for(let i=0;i<46;i++){const t=i/46,y=118-t*104,w=(1-t)*30*(.55+.45*Math.sin(t*9+1))+3,x=64+Math.sin(t*7)*9*t+rr(-4,4)*(1-t),q=w*rr(.7,1.15),r=g.createRadialGradient(x,y,0,x,y,q+3);r.addColorStop(0,`rgba(255,${230-t*120|0},${150-t*140|0},${.34*(1-t*.6)})`);r.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=r;g.fillRect(0,0,n,n)}},true,false),
 glow:()=>tex(128,(g,n)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,n,n)},true,false),
 puff:()=>tex(128,(g,n)=>{for(let i=0;i<26;i++){const a=rr(0,6.3),d=rr(0,34),x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,q=rr(12,28),r=g.createRadialGradient(x,y,0,x,y,q);r.addColorStop(0,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,n,n)}},true,false)};
/* ---------- المشهد ---------- */
K.loadTex=()=>{K.tx={};const D=window.TXD,ps=[];for(const k in D){const im=new Image,t=new T.Texture(im);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(!/N$|foam|cld/.test(k))t.colorSpace=T.SRGBColorSpace;K.tx[k]=t;ps.push(new Promise(f=>{im.onload=()=>{t.needsUpdate=true;f()};im.onerror=f;im.src=D[k]}))}return Promise.all(ps).then(()=>{for(const k in K.tex)K.tx[k]=K.tex[k]();window.TXD=null})};
const std=(k,o={})=>{const{ns=1,...q}=o;return K.pbr(new T.MeshStandardMaterial({map:K.tx[k]||null,normalMap:K.tx[k+'N']||null,normalScale:new T.Vector2(ns,ns),vertexColors:true,...q}))};K.std=std;
K.build=function(renderer,low){
 const sc=K.scene=new T.Scene;sc.fog=new T.Fog(0xcfd8d8,180,1300);
 const hemi=K.hemi=new T.HemisphereLight(0xbfdcee,0xa98d66,1);sc.add(hemi);
 const sun=K.sun=new T.DirectionalLight(0xfff0d0,2.4);sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048);
 const sc_=sun.shadow.camera;sc_.left=sc_.bottom=-55;sc_.right=sc_.top=55;sc_.near=10;sc_.far=420;sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;sc.add(sun,sun.target);
 const U=K.U={time:{value:0},sunDir:{value:new T.Vector3(.5,.6,.3)},sunCol:{value:new T.Color},top:{value:new T.Color},hor:{value:new T.Color},deep:{value:new T.Color},shal:{value:new T.Color},stars:{value:0},cloud:{value:.5},gnd:{value:new T.Color(0x8a7050)},cld:{value:K.tx.cld},wind:{value:new T.Vector3(K.windDir[0],K.windDir[1],1)}};
 /* الأرض: قطع بمستويات تفصيل، القريبة كاملة والبعيدة أخف */
 {const n=HW*HH,nr=new Int8Array(n*4),cv=new Uint8Array(n*4);
 // تجويف وبروز على مقياسين: ظل في الأودية وضوء على الحواف
 const blur=(S,r)=>{const A=new Float32Array(n),B=new Float32Array(n),d=2*r+1;for(let j=0;j<HH;j++){let s=0;for(let i=-r;i<=r;i++)s+=S[j*HW+K.clamp(i,0,HW-1)];for(let i=0;i<HW;i++){A[j*HW+i]=s/d;s+=S[j*HW+Math.min(HW-1,i+r+1)]-S[j*HW+Math.max(0,i-r)]}}for(let i=0;i<HW;i++){let s=0;for(let j=-r;j<=r;j++)s+=A[K.clamp(j,0,HH-1)*HW+i];for(let j=0;j<HH;j++){B[j*HW+i]=s/d;s+=A[Math.min(HH-1,j+r+1)*HW+i]-A[Math.max(0,j-r)*HW+i]}}return B};
 const b1=blur(H,2),b2=blur(H,9);for(let j=0;j<HH;j++)for(let i=0;i<HW;i++){const k=j*HW+i,a=(H[j*HW+Math.min(HW-1,i+1)]-H[j*HW+Math.max(0,i-1)])/(2*CELL),b=(H[Math.min(HH-1,j+1)*HW+i]-H[Math.max(0,j-1)*HW+i])/(2*CELL),l=127/Math.hypot(a,b,1);nr[k*4]=-a*l;nr[k*4+1]=l;nr[k*4+2]=-b*l;cv[k*4]=K.clamp(128+(H[k]-b1[k])*46,0,255);cv[k*4+1]=K.clamp(128+(H[k]-b2[k])*9,0,255);cv[k*4+3]=255}
 const NQ=68,CH=[];const IX={};const idx=(w,h,s)=>{const key=w+'_'+h+'_'+s;if(IX[key])return IX[key];const o=[],V=w+1,base=V*(h+1);for(let j=0;j<h;j+=s)for(let i=0;i<w;i+=s){const k=j*V+i,a=Math.min(s,w-i),b=Math.min(s,h-j);o.push(k,k+b*V,k+a,k+a,k+b*V,k+b*V+a)}
  // تنورة تخفي الشقوق بين المستويات
  const sk=(f,m,c)=>{for(let i=0;i<m;i+=s){const e=Math.min(m,i+s),a=f(i),b=f(e),A=base+c+i,B=base+c+e;o.push(a,b,A,b,B,A,a,A,b,b,A,B)}};sk(i=>i,w,0);sk(i=>h*V+i,w,V);sk(j=>j*V,h,2*V);sk(j=>j*V+w,h,2*V+h+1);return IX[key]=new T.BufferAttribute(new Uint16Array(o),1)};
 const chunks=mt=>{for(let J=0;J<HH-1;J+=NQ)for(let I=0;I<HW-1;I+=NQ){const w=Math.min(NQ,HW-1-I),h=Math.min(NQ,HH-1-J),V=w+1,N=V*(h+1)+2*V+2*(h+1),p=new Float32Array(N*3),q=new Int8Array(N*4),c=new Uint8Array(N*4);let mn=1e9,mx=-1e9;const put=(o,i,j,dy)=>{const k=(J+j)*HW+I+i;p[o*3]=OX+(I+i)*CELL;p[o*3+1]=H[k]-dy;p[o*3+2]=OZ+(J+j)*CELL;for(let e=0;e<4;e++){q[o*4+e]=nr[k*4+e];c[o*4+e]=cv[k*4+e]}mn=Math.min(mn,H[k]);mx=Math.max(mx,H[k])};
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++)put(j*V+i,i,j,0);const B=V*(h+1);for(let i=0;i<=w;i++){put(B+i,i,0,5);put(B+V+i,i,h,5)}for(let j=0;j<=h;j++){put(B+2*V+j,0,j,5);put(B+2*V+h+1+j,w,j,5)}
   if(mx<-22)continue;const pa=new T.BufferAttribute(p,3),na=new T.BufferAttribute(q,4,true),ca=new T.BufferAttribute(c,4,true),cx=OX+(I+w/2)*CELL,cz=OZ+(J+h/2)*CELL,bs=new T.Sphere(new T.Vector3(cx,(mn+mx)/2,cz),Math.hypot(w*CELL/2,h*CELL/2,(mx-mn)/2+5));
   const gs=[1,2,4].map(s=>{const g=new T.BufferGeometry;g.setAttribute('position',pa);g.setAttribute('normal',na);g.setAttribute('cv',ca);g.setIndex(idx(w,h,s));g.boundingSphere=bs;return g});const m=new T.Mesh(gs[1],mt);m.receiveShadow=true;sc.add(m);CH.push({m,gs,cx,cz,r:w*CELL*.7,steep:mx>14,l:1})}};
 K.terLod=c=>{const q=K.refOn?1.5:1;for(const t of CH){const d=Math.max(0,Math.hypot(c.x-t.cx,c.z-t.cz)-t.r),l=!t.steep?(d<40*q?0:d<170*q?1:2):d<150*q?0:d<520*q?1:2;if(l!==t.l){t.l=l;t.m.geometry=t.gs[l]}}};K.chunks=CH;
 const m=new T.MeshStandardMaterial({roughness:.93,envMapIntensity:.7});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tS:{value:K.tx.sand},tG:{value:K.tx.gnd},tR:{value:K.tx.rock},nS:{value:K.tx.sandN},nG:{value:K.tx.gndN},nR:{value:K.tx.rockN},cld:{value:K.tx.cld},time:K.U.time});
 s.vertexShader='attribute vec4 cv;varying vec4 vC;varying vec3 vW,vNw;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;vNw=normal;vC=cv;');
 s.fragmentShader=`varying vec4 vC;varying vec3 vW,vNw;uniform sampler2D tS,tG,tR,nS,nG,nR,cld;uniform float time;vec3 gN;float gW;\n`+s.fragmentShader.replace('#include <color_fragment>',`vec3 n0=normalize(vNw);float sl=1.-n0.y;vec3 mc=texture2D(cld,vW.xz*.0065).rgb,md=texture2D(cld,vW.xz*.031+.4).rgb;
 float far=1.-exp(-distance(cameraPosition,vW)*.0042);float mt=smoothstep(11.,26.,vW.y);
 float wr=smoothstep(.035,.13,sl+(md.g-.5)*.09);wr=max(wr,mt);float wb=smoothstep(3.3,1.5,vW.y+(md.r-.5)*2.);
 // رمل: تموجات ريح دقيقة قرب الكاميرا وكثبان ناعمة
 vec2 rq=vW.xz+vec2(sin(vW.z*.21+mc.r*6.),sin(vW.x*.17+mc.g*6.))*.9+vec2(sin(vW.z*.9),sin(vW.x*.8))*.10;float rd=dot(rq,vec2(.846,.533))*19.+texture2D(cld,vW.xz*.05).r*9.;float dc=distance(cameraPosition,vW);float out_=smoothstep(-108.,-122.,vW.x)*smoothstep(3.,4.4,vW.y);float rf=(1.-smoothstep(14.,60.,dc))*(1.-wr)*max(out_*(.55+.45*smoothstep(.30,.55,mc.b)),smoothstep(.42,.62,md.b+mc.r*.35)*.35*(1.-wb));float rs=sin(rd);float rpl=rs*.72+rs*rs*rs*.28;
 vec3 cs=texture2D(tS,vW.xz*.16).rgb*.62+texture2D(tS,vW.zx*.043+.2).rgb*.38,cg=texture2D(tG,vW.xz*.19).rgb*.6+texture2D(tG,vW.zx*.052).rgb*.4;
 vec3 aw=pow(abs(n0),vec3(4.));aw/=aw.x+aw.y+aw.z;vec3 q=vW*.115;vec3 c1=texture2D(tR,q.zy).rgb*aw.x+texture2D(tR,q.xz).rgb*aw.y+texture2D(tR,q.xy).rgb*aw.z;vec3 q2=vW*.027;vec3 c2=texture2D(tR,q2.zy).rgb*aw.x+texture2D(tR,q2.xz).rgb*aw.y+texture2D(tR,q2.xy).rgb*aw.z;
 float lm=mix(dot(c1,vec3(.45)),.42,far*.85)*(.5+1.25*mix(dot(c2,vec3(.45)),.40,far*.35));
 // طبقات جيولوجية: أوفيوليت داكن وعروق صدئة وحصى فاتح في القيعان
 float wy=vW.y*.055+mc.r*1.5+md.g*.35;float st=texture2D(cld,vec2(wy*.35,wy*.9)).r*.6+(.5+.5*sin(wy*9.))*.4;
 vec3 oph=mix(vec3(.62,.50,.42),vec3(1.16,.92,.74),smoothstep(.30,.72,st));oph=mix(oph,vec3(.98,.66,.46),smoothstep(.56,.72,mc.b+md.r*.2)*.55);oph=mix(oph,vec3(.62,.64,.56),smoothstep(.55,.7,mc.g)*.45);
 vec3 cr=oph*vec3(1.05,.93,.82)*lm*.62;float scr=smoothstep(.30,.10,sl)*(1.-smoothstep(.44,.60,vC.r))*(1.-smoothstep(70.,150.,vW.y)*.5);cr=mix(cr,cg*vec3(.86,.80,.74),clamp(scr,0.,1.)*.75*mt);
 float ca1=(vC.r-.5)*2.,ca2=(vC.g-.5)*2.;cr*=clamp(1.+ca1*1.1+ca2*.6,.30,1.7);
 vec3 cd_=cs*vec3(1.05,.90,.70);vec3 c=mix(mix(cg,cd_,out_*(1.-mt)*.88),cs,wb);c*=1.+rpl*.17*rf+(mc.b-.5)*.22*out_;c=mix(c,cr,wr);c*=.84+.34*mc.r;c=mix(c,c*vec3(.86,.93,.72),smoothstep(.5,.72,mc.g)*.55*(1.-wb)*(1.-mt));
 float wet=smoothstep(.95,.1,vW.y);c*=mix(1.,.52,wet);float ca=pow(max(0.,1.-abs(texture2D(cld,vW.xz*.09+time*.012).r+texture2D(cld,vW.zx*.11-time*.010).g-1.)*5.),3.);c+=c*ca*1.6*smoothstep(-.1,-.7,vW.y)*smoothstep(-7.,-1.,vW.y);
 diffuseColor.rgb*=c*1.12;gW=wet;
 vec3 g1=texture2D(nG,vW.xz*.19).rgb-.5,s1=texture2D(nS,vW.xz*.16).rgb-.5;vec2 fl=mix(g1.xy*1.1,s1.xy*1.1,wb);vec3 rx=texture2D(nR,q.zy).rgb-.5,ry=texture2D(nR,q.xz).rgb-.5,rz=texture2D(nR,q.xy).rgb-.5;vec3 rn=vec3(0.,rx.y,rx.x)*aw.x+vec3(ry.x,0.,-ry.y)*aw.y+vec3(rz.x,rz.y,0.)*aw.z;vec3 ra=texture2D(nR,q2.zy).rgb-.5,rb=texture2D(nR,q2.xz).rgb-.5,rc=texture2D(nR,q2.xy).rgb-.5;rn=rn*(1.-far*.8)*1.8+(vec3(0.,ra.y,ra.x)*aw.x+vec3(rb.x,0.,-rb.y)*aw.y+vec3(rc.x,rc.y,0.)*aw.z)*1.5*(1.-far*.5);float rc_=cos(rd)*rf*.44*(1.+.35*rs);fl*=1.-.55*out_;gN=normalize(n0+mix(vec3(fl.x-rc_*.84,0.,-fl.y-rc_*.54),rn,wr));`).replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.32,gW*(1.-smoothstep(.03,.1,1.-normalize(vNw).y)));').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')};
 chunks(m);K.terLod({x:0,z:0})}
 /* جبال بعيدة تغلق الأفق الغربي */
 for(const[R,hh,col,sd]of[[1500,150,0x8a8078,3],[2000,260,0x9a9a9c,9]]){const g=new T.BufferGeometry,p=[],ix=[];const N=420;for(let i=0;i<=N;i++){const a=Math.PI*.42+i/N*Math.PI*1.12,rg=(f,o)=>1-Math.abs(Math.sin(i*f+o+Math.sin(i*f*.43+o)*1.4)),y=hh*(.34+.34*rg(.085,sd)+.20*rg(.21,sd*2)+.11*rg(.52,sd*3)+.06*rg(1.27,sd));const x=Math.cos(a)*R-150,z=-Math.sin(a)*R*.95+100;p.push(x,-12,z,x,y*K.ss(0,.08,i/N)*K.ss(1,.92,i/N),z);if(i<N){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,side:2,fog:true}));m.material.userData.base=new T.Color(col);sc.add(m);(K.far=K.far||[]).push(m)}
 /* السماء */
 const sky=K.sky=new T.Mesh(new T.SphereGeometry(2600,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:K.SKY+`varying vec3 d;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){vec3 v=normalize(d);vec3 c=skyBase(v);float s=dot(v,sunDir);c+=sunCol*smoothstep(.99955,.99985,s)*18.;vec2 g=v.xz/(max(v.y,0.)+.3)*190.,f=fract(g)-.5;float r=h(floor(g));c+=stars*step(.972,r)*(r-.972)*30.*smoothstep(.32,.0,length(f))*smoothstep(.05,.3,v.y);vec4 k=clouds(v);c=mix(c,k.rgb,k.a);c=mix(c,gnd,smoothstep(0.,-.12,v.y));gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));sky.renderOrder=-5;sky.frustumCulled=false;sc.add(sky);{const es=new T.Scene,m=new T.Mesh(sky.geometry,sky.material);es.add(m);const pg=new T.PMREMGenerator(renderer);let old;K.envUp=()=>{const n=pg.fromScene(es,.02,1,5000);sc.environment=n.texture;if(old)old.dispose();old=n}}
 K.ocean(sc,low);K.fxInit(sc,low);
 buildTown(sc);buildNature(sc,low);
 /* جزيئات */
 K.fx=[];K.fxPool=[];for(let i=0;i<(low?70:120);i++){const s=new T.Sprite(new T.SpriteMaterial({map:K.tx.puff,transparent:true,depthWrite:false}));s.visible=false;sc.add(s);K.fxPool.push(s)}
};
K.puff=(x,y,z,o={})=>{const s=K.fxPool.find(s=>!s.visible);if(!s)return;s.visible=true;s.position.set(x,y,z);s.material.map=o.fl?K.tx.flame:o.glow?K.tx.glow:K.tx.puff;s.material.blending=o.glow?T.AdditiveBlending:T.NormalBlending;s.material.color.set(o.c===undefined?0xd8c49c:o.c);if(o.glow)s.material.color.multiplyScalar(o.fl?3.2:2.4);else if(K.now==='night')s.material.color.multiplyScalar(.25);s.material.rotation=o.fl?rr(-.25,.25):K.rnd()*6;s.fl=o.fl?1.7:1;s.u={t:0,life:o.life||1,a:o.a||.8,s0:o.s0||.5,s1:o.s1||2,vx:o.vx||0,vy:o.vy===undefined?.6:o.vy,vz:o.vz||0,g:o.g||0};s.scale.setScalar(s.u.s0);s.material.opacity=0};
K.fxStep=dt=>{for(const s of K.fxPool)if(s.visible){const u=s.u;u.t+=dt/u.life;if(u.t>=1){s.visible=false;continue}u.vy-=u.g*dt;s.position.x+=u.vx*dt;s.position.y+=u.vy*dt;s.position.z+=u.vz*dt;{const z=K.lerp(u.s0,u.s1,Math.sqrt(u.t));s.scale.set(z,z*(s.fl||1),1)}s.material.opacity=u.a*Math.min(1,u.t*8)*(1-u.t)}};
/* ---------- المدينة ---------- */
K.obs=[];// عوائق: مستطيلات مائلة
const addOb=(x,z,hw,hd,a,h=99)=>K.obs.push({x,z,hw,hd,c:Math.cos(a),s:Math.sin(a),r:Math.hypot(hw,hd),h});
K.addOb=addOb;
K.collide=(p,r)=>{for(const o of K.obs){const dx=p.x-o.x,dz=p.z-o.z;if(dx*dx+dz*dz>(o.r+r)*(o.r+r))continue;const u=dx*o.c-dz*o.s,v=dx*o.s+dz*o.c,ou=o.hw+r-Math.abs(u),ov=o.hd+r-Math.abs(v);if(ou>0&&ov>0){let nu=u,nv=v;if(ou<ov)nu+=Math.sign(u||1)*ou;else nv+=Math.sign(v||1)*ov;p.x=o.x+nu*o.c+nv*o.s;p.z=o.z-nu*o.s+nv*o.c}}};
K.blocked=(x,z,y,r=.3)=>{for(const o of K.obs){const dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>(o.r+r)*(o.r+r))continue;if(Math.abs(dx*o.c-dz*o.s)<o.hw+r&&Math.abs(dx*o.s+dz*o.c)<o.hd+r&&y<o.h)return true}return false};
const WALL=[[75,142],[34,137],[-8,127],[-48,107],[-78,72],[-95,34],[-109,0],[-114,-38],[-109,-76],[-99,-104]];
K.WALL=WALL;K.GATE={x:-95,z:34};K.houses=[];
const inside=(x,z)=>{let c=false;const P=[...WALL,[-60,-86],[-20,-62],[15,-36],[60,8],[104,26],[110,60]];for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>z)!==(P[j][1]>z)&&x<(P[j][0]-P[i][0])*(z-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};K.inside=inside;
// الشارع الرئيسي من الشاطئ إلى الباب
K.STREET=[[14,-28],[-18,-6],[-55,14],[-84,31]];
const dStreet=(x,z)=>{let m=1e9;const s=K.STREET;for(let i=0;i<s.length-1;i++){const[a,b]=s[i],[c,d]=s[i+1],t=K.clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);m=Math.min(m,Math.hypot(x-a-(c-a)*t,z-b-(d-b)*t))}return m};K.dStreet=dStreet;
function buildTown(sc){
 const st=new Mix,pl=new Mix,wd=new Mix,fr=new Mix,vc=new Mix;
 const ang=.6;const ca=Math.cos(ang),sa=Math.sin(ang);
 const L=(x,z,a)=>new T.Matrix4().makeRotationY(a).setPosition(x,0,z);
 K.TOWER={x:22,z:36};K.MOSQUE={x:-38,z:62};K.STABLE={x:-72,z:-42};K.WELL={x:-30,z:-28};K.MARKET={x:4,z:2};
 function house(x,z,w,d,h,a,two){const y=Math.min(K.hAt(x-w/2,z-d/2),K.hAt(x+w/2,z+d/2),K.hAt(x,z))-.4,m=L(x,z,a),stone=K.rnd()<.68,B=stone?st:pl,tl=stone?3.2:4,col=stone?C.setHSL(.09,.22,rr(.86,1)).getHex():C.setHSL(.095,.35,rr(.8,.95)).getHex();const o={m,tile:tl,c:col,ao:.62,y0:y,y1:3};
  B.box(w,h+.4,d,{...o,y:y+h/2});
  // حافة السطح
  for(const s of[-1,1]){B.box(w+.24,.55,.28,{...o,ao:0,y:y+h+.45,z:s*(d/2-.02)});B.box(.28,.55,d+.24,{...o,ao:0,y:y+h+.45,x:s*(w/2-.02)})}
  pl.box(w-.4,.1,d-.4,{m,tile:4,y:y+h+.24,c:0xcdb48c});
  if(two){B.box(w*.5,2.7,d*.62,{...o,ao:0,y:y+h+1.5,x:-w*.2});pl.box(w*.5+.3,.2,d*.62+.3,{m,tile:4,y:y+h+2.9,x:-w*.2,c:0xd8c29a});wd.box(.9,1.1,.1,{m,x:-w*.2,y:y+h+1.6,z:d*.31+.03,c:0x5b3c22})}
  // جذوع السقف البارزة
  for(let i=-w/2+.6;i<w/2-.3;i+=1.15)wd.cyl(.09,.09,.75,{m,q:5,x:i,y:y+h-.05,z:d/2+.22,rx:Math.PI/2,c:0x6b482a});
  // باب ونوافذ
  const dx=rr(-w*.22,w*.22);wd.box(1.35,2.25,.16,{m,x:dx,y:y+1.5,z:d/2+.03,c:0x7a4d2a,us:.6});vc.box(1.62,.2,.26,{m,x:dx,y:y+2.72,z:d/2+.04,c:0x4c3019});for(const s of[-.74,.74])vc.box(.14,2.3,.24,{m,x:dx+s,y:y+1.5,z:d/2+.04,c:0x4c3019});
  for(const s of[-1,1])if(Math.abs(dx-s*w*.33)>1.3){vc.box(.62,.85,.14,{m,x:s*w*.33,y:y+h*.62,z:d/2+.02,c:0x2a1c12});for(let k=-1;k<2;k++)wd.box(.07,.85,.2,{m,x:s*w*.33+k*.18,y:y+h*.62,z:d/2+.03,c:0x7a5230})}
  vc.box(.55,.6,.12,{m,x:w/2+.0,y:y+h*.65,z:0,ry:Math.PI/2,c:0x2a1c12});
  addOb(x,z,w/2,d/2,a,y+h+(two?2.6:.6));
  const fx=x+Math.sin(a)*(d/2+1.6)+Math.cos(a)*dx,fz=z+Math.cos(a)*(d/2+1.6)-Math.sin(a)*dx;K.houses.push({x,z,a,h:y+h,door:{x:fx,z:fz},w,d})}
 const taken=[[K.TOWER,13],[K.MOSQUE,15],[K.STABLE,15],[K.WELL,8],[K.MARKET,13],[{x:-88,z:32},14]];
 for(let u=-13;u<14;u++)for(let v=-13;v<14;v++){const jx=u*12.4+rr(-1.4,1.4),jz=v*12.8+rr(-1.4,1.4),x=jx*ca+jz*sa-8,z=-jx*sa+jz*ca+22,w=rr(6.4,9),d=rr(6,8.4);
  const far=Math.max(w,d)*.72;if(![[-far,-far],[far,-far],[far,far],[-far,far]].every(q=>inside(x+q[0]*1.25,z+q[1]*1.25)))continue;if(K.hAt(x,z)<1.6||K.slope(x,z)>.16||K.hAt(x,z)>9)continue;if(dStreet(x,z)<far+3.4)continue;if(taken.some(t=>Math.hypot(x-t[0].x,z-t[0].z)<t[1]))continue;
  house(x,z,w,d,rr(3.5,4.6),ang+(K.rnd()<.5?0:Math.PI)+(K.rnd()<.25?Math.PI/2:0),K.rnd()<.27)}
 // السور
 for(let i=0;i<WALL.length-1;i++){let[a,b]=WALL[i],[c,d]=WALL[i+1];const len=Math.hypot(c-a,d-b),n=Math.ceil(len/7),an=Math.atan2(-(d-b),c-a);
  for(let k=0;k<n;k++){const t=(k+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t,l=len/n;if(Math.hypot(x-K.GATE.x,z-K.GATE.z)<5.4)continue;if(Math.hypot(x+8,z-127)<3)continue;
   const y=K.hAt(x,z)-1.2,h=6.6,m=L(x,z,an);st.box(l+.15,h,1.7,{m,tile:3.4,y:y+h/2,ao:.65,y0:y+1,y1:3,c:0xf0e2cc});st.box(l+.1,.25,2.1,{m,tile:3,y:y+h-1.3,c:0xd9c6a6});for(let q=-l/2+.6;q<l/2;q+=1.7)st.box(.95,.8,.5,{m,tile:3,x:q,y:y+h+.35,z:.55,c:0xf0e2cc});addOb(x,z,l/2+.1,.95,an,y+h)}
  // أبراج السور
  if(i&&i!==5&&i%2===0||i===9){const x=a,z=b,y=K.hAt(x,z)-1.2;tower(x,z,y,3.1,9)}}
 function tower(x,z,y,r,h,big){st.add(new T.CylinderGeometry(r*.84,r,h,18,1,true),{x,z,y:y+h/2,us:r*1.9,vs:h/3.4,ao:.65,y0:y+1,y1:4,c:0xf0e2cc});st.cyl(r*.84,r*.84,.3,{q:18,x,z,y:y+h-.7,c:0xb79c78});for(let k=0;k<9;k++){const q=k/9*6.283;st.box(.95,.95,.45,{m:new T.Matrix4().makeRotationY(q).setPosition(x+Math.sin(q)*r*.8,y+h+.4,z+Math.cos(q)*r*.8),tile:3,c:0xf0e2cc})}
  for(let k=0;k<6;k++){const q=k/6*6.283+.3;vc.box(.2,1.2,.2,{m:new T.Matrix4().makeRotationY(q).setPosition(x+Math.sin(q)*r*.9,y+h*.62,z+Math.cos(q)*r*.9),c:0x20140c})}addOb(x,z,r*.8,r*.8,0,y+h);if(big){wd.box(1.6,2.6,.3,{x:x+Math.sin(ang)*r,z:z+Math.cos(ang)*r,y:y+2.3,ry:ang,c:0x6b4526})}}
 tower(K.TOWER.x,K.TOWER.z,K.hAt(K.TOWER.x,K.TOWER.z)-.8,6,12.5,true);tower(K.TOWER.x,K.TOWER.z,K.hAt(K.TOWER.x,K.TOWER.z)+10.5,3.9,5.5);
 // الباب
 {const G=K.GATE,an=Math.atan2(-(34-(0)),-95+109),y=K.hAt(G.x,G.z)-1,m=L(G.x,G.z,an);K.gateA=an;for(const s of[-1,1]){st.box(2.7,9.2,3.4,{m,tile:3.4,x:s*4.1,y:y+4.6,ao:.65,y0:y+1,y1:3,c:0xf4e7d2});const wx=G.x+Math.cos(an)*4.1*s,wz=G.z-Math.sin(an)*4.1*s;addOb(wx,wz,1.4,1.75,an,y+9);for(let q=-1;q<2;q++)st.box(.6,.8,.5,{m,tile:3,x:s*4.1+q*.95,y:y+9.6,z:1.4,c:0xf4e7d2})}
  st.box(5.6,2.6,3,{m,tile:3.4,y:y+7.7,c:0xf4e7d2});for(let q=-2;q<3;q++)st.box(.65,.8,.5,{m,tile:3,x:q*1.1,y:y+9.4,z:1.2,c:0xf4e7d2});vc.box(5.6,.35,3.2,{m,y:y+6.3,c:0x4c3019});
  K.doors=[];for(const s of[-1,1]){const g=new Mix;g.box(2.7,5.3,.28,{x:-s*1.35,y:2.65,c:0x8a5a32,us:1});for(let r=0;r<4;r++)g.box(2.6,.22,.4,{x:-s*1.35,y:.7+r*1.3,c:0x50341c});for(let r=0;r<4;r++)for(let q=0;q<4;q++)g.sph(.09,.09,.09,{q:5,q2:4,x:-s*(.4+q*.62),y:.7+r*1.3,z:.22,c:0x2a2422});const d=new T.Mesh(g.geo(),std('wood'));d.castShadow=true;const p=new T.Vector3(s*2.72,y+1,0).applyMatrix4(m);d.position.copy(p);d.userData={s,base:an};d.rotation.y=an+s*1.45;sc.add(d);K.doors.push(d)}}
 K.setGate=o=>{for(const d of K.doors)d.rotation.y=d.userData.base+d.userData.s*1.45*o};
 // مسجد صغير بسيط
 {const q=K.MOSQUE,y=K.hAt(q.x,q.z)-.5,m=L(q.x,q.z,ang);pl.box(17,5,11,{m,tile:4,y:y+2.5,ao:.7,y0:y,y1:3,c:0xfff6e2});for(let i=-7;i<8;i+=1.75)pl.add(new T.ConeGeometry(.42,.9,4),{m,x:i,y:y+5.4,z:5.3,c:0xfff6e2});for(let i=-2;i<3;i++){vc.box(1.5,2.5,.3,{m,x:i*3.1,y:y+1.75,z:5.45,c:0x3a281a});vc.add(new T.CircleGeometry(.75,12,0,Math.PI),{m,x:i*3.1,y:y+3,z:5.62,c:0x3a281a})}pl.sph(2.4,1.9,2.4,{m,y:y+5.1,z:-2.4,q:16,q2:10,c:0xfff6e2});pl.box(2.2,3,2.2,{m,x:7,y:y+6.2,z:-4,tile:4,c:0xfff6e2});addOb(q.x,q.z,8.5,5.5,ang,y+5)}
 // الإسطبلات
 {const q=K.STABLE,y=K.hAt(q.x,q.z)-.3,m=L(q.x,q.z,ang);st.box(19,3.6,.7,{m,tile:3.2,y:y+1.8,z:-4});for(const s of[-9.2,9.2])st.box(.7,3.6,8,{m,tile:3.2,x:s,y:y+1.8});fr.box(20,.3,9.4,{m,tile:3,y:y+3.9,rx:.07,c:0xd9bd84});for(let i=-9;i<10;i+=4.5)wd.cyl(.16,.2,3.6,{m,x:i,y:y+1.8,z:3.9,c:0x7a5434});for(let i=-7;i<8;i+=4.6)wd.box(3,.7,.8,{m,x:i,y:y+.65,z:-2.9,c:0x6b4a2c});for(let i=0;i<7;i++)vc.sph(rr(.8,1.4),rr(.5,.9),rr(.8,1.2),{m,x:rr(-8,8),y:y+.5,z:-3,c:0xcfae5c});addOb(q.x-4*sa,q.z-4*ca,9.5,.5,ang,y+3.6);addOb(q.x-9.2*ca,q.z+9.2*sa,.5,4,ang,y+3);addOb(q.x+9.2*ca,q.z-9.2*sa,.5,4,ang,y+3)}
 // الآبار
 for(const[x,z]of[[K.WELL.x,K.WELL.z],[-150,70],[-205,130],[40,70]]){const y=K.hAt(x,z);st.add(new T.CylinderGeometry(1.6,1.75,1.2,14,1,true),{x,z,y:y+.5,us:3,vs:.5});st.add(new T.RingGeometry(1.15,1.62,14),{x,z,y:y+1.1,rx:-Math.PI/2});vc.cyl(1.2,1.2,.1,{q:14,x,z,y:y+.55,c:0x12303a});for(const s of[-1,1])wd.cyl(.1,.13,2.8,{x:x+s*1.5,z,y:y+1.4,c:0x6b482a});wd.cyl(.12,.12,3.4,{x,z,y:y+2.7,rz:Math.PI/2,c:0x6b482a});vc.cyl(.03,.03,1.5,{x,z,y:y+2,c:0xc9b083});addOb(x,z,1.5,1.5,0,y+1)}
 // السوق
 const cl=[0xa9382f,0xe2c88f,0x2f5f6b,0xc98a34,0x7a3550];for(let i=0;i<6;i++){const a=i/6*6.283,x=K.MARKET.x+Math.cos(a)*8,z=K.MARKET.z+Math.sin(a)*8;if(dStreet(x,z)<3.6)continue;const y=K.hAt(x,z),m=L(x,z,-a+Math.PI/2);for(const[u,v]of[[-1.7,-1.1],[1.7,-1.1],[-1.7,1.1],[1.7,1.1]])wd.cyl(.07,.09,2.7,{m,x:u,z:v,y:y+1.3,c:0x7a5434});vc.box(4,.07,2.9,{m,y:y+2.7,rx:.12,c:cl[i%5]});wd.box(3.2,.9,1.3,{m,y:y+.45,c:0x9a6e44});for(let k=0;k<5;k++){vc.cyl(.32,.24,.32,{m,x:-1.2+k*.6,y:y+1.05,z:.2,c:0xb08a50});for(let j=0;j<5;j++)vc.sph(.11,.11,.11,{m,q:6,q2:5,x:-1.2+k*.6+rr(-.18,.18),y:y+1.24,z:.2+rr(-.16,.16),c:[0xe07b1a,0xe8cf3a,0x5a2a16,0x6d3f77,0xc9b26a][k]})}addOb(x,z,1.8,1.1,-a+Math.PI/2,y+1)}
 // عرشان سعف خارج السور وعلى الشاطئ
 K.arish=[];for(const[x,z]of[[-140,20],[-155,48],[-128,62],[-168,84],[-142,-30],[-185,30],[-70,-106],[-98,-138],[-126,-150],[122,38],[-60,150],[-95,165],[-20,165],[-215,75],[-235,150]]){const y=K.hAt(x,z)-.2;if(y<.3)continue;const a=rr(0,3),m=L(x,z,a),w=rr(5,7);fr.box(w,2.7,4.4,{m,tile:2.8,y:y+1.35,ao:.6,y0:y,y1:2});for(const s of[-1,1])fr.box(w+.7,.2,2.9,{m,tile:2.8,y:y+3.25,z:s*1.18,rx:s*.55,c:0xd6bb80});vc.box(1.1,1.9,.12,{m,y:y+.95,z:2.23,c:0x2b1d10});addOb(x,z,w/2,2.2,a,y+3);K.arish.push({x,z,door:{x:x+Math.sin(a)*3.8,z:z+Math.cos(a)*3.8}})}
 // قوارب وشباك على الشاطئ
 for(const[x,z,a]of[[-40,-79,.5],[-8,-58,.9],[42,-13,.7],[70,8,1.1],[-84,-112,.2]]){const y=K.hAt(x,z),m=L(x,z,a);K.boatHull(wd,vc,m,y+.45,6.4,1.15)}
 for(const[x,z]of[[-24,-62],[28,-18],[56,6]]){const y=K.hAt(x,z);for(let i=0;i<3;i++)wd.cyl(.06,.08,2,{x:x+i*2.4,z:z+i*1.4,y:y+1,c:0x6b482a});vc.sph(.9,.35,.7,{x:x-1.5,z,y:y+.2,c:0x8f8a72})}
 // جرار وسلال
 for(let i=0;i<70;i++){const h=K.houses[K.rnd()*K.houses.length|0],x=h.door.x+rr(-2.6,2.6),z=h.door.z+rr(-1,1);if(dStreet(x,z)<3||K.blocked(x,z,0,.4))continue;const y=K.hAt(x,z);if(K.rnd()<.6)vc.lathe([[0,0],[.26,.02],[.42,.38],[.36,.75],[.16,.95],[.22,1.05]],{q:9,x,z,y,s:rr(.7,1.15),c:C.setHSL(.06,.42,rr(.3,.5)).getHex()});else vc.cyl(.42,.32,.45,{x,z,y:y+.2,q:9,c:0xb08d54})}
 const add=(mx,map,o={})=>{const m=new T.Mesh(mx.geo(),std(map,o));m.castShadow=m.receiveShadow=true;sc.add(m);return m};
 K.town=[add(st,'stone',{ns:1.1}),add(pl,'plas'),add(wd,'wood'),add(fr,'frond'),add(vc,'',{side:2})];
}
function boatHull(wd,vc,m,y,len,w){const N=10,g=new T.BufferGeometry,p=[],n=[],u=[],ix=[];for(let i=0;i<=N;i++){const t=i/N*2-1,b=w*Math.pow(Math.max(0,1-Math.abs(t)**2.4),.62),k=.45*Math.abs(t)**3;for(const[a,h]of[[-1,.62+k],[-.72,.1+k*.8],[0,-.45+k*1.3],[.72,.1+k*.8],[1,.62+k]]){p.push(t*len/2,h,a*b);u.push(i*.5,a)}}for(let i=0;i<N;i++)for(let j=0;j<4;j++){const k=i*5+j;ix.push(k,k+1,k+5,k+1,k+6,k+5,k,k+5,k+1,k+1,k+5,k+6)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix.filter((_,i)=>i%12<6));g.computeVertexNormals();g.setIndex(ix);wd.add(g,{m,y,c:0xa87848});for(const t of[-.28,.05,.36])wd.box(.35,.08,w*1.75,{m,x:t*len,y:y+.38,c:0x8a6240})}
K.boatHull=boatHull;
/* ---------- النخيل والصخور ---------- */
K.palms=[];
// توزيع النسخ على مربعات حتى لا يُرسم إلا ما تراه الكاميرا
function scatter(sc,geo,mat,N,fill,cast){const cells={},m=new T.Matrix4,c=new T.Color;for(let i=0;i<N;i++){c.set(0xffffff);fill(i,m,c);const k=Math.floor(m.elements[12]/170)+'_'+Math.floor(m.elements[14]/170);(cells[k]=cells[k]||[]).push([m.clone(),c.clone()])}for(const k in cells){const L=cells[k],I=new T.InstancedMesh(geo,mat,L.length);L.forEach((e,i)=>{I.setMatrixAt(i,e[0]);I.setColorAt(i,e[1])});I.castShadow=cast;I.receiveShadow=true;I.computeBoundingSphere();sc.add(I)}}
function buildNature(sc,low){
 const tr=new Mix;{let px=0;for(let i=0;i<7;i++)tr.cyl(.2-.008*i,.25-.008*i,1.06,{q:7,y:.5+i,x:.012*i*i,rz:-.03*i,c:i%2?0xf2e4d2:0xdac8b4,us:2,vs:.42});for(let i=0;i<5;i++)tr.sph(.16,.3,.16,{q:6,q2:5,x:.6+Math.cos(i*1.26)*.42,z:Math.sin(i*1.26)*.42,y:6.55,c:0x9a4a1e})}
 const fr=new Mix;const nF=low?22:32;for(let k=0;k<nF;k++){const q0=k/nF,up=q0<.2?1.02:q0<.48?.62:q0<.78?.2:-.34,a=k*2.4+rr(-.2,.2),L=q0>.78?3.1:4.3*rr(.92,1.06),g=new T.BufferGeometry,p=[],u=[],ix=[],S=5;for(let i=0;i<=S;i++){const t=i/S,r=L*t*(1-.12*t),y=up*2.1*t-2.5*t*t*(.75-up*.3),w=.46*(1-t*.18);p.push(r,y-.16,-w,r,y+.1,0,r,y-.16,w);u.push(0,t,.5,t,1,t);if(i<S){const q=i*3;for(const z of[0,1])ix.push(q+z,q+z+1,q+z+3,q+z+1,q+z+4,q+z+3)}}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)nn.setXYZ(i,nn.getX(i)*.4,Math.abs(nn.getY(i))+.4,nn.getZ(i)*.4);const v=q0<.48?0xffffff:q0<.78?0xe6e6c4:0xc9a468;fr.add(g,{x:.6,y:7,ry:a,c:v})}
 const pts=[];const tryP=(x,z,s)=>{const h=K.hAt(x,z);if(h<2.2||K.slope(x,z)>.3||K.blocked(x,z,0,1.2)||K.dStreet(x,z)<4)return;if(Math.hypot(x+110,z-34)<9||Math.hypot(x+140,z-48)<7)return;pts.push([x,z,s||rr(.8,1.3)])};
 const nP=low?520:820;let tries=0;while(pts.length<nP*.8&&tries++<6000){const z=rr(45,470),c=-175-(z-60)*.42,x=c+(K.rnd()+K.rnd()-1)*150;if(x>-122&&z<150)continue;tryP(x,z)}
 while(pts.length<nP&&tries++<9000){const z=rr(-420,40);tryP(rr(-290,-125),z)}
 for(let i=0;i<26;i++){const x=rr(-90,90),z=rr(-60,120);if(K.inside(x,z))tryP(x,z,rr(.9,1.2))}
 const lm=new T.MeshStandardMaterial({map:K.tx.leaf,vertexColors:true,side:2,alphaTest:.22,alphaToCoverage:true,roughness:.62,envMapIntensity:.6});const tm=new T.MeshStandardMaterial({map:K.tx.palm,normalMap:K.tx.palmN,vertexColors:true,roughness:.95});
 const sway=m=>m.onBeforeCompile=s=>{s.uniforms.time=K.U.time;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float q=instanceMatrix[3].x*.3+instanceMatrix[3].z*.21;float a=max(position.y-1.,0.);transformed.x+=sin(time*.9+q)*.020*a+.012*a+sin(time*2.9+q+position.x*1.3)*.062*max(length(position.xz)-.6,0.);transformed.y+=sin(time*2.1+q+position.z*2.)*.085*max(length(position.xz)-.9,0.);}')};sway(lm);sway(tm);
 const q=new T.Quaternion,e=new T.Euler,s=new T.Vector3,p=new T.Vector3;
 const ms=pts.map(t=>{e.set(rr(-.05,.05),rr(0,6.3),rr(-.05,.05));q.setFromEuler(e);K.palms.push({x:t[0],z:t[1]});return new T.Matrix4().compose(p.set(t[0],K.hAt(t[0],t[1])-.15,t[1]),q,s.set(t[2],t[2]*rr(.85,1.15),t[2]))});
 scatter(sc,tr.geo(),tm,ms.length,(i,m)=>m.copy(ms[i]),true);scatter(sc,fr.geo(),lm,ms.length,(i,m,c)=>{m.copy(ms[i]);c.setHSL(.17+rr(-.03,.03),.18,rr(.72,.98))},true);
 // صخور
 const g0=new T.IcosahedronGeometry(1,low?1:2),pp=g0.attributes.position,mm={};for(let i=0;i<pp.count;i++){const k=[pp.getX(i),pp.getY(i),pp.getZ(i)].map(v=>v.toFixed(2)).join();const f=mm[k]=mm[k]||rr(.72,1.12);pp.setXYZ(i,Math.round(pp.getX(i)*f*3.4)/3.4,pp.getY(i)*f*.8,pp.getZ(i)*f)}g0.computeVertexNormals();{const u=g0.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,pp.getX(i)*.35+pp.getY(i)*.2,pp.getZ(i)*.35+pp.getY(i)*.3)}
 const R=[];tries=0;const nR=low?1100:2000;while(R.length<nR&&tries++<20000){const x=rr(-420,640),z=rr(-420,830),h=K.hAt(x,z),sl=K.slope(x,z);if(h<-1.5||(sl<.22&&K.rnd()>.02)||(h<9&&sl<.2&&K.inside(x,z)))continue;R.push([x,z,h,Math.pow(K.rnd(),3)*2.6+.35])}
 while(R.length<nR+600&&tries++<40000){const x=rr(90,300),z=rr(110,460),h=K.hAt(x,z);if(K.slope(x,z)<.25)continue;R.push([x,z,h,Math.pow(K.rnd(),2.5)*1.5+.25])}
 scatter(sc,g0,new T.MeshStandardMaterial({map:K.tx.rock,normalMap:K.tx.rockN,normalScale:new T.Vector2(1.4,1.4),roughness:.95}),R.length,(i,m,c)=>{const t=R[i];e.set(rr(0,3),rr(0,6),rr(0,3));q.setFromEuler(e);m.compose(p.set(t[0],t[2]+t[3]*.15,t[1]),q,s.set(t[3]*rr(.8,1.4),t[3]*rr(.6,1),t[3]*rr(.8,1.3)));c.setHSL(rr(.04,.08),rr(.05,.18),rr(.72,1));if(t[3]>1.5&&t[2]>0)addOb(t[0],t[1],t[3]*.8,t[3]*.8,0,t[2]+t[3]*.7)},!low);
 // شجيرات السمر
 const bs=new Mix;for(let i=0;i<4;i++)bs.cyl(.05,.1,1.7,{q:5,y:.8,rz:rr(-.5,.5),rx:rr(-.5,.5),c:0x5b4532});for(let i=0;i<34;i++){const a=rr(0,6.3),d=Math.sqrt(K.rnd())*1.55;bs.sph(rr(.16,.42),rr(.08,.17),rr(.16,.42),{q:5,q2:4,ry:rr(0,3),x:Math.cos(a)*d,z:Math.sin(a)*d,y:rr(1.55,2.05)-d*.12,c:C.setHSL(rr(.17,.22),.34,rr(.10,.19)).getHex()})}
 const D=[];tries=0;while(D.length<(low?220:420)&&tries++<9000){const x=rr(-430,520),z=rr(-420,600),h=K.hAt(x,z);if(h<3||h>90||K.slope(x,z)>.7||K.blocked(x,z,0,1.5)||K.inside(x,z)||K.dStreet(x,z)<8)continue;D.push([x,z,h])}
 scatter(sc,bs.geo(),new T.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.35}),D.length,(i,m)=>{const t=D[i],k=rr(.5,1.3);e.set(0,rr(0,6),0);q.setFromEuler(e);m.compose(p.set(t[0],t[2]-.1,t[1]),q,s.set(k,k*rr(.7,1.2),k))},!low);
}
/* ---------- أوقات اليوم ---------- */
K.TIMES={
 sail:{el:17,az:104,sun:0xffd9a0,si:2.7,hs:0xb4cfe6,hg:0xb08c64,hi:1.1,top:0x2c679e,hor:0xe6d6bc,deep:0x083c50,shal:0x2f9c92,fog:0xd6d2c4,f0:320,f1:1900,cloud:.55},
 morning:{el:32,az:70,sun:0xffe6b8,si:2.1,hs:0xbcdcf0,hg:0xb59468,hi:1.25,top:0x2f79b8,hor:0xcfe3e8,deep:0x0b4a5e,shal:0x4fb7a4,fog:0xcfdfe2,f0:260,f1:1700,cloud:.45},
 noon:{el:52,az:120,sun:0xfff0d4,si:1.95,hs:0xb4d4ec,hg:0xb08c60,hi:.85,top:0x2470b4,hor:0xd6e8ea,deep:0x0a5068,shal:0x58c4ae,fog:0xd8e4e2,f0:300,f1:1800,cloud:.4},
 high:{el:60,az:150,sun:0xffecc8,si:2.0,hs:0xb4d4ec,hg:0xb89870,hi:1.1,top:0x2f79b8,hor:0xd2e5e8,deep:0x0b4a5e,shal:0x55c0ac,fog:0xd2e0e2,f0:300,f1:1800,cloud:.45},
 dusk:{el:9,az:285,sun:0xffa050,si:2.5,hs:0x9fa8cc,hg:0xb58058,hi:1,top:0x3b5688,hor:0xf4b078,deep:0x18405a,shal:0x5a9a92,fog:0xe0ac84,f0:200,f1:1500,cloud:.62},
 dawn:{el:11,az:58,sun:0xffbd80,si:2.7,hs:0xb4c0dc,hg:0xb8927a,hi:1.65,top:0x33507e,hor:0xf6bd8e,deep:0x163c54,shal:0x4f8e8c,fog:0xd8b09a,f0:140,f1:1200,cloud:.66},
 gold:{el:15,az:236,sun:0xffbb6a,si:2.9,hs:0x9db2d8,hg:0xb8875a,hi:1.0,top:0x24477e,hor:0xf2c08a,deep:0x123e56,shal:0x4c9490,fog:0xe0b68c,f0:170,f1:1500,cloud:.78},
 storm:{el:24,az:62,sun:0x9fb2c4,si:.95,hs:0x7e93a6,hg:0x4a5560,hi:1.15,top:0x1c2a38,hor:0x5c6e7c,deep:0x06222c,shal:0x2a5a5e,fog:0x53626e,f0:70,f1:760,cloud:1.25},
 night:{el:38,az:140,sun:0x9db8ea,si:.95,hs:0x6c86ba,hg:0x7a5a48,hi:1.6,top:0x0a1630,hor:0x33405e,deep:0x06182a,shal:0x1c4450,fog:0x3a3a4a,f0:90,f1:900,cloud:.55,stars:1}};
K.setTime=n=>{const t=K.TIMES[n],a=t.az*Math.PI/180,e=t.el*Math.PI/180,U=K.U;K.now=n;U.sunDir.value.set(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e));U.sunCol.value.set(t.sun);U.top.value.set(t.top);U.hor.value.set(t.hor);U.deep.value.set(t.deep);U.shal.value.set(t.shal);U.stars.value=t.stars||0;U.cloud.value=t.cloud;
 U.gnd.value.set(t.hg).multiplyScalar(n==='night'?.10:.55);K.sun.color.set(t.sun);U.wind.value.z=n==='storm'?2.2:1;K.sun.intensity=t.si*1.55;K.hemi.color.set(t.hs);K.hemi.groundColor.set(t.hg);K.hemi.intensity=t.hi*.42;K.scene.fog.color.set(t.fog);K.scene.fog.near=t.f0;K.scene.fog.far=t.f1;K.water.material.uniforms.fogR.value.set(t.f0,t.f1);
 for(const m of K.far)m.material.color.copy(m.material.userData.base).multiplyScalar(n==='night'?.09:.44);const nw=K.U.time.value;if(n!=='mix'||!(K._et>nw-4)){K._et=nw;K.envUp()}};
K.follow=(x,y,z)=>{const d=K.U.sunDir.value,g=110/1024,sx=Math.round(x/g)*g,sz=Math.round(z/g)*g;K.sun.target.position.set(sx,y,sz);K.sun.position.set(sx+d.x*200,y+d.y*200,sz+d.z*200);K.water.material.uniforms.off.value.set(x,z);K.water.material.uniforms.seaS.value=K.sea.s};
})();
