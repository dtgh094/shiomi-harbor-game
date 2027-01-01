// Working piers, in chart coordinates. The render transform and the player
// share these frames, including the roll and pitch of the moored lightship.
import {V,PI,sin,cos} from './model.js';
import {log,trip,save} from './angling.js';
import {portZ} from './sailing.js';
import {duty,routeNote,sent,resetSwitches,signalLabel,switches} from './relay.js';
function site(id,spot,x,z,yaw,deck,side,half,edge,gate,spawn,gaze){
 const c=cos(yaw),s=sin(yaw);
 const point=(a,b)=>({x:x+c*a+s*b,z:z+c*b-s*a});
 const local=(a,b)=>({x:(a-x)*c-(b-z)*s,z:(b-z)*c+(a-x)*s});
 const world=(a,y,b)=>V(z+c*b-s*a-portZ,y,-x-c*a-s*b);
 // Plot through a clear turning point, then creep bow-first to the ladder.
 const lead=id===1?9.65:id===3?8.37:8.82;
 const approach=point(gate,side*lead),p=point(gate,side*(edge+4.92));
 return {approach,lead,id,name:duty[id-1][0],task:duty[id-1][1],spot,x,z,yaw,deck,side,half,edge,gate,spawn,gaze,
   point,world,local,p,steps:[],areas:[],rails:[],room:()=>false,advice:()=>'',stepFree:null};
}
const angle=-1.15;
export const ports=[
 site(1,0,-26,-20,PI-.37,1.49,1,3.286,2.41,0,[-.44,1.894],[-1.29,1.17,1.067]),
 site(2,3,-82-3.83*cos(angle)+21.39*sin(angle),-4+3.83*sin(angle)+21.39*cos(angle),
      angle-.19,.632,-1,3.05,2.26,.18,[.09,-1.68],[.63,1.129,-.784]),
 site(3,7,0,264,.198,1.936,-1,0,2.848,-.368,[-.41,-2.27],[-1.58,1.125,.65])
];
export const postById=id=>ports[id-1];
export const nextSite=()=>ports.find(q=>!sent(1<<q.id))||ports[2];
// A physical berth is close to the yellow boarding ladder, independently
// of the selected chart destination. Don't let a boat board from behind.
export function nearby(max=29){
 if(!trip.sailing||trip.ashore||trip.survey)return;
 for(const site of ports){
   if(!site.base||Math.hypot(trip.x-site.x,trip.z-site.z)>max+8)continue;
   const {x,z}=site.local(trip.x,trip.z);
   const off=z*site.side-site.edge,dx=x-site.gate,d=Math.hypot(dx,off);
   if(d>max)continue;
   const long=trip.boat>=0&&trip.boat<=3;
   const ok=off>-.28&&d<=(long?6.57:5.27)&&Math.abs(dx)<(long?4.93:4.44);
   return {site,d,dx,off,ok};
 }
}
export const boarding=()=>{const local=nearby(7);return local?.ok?local.site:null};
export function arrivalText(entry=nearby()){
 if(!entry||trip.rod||trip.lift||trip.survey||trip.carrying)return '';
 const {site,d,dx,off,ok}=entry;
 const name=site.name+' · 黄梯';
 if(ok)return name+'　'+(trip.travelling?'空格刹停':trip.driving?'E 离舵　H 登临':'H 登临');
 if(off<-.5||Math.abs(dx)>7)return name+'　绕到黄色登船梯一侧';
 return name+'　'+Math.ceil(d)+' m　慢速靠近';
}
export function portMessage(){
 const site=trip.outpost;
 if(!site)return '';
 if(!log.relay)return '港后补给车可领取灯船委托';
 if(sent(8))return '交接完成 · 已获得夜光漂';
 if(site.id===3&&log.relay===7)return switches.installed?'灯号 '+signalLabel()+'　已试亮 '+switches.count+' / 3':'对准值班室的黄铜灯座按 E';
 return sent(1<<site.id)||site.id===3?routeNote():site.id===1?'窗边收报机 · E 抄灯号':'启动绞盘，取回反射镜';
}

export function register(site,base){
 site.base=base;
 base.name='Landing '+site.id;
 site.walls=[];
 site.block=(x,z,w,d,level=0,on=null)=>site.walls.push({x,z,w:w*.5,d:d*.5,level,on});
 // The base will be reparented by the batch compiler. Always keep it a pivot.
 base.userData.pivot=true;
}
export function postLocal(site,world){
 return site.base.worldToLocal(world.clone());
}
export function postWorld(site,x,y,z){
 return site.base.localToWorld(V(x,y,z));
}
const wallPadding=.176;
function accepted(site,x,z,l){
 for(const h of site.walls){
   if((h.level!==l&&h.level!==-1)||h.on&&!h.on())continue;
   const a=Math.abs(x-h.x)-h.w,b=Math.abs(z-h.z)-h.d;
   if(a>=wallPadding||b>=wallPadding)continue;
   if(a<0||b<0||a*a+b*b<wallPadding*wallPadding)return false;
 }
 return true;
}
// Stations have a single deck. The ship contributes a stepped floor,
// a real inclined companionway and a wrap-around side passage.
export function floorAt(site,x,z,prev=site.deck){
 const h=site.level?site.level(x,z,prev):
    Math.abs(x)<site.half-.154&&Math.abs(z)<site.edge-.148?site.deck:-Infinity;
 if(!Number.isFinite(h)||!accepted(site,x,z,h>3.78?1:0))return -Infinity;
 return h;
}
export function outsideDeck(x,z){
 const site=trip.outpost;
 if(!site)return true;
 const q=site.local(x,z);
 if(site.id===3?site.insideHull(q.x,q.z,.31):
    Math.abs(q.x)<site.half+.27&&Math.abs(q.z)<site.edge+.27)return false;
 // Respect the vessel tied up at the ladder, even if it's a parked skiff.
 const dx=x-trip.x,dz=z-trip.z,c=cos(trip.yaw),s=sin(trip.yaw);
 const small=trip.boat===4||trip.boat===5;
 return Math.hypot(dx*c-dz*s,Math.max(0,Math.abs(dx*s+dz*c)-(small?1.93:2.88)))>(small?1.32:1.61);
}
export function mayCast(camera){
 const eye=camera.position;
 const site=trip.outpost;
 if(!site)return true;
 const a=postLocal(site,eye);
 if(site.room(a.x,a.z)||a.y>site.deck+2.42)return false;
 const wc=site.id===3?site.nearSide(a.x,a.z):Math.min(site.half-Math.abs(a.x),site.edge-Math.abs(a.z))<.972;
 if(!wc)return false;
 // Do not cast through an office wall from the other side of a deck.
 const dir=V(0,0,-1).applyQuaternion(camera.quaternion);
 const q=site.local(-eye.z-dir.z*1.52,eye.x+dir.x*1.52+portZ);
 return site.id===3?!site.insideHull(q.x,q.z,0):Math.abs(q.x)>site.half||Math.abs(q.z)>site.edge;
}
export function postWalk(camera){
 let x=0,z=0,floor=0,vy=0,jump=0,pace=0;
 const toBoat=site=>Math.hypot(x-site.gate,z-site.side*site.edge);
 const mooring=()=>!!trip.outpost&&toBoat(trip.outpost)<1.98;
 function arrive(site,face){
   trip.outpost=site;trip.spot=site.spot;trip.waters=site.spot?9:8;
   [x,z]=site.spawn;vy=jump=pace=0;resetSwitches();
   floor=floorAt(site,x,z);
   if(!Number.isFinite(floor))throw Error('Invalid boarding step at '+site.name);
   const [a,h,b]=site.gaze;
   face(postWorld(site,x,floor+1.54,z),postWorld(site,a,site.deck+h,b));
   save();
 }
 function move(v,dt){
   const site=trip.outpost;
   const u=site.local(site.x-v.z*dt,site.z+v.x*dt);
   const n=Math.max(1,Math.ceil(Math.hypot(u.x,u.z)/.039));
   const startX=x,startZ=z;
   function tryStep(a,b){
     const y=floorAt(site,a,b,floor);
     if(!Number.isFinite(y)||Math.abs(y-floor)>.237)return;
     x=a;z=b;floor=y;
   }
   for(let i=0;i<n;i++){tryStep(x+u.x/n,z);tryStep(x,z+u.z/n)}
   if(vy||jump){
     jump=Math.max(0,jump+dt*(vy-4.905*dt));
     vy=jump?vy-9.81*dt:0;
     const cap=site.room(x,z)?.365:.54;
     if(jump>cap){jump=cap;vy=0}
   }
   const d=Math.hypot(x-startX,z-startZ);
   pace+=d*5.6;
   camera.position.copy(postWorld(site,x,floor+1.54+jump+.013*sin(pace)*Math.min(1,d/Math.max(.001,dt)),z));
 }
 function guide(){
   const site=trip.outpost;
   if(trip.rod)return '';
   const inside=site.room(x,z);
   const location=inside||site.name,option=mooring()?'H 回船':site.advice(x,z,floor)||(!inside?'Z 边沿垂钓':'');
   const back=mooring()?'':'　黄梯 '+Math.ceil(toBoat(site))+' m';
   return location+(option?'　'+option:'')+back+'\n'+portMessage();
 }
 return {arrive,move,guide,mooring,jump(){if(!vy&&!jump)vy=3.23}};
}
