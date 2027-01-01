import {T} from './model.js';
import {U} from './light.js';
import {nightLens} from './tides.js';
export const strikes=Array.from({length:8},()=>new T.Vector4());
export const buoyGlow=V();
import {V,C,D,H,PI,TAU,sin,cos,lerp,ease,smooth,pivot,group,motion,ball,disc,cyl,rod,box,ring,metal,wood,lit,paint,tri,surface} from './model.js';
import {landedFish} from './fittings.js';
import {line as a,log,names,reach,trip} from './angling.js';

export function modelFish(p,i){
 if(i<3){landedFish(p,['マアジ','サバ','真鯛'][i]);return}
 const [back,side,fin,depth]=[
   [0x354358,0x98aab0,0x46566a,.098],[0x8e3731,0xf77a4c,0xd52e27,.086],
   [0x16466c,0x6dbacc,0x254866,.075],[0x286268,0x8dc8bb,0xffba29,.065]
 ][i-3];
 function skin(u,v,r=1){
   const t=TAU*v,h=(.108*u+sin(PI*u**.8)**.71*(1-.18*u))*r;
   return [-.244+.466*u,.054*cos(t)*h,.008*u-depth*h*sin(t)];
 }
 for(const [l,r,c] of [[-.25,-.09,back],[-.09,.085,side],[.085,.415,0xf4edd3],[.415,.59,side],[.59,.75,back]]){
   surface(p,metal(c),24,6,(u,v)=>skin(u,lerp(l,r,v)));
 }
 if(i===3)for(let j=0;j<6;j++)surface(p,0x58687b,2,10,(u,v)=>skin(.28+j*.099+.031*u-.03*v,lerp(-.17,.11,v),1.014));
 if(i===4)for(let j=0;j<43;j++){
   const [x,y,z]=skin(.12+.78*((.387*j)%1),-.165+.28*((j*.621)%1));
   ball(p,j%5?0x932425:0xffc755,x,y,z,.007,.0027,.006,6);
 }
 if(i===5)for(let j=0;j<4;j++)surface(p,0x2b5871,18,1,(u,v)=>skin(.23+.66*u,.044+.026*j+.009*v,1.015));
 if(i===6)surface(p,0xf8ce55,18,1,(u,v)=>skin(.07+.93*u,-.012+.03*v,1.015));
 for(const s of [-1,1]){
   tri(p,fin,[.194,0,.009],[.305,.005,.008+s*.082],[.249,.004,.006]);
   tri(p,fin,[.196,0,s*.019],[.305,.005,.008+s*.082],[.194,0,.009]);
   for(let j=1;j<5;j++)rod(p,fin,[.21,.002,.009],[.248+j*.011,.006,.009+s*.015*j],.003,.0006,4);
 }
 for(let j=0;j<8;j++){
   const u=.24+.049*j,h=(i<5?.031:.017)*(1-j*.07);
   const [x,y,z]=skin(u,-.25);
   tri(p,fin,[x,y,z-.008],[x+.021,0,z+h],skin(u+.09,.25,.86));
 }
 tri(p,fin,[-.121,.043,-.012],[-.031,.063,-.052],[-.093,.055,.009]);
 const [x,y,z]=skin(.126,.037);
 disc(p,0xffcc68,x,y,z,.017,.008);
 ball(p,0x0e2435,x,y+.006,z,.012,.009,.012);
 ball(p,C.white,x-.004,y+.014,z+.004,.0035);
 rod(p,back,[-.244,0,0],[-.21,.026,-.008],.002);
}

// Retain the previous water contacts in chart coordinates. Particles follow
// ballistic arcs from those origins, independently of the angler and the lure.
function strikeFX(g,float){
 const glow=pivot(float);
 disc(glow,metal(0xf5be63),0,.111,0,.036,.036,18);
 disc(glow,lit(0xa1ffcd),0,.18,0,.031,.109,20);
 ball(glow,lit(0xbfffdf),0,.235,0,.031,.032,.031,20);
 nightLens(glow,0,.192,0,0x4effab,.466);
 const burst=Array.from({length:3},(_,i)=>{
   const crown=pivot(g);
   const surf=paint(0xc1fcfd,0,{alpha:.69,layer:1});
   surface(crown,surf,64,3,(u,v)=>{
     const k=TAU*u,j=sin(7*k+i)+cos(11*k+i*.74),r=.11+.192*v+.025*j;
     return [r*sin(k),v*(.114+.056*j+.138*Math.max(0,sin(k*9+i))**5),r*cos(k)];
   });
   const drops=Array.from({length:19},(_,j)=>{
     const f=pivot(g);
     ball(f,j%3?lit(0xe7fffc):surf,0,0,0,1,1,1,7);
     return f;
   });
   return {crown,drops,when:-30};
 });
 let last=-12,stage='',time=0,impact=0,cycle=-1;
 const aPoint=V();
 function event(t,x,z,m){
   const f=trip.pose;if(!f)return;
   const u=g.position.x+x,v=g.position.z+z;
   const hit=strikes.pop();strikes.unshift(hit);
   hit.set(f.x+u*cos(f.yaw)+v*sin(f.yaw),f.z+v*cos(f.yaw)-u*sin(f.yaw),0,m);
   if(m>.38){
     const b=burst.pop();burst.unshift(b);Object.assign(b,{x,z,m,when:t});
   }
 }
 return (t,s,end,y,clock,leap)=>{
   const dt=Math.max(0,t-time);time=t;
   for(const h of strikes){h.z+=dt;if(h.z>=1.62||!trip.rod)h.w=0}
   if(!trip.rod){buoyGlow.z=0;stage='';for(const b of burst)b.when=-30;return}
   const start=s!==stage,old=start?-.01:last;
   const splash=(m)=>event(t,end.x,end.z,m);
   if(s==='wait'){
     if(clock>=.765&&old<.765)splash(.71);
     if(clock>=a.nudge-.074&&old<a.nudge-.074)splash(.324);
     if(clock>=a.bite&&old<a.bite)splash(.93);
     if(clock>1.35&&clock<a.bite&&t-impact>1.04){splash(.161);impact=t}
   }
   if(s==='fight'){
     if(start){splash(1.31);cycle=0;impact=t}
     else if(leap<.04&&cycle>.04){splash(1.03+.39*a.rush);impact=t}
     else if(t-impact>(a.rush>.12?.153:.267)&&leap<.16){splash(.42+.45*a.rush);impact=t}
     cycle=leap;
   }
   if(s==='land'&&start){splash(1.47);impact=t}
   last=clock;stage=s;
   glow.visible=log.relay===15&&U.solar.value.z>.24;
   buoyGlow.z=glow.visible&&s==='wait'&&clock>.79&&clock<a.bite?U.solar.value.z:0;
   if(buoyGlow.z){
     const f=trip.pose,u=g.position.x+end.x,v=g.position.z+end.z;
     buoyGlow.x=f.x+u*cos(f.yaw)+v*sin(f.yaw);buoyGlow.y=f.z+v*cos(f.yaw)-u*sin(f.yaw);
   }
   for(const b of burst){
     const {crown,drops,x,z,m,when}=b,h=t-when;
     const u=h/.37;
     crown.visible=h>=0&&u<1;
     if(crown.visible){
       const r=m*(.41+u*1.61);
       crown.position.set(x,y+.022,z);crown.scale.set(r,m*1.16*sin(PI*u**.66),r);
     }
     for(let i=0;i<drops.length;i++){
       const p=drops[i],d=h-.026*(i%4),a=i*2.398+when*.54;
       const v=(1.11+.42*(i%5))*Math.sqrt(m),dy=d*(v-4.905*d);
       p.visible=d>0&&dy>0;
       if(!p.visible)continue;
       const dist=.102+m*d*(.68+.16*(i%7));
       p.position.set(x+cos(a)*dist,y+.037+dy,z+sin(a)*dist);
       const r=(.011+.006*(i%3))*Math.sqrt(m)*smooth(0,.044,dy);
       p.scale.set(r,r*(1.34+Math.abs(v-9.81*d)*.54),r);
       aPoint.set(m*cos(a),v-9.81*d,m*sin(a)).normalize();
       p.quaternion.setFromUnitVectors(up,aPoint);
     }
   }
 };
}
// Bend the tail more than the head. The mouth stays on the hook throughout.
const bends=new WeakMap();
function beat(f,t,amount){
 for(const m of f.children){
   if(!m.isMesh)continue;
   const pos=m.geometry.attributes.position;
   if(!bends.has(m))bends.set(m,pos.array.slice());
   const base=bends.get(m);
   for(let j=0;j<pos.count;j++){
     const i=j*3,u=Math.max(0,(base[i]+.207)/.52),a=(t*22-u*4.75);
     pos.array[i+2]=base[i+2]+.106*amount*u*u*sin(a);
     pos.array[i]=base[i]-.031*amount*u*u*sin(a)**2;
   }
   pos.needsUpdate=true;
 }
}
const up=V(0,1,0);
// Keep the angler's sleeves and gloves on the external model only.
function anglerModel(grip){
 const g=pivot(grip);
 const jacket=paint(0xed9b2b,1),navy=0x193b53,glove=0x244b62,seam=0xffdc7e;
 const wrist=[-.035,-.037,-.067],elbow=[-.103,-.207,-.379];
 rod(g,jacket,elbow,wrist,.104,.074,12);
 rod(g,seam,[-.065,-.111,-.199],[-.06,-.101,-.179],.091,.09,12);
 rod(g,navy,[-.048,-.071,-.131],wrist,.081,.069,12);
 ball(g,glove,-.027,-.012,-.01,.059,.069,.089);
 for(let i=0;i<4;i++){
   const z=-.046+.031*i;
   ball(g,i===3?0x446f7c:glove,.006,.012,z,.048,.047,.018);
   ball(g,navy,.035,-.013,z,.021,.029,.017);
 }
 ball(g,0x426b79,-.025,.044,.017,.029,.026,.061,10,0,.44,-.28);
 const body=pivot(grip.parent);
 motion(()=>{g.visible=body.visible=!!trip.pose?.external});
 const boots=0x273844;
 for(const sign of [-1,1]){
   const x=sign*.124;
   rod(body,navy,[x,-.75,0],[x*1.18,-1.41,.031*sign],.11,.081);
   disc(body,boots,x*1.18,-1.34,.031*sign,.089,.265,12);
   ball(body,boots,x*1.18,-1.445,.031*sign+.043,.094,.067,.157);
 }
 cyl(body,jacket,0,-.486,0,.239,.266,.678,14);
 disc(body,navy,0,-.739,0,.27,.076);
 for(const y of [-.43,-.521])disc(body,0xf8cf4d,0,y,0,.263,.042);
 ball(body,0xe2a47b,0,-.036,.034,.14,.18,.153);
 ball(body,navy,0,.029,-.019,.15,.128,.148);
 disc(body,navy,0,.066,.061,.175,.055);
 ball(body,navy,0,.099,0,.158,.079,.163);
 for(const sign of [-1,1])ball(body,boots,sign*.056,-.019,.175,.013,.017,.012,7);
 rod(body,jacket,[-.196,-.255,0],[-.343,-.632,.111],.108,.106);
 rod(body,jacket,[.195,-.25,0],[.262,-.576,.104],.111,.089);
 rod(body,jacket,[.262,-.576,.104],[-.064,-.542,.328],.09,.073);
 ball(body,glove,-.084,-.535,.332,.07,.062,.068);
}
export function fishingRig(g,sea=false){
 const steel=metal(0x53717b),gold=metal(0xe5a843);
 if(sea)anglerModel(g);
 else{
 box(g,steel,0,.04,0,.235,.08,.209);
 disc(g,steel,0,.283,0,.032,.534);
 for(const s of [-1,1])rod(g,gold,[0,.44,0],[s*.065,.568,0],.017);
 }
 const pole=pivot(g,0,sea?0:.526,0);
 rod(pole,wood(0x985735),[0,0,sea?-.283:-.46],[0,0,.15],.028,.022);
 for(let i=0;i<5;i++)disc(pole,steel,0,0,(sea?-.27:-.42)+i*.022,.029,.009,16,H);
 const sections=[],length=.398;
 let joint=pole;
 for(let j=0;j<5;j++){
   joint=pivot(joint,0,0,j?length:.12);
   const r=.024-j*.00335;
   rod(joint,0xe8a542,[0,0,0],[0,0,length],r,r-.00335);
   const blue=pivot(joint);
   rod(blue,metal(0x087f99),[0,0,0],[0,0,length],r+.002,r-.001);
   if(!j)for(let i=0;i<7;i++)disc(blue,i%2?gold:C.white,0,0,.125+.029*i,.028,.013,16,H);
   disc(joint,0x25465a,0,0,.374,r+.003,.046,12,H);
   disc(joint,gold,0,0,.349,r+.003,.01,12,H);
   ring(joint,steel,0,r+.012,.37,.017,.004);
   sections.push({joint,blue});
 }
 rod(pole,steel,[0,0,-.18],[0,-.117,-.18],.017);
 disc(pole,gold,0,-.111,-.18,.071,.1,18,0,0,H);
 for(let i=-2;i<=2;i++)ring(pole,steel,.018*i,-.111,-.18,.067,.007,0,H);
 const crank=pivot(pole,.064,-.111,-.18);
 rod(crank,steel,[0,0,0],[0,.095,0],.01);
 rod(crank,0x312e27,[0,.095,0],[.066,.095,0],.017);
 const fish=names.map((_,i)=>{
   const f=pivot(g),skin=group(f);skin.rotation.x=-H;
   modelFish(skin,i);return f;
 });
 const float=pivot(g);
 ball(float,0xe24c25,0,.035,0,.057,.096,.057);
 disc(float,lit(0xfff6d4),0,.119,0,.025,.084);
 disc(float,lit(0xff4e23),0,.19,0,.023,.063);
 const cord=Array.from({length:7},()=>{
   const part=pivot(g);disc(part,0x304f5a,0,0,0,.004,1,6);return part;
 });
 const foam=paint(0xd8fffa,0,{alpha:.83,layer:1});
 const effects=sea?strikeFX(g,float):null;
 let lastLift=0,lastX=0;
 const school=pivot(g);
 for(let j=0;j<4;j++){
   const m=group(school,.58*cos(j*2),.008*j,.29*sin(j*2));
   ring(m,foam,0,0,0,.23+.06*j,.013,H,j,0,24,5,4.55);
   for(let i=0;i<4;i++)ball(m,0xbffff5,.16*sin(i*5),.026,.127*cos(i*3),.022,.017,.022,6);
 }
 const tip=V(),end=V(),axis=V(),prev=V(),point=V();
 motion((t,w)=>{
   if(sea&&!trip.rod){effects(t);return}
   const live=!!w?.live&&trip.rod===sea;
   const s=live?a.stage:'',haul=s==='land',fight=s==='fight',aim=s==='aim',wait=s==='wait',bit=wait&&a.time>=a.bite;
   const clock=s?a.time:0,k=haul?ease(clock/1.21):0,cast=wait?ease(clock/.8):1;
   const rise=haul?sin(PI*k):0;
   const jerk=fight?smooth(0,.089,clock)*smooth(.416,.1,clock):0;
   const pull=fight?a.tension+.43*jerk:0,side=fight?a.side:0;
   const nibble=wait?Math.max(0,1-Math.abs(clock-a.nudge)*2.7)*sin(clock*20):0;
   const water=sea?-g.position.y-g.parent.position.y:-D;
   const x=sea?.32:-1.12;
   pole.rotation.set((sea?-.088:-.21)-.47*jerk-.59*rise-.65*sin(PI*cast)-(aim?.52*a.power:0)-(haul?.4*k:0)
     +(bit?.105+.057*sin(24*clock):fight?-.36+.085*sin(8*clock):0), (sea?.16:-.16)+side*.21+(fight&&sea?.47*a.lean:0)+(haul&&sea?.37*k:0),0,'YXZ');
   for(let i=0;i<sections.length;i++){
     const {joint,blue}=sections[i];
     blue.visible=!!w?.live&&log.upgraded;
     joint.rotation.x=(.034+.041*i)*pull*1.72+.028*Number(bit)+(fight?.026*sin(11*clock-.78*i)*a.rush:0);
   }
   crank.rotation.x=fight?a.turn:haul?clock*16:0;
   tip.set(0,.023,length);
   for(let i=sections.length-1;i>=0;i--){
     const {joint}=sections[i];tip.applyQuaternion(joint.quaternion).add(joint.position);
   }
   tip.applyQuaternion(pole.quaternion).add(pole.position);
   school.visible=live&&!!trip.spot&&trip.clear&&!trip.travelling&&(aim||!s);
   school.position.set(x,water+.05,reach(a.school));school.rotation.y=t*.85;
   const plunge=bit?smooth(0,.114,clock-a.bite):0;
   const jump=fight?Math.max(0,sin(4.28*clock+.12))**2*(.37+.27*a.force+.381*a.rush):0;
   if(wait)end.set(lerp(tip.x,x,cast)+.048*sin(clock*4)+.087*plunge,lerp(tip.y-.54,water+.01,cast)+.86*sin(PI*cast)+.027*sin(5*t)-.355*plunge-.107*nibble,lerp(tip.z,a.range,cast)+.148*plunge);
   else if(fight){
     end.set(x+side*(sea?1.08:.78)+.086*sin(17*clock)*a.rush,water+.009+jump-.271*smooth(.16,0,clock),lerp(sea?Math.min(3.32,a.range):1.42,a.range,Math.min(1,a.remaining/a.range)));
     lastLift=jump;lastX=end.x;
   }
   else end.copy(tip).add(V(0,sea?-.31:-.59,0));
   if(haul){
     const f=fish[a.fish.id];
     f.position.set(lerp(lastX,sea?.463:-.73,k)+.112*rise*sin(clock*8),lerp(water+lastLift*.76,sea?.153:.704,k)+1.1*rise,lerp(sea?Math.min(3.32,a.range):1.44,sea?.78:.055,k));
     f.rotation.set(.26*sin(clock*14),.28*sin(clock*9),-1.22*(1-k)-(sea?.49*k:0)+.08*sin(11*clock));
     f.scale.setScalar(.9+.21*Math.sqrt(a.fish.kg));
     end.copy(f.position).add(V(-.231*f.scale.x,0,0).applyQuaternion(f.quaternion));
   }
   for(let i=0;i<fish.length;i++){
     const f=fish[i];
     f.visible=(haul||fight)&&a.fish.id===i;
     if(f.visible&&fight){
       f.rotation.set(.36*sin(13*clock),.51*sin(8*clock)+side*.333,-.48-.58*cos(clock*4.28));
       f.position.copy(end).add(V(.222,0,0).multiplyScalar(.87+.36*a.force).applyQuaternion(f.quaternion));
       f.scale.setScalar(.87+.36*a.force);
     }
     if(f.visible)beat(f,clock,fight?.79+.55*a.rush:.95-.53*k);
   }
   float.visible=!haul;float.position.copy(end);
   if(fight)float.position.lerp(tip,.099);
   float.rotation.z=.48*nibble+.76*plunge+(fight?side-.41:.064*sin(t*3));
   if(effects)effects(t,s,end,water,clock,jump);
   prev.copy(tip);
   cord.forEach((part,j)=>{
     part.visible=!haul||sea||k<.82;
     const u=(j+1)/cord.length;
     point.lerpVectors(tip,end,u);point.y-=sin(u*PI)*(fight?.22*(1-pull):wait?.19*cast:0);
     part.position.lerpVectors(prev,point,.5);axis.subVectors(prev,point);
     part.scale.y=axis.length();part.quaternion.setFromUnitVectors(up,axis.normalize());prev.copy(point);
   });
 });
}
