import {D,V,PI,cos,sin,lerp,sat} from './model.js';
import {flights,landings} from './hillside.js';
import {houses,homePoint} from './homes.js';
import {stackBounds} from './fittings.js';
import {deckAt} from './sailing.js';
import {opening} from './interact.js';

// A vertical body on a set of connected floors. All lengths are metres.
// The raised deck is a separate floor at the same plan position.
const R=.166,EYE=1.54,blocked=-Infinity;
const inRect=(x,z,a,b,c,d)=>x>=a&&x<=b&&z>=c&&z<=d;
function box(x,z,cx,cz,w,d,yaw=0,r=R){
 const dx=x-cx,dz=z-cz;
 if(Math.abs(dx)+Math.abs(dz)>w+d+2*r)return false;
 const c=cos(yaw),s=sin(yaw);
 const u=Math.max(0,Math.abs(c*dx-s*dz)-w*.5);
 const v=Math.max(0,Math.abs(s*dx+c*dz)-d*.5);
 return u*u+v*v<r*r;
}
const fixtures=[
 [-.55,-8.984,.748,.434],[.18,-8.97,.197,.18],
 // Market and ticket office. Leave the raised shutter and the actual
 // opening of the sliding glass door clear.
 [-15.432,-.302,.342,7.62],[-12.817,-4.137,5.489,.25],[-12.817,3.54,5.489,.25],
 [-10.118,-3.57,.28,1.18],[-10.118,2.954,.28,1.18],
 [-11.652,1.423,.578,.889],[-14.748,-.764,.948,1.98],[-12.484,-.58,.896,.866],
 [-15.139,8.017,.18,5.934],[-13,5.087,4.377,.244],[-13,10.947,4.377,.244],
 [-10.842,6.001,.171,1.92],[-10.842,10.027,.171,1.92],
 [-14.314,9.193,.596,2.564],[-12.52,10.306,1.858,.531],[-14.452,6.58,.734,1.661],
 [-11.832,5.403,.811,.523],[-10.414,5.604,.46,.62],[-10.414,10.519,.46,.82],
 [-9.832,5.27,.09,.09],[-9.832,10.76,.09,.09],
 // Street furniture, handles, mooring posts and tackle.
 [-10.376,4.221,1.166,1.46],[-9.408,2.638,.482,1.524],[-8.11,6.803,1.09,.84,.32],
 [-7.018,-1.692,.223,1.67],[-2.766,15.291,1.76,.25],[-7.046,8.012,1.24,1.48],
 [-12.875,11.661,1.914,.39],[-12.553,14.356,2.615,.515],[-14.78,11.64,1.67,.55],
 [-9.224,12.415,.28,.28],[-10.062,-4.671,.29,.29],[-4.586,-9.387,.193,.193],
 [-9.693,11.461,.128,.128],[-8.617,-3.913,.136,.136],[4.06,14.531,.16,.16],
 [5.221,14.954,.69,.71],[1.62,10.919,1.14,1.05],
 ...[[-6.719,5.577],[-6.872,-4.875],[-1.671,-9.511],[4.671,12.596]].map(([x,z])=>[x,z,.446,.446]),
];
const shortPosts=[
 ...[6.7,3.51,.16,-2.69,-5.6,-8.14].map(z=>[-6.53,z]),
 ...[-2.76,.042,2.78,5.47].map(x=>[x,10.56]),
 ...[-2.24,2.64].map(x=>[x,-8.96]),
 ...[11.07,13.55,14.18].map(z=>[5.53,z])
];
const furniture=[
 [[-.949,-1.264,1.313,.337],[1.382,-1.268,.67,.342],[.566,-.713,.312,.266]],
 [[-.316,-.756,2.208,.567],[1.116,-.734,.611,.636],[-.738,.463,1.028,.562],[.022,.436,.288,.288]],
 [[-1.061,-.119,.947,2.002],[.013,-.84,1.054,.604],[-.108,-.192,.432,.445,.235],[1.057,-.928,.756,.433]]
];
function interior(id,x,z){
 const b=houses[id],c=cos(b.yaw),s=sin(b.yaw);
 const u=c*(x-b.x)-s*(z-b.z),v=s*(x-b.x)+c*(z-b.z);
 const face=v-b.d/2,center=u-b.door;
 if(face>0&&Math.abs(center)<.493&&face<.419)return b.base+.146;
 if(face>0||Math.abs(u)>b.w/2||v< -b.d/2)return null;
 if(Math.abs(u)>b.w/2-.284||v< -b.d/2+.29)return blocked;
 if(face>-.29&&Math.abs(center)>.211)return blocked;
 for(const f of furniture[id])if(box(u,v,...f))return blocked;
 if(id===0&&Math.hypot(u+.405,v-.114)<.4+R)return blocked;
 return b.base+(id===0?.159:.132);
}
function hill(x,z){
 for(let i=0;i<houses.length;i++){
   const b=houses[i];
   if(Math.abs(x-b.x)>2.56||Math.abs(z-b.z)>2.56)continue;
   const q=interior(i,x,z);
   if(q!==null)return q;
 }
 for(const [x0,x1,z0,z1,a,b,n,west] of flights){
   if(!inRect(x,z,x0,x1,z0,z1))continue;
   if(west?z<z0+.196||z>z1-.196:x<x0+.192||x>x1-.192)return blocked;
   // Follow a smooth ramp through tread centres, with the actual landing
   // elevations as the two endpoints.
   const t=west?(x1-x)/(x1-x0):(z1-z)/(z1-z0);
   return lerp(a,b,sat(t+.5/n));
 }
 for(const [x0,x1,z0,z1,y] of landings){
   if(inRect(x,z,x0,x1,z0,z1)){
     if(x> -7.41||z< -11&&x> -8.722&&z> -11.32)return blocked;
     return y;
   }
 }
 return blocked;
}
function tower(x,z,high){
 const u=z+9.78,v=4.94-x,r=Math.hypot(u,v);
 if(high)return r>1.103&&r<1.337?D+5.934:blocked;
 if(v<1.343){
   if((r>.819&&(Math.abs(u)>.244||v<0))||v<-.727)return blocked;
   if(box(u,v,0,-.633,.899,.431)||box(u,v,.609,-.433,.494,.054,-.965)||
      box(u,v,-.661,-.51,.43,.106,.914))return blocked;
 }
 if(Math.abs(u)<.606&&v<1.922){
   if(v<1.522)return D+.496;
   if(v<1.718)return D+.323;
   return D+.159;
 }
 if(v<1.33)return blocked;
 return D;
}
function quay(x,z){
 if(x< -15.71&&x> -22.94&&z> -3.68&&z<15.49){
   if(box(x,z,-21.21,5.08,1.61,3.34))return blocked;
   for(const [a,b] of [[-17.8,7],[-22.42,5]]){
     const j=Math.round((z+3.38)/2.87);
     if(j>=0&&j<b&&!(a>-18&&j===1)&&Math.hypot(x-a,z+3.38-j*2.87)<.262)return blocked;
   }
   if(x< -22.61&&(Math.abs(z+2.22)<.32||Math.abs(z-8.72)<.32))return blocked;
   return D;
 }
 if(x< -15.729||x>5.706||z>15.579||z< -10.541)return blocked;
 if(x> -6.276&&z> -8.726&&z<10.347){
   if(inRect(x,z,.515,2.5,8.083,10.347))return D-.90*sat((10.087-z)/2.07);
   if(inRect(x,z,2.5,5.706,8.114,9.842))return .51;
   return blocked;
 }
 if(x>2.93&&z< -8.726)return tower(x,z,false);
 if(box(x,z,-10.732,7.615-.932*opening('waiting'),.125,1.294))return blocked;
 for(const obstacle of fixtures)if(box(x,z,...obstacle))return blocked;
 let top=D;
 for(const [a,b] of shortPosts)if(Math.hypot(a-x,b-z)<.29)top=D+.356;
 for(const [a,b,w,d,angle,h] of stackBounds){
   if(box(x,z,a,b,w,d,angle))top=Math.max(top,D+h);
 }
 if(box(x,z,1.792,11.974,1.286,.446,-.219)||box(x,z,1.872,12.681,1.054,.38,-.19))top=Math.max(top,D+.259);
 if(top>D)return top;
 if(inRect(x,z,-15.135,-9.929,5.138,10.879))return D+.141;
 return D;
}
function floorAt(x,z,high){
 if(high)return tower(x,z,true);
 if(x< -7.037&&z< -5.056)return hill(x,z);
 return quay(x,z);
}
function crossedDoor(x,z,y){
 for(let i=0;i<houses.length;i++){
   const b=houses[i];
   if(Math.abs(y-b.base)>.73||Math.abs(x-b.x)>2.36||Math.abs(z-b.z)>2.36)continue;
   const c=cos(b.yaw),s=sin(b.yaw),u=c*(x-b.x)-s*(z-b.z)-b.door;
   const v=s*(x-b.x)+c*(z-b.z)-b.d/2;
   const k=opening('door'+i);
   if(Math.abs(u)<.533&&v>-.319&&v<.079&&k<.81)return true;
   if(k>.81&&box(u,v,-.398+.398*cos(k*1.535),-.138-.398*sin(k*1.535),.796,.061,k*1.535))return true;
 }
 if(x>2.43&&z< -8.5&&y<3){
   const u=z+9.78,v=4.94-x,k=opening('tower');
   if(k<.85&&Math.abs(u)<.55&&Math.abs(v-1.24)<.205)return true;
   if(k>=.85&&box(u,v,-.431+.431*cos(k*1.502),1.238+.431*sin(k*1.502),.862,.066,-k*1.502))return true;
 }
 return false;
}
function sample(x,z,high){
 const y=floorAt(x,z,high);
 return y===blocked||crossedDoor(x,z,y)?blocked:y;
}

// Work backwards from the market entrance over the same floors as a
// walking player. Keep the route on the quay, clear of posts and gear.
let marketGrid,pierGrid,pierEnd;
function marketRoutes(destination){
 const w=222,h=269,step=.10;
 const grid=new Array(w*h),queue=[];
 const path=(x,z)=>{
   const index=Math.round((z+11)/step)*w+Math.round((x+16)/step);
   return grid[index];
 };
 for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
   const x=i*step-16,z=j*step-11,y=sample(x,z,false);
   if(y!==blocked&&y<=D+.16)grid[j*w+i]={x,z,y,i:j*w+i};
 }
 let end=destination?path(...destination):path(-11.04,-.28);
 if(destination&&!end){
   for(let d=.09;d<.81&&!end;d+=.09)for(let i=0;i<16&&!end;i++){
     end=path(destination[0]+d*cos(i*PI/8),destination[1]+d*sin(i*PI/8));
   }
 }
 if(!end)return path;
 queue.push(end);end.next=null;
 for(let i=0;i<queue.length;i++){
   const p=queue[i];
   for(const delta of [1,-1,w,-w,w+1,w-1,1-w,-1-w]){
     const q=grid[p.i+delta];
     if(!q||q.next!==undefined||Math.abs(q.y-p.y)>.19)continue;
     if(Math.abs(delta)>1&&Math.abs(delta)!==w&&(!path(q.x,p.z)||!path(p.x,q.z)))continue;
     q.next=p;queue.push(q);
   }
 }
 return path;
}
export function marketWaypoint(p,landing=null){
 if(landing&&pierEnd!==landing){
   pierGrid=marketRoutes(landing);pierEnd=landing;
 }
 const path=landing?pierGrid:(marketGrid??=marketRoutes());
 let next=path(p.x,p.z);
 if(next?.next===undefined){
   for(let d=.12;d<.73&&next?.next===undefined;d+=.12){
     for(let i=0;i<16;i++){
       next=path(p.x+d*cos(i*PI/8),p.z+d*sin(i*PI/8));
       if(next?.next!==undefined)break;
     }
   }
 }
 if(!next?.next)return null;
 let at=next;
 for(let k=0;k<46&&next.next;k++){
   next=next.next;
   const n=Math.ceil(Math.hypot(next.x-p.x,next.z-p.z)/.073);
   let y=sample(p.x,p.z,false),clear=true;
   for(let j=1;j<=n;j++){
     const f=sample(lerp(p.x,next.x,j/n),lerp(p.z,next.z,j/n),false);
     if(f===blocked||Math.abs(y-f)>.23){clear=false;break}
     y=f;
   }
   if(clear)at=next;
 }
 return V(at.x,p.y-.14,at.z);
}

export function walker(camera){
 const p=camera.position;
 let floor=D,high=false,air=false,vy=0,feet=D;
 const safe=V();
 function jump(){
   if(air)return;
   air=true;vy=3.23;feet=floor;safe.copy(p);
 }
 function land(top){
   air=false;vy=0;high=top;floor=sample(p.x,p.z,high);
   if(floor===blocked){
     // Search outwards from the lens so switching mode over a chair,
     // railing or wall ends on a real piece of floor nearby.
     let found=false;
     for(let i=1;i<=34&&!found;i++){
       const n=8*i;
       for(let j=0;j<n;j++){
         const a=j*2*PI/n,x=p.x+.069*i*cos(a),z=p.z+.069*i*sin(a),y=sample(x,z,high);
         if(y!==blocked){
           p.x=x;p.z=z;floor=y;found=true;break;
         }
       }
     }
     if(!found){
       high=false;floor=D;
       p.set(-7.5,D+EYE,5.7);return false;
     }
   }
   feet=floor;p.y=floor+EYE;return true;
 }
 function place(i){
   if(i<=3){
     const b=houses[i-1];
     p.copy(homePoint(i-1,b.door,.132,b.d/2-.471));
   }
   return land(p.y>6.69&&Math.hypot(p.x-4.94,p.z+9.78)<1.81);
 }
 function step(x,z){
   const y=sample(x,z,high);
   if(y===blocked){
     if(!air||high||x< -6.28||z>10.35&&x<5.7||z< -8.72&&z> -10.54&&x<6.4||z< -10.54&&x>2.9&&x<6.4)return false;
   }else if(air){
     if(y>feet+.101)return false;
   }else{
     if(y-floor>.248)return false;
     if(floor-y>.254){air=true;feet=floor;vy=0;safe.copy(p)}
   }
   p.x=x;p.z=z;floor=y;return true;
 }
 function move(v,dt,allowBoard=true){
   const n=Math.max(1,Math.ceil(Math.hypot(v.x,v.z)*dt/.034),Math.ceil(dt*90)),dx=v.x*dt/n,dz=v.z*dt/n,h=dt/n;
   for(let j=0;j<n;j++){
     if(!step(p.x+dx,p.z+dz)){
       if(dx)step(p.x+dx,p.z);
       if(dz)step(p.x,p.z+dz);
     }
     if(!air)continue;
     feet+=vy*h-4.905*h*h;vy-=9.81*h;
     if(vy<=0&&feet<=floor){air=false;feet=floor;vy=0}
     if(floor===blocked&&vy<0){
       const boat=deckAt(p.x,p.z);
       if(allowBoard&&boat>=0&&feet<=1.02){air=false;return boat}
       if(feet<.08){p.copy(safe);land(false);v.set(0,0,0);break}
     }
   }
   if(air){p.y=feet+EYE;return}
   p.y=lerp(p.y,floor+EYE,1-Math.exp(-dt*21));
   if(Math.abs(p.y-floor-EYE)<.0001)p.y=floor+EYE;
 }
 function ashore(s,probe=false){
   for(let d=1.04;d<4.28;d+=.12){
     for(let i=0;i<64;i++){
       const a=s.yaw+i*PI/32;
       const x=s.x+d*cos(a),z=s.z-d*sin(a),y=sample(x,z,false);
       if(y===blocked||y>D+.02||d>2.56+1.7*Math.abs(sin(a-s.yaw)))continue;
       if(!probe){p.set(x,y+EYE,z);land(false)}return true;
     }
   }
   return false;
 }
 return {place,move,land,jump,ashore};
}

