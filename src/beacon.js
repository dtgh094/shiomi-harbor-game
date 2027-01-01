import {T,V,C,D,H,PI,TAU,cos,sin,rnd,pick,color,group,pivot,motion,box,round,cyl,disc,ball,ring,rod,beam,rect,paint,stone,glass,metal,hull,textArt,randomStream,rock,surface,lerp,smooth} from './model.js';
import {handrail,buoyRing,coil} from './fittings.js';
import {U} from './light.js';
import {waveHit} from './sailing.js';

import {sweepLamp} from './tides.js';
import {keeper} from './keeper.js';
const x0=4.94,z0=-9.78;
function lighthouse(p){
 const g=group(p,x0,D,z0,.32);
 const red=hull(0xda3526),brick=metal(0xa22d26),white=hull(0xfff8e6);
 disc(g,stone(0xa4b5b2),0,.111,0,1.572,.222,32);
 disc(g,stone(0xe2e2d6),0,.259,0,1.456,.143,32);
 disc(g,brick,0,.4,0,1.299,.16,36);
 let radius=y=>1.262-(y-.4)*.076;
 const finish=keeper(p,red,white,brick,radius);
 for(let i=0;i<16;i++){
  let t=TAU*i/16;
  disc(g,C.iron,cos(t)*1.352,.35,sin(t)*1.352,.043,.064,6);
 }
 const climb=group(g,0,0,0,2.83);
 for(let h of [-.245,.245]){
   rod(climb,metal(C.iron),[h,.39,1.51],[h,5.91,1.09],.033);
   for(let j=0;j<6;j++)rod(climb,metal(C.silver),[h,.64+j*.88,radius(.64+j*.88)-.04],[h,.64+j*.88,radius(.64+j*.88)+.262],.026);
 }
 for(let j=0;j<20;j++)rod(climb,metal(C.steel),[-.26,.6+.266*j,radius(.6+j*.266)+.25],[.26,.6+.266*j,radius(.6+j*.266)+.25],.023);
 for(let j=0;j<12;j++){
   let a=group(g,0,0,0,j*TAU/12);
   beam(a,red,[0,5.22,.89],[0,5.71,1.395],.085);
 }
 cyl(g,red,0,5.758,0,1.557,1.462,.182,40);
 disc(g,brick,0,5.859,0,1.553,.042,40);
 disc(g,C.pale,0,5.902,0,1.47,.064,40);
 for(let y of [6.05,6.41,6.76])ring(g,red,0,y,0,1.469,y===6.76?.038:.023,H,0,0,40);
 for(let j=0;j<16;j++){
   let a=TAU*j/16;
   disc(g,red,cos(a)*1.469,6.328,sin(a)*1.469,.031,.908,9);
   disc(g,brick,cos(a)*1.469,5.97,sin(a)*1.469,.057,.134,9);
 }
 disc(g,red,0,6.173,0,.924,.494,28);
 disc(g,C.ink,0,6.445,0,.983,.101,30);
 disc(g,C.ink,0,7.812,0,1.017,.086,30);
 for(let j=0;j<10;j++){
   let a=TAU*j/10;
   disc(g,C.iron,cos(a)*.912,7.14,sin(a)*.912,.045,1.366,9);
   let panel=group(g,0,0,0,a+PI/10);
   rect(panel,glass(.21,0x83ddec),0,7.126,.873,.562,1.316);
   beam(panel,metal(0x607b7e),[-.269,6.51,.867],[.273,7.745,.867],.021);
 }
 disc(g,metal(C.gold),0,6.615,0,.355,.343,20);
 ball(g,paint(0xffca50,24),0,7.146,0,.494,.564,.494,20);
 for(let j=0;j<11;j++){
   let y=6.668+j*.091;
   ring(g,paint(j%2?0xf6b24f:0xffec92,24),0,y,0,.492-.27*(y-7.1)**2,.033,H,0,0,27);
 }
 disc(g,red,0,7.906,0,1.137,.138,36);
 ring(g,brick,0,7.852,0,1.125,.046,H,0,0,36);
 cyl(g,red,0,8.215,0,.168,1.132,.575,36);
 for(let j=0;j<12;j++){
   let a=j*TAU/12;
   rod(g,metal(0xce3e2b),[cos(a)*1.13,7.962,sin(a)*1.13],[cos(a)*.172,8.524,sin(a)*.172],.021);
 }
 disc(g,brick,0,8.558,0,.169,.18,20);
 ball(g,red,0,8.7,0,.13);
 disc(g,metal(C.iron),0,9.08,0,.023,.78,8);
 ball(g,C.gold,0,9.49,0,.053);
 const signal=new T.Sprite(new T.SpriteMaterial({map:halo(),color:0xffc64c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}));
 signal.layers.set(2);g.add(signal);signal.position.set(0,7.15,0);signal.scale.setScalar(6.9);signal.renderOrder=9;
 sweepLamp(g,0,7.15,0,29,.48);
 const lamp=V(x0,D+7.15,z0),towards=V();
 motion((t,watch,camera)=>{
   // The glass and rail cast a halo, but a nearer building still occludes it.
   signal.material.opacity=U.lamp.value*.8;signal.visible=U.lamp.value>.002;
   if(!signal.visible)return;
   towards.subVectors(camera.position,lamp);
   const k=Math.min(.43,1.62/Math.max(.01,towards.length()));
   signal.position.copy(lamp).addScaledVector(towards,k);
   signal.scale.setScalar(6.9*(1-k));
 });
 return finish;
}
let glow;
export function halo(){
 if(glow)return glow;
 let a=document.createElement('canvas');a.width=a.height=128;let ctx=a.getContext('2d');
 let grad=ctx.createRadialGradient(64,64,0,64,64,64);
 for(let [s,alpha] of [[0,1],[.12,.86],[.26,.32],[.58,.077],[1,0]])grad.addColorStop(s,'rgba(255,255,255,'+alpha+')');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 return glow=new T.CanvasTexture(a);
}
// Anchor the shell clusters at the centre of the outward-facing rock facet.
// The normal matrix accounts for each boulder's tilt and unequal axes.
function colonies(parent,boulder,outward,rng){
 const {position,normal}=boulder.userData.part.geo.attributes;
 boulder.updateMatrix();
 const mat=new T.Matrix3().getNormalMatrix(boulder.matrix);
 const axis=V(),at=V(),dir=V(),n=V();
 let best=-Infinity;
 for(let j=0;j<normal.count;j+=3){
   n.fromBufferAttribute(normal,j);
   dir.copy(n).applyNormalMatrix(mat);
   const f=dir.dot(outward);
   if(f<best)continue;
   best=f;axis.copy(dir);
   const d=at.fromBufferAttribute(position,j).dot(n);
   at.copy(n).multiplyScalar(d).applyMatrix4(boulder.matrix);
 }
 const edge=15.98-Math.max(Math.abs(at.x),Math.abs(at.z));
 if(edge<.153||at.y>-.35||at.y< -3.07)return;
 const g=group(parent,at.x,at.y,at.z);
 g.quaternion.setFromUnitVectors(V(0,1,0),axis);
 const width=Math.min(.149,boulder.scale.y*.49);
 for(let j=0;j<7;j++){
   const r=width*.343*Math.sqrt(j),a=2.4*j;
   const x=r*cos(a),z=r*sin(a),s=width*rng(.142,.331);
   if(j%3===1){
     rock(g,0x586c6a,x,.18*s,z,s,.821*s,1.45*s,0,-.33,a,.273);
   }else{
     cyl(g,j%2?0xccc7a0:0xe2d7b8,x,.24*s,z,.56*s,s,1.04*s,7);
     disc(g,0x526863,x,.77*s,z,.384*s,.004,6);
   }
 }
 if(edge<.502||rng()>.29||at.y>-.91)return;
 for(let j=0;j<5;j++){
   const a=rng(0,TAU),len=rng(.214,.52),w=rng(.03,.064);
   surface(parent,paint(j%2?0x4e9357:0x74984b,8,{layer:3}),2,7,(u,v)=>{
     const r=(u-.5)*w*(1.-v**3),d=len*.49*v*v+.031*sin(v*6);
     return [at.x+(.12*v-.023)*axis.x+d*cos(a)+r*sin(a),
       at.y-.034+v*len,at.z+(.12*v-.023)*axis.z+d*sin(a)-r*cos(a)];
   });
 }
}
// A solid core of graded stone extends down into the sand. The same height
// field places the exposed blocks and the smaller stones on the sloping faces.
function foundation(parent,corner){
 const rand=randomStream(corner?62351:224118),life=randomStream(corner?96471:26291);
 const cx=corner?14.237:5.021,cz=corner?13.913:-9.683;
 const west=corner?2.036:3.631,east=corner?1.665:3.706;
 const north=corner?2.499:2.904,south=corner?1.991:2.847;
 const top=corner?-.426:-.482;
 function height(x,z){
   const u=(x-cx)/(x<cx?west:east),v=(z-cz)/(z<cz?north:south);
   const d=(u**4+v**4)**.25;
   const uneven=.072*sin(x*3.139+z*.73)+.057*cos(z*3.446-x*1.18)+.043*sin(x*11.7+z*6.56);
   return lerp(top+uneven,-3.205,smooth(.585,.998,d+.015*sin(x*4.1-z*2.6)));
 }
 const core=surface(parent,stone(corner?0x757c6e:0x7a887e),54,54,(u,v)=>{
   const x=lerp(cx-west,cx+east,u),z=lerp(cz-north,cz+south,v);
   return [x,height(x,z),z];
 },true);
 core.name='Rubble core';
 const colours=[0x737f73,0x7f8878,0x646e66,0x93a298,0x92917e,0x626e67,0xa2a496];
 const shade=()=>stone(color(colours[Math.floor(rand(0,colours.length))],rand(.81,1.08)));
 for(let tier=0;tier<8;tier++){
   const count=(corner?25:38)+tier*2;
   for(let j=0;j<count;j++){
     const a=TAU*(j+rand(-.29,.29)+tier*.494)/count;
     const c=cos(a),s=sin(a);
     const r=(.573+tier*.058+rand(-.023,.023))/Math.pow(c**4+s**4,.25);
     const x=cx+c*r*(c<0?west:east),z=cz+s*r*(s<0?north:south);
     if(!corner&&x<6.12&&z>-10.68&&z< -8.7)continue;
     const b=Math.min(rand(.238,.495),15.97-Math.max(Math.abs(z),Math.abs(x)));
     const y=height(x,z);
     if(b<.052||y< -3.199)continue;
     const boulder=rock(parent,shade(),x,y-b*.121,z,b*rand(.74,1),b*rand(.536,.897),b,0,rand(-.57,.52),a+.27,rand(-.54,.49));
     if(tier>1&&b>.222&&life()<.246)colonies(parent,boulder,V(c,.41,s),life);
   }
 }
 for(let j=0;j<(corner?178:247);j++){
   const x=rand(cx-west,cx+east),z=rand(cz-north,cz+south),y=height(x,z);
   if(y< -3.165)continue;
   const b=Math.min(rand(.045,.165),15.963-Math.max(Math.abs(z),Math.abs(x)));
   rock(parent,shade(),x,y,z,b,b*.73,b*.826,0,rand(-.41,.41),rand(0,TAU),rand(-.39,.39));
 }
 return height;
}
function block(g,x,y,z,a,sc,height){
 const p=group(g,x,y,z,a);p.scale.setScalar(sc);
 p.rotation.x=rnd(-.88,.91);p.rotation.z=rnd(-1.33,1.31);
 const stoneCol=stone(pick([0xd8dbd3,0xc1cbc8,0xd7daca,0xb4c3be,0xe0ddcf]));
 let dirs=[[0,1,0]];
 for(let i=0;i<3;i++)dirs.push([.9428*cos(i*TAU/3),-1/3,.9428*sin(i*TAU/3)]);
 ball(p,stoneCol,0,0,0,.446,.453,.436,11);
 for(let d of dirs){
   const end=V(...d).multiplyScalar(.959);
   rod(p,stoneCol,[0,0,0],end,.405,.236,10);
   rod(p,stoneCol,end,end.clone().multiplyScalar(1.044),.236,.202,10);
   rod(p,stone(0xb8c4bf),end.clone().multiplyScalar(1.044),end.clone().multiplyScalar(1.05),.082,.082,10);
 }
 // Seat the lowest leg against the bank, accounting for its actual rotation.
 // Clamp at the cut faces so no arm crosses the edge of the diorama.
 const v=V(),points=[];
 p.updateMatrix();
 let dx=0,dz=0;
 for(const part of p.children){
   part.updateMatrix();
   const attr=part.userData.part.geo.attributes.position;
   for(let j=0;j<attr.count;j++){
     v.fromBufferAttribute(attr,j).applyMatrix4(part.matrix).applyMatrix4(p.matrix);
     dx=Math.max(dx,v.x-15.958);dz=Math.max(dz,v.z-15.958);
     points.push(v.clone());
   }
 }
 p.position.x-=dx;p.position.z-=dz;
 let gap=Infinity;
 for(const q of points)gap=Math.min(gap,q.y-height(q.x-dx,q.z-dz));
 p.position.y-=Math.max(0,gap+.083);
 return p;
}
function foam(p,x,z,scale){
 const f=pivot(p,x,.026,z),phase=rnd(0,TAU);
 for(let j=0;j<16;j++){
  let u=rnd(0,TAU),r=rnd(.2,.86);
  ball(f,paint(pick([0xfaffed,0xd8faf9,0xc1f2ee]),15,{layer:3}),cos(u)*r*scale,rnd(-.03,.05),sin(u)*r*.72*scale,rnd(.055,.245),rnd(.018,.092),rnd(.06,.133),7);
 }
 motion(t=>{
   let hit=waveHit(x,z);
   let s=.07*sin(1.83*t+phase)+.045*sin(3.47*t+z)+hit*.081;
   f.position.y=.019+s;
   f.scale.set(1+s,1+s*4,1+s*1.7);
 });
}
export function beacon(p){
 const finish=lighthouse(p);
 let outer=group(p,-5.96,0,-15.174);
 let n=12;
 for(let i=0;i<n;i++){
   box(outer,paint(i%2?0x96aeb2:0x91a8b2,14),i*1.31+.656,-1.36,0,1.3,3.69,.91);
   box(outer,paint(0xb0bbba,14),i*1.31+.656,.58,-.025,1.301,.23,1.033);
   box(outer,paint(0xc5d2cd,14),i*1.31+.656,.79,-.323,1.3,.226,.41);
   if(i%2===1)disc(outer,paint(0x4d6b7c,14),i*1.31+.253,.831,.183,.088,.32,10);
 }
 let tip=group(outer,1.31*n-.429,.719,0);
 cyl(tip,paint(0xd0dbcd,14),0,.599,0,.145,.214,1.164);
 disc(tip,paint(0x368b7d,14),0,1.31,0,.248,.262);
 ball(tip,paint(0xbbe976,9),0,1.542,0,.16,.19,.16);
 disc(tip,paint(0x47776b,14),0,1.71,0,.186,.077);
 const mole=foundation(p,false),toe=foundation(p,true);
 // Weathered wave breakers interlock with the end of the wall.
 for(let [x,y,z] of [[6.93,.29,-8.78],[7.36,.17,-10.19],[5.94,.17,-11.51],[5.3,.06,-7.82],[6.82,.88,-9.7],[4.61,.15,-11.65],[6.79,-.26,-11.42],[3.88,.08,-7.86],[7.41,-.22,-8.24],[5.89,.18,-7.58],[7.99,-.36,-9.67],[3.04,-.15,-11.7],[3.88,-.23,-11.81]]){
   block(p,x,y,z,rnd(-3,3),rnd(.88,1.19),mole);
   foam(p,x+.17,z+.19,1.2);
 }
 for(let j=0;j<9;j++){
   let x=14.96-(j%2)*.627-rnd(-.1,.41),z=15.085-Math.floor(j/2)*.548;
   block(p,x,rnd(-.33,.53),z,rnd(-3.1,3),.883,toe);
   foam(p,x-.45,z+.17,1.22);
 }
 handrail(p,[-5.91,-10.78],[3.274,-10.78],D+.228,.683,.025,0x869fa7);
 buoyRing(p,.163,D+.612,-10.68,.343);
 coil(p,2.112,D+.019,-9.462,.324,.034,5,0xaf805e);
 return finish;
}

