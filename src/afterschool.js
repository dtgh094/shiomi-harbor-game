import {V,C,D,H,PI,TAU,cos,sin,rnd,lerp,group,box,round,disc,ball,ring,rod,path,prism,surface,rect,glass,metal,art,font} from './model.js';
import {bead,dripping} from './raindrops.js';
import {keyFob} from './keepsakes.js';

function badge(){
 return art('band',240,98,(p,w,h)=>{
  p.fillStyle='#f2e4c5';p.fillRect(0,0,w,h);
  p.strokeStyle='#375865';p.lineWidth=3;p.strokeRect(4,4,w-8,h-8);
  p.fillStyle='#375865';p.font=font(25);p.fillText('汐見中学校',w/2,28);
  p.font=font(32);p.fillText('吹 奏 楽 部',w/2,67);
 });
}
function buckles(g,pts){
 for(let [x,z] of pts){
  let s=Math.sign(z);
  round(g,metal(C.steel),x,.107,z,.076,.094,.021,.008);
  round(g,metal(C.silver),x,.102,z+s*.014,.043,.065,.015,.007);
  rod(g,C.iron,[x-.025,.097,z+s*.025],[x+.025,.097,z+s*.025],.006);
  disc(g,C.rubber,x,.131,z+s*.024,.006,.007,7,H);
 }
}
function handle(g,x,z){
 for(let s of [-1,1]){
   box(g,metal(C.silver),x+.114*s,.084,z,.066,.061,.028);
   rod(g,C.rubber,[x+s*.116,.091,z],[x+s*.116,.103,z+.074],.016);
 }
 round(g,C.ink,x,.107,z+.077,.251,.042,.038,.016);
 for(let s of [-1,1])rod(g,metal(C.steel),[x+s*.094,.106,z+.078],[x+s*.114,.106,z+.078],.025);
}
function violin(p,x,z,a){
 const g=group(p,x,D+.012,z,a);
 let outline=[
  [-.638,-.035],[-.629,-.128],[-.589,-.184],[-.513,-.211],[-.389,-.226],[-.284,-.226],
  [-.177,-.197],[-.114,-.156],[-.082,-.127],[-.021,-.125],[.063,-.157],[.142,-.151],
  [.212,-.12],[.281,-.086],[.514,-.081],[.598,-.071],[.629,-.045],[.631,-.012]
 ];
 let points=[...outline,...[...outline].reverse().map(([x,y])=>[x,-y])];
 for(let [h,t,c,r] of [[.051,.049,metal(0xa9b6b9),.019],[.105,.021,C.rubber,.011],[.145,.043,metal(0xc7d1d1),.022]]){
   prism(g,c,points,t,0,h,0,-H,0,0,r);
 }
 for(let s of [-1,1]){
   path(g,metal(0x829299),[[-.534,.19,s*.12],[-.273,.192,s*.163],[-.086,.191,s*.077],[.175,.191,s*.074],[.527,.19,s*.042]],.009,7);
   for(let x of [-.426,.429])ball(g,C.rubber,x,.014,s*.061,.021,.014,.018,6);
 }
 buckles(g,[[-.51,.233],[-.237,.231],[.134,.172],[.442,.102],[-.505,-.23],[.151,-.168]]);
 handle(g,-.092,.192);
 rect(g,badge(),-.418,.192,.017,.208,.084,.104,-H);
 // A sticker and a dangling luggage tag.
 const sticker=art('stick',96,96,(p,w,h)=>{
   p.fillStyle='#fff7de';p.beginPath();p.arc(48,48,47,0,TAU);p.fill();
   p.fillStyle='#e98436';p.beginPath();p.arc(48,48,42,0,TAU);p.fill();p.fillStyle='#fff';
   p.font=font(66);p.fillText('♪',47,53);
 });
 rect(g,sticker,.098,.194,.009,.107,.107,-.264,-H);
 ring(g,metal(0xf0c67a),-.195,.098,.271,.033,.004,-H);
 rod(g,C.rope,[-.212,.098,.293],[-.227,.044,.302],.005);
 let tag=group(g,-.235,.04,.302,-.26);
 box(tag,C.red,0,0,0,.121,.014,.069);
 box(tag,C.pale,0,.009,0,.086,.006,.044);
}
function trumpet(p,x,z,a){
 const g=group(p,x,D+.014,z,a);
 round(g,metal(0xaab9bd),0,.066,0,1.034,.129,.372,.046);
 round(g,C.ink,0,.131,0,1.042,.029,.38,.012);
 round(g,metal(0xc6d1d2),0,.182,0,1.034,.094,.372,.037);
 for(let s of [-1,1]){
   for(let j of [-1,1]){
    let a=.473*s,b=.149*j;
    round(g,metal(0x657a86),a,.181,b,.094,.094,.081,.022);
    round(g,metal(0x657a86),a,.054,b,.094,.094,.081,.022);
    disc(g,C.silver,a,.232,b,.013,.017,8);
    disc(g,C.rubber,a,.01,b,.024,.024,9);
   }
 }
 for(let j=-1;j<=1;j++)round(g,metal(0x97aaaf),0,.229,.081*j,.799,.016,.017,.006);
 buckles(g,[[-.328,.192],[.328,.192],[-.324,-.192],[.332,-.192]]);
 handle(g,0,.193);
 keyFob(g);
 rect(g,badge(),.263,.241,.04,.218,.092,-.052,-H);
 path(g,C.ink,[[-.468,.119,-.184],[-.573,.034,-.295],[-.055,.02,-.354],[.554,.028,-.328],[.472,.108,-.182]],.015);
}
function umbrella(p){
 const g=group(p,1.523,D+.542,10.919);
 g.quaternion.setFromUnitVectors(V(0,1,0),V(.404,.646,-.717).normalize());
 let dir=V(0,-1,0).applyQuaternion(g.quaternion.clone().invert());
 const n=8,R=.754;
 const tip=(i,u,v)=>{
   let phi=TAU*i/n,psi=TAU*(i+1)/n,rad=R*u*(1+.065*sin(v*PI));
   let x=lerp(cos(phi),cos(psi),v),z=lerp(sin(phi),sin(psi),v);
   let y=.346*(1-u**1.91)+.033*sin(v*PI)*u;
   return [x*rad,y,z*rad];
 };
 for(let i=0;i<n;i++){
  surface(g,glass(i%2?.246:.303,i%3?0x99dbe3:0xc8f6fb),10,6,(u,v)=>tip(i,u,v));
  let rib=Array.from({length:9},(_,k)=>tip(i,k/8,0)),rim=Array.from({length:8},(_,k)=>tip(i,1,k/7));
  path(g,metal(C.steel),rib,.0064,6,16);
  path(g,0xbde9e9,rim,.0116,6,11);
  rod(g,C.steel,[0,.049,0],tip(i,.5,0),.006);
  ball(g,C.iron,...tip(i,1,0),.018,.023,.018,7);
  const edge=tip(i,1,.017),length=.53+V(...edge).applyQuaternion(g.quaternion).y;
  if(i%2===0&&length>.207)dripping(g,...edge,length,3.91+i*.251,i*.68,dir);
  for(let j=0;j<19;j++){
    let [x,y,z]=tip(i,rnd(.167,.996),rnd(.02,.983));
    bead(g,x,y+.007,z,rnd(.0068,.0162));
  }
  for(let j=0;j<3;j++){
    let a=rnd(.18,.76),b=rnd(.32,.694);
    let points=[tip(i,a,b),tip(i,a+.063,b),tip(i,a+.147,b+.012)].map(e=>[e[0],e[1]+.004,e[2]]);
    path(g,glass(.481,0xecffff),points,.0032,4,6);
  }
 }
 rod(g,metal(C.silver),[0,-.641,0],[0,.461,0],.012);
 disc(g,0x298b9b,0,.383,0,.027,.087);
 disc(g,C.iron,0,.048,0,.024,.091);
 ball(g,C.silver,0,.461,0,.021);
 path(g,0x2e879e,[[0,-.541,0],[0,-.726,0],[-.064,-.797,0],[-.127,-.771,0],[-.146,-.69,0]],.023,9,22);
 ball(g,C.silver,-.146,-.689,0,.024);
}
export function schoolThings(p){
 violin(p,1.792,11.974,-.219);
 trumpet(p,1.872,12.681,-.19);
 umbrella(p);
}

