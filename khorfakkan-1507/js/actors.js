// الشخصيات والخيل والجمال والسفن
(function(){
'use strict';
const T=THREE,K=window.K,Mix=K.Mix,rr=K.rr;
const vm=()=>K._vm||(K._vm=K.pbr(new T.MeshStandardMaterial({vertexColors:true,envMapIntensity:1})));
const mesh=(mx,p,y=0,x=0,z=0)=>{const m=new T.Mesh(mx.geo?mx.geo():mx,vm());m.castShadow=true;m.position.set(x,y,z);p.add(m);return m};
const cache={};const once=(k,f)=>cache[k]||(cache[k]=f().geo());
const W={
 spear:()=>{const m=new Mix;m.cyl(.022,.026,2.5,{q:6,c:0x7a4f2c});m.add(new T.ConeGeometry(.06,.34,4),{y:1.4,sz:.35,c:0xb8bcc0,rm:[.28,1]});m.cyl(.035,.03,.1,{y:1.2,q:6,c:0xb38b3a});for(let i=0;i<5;i++)m.box(.02,.16,.02,{x:Math.sin(i*1.25)*.05,z:Math.cos(i*1.25)*.05,y:1.08,c:0xa8262c});return m},
 shield:()=>{const m=new Mix;m.add(new T.SphereGeometry(.42,18,7,0,6.283,0,.9),{sy:.55,y:-.15,c:0x6b3f22});m.add(new T.TorusGeometry(.33,.022,6,22),{rx:Math.PI/2,y:.0,c:0xb08a3c,rm:[.35,.9]});m.sph(.09,.07,.09,{y:.1,c:0xc9a24a,rm:[.32,.95]});for(let i=0;i<4;i++){const a=i*1.571+.78;m.sph(.035,.03,.035,{x:Math.sin(a)*.2,z:Math.cos(a)*.2,y:.055,c:0xc9a24a,q:6,q2:5})}return m},
 sword:()=>{const m=new Mix;m.box(.05,.95,.014,{y:.6,c:0xc4c8cc,rm:[.22,1]});m.box(.28,.035,.05,{y:.11,c:0x9a8048,rm:[.35,.9]});m.cyl(.02,.02,.2,{c:0x3a2415,q:6});m.sph(.035,.035,.035,{y:-.12,c:0x8a7440,q:6,q2:5});return m},
 yamani:()=>{const m=new Mix;m.add(new T.CylinderGeometry(.036,.047,.74,4),{y:.50,sz:.20,c:0xccd2d6,rm:[.16,1]});m.add(new T.ConeGeometry(.036,.17,4),{y:.955,sz:.20,c:0xd4dade,rm:[.16,1]});m.box(.010,.5,.022,{y:.42,c:0xc9a24a,rm:[.3,1]});m.box(.13,.05,.05,{y:.105,c:0xb8923c,rm:[.3,.95]});for(const e of[-1,1]){m.cyl(.014,.020,.13,{q:7,x:e*.080,y:.155,rz:-e*.42,c:0xb8923c,rm:[.3,.95]});m.sph(.021,.021,.021,{q:7,q2:5,x:e*.106,y:.215,c:0xd8b458,rm:[.28,.95]})}m.cyl(.021,.024,.17,{q:8,y:0,c:0x3a1c12});for(let i=0;i<5;i++)m.cyl(.0255,.0255,.008,{q:8,y:-.06+i*.032,c:0xc9a24a,rm:[.3,.95]});m.cyl(.014,.036,.075,{q:8,y:-.115,rx:Math.PI,c:0xb8923c,rm:[.3,.95]});m.sph(.018,.018,.018,{q:6,q2:5,y:-.16,c:0xd8b458,rm:[.28,.95]});return m},
 pike:()=>{const m=new Mix;m.cyl(.022,.028,3,{q:6,c:0x6a4a30});m.add(new T.ConeGeometry(.05,.3,4),{y:1.63,c:0xb8bcc0,rm:[.28,1]});m.box(.3,.2,.02,{x:.12,y:1.32,c:0xb0b4b8,rm:[.3,1]});return m},
 xbow:()=>{const m=new Mix;m.box(.055,.95,.07,{y:.32,c:0x6a4426});m.box(.075,.25,.085,{y:-.08,c:0x5a3820});for(const e of[-1,1]){m.box(.36,.035,.045,{x:e*.17,y:.74,rz:-e*.22,c:0x8a9096,rm:[.35,.95]});m.box(.36,.012,.012,{x:e*.16,y:.60,rz:e*.38,c:0xd8ccb0})}m.cyl(.012,.012,.55,{y:.55,z:.05,q:5,c:0xb08a50});m.add(new T.ConeGeometry(.03,.1,5),{y:.86,z:.05,c:0xb8bcc0,rm:[.3,1]});return m},
 torch:()=>{const m=new Mix;m.cyl(.035,.025,.7,{q:6,c:0x5a3a20});m.cyl(.06,.045,.16,{y:.4,q:7,c:0x2a1a10});return m},
 book:()=>{const m=new Mix;m.box(.26,.34,.08,{c:0x8c1f35});m.box(.24,.32,.06,{x:.012,c:0xeadcb8});m.box(.1,.14,.09,{c:0xc9a24a,rm:[.32,.95]});return m}};
K.weapon=k=>{const m=new T.Mesh(once('w'+k,W[k]),vm());m.castShadow=true;return m};
K.give=(p,r,l)=>{const u=p.userData;for(const k of['wr','wl'])if(u[k]){u[k].parent.remove(u[k]);u[k]=null}u.wrk=r;if(r){u.wr=K.weapon(r);if(r==='spear'||r==='pike')u.wr.geometry.boundingSphere||0;u.grR.add(u.wr)}if(l){u.wl=K.weapon(l);u.wl.position.set(.055,.06,.0);u.wl.rotation.set(0,0,-Math.PI/2);u.haL.add(u.wl)}};
})();
