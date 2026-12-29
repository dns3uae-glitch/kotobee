// البحر: أمواج جيرستنر فيزيائية تتحرك عليها القوارب فعلاً، وزبد ورذاذ وانعكاس
(function(){
'use strict';
const T=THREE,K=window.K,G=9.8;
// اتجاه الريح ومجموعة الأمواج: طول الموجة، الارتفاع، انحراف الاتجاه
const WA=Math.atan2(-.80,-.60),W=[[52,.46,.05],[34,.33,-.30],[23,.22,.42],[15.5,.150,-.62],[10.6,.100,.22],[7.3,.066,.85],[5.1,.044,-.95],[3.6,.028,.5]].map(([L,A,d])=>{const k=2*Math.PI/L,a=WA+d;return{k,A,x:Math.cos(a),z:Math.sin(a),w:Math.sqrt(G*k)*.86,q:.62}});
K.windDir=[Math.cos(WA),Math.sin(WA)];K.sea={s:1};
// البحر المفتوح أعلى موجاً من الخليج المحمي
K.seaE=(x,z)=>K.lerp(.26,1,K.ss(300,560,x))*K.sea.s*K.ss(-.2,5.5,-K.hAt(x,z));
const F=(x,z,t,E,o)=>{let X=0,Y=0,Z=0;for(const w of W){const p=w.k*(w.x*x+w.z*z)-w.w*t,s=Math.sin(p),c=Math.cos(p),a=w.A*E;X-=w.q*a*w.x*s;Z-=w.q*a*w.z*s;Y+=a*c}o[0]=X;o[1]=Y;o[2]=Z};
const o_=[0,0,0];K.seaH=(x,z,t)=>{if(t===undefined)t=K.U.time.value;const E=K.seaE(x,z);if(E<.002)return 0;let a=x,b=z;for(let i=0;i<2;i++){F(a,b,t,E,o_);a=x-o_[0];b=z-o_[2]}F(a,b,t,E,o_);return o_[1]};
const gl=v=>v.toFixed(5);
K.SKY=`uniform vec3 sunDir,sunCol,top,hor,gnd;uniform float time,stars,cloud;uniform sampler2D cld;
vec3 skyBase(vec3 v){float y=max(v.y,0.),s=max(dot(v,sunDir),0.);vec3 c=mix(hor,top,1.-exp(-y*3.1));float h=exp(-y*7.);c+=sunCol*(pow(s,5.)*.13+pow(s,24.)*.2*(.4+h)+pow(s,180.)*.45);return c;}
vec4 clouds(vec3 v){if(v.y<.01)return vec4(0.);vec2 q=v.xz/(v.y+.11)*.085;vec2 w=vec2(time*.0011,time*.0007);vec3 a=texture2D(cld,q+w).rgb,b=texture2D(cld,q*2.7-w*1.4).rgb;float d=a.r*.62+b.g*.28+b.b*.10;float t=1.-cloud*.62;float f=smoothstep(t-.09,t+.15,d);vec2 L=sunDir.xz*.018;float d2=texture2D(cld,q+w+L).r*.62+texture2D(cld,(q+L)*2.7-w*1.4).g*.28+b.b*.1;float li=clamp(.62+(d-d2)*4.5-(d-t)*.85,.12,1.25);float s=max(dot(v,sunDir),0.);vec3 c=mix(top*.42+hor*.42,hor*.35+sunCol*.42+vec3(.10),li)+sunCol*pow(s,8.)*.5*(1.-f*.7);return vec4(c,f*smoothstep(.01,.14,v.y)*.94);}`;
K.ocean=function(sc,low){const U=K.U,HW=HM.w,HH=HM.h,H=K.H,CELL=3.125;
 const d=new Uint8Array(HW*HH*4);for(let i=0;i<HW*HH;i++){d[i*4]=K.clamp((-H[i]+2)/26*255,0,255);d[i*4+3]=255}const dt=new T.DataTexture(d,HW,HH);dt.magFilter=dt.minFilter=T.LinearFilter;dt.needsUpdate=true;
 const A=low?112:176,RN=low?92:150,p=[],ix=[];for(let i=0;i<=RN;i++){const r=.25+2700*Math.pow(i/RN,3.4)+i*.32;for(let j=0;j<A;j++){const a=(j+(i%2)*.5)/A*Math.PI*2;p.push(Math.cos(a)*r,0,Math.sin(a)*r)}if(i<RN)for(let j=0;j<A;j++){const q=i*A,b=(j+1)%A;ix.push(q+j,q+b,q+A+j,q+b,q+A+b,q+A+j)}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);
 const u=Object.assign({dep:{value:dt},fogC:{value:sc.fog.color},fogR:{value:new T.Vector2(180,1300)},off:{value:new T.Vector2},wn:{value:K.tx.waveN},fm:{value:K.tx.foam},seaS:{value:1},refl:{value:null},refM:{value:new T.Matrix4},refOn:{value:0},boatP:{value:[0,1,2,3].map(()=>new T.Vector4(1e5,0,0,0))}},U);
 const m=K.water=new T.Mesh(g,new T.ShaderMaterial({transparent:true,uniforms:u,vertexShader:`uniform float time,seaS;uniform vec2 off;uniform sampler2D dep;uniform mat4 refM;varying vec3 w,nW;varying vec4 rp;varying float vd,J,E,hh;
 void W(float k,float A,vec2 d,float om,vec2 p,float e,inout vec3 o,inout vec3 n,inout float j){float f=k*dot(d,p)-om*time,s=sin(f),c=cos(f),a=A*e;o.xz-=.62*a*d*s;o.y+=a*c;n.xz+=d*k*a*s;n.y-=.62*k*a*c;j-=.62*k*a*c*1.35;}
 void main(){vec2 p=position.xz+off;vec2 q=(p+vec2(925.,807.5))/vec2(${gl(CELL*HW)},${gl(CELL*HH)});float D=24.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)D=texture2D(dep,q).r*26.-2.;float a=smoothstep(300.,560.,p.x);E=mix(.26,1.,a)*seaS*smoothstep(-.2,5.5,D);float R=length(position.xz);float lf=exp(-R*.0011);
 vec3 o=vec3(0.),n=vec3(0.,1.,0.);J=1.;${W.map((w,i)=>`W(${gl(w.k)},${gl(w.A)},vec2(${gl(w.x)},${gl(w.z)}),${gl(w.w)},p,E*${i>3?'smoothstep('+(i>5?'90.':'220.')+',20.,R)':'lf'},o,n,J);`).join('')}
 vec3 P=vec3(p.x+o.x,o.y,p.y+o.z);hh=o.y;w=P;nW=n;rp=refM*vec4(P,1.);vec4 mv=viewMatrix*vec4(P,1.);vd=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:K.SKY+`varying vec3 w,nW;varying vec4 rp;varying float vd,J,E,hh;uniform sampler2D dep,wn,fm,refl;uniform vec3 deep,shal,fogC;uniform vec2 fogR;uniform float refOn;uniform vec3 wind;uniform vec4 boatP[4];
 void main(){for(int i=0;i<4;i++)if(boatP[i].w>.5){vec2 b=w.xz-boatP[i].xy;float s=sin(boatP[i].z),c=cos(boatP[i].z);vec2 l=vec2(b.x*c-b.y*s,b.x*s+b.y*c);float a=abs(l.y)/4.45;if(boatP[i].w>.5&&a<1.&&abs(l.x)<1.22*pow(1.-pow(a,2.5),.7))discard;}vec2 q=(w.xz+vec2(925.,807.5))/vec2(${gl(CELL*HW)},${gl(CELL*HH)});float D=24.;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)D=texture2D(dep,q).r*26.-2.;else if(w.x<600.)discard;
 vec2 wd=vec2(${gl(Math.cos(WA))},${gl(Math.sin(WA))});float fr=1./(1.+vd*.012);
 vec3 a=texture2D(wn,w.xz*.043+wd*time*.021).rgb,b=texture2D(wn,vec2(w.z,-w.x)*.105-wd.yx*time*.034+.3).rgb,c=texture2D(wn,w.xz*.31+wd*time*.09).rgb;
 vec2 dn=((a.xy-.5)*1.0+(b.xy-.5)*.8+(c.xy-.5)*.55*fr)*(.15+.20*E)*(.45+.55*fr);
 vec3 N=normalize(vec3(nW.x,nW.y,nW.z)+vec3(dn.x,0.,-dn.y));vec3 V=normalize(cameraPosition-w);float nv=max(dot(N,V),.02);if(dot(N,V)<.02)N=normalize(N+V*(.04-dot(N,V)));
 float F=.02+.98*pow(1.-nv,5.);F*=mix(.92,.55,smoothstep(20.,700.,vd));
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.015;R=normalize(R);vec3 sk=skyBase(R);vec4 cl=clouds(R);sk=mix(sk,cl.rgb,cl.a*.8);sk=mix(sk,hor*.52+top*.34,.38);
 if(refOn>.5){vec2 r=rp.xy/rp.w+N.xz*vec2(.045,.075)*(8./(8.+vd*.12));vec4 rc=texture2D(refl,clamp(r,.002,.998));sk=mix(sk,rc.rgb,rc.a*.92);}
 float up=clamp(sunDir.y*2.2+.25,.12,1.);vec3 li=(hor*.42+top*.28+sunCol*up*.36);
 float dd=max(D,0.)/max(.35,nv*.75+.25);vec3 body=mix(shal,deep,1.-exp(-dd*.16))*li*1.75;
 float back=pow(max(dot(V,-normalize(vec3(sunDir.x,.12,sunDir.z))),0.),3.);float cr=clamp(hh*.85/max(E,.2)*.5+.45,0.,1.4)*E;body+=shal*sunCol*(back*.55+.10)*cr*cr*smoothstep(.2,1.,D)*(.35+.9*(1.-nv));
 vec3 col=mix(body,sk,F);
 vec3 Hf=normalize(sunDir+V);float nh=max(dot(N,Hf),0.);float gli=pow(nh,900.*fr+140.)*(9.*fr+2.2)+pow(nh,60.)*.10;col+=sunCol*gli*smoothstep(0.,.05,sunDir.y);
 vec3 f1=texture2D(fm,w.xz*.085+wd*time*.012).rgb,f2=texture2D(fm,w.xz*.23-wd*time*.02).rgb;
 float jac=smoothstep(.62,.16,J+(f1.b-.5)*.35);float fo=jac*smoothstep(.10,.62,f1.r*.8+f2.r*.6+jac*.35)*smoothstep(.45,.9,E);
 float st=texture2D(fm,vec2(dot(w.xz,wd)*.012,dot(w.xz,vec2(-wd.y,wd.x))*.13)+time*.004).g;fo+=smoothstep(.62,1.05,st)*.16*smoothstep(.55,1.,E)*fr;
 float ru=sin(time*.62+w.x*.021+w.z*.017)*.5+.5;float sh=D-.10-.38*ru;float br=smoothstep(1.25,.2,sh)*smoothstep(-.25,.1,sh);fo+=br*smoothstep(.42,1.05,f1.r+f2.r*.5+br*.30)*.85;fo+=smoothstep(.34,.02,abs(sh-.10))*.75*(.55+f2.r);fo+=smoothstep(.3,.0,abs(D-1.9-.5*sin(time*.5+w.x*.05)))*smoothstep(.3,.9,f1.r+f2.g*.4)*.6;
 fo=clamp(fo,0.,1.)*smoothstep(-.55,-.12,D);vec3 fc=(li*1.05+sunCol*.28*max(dot(N,sunDir),0.))*(.82+.18*f2.r);
 float al=1.-exp(-dd*.62);al=clamp(max(al,F*.9),0.,.985)*smoothstep(-.3,.12,sh+.35);col=mix(col,fc,fo);al=max(al,fo*.95);
 float fg=smoothstep(fogR.x,fogR.y,vd);col=mix(col,mix(fogC,skyBase(normalize(vec3(-V.x,.02,-V.z))),.5),fg*.96);gl_FragColor=vec4(col,al);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`}));m.frustumCulled=false;m.renderOrder=2;sc.add(m)};
/* انعكاس مستوٍ للجودة العالية */
let rt,rc;K.reflect=(R,sc,cam)=>{const u=K.water.material.uniforms;if(!K.refOn&&!K.refLow){u.refOn.value=0;return}if(!K.refOn&&(K._rf=!K._rf)&&u.refl.value)return;if(!rt||rt._h!==K.refOn){if(rt)rt.dispose();rt=new T.WebGLRenderTarget(K.refOn?640:320,K.refOn?400:200,{type:T.HalfFloatType});rt._h=K.refOn;rc=new T.PerspectiveCamera}
 const c=cam.position,f=new T.Vector3;cam.getWorldDirection(f);if(c.y<.2)return;rc.copy(cam);rc.position.set(c.x,-c.y,c.z);rc.up.set(0,-1,0);rc.lookAt(c.x+f.x,-c.y-f.y,c.z+f.z);rc.updateMatrixWorld();rc.projectionMatrix.copy(cam.projectionMatrix);
 const P=new T.Plane(new T.Vector3(0,1,0),.12).applyMatrix4(rc.matrixWorldInverse),q=new T.Vector4(P.normal.x,P.normal.y,P.normal.z,P.constant),e=rc.projectionMatrix.elements,z=new T.Vector4((Math.sign(q.x)+e[8])/e[0],(Math.sign(q.y)+e[9])/e[5],-1,(1+e[10])/e[14]);q.multiplyScalar(2/q.dot(z));e[2]=q.x;e[6]=q.y;e[10]=q.z+1-.003;e[14]=q.w;
 u.refM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);
 const v=[K.water,K.sky,...(K.noRef||[])],o=v.map(m=>m.visible),sh=R.shadowMap.autoUpdate,bg=R.getClearAlpha();v.forEach(m=>m.visible=false);R.shadowMap.autoUpdate=false;R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(sc,rc);R.setRenderTarget(null);R.setClearColor(0,bg);R.shadowMap.autoUpdate=sh;v.forEach((m,i)=>m.visible=o[i]);u.refl.value=rt.texture;u.refOn.value=1};
/* أثر القارب: شريط زبد يتبع سطح الموج */
K.wake=(sc,n=70)=>{const p=new Float32Array(n*5*3),a=new Float32Array(n*5),uv=new Float32Array(n*10),ix=[];for(let i=0;i<n-1;i++)for(let j=0;j<4;j++){const k=i*5+j;ix.push(k,k+1,k+5,k+1,k+6,k+5)}const g=new T.BufferGeometry;g.userData.own=1;g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('al',new T.BufferAttribute(a,1));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);
 const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:2,uniforms:{fm:{value:K.tx.foam},sunCol:K.U.sunCol,hor:K.U.hor,time:K.U.time},vertexShader:'attribute float al;varying float A;varying vec2 u;varying vec3 w;void main(){A=al;u=uv;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'varying float A;varying vec2 u;varying vec3 w;uniform sampler2D fm;uniform vec3 sunCol,hor;uniform float time;void main(){float e=abs(u.x);float f=texture2D(fm,w.xz*.16).r*.75+texture2D(fm,w.xz*.42+time*.01).r*.6;float ed=smoothstep(1.,.80,e)*(.35+.9*smoothstep(.35,.86,e));float c=smoothstep(.80-A*.45,1.15-A*.25,f+ed*.5*A)*smoothstep(1.,.80,e)*A*1.25;c+=smoothstep(.75,.0,e)*A*A*.28*f;c*=smoothstep(0.,2.5,u.y);gl_FragColor=vec4((hor*.5+sunCol*.42),clamp(c,0.,.93));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=3;sc.add(m);const H=[];let ac=0;
 return{m,reset(){H.length=0;a.fill(0);g.attributes.al.needsUpdate=true},up(x,z,yaw,v,dt,w0=1.1){const L=H[0];if(L&&Math.hypot(L.x-x,L.z-z)>9)H.length=0;ac+=Math.hypot(x-(H[0]?H[0].x:1e9),z-(H[0]?H[0].z:1e9))>1.05?1:0;if(!H[0]||ac){ac=0;H.unshift({x,z,s:Math.sin(yaw),c:Math.cos(yaw),v,t:0});if(H.length>n-1)H.pop()}for(const h of H)h.t+=dt;const t=K.U.time.value;for(let i=0;i<n;i++){const h=i?H[Math.min(i-1,H.length-1)]:{x,z,s:Math.sin(yaw),c:Math.cos(yaw),v,t:0};if(!h)break;const wd=w0+Math.pow(h.t,.8)*Math.min(1.7,.30+h.v*.07),al=i>=H.length?0:Math.min(1,h.v/9)*Math.exp(-h.t*.42);for(let j=0;j<5;j++){const o=(j-2)/2,k=i*5+j,X=h.x-h.c*o*wd,Z=h.z+h.s*o*wd;p[k*3]=X;p[k*3+1]=K.seaH(X,Z,t)+.05;p[k*3+2]=Z;a[k]=al;uv[k*2]=o;uv[k*2+1]=i}}g.attributes.position.needsUpdate=g.attributes.al.needsUpdate=g.attributes.uv.needsUpdate=true}}};
/* طفو جسم على الموج: ارتفاع وميل طولي وعرضي بنوابض */
K.float=(b,L,B,dt,o={})=>{const t=K.U.time.value,s=Math.sin(b.yaw),c=Math.cos(b.yaw),h=(f,r)=>K.seaH(b.x+s*f-c*r,b.z+c*f+s*r,t),f=h(L*.42,0),k=h(-L*.42,0),r=h(0,B),l=h(0,-B),m=h(0,0),y=(f+k+r+l+m*2)/6;if(b.fy===undefined){b.fy=y;b.vy=0;b.pi=b.ro=b.vp=b.vr=0}const st=o.st||26,da=o.da||5.2,tp=Math.atan2(k-f,L*.84)*1.05+(o.pitch||0),tr=Math.atan2(l-r,2*B)*.62+(o.roll||0);b.vy+=((y-b.fy)*st-b.vy*da)*dt;b.vy=K.clamp(b.vy,-5,5);b.fy+=b.vy*dt;b.vp+=((tp-b.pi)*st*.75-b.vp*da)*dt;b.pi+=b.vp*dt;b.vr+=((tr-b.ro)*st*.5-b.vr*da*.7)*dt;b.ro+=b.vr*dt;b.bow=b.fy+Math.sin(-b.pi)*L*.45-f;return y};
})();
