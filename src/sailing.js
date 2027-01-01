import {life} from './life.js';
import {T,V,C,H,PI,TAU,cos,sin,rnd,lerp,sat,mod,smooth,pulse,group,pivot,motion,disc,cyl,ball,ring,rod,surface,metal,hull,rope,art,font,updates} from './model.js';
import {steering} from './wheelhouse.js';
import {trip} from './angling.js';
import {marker} from './activities.js';
import {U} from './light.js';
import {fishingBoat,workSkiff} from './hulls.js';
export const berths=[
 {type:2,x:-4.416,z:2.831,yaw:0,size:.951},
 {type:0,x:-4.656,z:-4.371,yaw:PI,size:.823},
 {type:3,x:1.33,z:6.226,yaw:-H,size:.921},
 {type:1,x:7.679,z:11.718,yaw:0,size:.92}
];
export const boats=[];
export const portZ=-85;
// Chart coordinates, half widths and signed cross-channel flow (m/s).
// The wave crests, chart arrows and both types of helm share these shoals.
export const tideRaces=[
 {x:0,z:1,rx:23,rz:13,flow:-3.34},
 {x:46,z:-30,rx:21,rz:11,flow:4.02},
 {x:-46,z:-30,rx:21,rz:11,flow:4.28},
 {x:1,z:129,rx:25,rz:14,flow:4.55},
 {x:-2,z:191,rx:28,rz:14,flow:-4.76}
];
export function currentAt(x,z){
 let v=0;
 for(const r of tideRaces){
   const d=((x-r.x)/r.rx)**2+((z-r.z)/r.rz)**2;
   if(d<1)v+=r.flow*(1-smooth(.04,1,d));
 }
 return v;
}
// Planing hulls slide further across the crests. A stopped boat holds
// station so the current cannot spoil a cast or push it onto a reef.
export function drift(x,z,speed){
 const v=Math.abs(speed);
 return currentAt(x,z)*smooth(0,4,v)*(.36+.64*smooth(8,13.6,v));
}
const station=berths[3];
const route=new T.CatmullRomCurve3([
 [7.679,11.718],[7.754,9.86],[8.203,7.08],[9.214,3.881],[9.784,-.23],
 [10.04,-5.424],[10.504,-9.778],[11.066,-11.605],[12.042,-12.351],
 [13.019,-11.82],[13.48,-9.904],[13.824,-5.363],[13.659,.137],[13.308,5.603],
 [12.427,8.851],[11.432,10.307],[9.884,10.466],[8.365,9.673],[7.733,8.314],[7.679,7.713]
].map(([x,z])=>V(x,0,z)));
route.arcLengthDivisions=600;route.updateArcLengths();
const voyage=t=>mod(t+10,104)-10;
export function shipState(t){
 const e=voyage(t)-48.3;
 const unplug=pulse(e,-1.241,-.056,31.41,32.78);
 let rate=0,x=station.x,z=station.z,yaw=0;
 if(e>=0&&e<31.5){
   if(e<27){
     // A trapezoidal speed profile makes the turn at sea without a sudden stop.
     const l=2.5,u=e<l?.5*e*e/l:e<27-l?e-l*.5:27-l-.5*(27-e)**2/l;
     const q=sat(u/(27-l));
     const dir=route.getTangentAt(q),pos=route.getPointAt(q);
     yaw=Math.atan2(-dir.x,-dir.z)*smooth(0,.042,q)*smooth(1,.974,q);
     x=pos.x;z=pos.z;rate=Math.min(1,e/l,(27-e)/l);
   }else{
     z=lerp(7.713,station.z,smooth(27,31.5,e));
     rate=-.38*pulse(e,27,28.2,30.15,31.5);
   }
 }
 return {x,z,yaw,rate,unplug,e};
}
function wake(t,watch){
 if(watch?.live&&manual[1]&&!trail.length){U.wakeAge.value=-1;return}
 if(watch?.live&&trail.length){
   U.wakeAge.value=1;
   for(let j=0;j<38;j++){
     const k=Math.min(trail.length-1,j*5),p=trail[k];
     U.waveTrail.value[j].set(p.x,p.z,p.power,p.yaw);
   }
   return;
 }
 let local=shipState(t);
 const active=local.e>0&&local.e<51;
 U.wakeAge.value=active?local.e:-1;
 for(let j=0;j<38;j++){
  const b=active?shipState(t-j*.50):local;
  U.waveTrail.value[j].set(b.x+sin(b.yaw)*2.77,b.z+cos(b.yaw)*2.77,Math.abs(b.rate),b.yaw);
 }
}
export function waveHit(x,z){
 if(U.wakeAge.value<0)return 0;
 let height=0;
 for(let i=0;i<38;i++){
   const p=U.waveTrail.value[i],age=.5*i;
   let dist=Math.hypot(x-p.x,z-p.y);
   let offset=dist-(.72+1.09*age);
   let w=(1-smooth(.32,1.83,Math.abs(offset)))*(1-smooth(2,20.3,age))*p.z;
   height=Math.max(height,w);
 }
 return height;
}
function cable(p,boat,type,cleat,post){
 // One flexible rope from the rolling gunwale to a fixed bollard.
 const n=22,sides=7;
 const holder=pivot(p);
 if(type===4)holder.name=cleat[2]<0?'Skiff bow line':'Skiff stern line';
 surface(holder,rope(type===1?0xe29344:0xd69957),sides,n,(a,u)=>[.024*cos(a*TAU),u,.024*sin(a*TAU)]);
 const A=V(),B=V(...post),D=V(),N=V(),T0=V(),O=V(),R=V();
 const eye=type===1?pivot(p):null,along=V(),across=V(),loop=V(),normalOfEye=V();
 const arcSteps=36;
 if(eye)surface(eye,rope(0xe29a48),sides,arcSteps,(a,u)=>[.025*cos(a*TAU),u,.025*sin(a*TAU)]);
 motion((t,w)=>{
   if(w?.live&&manual[type]&&!manual[type].waiting){
     holder.visible=false;if(eye)eye.visible=false;return;
   }
   const unplug=eye?(w?.live&&manual[1]?.waiting?0:shipState(t+(cleat[2]<0?.042:-.069)).unplug):0;
   holder.visible=unplug<.998;
   if(eye)eye.visible=holder.visible;
   if(!holder.visible)return;
   const obj=holder.children[0],geo=obj.geometry;
   obj.frustumCulled=false;
   const {position,normal}=geo.attributes;
   boat.updateMatrix();A.set(...cleat).applyMatrix4(boat.matrix);
   if(eye){
     // Lift the eye splice over the iron cap first, then pull it back to the cleat.
     const haul=smooth(.254,.984,unplug);
     const lift=pulse(unplug,0,.202,.379,.886);
     const collapse=smooth(.452,.776,unplug);
     const k=1-smooth(.727,.991,unplug);
     const length=(.239+.052*lift+.069*collapse)*k;
     const width=(.235+.033*lift-.169*collapse)*k;
     D.copy(B).sub(A);
     along.set(D.x,0,D.z).normalize();across.set(along.z,0,-along.x);
     D.addScaledVector(along,-length).multiplyScalar(1-haul);
     D.y+=.236*lift;
     // The freed end narrows to a bight and trails below the hauled part.
     const drop=(.064*lift+.243*collapse)*k;
     const mesh=eye.children[0],attr=mesh.geometry.attributes;
     mesh.frustumCulled=false;
     for(let i=0;i<=arcSteps;i++){
       const u=TAU*i/arcSteps,s=sin(u),c=cos(u),a=.5*(1-c);
       loop.copy(A).add(D).addScaledVector(along,2*length*a).addScaledVector(across,width*s);
       loop.y-=drop*a;
       T0.copy(along).multiplyScalar(length*s).addScaledVector(across,width*c);
       T0.y=-drop*s*.5;T0.normalize();
       normalOfEye.set(0,1,0).cross(T0).normalize();T0.cross(normalOfEye);
       for(let j=0;j<=sides;j++){
         const b=j*TAU/sides,index=i*(sides+1)+j;
         R.copy(normalOfEye).multiplyScalar(cos(b)).addScaledVector(T0,sin(b));
         attr.normal.setXYZ(index,R.x,R.y,R.z);
         attr.position.setXYZ(index,loop.x+.028*k*R.x,loop.y+.028*k*R.y,loop.z+.028*k*R.z);
       }
     }
     attr.position.needsUpdate=attr.normal.needsUpdate=true;
   }else{
     D.copy(B).sub(A);
   }
   N.set(D.z,0,-D.x).normalize();
   const lineSize=type===4?.568:1;
   let drop=(.09+.055*sin(1.844*t+type*1.551+post[2]))*(1-unplug);
   if(type===4){
     // Resolve a quadratic line against the front edge of the coping.
     const rim=(-14.6825-A.z)/D.z;
     const limit=(A.y+rim*D.y-.718)/(4*rim*(1-rim));
     drop=Math.max(.002,Math.min(.092-.168*(D.length()-1.31),limit));
   }
   const width=.028*lineSize*(1-smooth(.912,.998,unplug));
   for(let i=0;i<=n;i++){
    const u=i/n;
    O.copy(A).addScaledVector(D,u);O.y-=4*drop*u*(1-u);
    T0.copy(D);T0.y-=4*drop*(1-2*u);T0.normalize().cross(N);
    for(let j=0;j<=sides;j++){
     let a=j/sides*TAU,index=i*(sides+1)+j;
     R.copy(N).multiplyScalar(cos(a)).addScaledVector(T0,sin(a));
     normal.setXYZ(index,R.x,R.y,R.z);
     position.setXYZ(index,O.x+width*R.x,O.y+width*R.y,O.z+width*R.z);
    }
   }
   position.needsUpdate=normal.needsUpdate=true;
 });
}
function tethers(p){
 let q=boats[2];
 cable(p,q,2,[-.86,1.17,-2.44],[-6.51,1.664,.154]);
 cable(p,q,2,[-1.02,1.009,2.32],[-6.51,1.654,6.702]);
 q=boats[0];
 cable(p,q,0,[.86,1.19,-2.44],[-6.46,1.65,-2.695]);
 cable(p,q,0,[1.02,1.009,2.32],[-6.46,1.65,-8.11]);
 q=boats[3];
 cable(p,q,3,[.86,1.194,-2.41],[2.737,.739,8.29]);
 cable(p,q,3,[1.02,1.009,2.32],[-2.76,1.661,10.55]);
 q=boats[1];
 cable(p,q,1,[-.86,1.183,-2.435],[5.53,1.722,11.073]);
 cable(p,q,1,[-1.02,1.049,2.322],[5.536,1.715,13.55]);
}
function float(p,x,z,r,c,num){
 marker(p,num,x,z);
 let g=pivot(p,x,0,z),phase=rnd(0,TAU);
 let u=group(g);u.scale.setScalar(r/.38);
 ball(u,hull(c),0,.062,0,.38,.43,.38,16);
 cyl(u,metal(c),0,.476,0,.108,.169,.16);
 ring(u,C.iron,0,.591,0,.071,.02,0,0,0,13);
 ring(u,0xf9eed9,0,.222,0,.345,.042,H);
 ring(u,0x274950,0,.031,0,.381,.023,H);
 let k=art('float'+num,156,68,(c,w,h)=>{
   c.fillStyle='#fffbdd';c.fillRect(0,0,w,h);
   c.fillStyle='#32555f';c.font=font(61);c.fillText(num,w/2,36);
   for(let j=0;j<123;j++){c.fillStyle='#e2c998bb';c.fillRect(rnd(0,w),rnd(0,h),rnd(1,4),rnd(1,4))}
 });
 for(let j=0;j<3;j++){
   let panel=group(u,0,0,0,j*TAU/3);
   surface(panel,k,12,2,(a,t)=>[.392*sin((a-.5)*.967),.064+.149*t,.392*cos((a-.5)*.967)-.018*t*t]);
 }
 rod(u,C.iron,[0,-.36,0],[0,-1.59,0],.013);
 motion(t=>{
   const hit=waveHit(x,z);
   g.position.y=.033*sin(1.63*t+phase)+.025*cos(t*2.114+x)+.144*hit*sin(4.23*t+x);
   g.rotation.x=.053*cos(1.56*t+phase)+.21*hit*sin(3.54*t+phase);
   g.rotation.z=.065*sin(t*1.311+phase)+.266*hit*cos(3.61*t+phase);
   g.rotation.y=phase+.282*sin(t*.471+phase);
 });
}
// The narrow cut is a service berth. A low open boat here shares the
// scale of the inverted skiff on the slipway and never needs to turn in it.
export const skiffBerth=V(-1.778,0,-13.514);
export function serviceBerth(p){
 const g=pivot(p,...skiffBerth.toArray(),-H);
 g.name='朝凪丸';g.rotation.order='YXZ';boats[4]=g;
 const [bow,stern]=workSkiff(g);
 const lines=[];
 motion((t,w)=>{
   if(w?.live&&manual[4]){pose(g,manual[4],t);return}
   const {x,z}=skiffBerth;
   const roll=sin(t*1.542+.8),sway=.033*sin(1.41*t)+.019*cos(2.24*t);
   g.position.set(x+.039*cos(1.327*t)-.017*sin(2.284*t),
     .029*sin(1.686*t)+.012*cos(.914*t),z+sway);
   g.rotation.set(.016*sin(1.74*t+.5),-H+.019*cos(1.164*t),.038*roll+.012*sin(2.159*t),'YXZ');
   // Resolve horizontal drift against both moorings after roll and heave.
   // The two non-parallel lines share a little give instead of stretching
   // with the full amplitude of the waves.
   const [a,b]=lines;
   for(const line of lines){
     const d=line.delta.copy(line.fairlead).applyQuaternion(g.quaternion).add(g.position).sub(line.post);
     line.error=line.length-d.length();
     d.normalize();
   }
   const u=a.delta,v=b.delta,k=.86/(u.x*v.z-u.z*v.x);
   g.position.x+=k*(a.error*v.z-b.error*u.z);
   g.position.z+=k*(b.error*u.x-a.error*v.x);
 });
 // Use the existing end posts of two concrete spans. Each free length
 // begins at the moving cleat and sags down from a fixed turn on the post.
 for(const [i,at] of [[1,stern],[5,bow]]){
   const x=-5.96+i*1.31+.253,z=-15.174+.183;
   disc(p,metal(C.iron),x,.716,z,.139,.044,12);
   disc(p,C.rubber,x,.977,z,.125,.043,16);
   for(let k=0;k<4;k++)ring(p,rope(0xd59b51),x,.777+k*.036,z,.102,.016,H,0,0,22,7);
   const fairlead=V(...at),post=V(x,.885,z+.099),delta=V();
   const length=delta.copy(fairlead).applyQuaternion(g.quaternion).add(g.position).distanceTo(post);
   lines.push({fairlead,post,delta,length});
   cable(p,g,4,at,post.toArray());
 }
}
export function fleet(p){
 updates.unshift(wake);
 for(let b of berths){
  let g=pivot(p,b.x,0,b.z,b.yaw);
  g.rotation.order='YXZ';g.scale.setScalar(b.size);fishingBoat(g,b.type);boats[b.type]=g;
  motion((t,w)=>{
   if(w?.live&&manual[b.type]){pose(g,manual[b.type],t);return}
   let s=b.type===1?shipState(t):b;
   const hit=b.type===1?0:waveHit(b.x,b.z),rate=s.rate||0;
   const sway=sin(t*1.43+b.z)*.047+.017*cos(t*1.81+b.x);
   g.position.set(s.x+sway*cos(s.yaw),.041*sin(t*1.83+b.x)+.014*cos(t*.68+b.z)+.114*hit*cos(t*3.8+b.x),s.z-sway*sin(s.yaw));
   g.rotation.y=s.yaw+.015*sin(t*.758+b.z);
   g.rotation.z=.024*sin(t*1.49+b.z)+.079*hit*sin(t*3.86+b.z);
   g.rotation.x=.012*cos(t*1.61+b.x)+.033*rate+.037*hit*sin(t*3.67+b.x);
  });
 }
 tethers(p);
 for(let args of [[6.35,3.41,.369,0xf17932,'18'],[5.53,-1.65,.304,0xf2b931,'21'],[7.85,-5.635,.284,0xf27339,'25'],[1.16,-4.227,.365,0xe9b72d,'09'],[10.49,14.01,.341,0xe56032,'36'],[-.684,1.69,.216,0xf1bf3e,'03']])float(p,...args);
}

// Player positions are deliberately separate from the time-sampled tour.
const manual=[],trail=[];
let elapsed=0;
function pose(g,s,t){
 g.position.set(s.x,.035*sin(1.83*t+s.x),s.z);
 g.rotation.set(.011*cos(1.61*t+s.z)+.012*s.speed,s.yaw,.022*sin(t*1.49+s.z)+s.bank,'YXZ');
}
// The launch is modelled in chart coordinates. Once unloaded it can
// be boarded from the same pier, just like the other moored hulls.
function launchDistance(x,z,halfLength){
 const b=trip.parked;
 if(!b)return Infinity;
 const u=-z-b.x,v=x+portZ-b.z,c=cos(b.yaw),d=sin(b.yaw);
 return Math.hypot(u*c-v*d,Math.max(0,Math.abs(u*d+v*c)-halfLength));
}
export function deckAt(x,z){
 if(launchDistance(x,z,1.95)<.944)return 5;
 for(const [id,g] of boats.entries()){
   const a=g.rotation.y,u=(x-g.position.x)/g.scale.x,v=(z-g.position.z)/g.scale.x;
   const side=Math.abs(u*cos(a)-v*sin(a)),long=u*sin(a)+v*cos(a);
   const width=id===4?.79:1.2*Math.min(1,(3.66+long)*.68);
   if(side<width&&long>(id===4?-1.97:-3.3)&&long<(id===4?1.94:2.96))return id;
 }
 return -1;
}
export function takeHelm(id){
 const g=boats[id];
 const s=manual[id]??={id,x:g.position.x,z:g.position.z,yaw:g.rotation.y,speed:0,bank:0};
 s.waiting=false;
 holdTraffic();
 trail.length=0;elapsed=0;
 return s;
}
export function holdTraffic(){
 // Hold the scheduled launch at its current location while the harbour
 // is under manual control, so its autonomous route cannot ram the player.
 if(!manual[1]){
   const b=boats[1];
   manual[1]={id:1,x:b.position.x,z:b.position.z,yaw:b.rotation.y,speed:0,bank:0,
     waiting:Math.hypot(b.position.x-station.x,b.position.z-station.z)<.12};
 }
}
export const basins=[[-16,-6,-16,16],[-6,6,10,16],[.19,6,7.88,10],[-6,6.41,-11,-8.4],
 [-6,9.77,-15.65,-14.72],[-6,-3.49,7.19,8.83],[5.8,7.69,-11.53,-8.05]];
export function harborClear(id,a,b,m){
 if(launchDistance(a,b,1.87)<m+.99)return false;
 for(const [x0,x1,z0,z1] of basins){
   if(Math.hypot(Math.max(x0-a,0,a-x1),Math.max(z0-b,0,b-z1))<m)return false;
 }
 for(const [i,g] of boats.entries()){
   if(id===i)continue;
   const u=a-g.position.x,v=b-g.position.z,c=cos(g.rotation.y),d=sin(g.rotation.y);
   if(Math.hypot(u*c-v*d,Math.max(0,Math.abs(u*d+v*c)-(i===4?1.28:2.04*g.scale.x)))<m+(i===4?.73:1.05*g.scale.x))return false;
 }
 return true;
}
function clear(s,x,z,yaw,seaClear){
 const size=boats[s.id].scale.x,small=s.id===4;
 for(const [l,r] of small?[[-1.46,.55],[0,.79],[1.32,.66]]:[[-2.59,.67],[-1.25,1.13],[.35,1.21],[2.08,1.02]]){
   const a=x+sin(yaw)*l*size,b=z+cos(yaw)*l*size,m=r*size;
   if(!harborClear(s.id,a,b,m)||!seaClear(a,b,m))return false;
 }
 return true;
}
export function sail(s,power,rudder,dt,seaClear,boost=false,brake=false){
 const open=smooth(12,36,Math.hypot(s.x,s.z));
 const powered=life.fuel[s.id]>0;
 const top=powered?lerp(3.55,boost?13.6:8.4,open):1.74;
 if(brake)power=0;
 s.speed=lerp(s.speed,power*(power>0?top:powered?1.81+1.94*open:1.1),1-Math.exp(-dt*(brake?12:power?1.81:3.92-2.12*open)));
 if(!power&&Math.abs(s.speed)<.17)s.speed=0;
 steering[s.id]=lerp(steering[s.id]||0,rudder*1.71,1-Math.exp(-dt*6));
 const turn=rudder*dt*lerp(.52+.145*Math.abs(s.speed),1.06-.026*Math.abs(s.speed),open);
 s.bank=lerp(s.bank,-rudder*s.speed*lerp(.018,.008,open),1-Math.exp(-dt*3));
 const n=Math.max(1,Math.ceil(dt*40));
 for(let j=0;j<n;j++){
   const a=s.yaw+turn/n;
   if(clear(s,s.x,s.z,a,seaClear))s.yaw=a;
   else if(turn){
     // Let the stern or bow act as a pivot alongside the quay.
     for(const l of [-2.2,2.2]){
       const x=s.x+l*(sin(a)-sin(s.yaw)),z=s.z+l*(cos(a)-cos(s.yaw));
       if(clear(s,x,z,a,seaClear)){s.x=x;s.z=z;s.yaw=a;break}
     }
   }
   const slip=drift(-s.z,s.x+portZ,s.speed);
   const x=s.x-sin(s.yaw)*s.speed*dt/n,z=s.z-(cos(s.yaw)*s.speed+slip)*dt/n;
   if(clear(s,x,z,s.yaw,seaClear)){s.x=x;s.z=z}
   else s.speed=0;
 }
 elapsed+=dt;
 if(!trail.length||elapsed>=.1){
   elapsed%=.1;
   const d=s.id===4?1.97:2.85*boats[s.id].scale.x;
   trail.unshift({x:s.x+sin(s.yaw)*d,z:s.z+cos(s.yaw)*d,power:Math.abs(s.speed)/3.55,yaw:s.yaw});
   if(trail.length>186)trail.pop();
 }
}
export function stopHelm(s){
 steering[s.id]=0;s.speed=s.bank=0;trail.length=0;
}
export function resetFleet(){
 trip.parked=null;manual.length=trail.length=0;
}


