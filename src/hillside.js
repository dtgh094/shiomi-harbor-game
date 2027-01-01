import {D,H,cos,sin,rnd,pick,color,lerp,smooth,sat,group,box,disc,rock,rod,surface,paint,stone,metal,randomStream,ball} from './model.js';
import {grass,tree,cedar,bush} from './grove.js';
import {houses,cottage} from './homes.js';
// The stairs, paving, excavated terrain and planting all share these limits.
// A full landing serves each front door. The upper flight turns to the west.
const lower=houses[2].base+.024,middle=houses[1].base+.024,upper=houses[0].base+.024;
const west=-10.009,east=-8.739;
export const flights=[
 // min X, max X, min Z, max Z, lower level, upper level, number of steps, westbound
 [west,east,-8.745,-5.056,D,lower,15,false],
 [west,east,-10.44,-9.661,lower,middle,3,false],
 [-11.761,west,-11.334,-10.44,middle,upper,7,true]
];
export const landings=[
 // min X, max X, min Z, max Z, finished height, rows of flagstones
 [-12.227,east,-9.661,-8.745,lower,6,2],
 [west,east,-11.837,-10.44,middle,2,3],
 [east,-7.153,-11.837,-11.078,middle,3,2],
 [-7.984,-7.153,-14.978,-11.837,middle,2,6],
 [-12.718,-11.761,-11.553,-10.44,upper,2,2]
];
const verge=[-12.053,west,-10.44,-9.661,lower,lower];
const cuts=[...flights,...landings.map(([a,b,c,d,y])=>[a,b,c,d,y,y]),verge];
const outside=(x,z,[a,b,c,d])=>Math.max(a-x,x-b,c-z,z-d);
const clearance=(x,z)=>Math.min(...cuts.map(c=>outside(x,z,c)));
export function slope(x,z){
 let u=x+16,v=z+16;
 let h=5.52-.13*u-.115*v-.069*Math.max(0,u-3)**1.71-.051*Math.max(0,v-3)**1.71;
 h+=.21*sin(x*1.41+z*.67)+.28*cos(z*1.184-x*.112);
 h*=1-.789*smooth(7.13,8.95,u);
 h*=1-.88*smooth(8.36,11.282,v);
 h*=1-smooth(8.49,9.17,u);
 h*=1-smooth(10.31,11.642,v);
 for(let b of houses){
  let ax=b.yaw>.9?b.d:b.w,az=b.yaw>.9?b.w:b.d;
  let e=Math.max(Math.abs(b.x-x)-ax*.5,Math.abs(b.z-z)-az*.5);
  h=lerp(b.base-D-.352,h,smooth(.071,.913,e));
 }
 let ground=D+Math.max(.015,h);
 for(const area of cuts){
   const dist=outside(x,z,area);
   if(dist>.493)continue;
   const [a,b,c,d,lo,hi,,turn]=area;
   const t=sat(turn?(b-x)/(b-a):(d-z)/(d-c));
   const bed=lerp(lo,hi,t)-.128;
   // The full-depth margin is wider than a terrain cell. Triangles crossing
   // the cut line cannot poke above a tread or the sides of a landing.
   ground=lerp(Math.min(ground,bed),ground,smooth(.161,.493,dist));
 }
 return Math.max(D-.023,ground);
}
function soil(p){
 const x1=-6.861,z1=-4.627;
 surface(p,paint(0x80a64f,1),86,112,(u,v)=>{
  const x=lerp(-15.991,x1,u),z=lerp(-15.991,z1,v);
  return [x,slope(x,z),z];
 },true);
 for(let i=0;i<2;i++){
  surface(p,paint(0xb0a684,26),50,2,(u,v)=>{
   let x=i?-15.987:lerp(-15.987,x1,u),z=i?lerp(-15.987,z1,u):-15.987;
   return [x,lerp(D-.041,slope(x,z),v),z];
  });
  for(let j=0;j<78;j++){
   let x=i?-15.884:rnd(-15.69,x1-.25),z=i?rnd(-15.69,z1-.25):-15.89;
   let y=lerp(D,slope(x,z),rnd(0,.984));
   rock(p,stone(pick([0x8b8c76,0x978d71,0xb9aa87,0x736f61])),x,y,z,i?.169:.392,.167,i?.365:.171,0,0,0,rnd(-.231,.239));
  }
 }
}
// Short courses of masonry hold a planting strip in the corner left by the
// two flights. The planter is contained between the landing and upper steps.
function stairGarden(p){
 const local=randomStream(73193);
 for(let i=0;i<3;i++){
   const x=west-.339-i*.677,y=lower+.26+i*.214,z=-10.052;
   box(p,stone(0x7f8879),x,(D+y)/2-.051,z,.673,y-D+.047,.765);
   box(p,0x665640,x,y-.031,z,.642,.128,.675);
   for(let side of [-1,1]){
     box(p,stone(0xc0bc99),x,y+.038,z+side*.354,.674,.115,.076);
     box(p,stone(0xb5b69e),x+side*.302,y+.034,z,.079,.109,.657);
   }
   for(let k=0;k<=i;k++){
     for(const a of [-1,1])box(p,stone(k%2?0x959c8a:0xa2a995),x+.168*a,lower+.111+k*.211,-9.682,.331,.201,.061);
   }
   // Small blue hydrangeas, set back from the handrails.
   for(let j=0;j<3;j++){
     const a=x+local(-.19,.19),b=z+local(-.166,.166);
     if(Math.hypot(a+10.537,b+10.032)<.253)continue;
     const h=y+local(.162,.302);
     rod(p,0x456439,[a,y,b],[a,h,b],.01);
     for(let k=0;k<8;k++){
       let u=k*.785+i;
       ball(p,paint(k%2?0x507937:0x84a745,7),a+.087*cos(u),h-.092+local(-.071,.031),b+.087*sin(u),.089,.049,.062,7,.38,-u,.408);
     }
     const tint=i%2?0x8891da:0x7199d8;
     for(let k=0;k<15;k++){
       let q=k*2.399,w=Math.sqrt(1-(k/15)**2);
       ball(p,color(tint,local(.893,1.29)),a+.091*w*cos(q),h+.092*k/15,b+.091*w*sin(q),.044,.038,.044,6);
     }
   }
 }
}
function steps(p){
 const rail=metal(0x7d9188),cap=stone(0xd4ceb1),core=stone(0x949e91);
 function post(x,y,z){
   disc(p,rail,x,y+.368,z,.026,.793,9);
   disc(p,metal(0x5d7874),x,y+.022,z,.049,.046,10);
 }
 function banister(x,z,xx,zz,y,n){
   rod(p,rail,[x,y+.758,z],[xx,y+.758,zz],.032);
   rod(p,rail,[x,y+.369,z],[xx,y+.369,zz],.016);
   for(let j=0;j<=n;j++)post(lerp(x,xx,j/n),y,lerp(z,zz,j/n));
 }
 for(const [a,b,c,d,lo,hi,count,turn] of flights){
   const dx=(b-a)/(turn?count:1),dz=(d-c)/(turn?1:count);
   for(let i=0;i<count;i++){
     const x=turn?b-(i+.5)*dx:(a+b)*.5,z=turn?(c+d)*.5:d-(i+.5)*dz;
     const top=lerp(lo,hi,(i+1)/count);
     box(p,core,x,(top+D-.128)/2,z,dx-.003,top-D+.006,dz-.003);
     box(p,cap,x,top-.037,z,dx+(turn?.012:.002),.074,dz+(turn?.002:.012));
     box(p,stone(0xb4b3a0),x+(turn?dx*.5-.045:0),top+.0008,z+(turn?0:dz*.5-.045),turn?.017:dx-.086,.002,turn?dz-.086:.017);
   }
   const segments=Math.ceil((count-1)/4);
   for(const side of [-1,1]){
     const at=t=>[
       turn?lerp(b-dx*.5,a+dx*.5,t):(a+b)*.5+side*(dx*.5-.054),
       lerp(lo,hi,(1+t*(count-1))/count),
       turn?(c+d)*.5+side*(dz*.5-.054):lerp(d-dz*.5,c+dz*.5,t)
     ];
     for(let j=0;j<=segments;j++)post(...at(Math.round(j*(count-1)/segments)/(count-1)));
     const start=at(0),end=at(1);start[1]+=.758;end[1]+=.758;
     rod(p,rail,start,end,.033);
   }
 }
 // Continuous masonry below the stone slabs closes the exposed side walls.
 for(let [a,b,c,d,y,nx,nz] of landings){
   const dx=(b-a)/nx,dz=(d-c)/nz;
   box(p,core,(a+b)/2,(y+D-.13)/2,(c+d)/2,b-a-.006,y-D+.012,d-c-.006);
   for(let j=0;j<nx;j++)for(let k=0;k<nz;k++){
     box(p,stone((j+k)%2?0xc2c4b1:0xcbcab0),a+(j+.5)*dx,y-.04,c+(k+.5)*dz,dx-.008,.08,dz-.007);
   }
 }
 banister(east-.054,-8.753,east-.054,-9.652,lower,1);
 banister(-12.669,-10.49,-11.788,-10.49,upper,1);
 banister(-7.214,-11.133,-7.214,-14.934,middle,4);
 banister(east+.046,-11.133,-7.269,-11.133,middle,2);
 // A sloped curb along the exposed lane to the red-roofed house.
 for(let j=0;j<4;j++)for(let k=0;k<5;k++){
   box(p,stone((j+k)%2?0x939e94:0x9ea893),-7.146,3.495+j*.292,-11.469-k*.779,.057,.28,.765);
 }
 stairGarden(p);
 let a=group(p,-6.993,0,-13.412,H);
 for(let j=0;j<5;j++){
   box(a,stone(0x97a28d),0,D+.227+.367*j,-.157*j,5.046,.371,.239);
   for(let k=-2;k<3;k++)box(a,0x627563,k*1.031+.273*(j%2),D+.23+.367*j,.123-.157*j,.024,.352,.021);
 }
 box(a,stone(0xc0c6af),0,3.303,-.607,5.205,.153,.444);
}
function nearHouse(x,z,r){
 return houses.some(b=>{
   const c=cos(b.yaw),s=sin(b.yaw),dx=x-b.x,dz=z-b.z;
   const u=Math.max(0,Math.abs(c*dx-s*dz)-b.w*.5);
   const v=Math.max(0,Math.abs(s*dx+c*dz)-b.d*.5);
   return u*u+v*v<r*r;
 });
}
function growth(p){
 for(let b of [
   [-14.813,-10.824,.542,2.53,2],[-15.387,-5.722,.536,3.468,1],
   [-11.396,-15.523,.379,2.752,1],[-11.538,-6.954,.487,2.222,3],
   [-7.791,-9.483,.673,2.698,0],[-7.843,-7.683,.693,2.174,1],
   [-11.162,-5.961,.733,2.361,2],[-13.024,-5.418,.791,2.126,3],
   [-14.416,-10.501,.255,1.382,0],[-7.459,-15.564,.354,2.288,0]
 ]){
   let [x,z,r,h,k]=b;tree(p,x,slope(x,z)-.256,z,r,h,k);
 }
 for(let [x,z,r,h] of [[-15.727,-14.889,.249,3.174],[-15.613,-11.424,.349,4.119],[-14.638,-15.473,.417,2.984],[-10.96,-14.176,.457,3.064],[-10.817,-11.931,.301,3.217],[-15.625,-10.249,.335,3.943],[-11.81,-6.618,.64,2.792],[-7.173,-10.316,.447,2.592],[-10.846,-6.776,.413,2.044]])cedar(p,x,slope(x,z)-.173,z,r,h);
 for(let i=0;i<75;i++){
   let x=rnd(-15.69,-7.196),z=rnd(-15.722,-4.801);
   if(Math.abs(x+9.374)<.77&&z>-11.361)continue;
   if(houses.some(b=>Math.abs(b.x-x)<(b.yaw>.9?b.d:b.w)/2+.239&&Math.abs(b.z-z)<(b.yaw>.9?b.w:b.d)/2+.252))continue;
   let g=group(p),r=rnd(.266,.647);
   bush(g,x,slope(x,z)-.167,z,r,i%4);
   if(clearance(x,z)<r*1.3+.125||nearHouse(x,z,r*1.32+.082))p.remove(g);
 }
 for(let i=0;i<111;i++){
  let x=rnd(-15.733,-6.878),z=rnd(-10.72,-4.761);
  if(Math.abs(x+9.374)<.731)continue;
  let g=group(p),r=rnd(.17,.481);
  grass(g,x,slope(x,z)-.054,z,r,i%5===0);
  if(clearance(x,z)<r*.96+.071||nearHouse(x,z,r*.887+.077))p.remove(g);
 }
}
export function hillside(p){
 soil(p);steps(p);
 const fitOut=houses.map((b,i)=>cottage(p,b,i));growth(p);
 // Paint the small domestic items after the larger harbour signage.
 return ()=>{for(const furnish of fitOut)furnish()};
}

