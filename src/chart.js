import {ports,postById,arrivalText,nearby} from './landings.js';
import {winch,netHint} from './tides.js';
import {life} from './life.js';
import {V,PI,H,sin,cos,lerp,smooth} from './model.js';
import {trip,log,spots,castActive,potHint,save,groundsIds,siteLabel} from './angling.js';
import {harborClear,basins,portZ,currentAt,drift,tideRaces} from './sailing.js';
export {portZ};

// Heading zero points along +Z. In the helmsman's view +X is port (west).
export const limit=220,chartZ=90,fishingRadius=13.5;
export function shoreline(z){
 const d=Math.abs(z-6);
 return lerp(-16.1,-14+4.8*sin(.105*z)+5.3*cos(.138*z)+.95*sin(.51*z),smooth(12,34,d));
}
// The chart's north is the quay's open (east) side. The old harbour
// keeps its metre coordinates for walking, picking and all tour cameras.
export const port={x:6.48,z:portZ-.22};
export const shrineSite={x:113,z:232,yaw:.79};
export function passedShrine(x,z){
 if(log.shrine||Math.abs(boat.x-shrineSite.x)>9||Math.abs(boat.z-shrineSite.z)>9)return false;
 const {yaw}=shrineSite,dx=boat.x-shrineSite.x,dz=boat.z-shrineSite.z;
 const forward=dx*sin(yaw)+dz*cos(yaw);
 const previous=(x-shrineSite.x)*sin(yaw)+(z-shrineSite.z)*cos(yaw);
 if((previous<0)===(forward<0)||Math.abs(dx*cos(yaw)-dz*sin(yaw))>5.96)return false;
 log.shrine=true;save();return true;
}
const fairway={x:-.18,z:portZ+19};
const lane={x:0,z:54},shoalTurn={x:62,z:2},capeTurn={x:-76,z:-9};
// Deep-water turning points. Only link two when the whole segment has
// enough clearance for the hull, including some margin for cross-current.
const waypoints=[lane,shoalTurn,capeTurn,...[
 [-11,-25],[-16,-27],[-30,-30],[-38,-28],[0,-18],[0,27],[0,89],[0,136],[0,182],[0,217],
 [38,33],[79,33],[91,51],[95,105],[141,71],[106,154],[43,182],[39,222],
 [-39,32],[-73,31],[-95,46],[-111,92],[-65,111],[-43,143],[-102,162],[-101,195],
 [-30,198],[-39,233],[112,-23],[-114,-21],[140,120],[-136,136],[-39,-46]
].map(([x,z])=>({x,z}))];
let links,route;
function passage(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
 if(!len)return true;
 for(const h of hazards){
   const m=h.r+4.65;
   if(h.x<Math.min(a.x,b.x)-m||h.x>Math.max(a.x,b.x)+m||h.z<Math.min(a.z,b.z)-m||h.z>Math.max(a.z,b.z)+m)continue;
   const t=Math.max(0,Math.min(1,((h.x-a.x)*dx+(h.z-a.z)*dz)/len));
   if((a.x+t*dx-h.x)**2+(a.z+t*dz-h.z)**2<m*m)return false;
 }
 return true;
}
function bearings(dest,origin={x:boat.x,z:boat.z}){
 const steps=[dest];
 // Get clear of the pier before plotting an open-water leg.
 const tied=ports.find(p=>{
   const q=p.local(origin.x,origin.z);
   return Math.abs(q.x-p.gate)<5&&q.z*p.side>p.edge&&q.z*p.side<p.lead-.19;
 });
 if(tied){
   if(dest===tied.p||dest===tied.approach)return steps;
   return [tied.approach,...bearings(dest,tied.approach)];
 }
 const stop=ports.find(q=>q.p===dest);
 if(stop&&dist(origin,stop.approach)>.5)return [...bearings(stop.approach,origin),dest];
 if(passage(origin,dest))return steps;
 links??=waypoints.map(a=>waypoints.filter(b=>b!==a&&passage(a,b)));
 const todo=new Set([...waypoints,dest]),cost=new Map([[origin,0]]),prev=new Map();
 let cur=origin;
 while(cur!==dest){
   const near=cur===origin?waypoints.filter(w=>passage(cur,w)):links[waypoints.indexOf(cur)];
   for(const w of [...near,dest]){
     if(!todo.has(w)||w===dest&&!passage(cur,w))continue;
     const length=cost.get(cur)+dist(cur,w)+6;
     if(length<(cost.get(w)??Infinity)){cost.set(w,length);prev.set(w,cur)}
   }
   let best=Infinity;
   for(const w of todo)if(cost.get(w)<best){best=cost.get(w);cur=w}
   if(!Number.isFinite(best))return steps;
   todo.delete(cur);
 }
 while(prev.get(cur)!==origin){cur=prev.get(cur);steps.unshift(cur)}
 return steps;
}
function plot(dest){
 // Keep the current leg through small drifts. Replanning on every course
 // correction can point the helm back at a waypoint already passed.
 const here={x:boat.x,z:boat.z};
 if(!route||route.dest!==dest||dist(here,route.last)>14||dist(here,route.start)+dist(here,route.steps[0])>dist(route.start,route.steps[0])+4){
   route={dest,start:here,steps:bearings(dest)};
 }
 route.last=here;
 const pierTurn=ports.some(q=>q.approach===route.steps[0]);
 if(route.steps.length>1&&dist(boat,route.steps[0])<(pierTurn?1.08:5.2)){route.steps.shift();route.start=here}
 return route.steps[0];
}
// Approach the lighthouse pier through the opening between the two arms.
// A course change is a bearing only. The player still has full helm control.
function gate(from,id){
 const forward=from.z-portZ;
 if(id===4){
   if(from.z>84&&Math.abs(from.x)<24)return lane;
   if(forward>21||forward>13&&Math.abs(from.x)>6.5)return fairway;
 }else if(forward<17&&Math.abs(from.x)<17){
   if(from.x>11.4&&forward<11)return {x:13.46,z:portZ+13};
   if(id!==1||Math.abs(from.x)>3.4)return fairway;
 }
 if(id===7&&from.z<50&&Math.abs(from.x)<20)return lane;
 if(id===5&&from.z< -1&&from.x<61&&from.x> -19)return shoalTurn;
 return null;
}
export function courseTo(id,target=id===4?port:grounds[id]){
 const via=gate(boat,id);
 return via?(id===4&&via===fairway?plot(via):via):plot(target);
}
// Preview a route without disturbing the helmsman's current leg. Include
// the return to the pier when estimating the cruise fuel budget.
export function coursePreview(from,id,dest){
 const path=[from];
 let p=from;
 for(let i=0;i<5;i++){
   const via=gate(p,id);
   if(!via||dist(p,via)<.01||dist(p,dest)<5)break;
   path.push(...(via===fairway&&id===4?bearings(via,p):[via]));
   p=via;
 }
 path.push(...bearings(dest,p));
 return {path,metres:path.slice(1).reduce((n,w,i)=>n+dist(path[i],w),0)};
}
export function depthAt(x,z){
 const r=Math.hypot(x,z);
 const shelf=r+(2.74*sin(.19*x+.13*z)+2.15*cos(.23*z-.1*x))*smooth(15,40,r);
 const ridges=.66*sin(.45*x+.26*z)+.72*cos(.219*z-.13*x);
 const open=3.156+smooth(21,43,shelf)*(2.9+ridges)+smooth(33,87,shelf)*15+smooth(71,153,shelf)*25+smooth(152,325,shelf)*36;
 const spit=grounds[5],dx=-z-spit.x,dz=x+portZ-spit.z;
 const u=dx*cos(spit.yaw)-dz*sin(spit.yaw),v=dx*sin(spit.yaw)+dz*cos(spit.yaw);
 return lerp(4.8+.55*ridges,open,smooth(22,51,Math.hypot(.81*u,v-23)));
}
export const grounds=[
 {x:-.18,z:portZ+1.7,yaw:0},
 {x:0,z:49,yaw:0},
 {x:82,z:-5,yaw:1.15},
 {x:-82,z:-4,yaw:-1.15},
 null, // 4 is still the harbour return route.
 {x:155,z:80,yaw:.86,r:19},
 {x:-155,z:80,yaw:-.86,r:14},
 {x:0,z:239,yaw:0,r:11}
];
const boat=trip;
const hazards=[];
export const chartCoast=[];
export function footprint(parent,x,z,r,kind='rock',high=3){
 parent.updateWorldMatrix(true,false);
 const center=V(x,0,z).applyMatrix4(parent.matrixWorld);
 const item={x:center.x,z:center.z,r,high,kind};
 hazards.push(item);
 if(kind!=='gravel'&&kind!=='pillar')chartCoast.push(item);
}
export function launch(){
 route=null;
 Object.assign(boat,grounds[0],{active:true,fleet:false,survey:null,spot:0,travelling:true,selected:1,speed:0,rudder:0,
   bank:0,blocked:'',warning:0,lift:0,clear:false,drop:null});
 // A player may have left a different vessel in the centre of the inlet.
 while(boat.z<portZ+19&&collision(boat.x,boat.z,0))boat.z+=.5;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const checkpoints=[
 {x:0,z:-65,r:5,name:'港口航道'},
 {x:17.6,z:-67,r:5.3,name:'牡蛎排',stop:true},
 {x:0,z:-56,r:5,name:'红绿灯标'},
 {x:0,z:15,r:8,name:'横流北口'},
 {x:-16,z:-17,r:5.5,name:'潮汐观测站',stop:true},
 {x:0,z:-13,r:4.2,name:'回程航道'},
 {x:0,z:-67,r:6,name:'汐见港',stop:true}
];
export const stationPoint=()=>boat.survey?checkpoints[boat.survey.index]:null;
export function startSurvey(){
 if(boat.survey){boat.survey=null;return '已取消巡检'}
 if(!boat.active||castActive()||boat.lift)return '请先收竿或提完蟹笼';
 if(dist(boat,grounds[0])>11||boat.speed||boat.rudder)return '在港内出发点停稳后按 T　0 回出发点';
 boat.survey={time:0,index:0,hold:0,count:checkpoints.length};
 return '60 秒外海巡检　按顺序穿过航标，在碧色圈内停船';
}
export function surveyStep(dt,say){
 const run=boat.survey,point=stationPoint();
 if(!run)return;
 run.time+=dt;
 if(run.time>60){
   boat.survey=null;say('巡检超时　0 回起点，按 T 再试',3600);return;
 }
 if(dist(boat,point)>point.r||point.stop&&Math.abs(boat.speed)>.18){run.hold=0;return}
 if(point.stop&&(run.hold+=dt)<1)return;
 run.hold=0;
 if(++run.index<run.count){
   say(point.name+(point.stop?'　巡检完成':'　通过'),1250);return;
 }
 boat.survey=null;
 const first=!log.survey,best=first||run.time<log.survey;
 if(first)log.coin+=1200;
 if(best){log.survey=run.time;save()}
 say('巡检完成　'+run.time.toFixed(2)+' 秒'+(first?'　首次完成 +¥1200':best?'　新纪录！':''),4800);
}
export function buoyPosition(){
 const p=log.pot;
 if(!p.spot)return null;
 if(Number.isFinite(p.x)&&Number.isFinite(p.z)&&dist(p,grounds[p.spot])<20)return p;
 // Saves made before there was a chart only stored the number of the ground.
 const {x,z,yaw}=grounds[p.spot];
 return {x:x-2.93*cos(yaw)+4.18*sin(yaw),z:z+2.93*sin(yaw)+4.18*cos(yaw)};
}
export function canFish(){
 if(boat.travelling)return '松开油门，按空格刹停再抛竿';
 if(boat.lift)return '正在提笼';
 if(!boat.clear)return boat.beach?'走到沙滩水线旁，朝海面抛竿':'落点有障碍　转身面向开阔水面再试';
 return '';
}

// Four discs follow the bow, beam and stern. Substeps keep even a boosted
// skiff from crossing a thin post in a slow frame.
const keel=[[-2.42,1.24],[-.68,1.44],[.68,1.15],[1.72,.78]];
export function seaClear(wx,wz,r,shoreTest=null){
 const x=-wz,z=wx+portZ;
 if(Math.hypot(x,z-chartZ)+r>limit||wx<shoreline(wz)+r)return false;
 const p=buoyPosition();
 if(p&&Math.hypot(x-p.x,z-p.z)<r+.22)return false;
 for(const h of hazards){
   if(shoreTest&&h.kind==='sand')continue;
   if(Math.abs(x-h.x)>h.r+r||Math.abs(z-h.z)>h.r+r)continue;
   if((x-h.x)**2+(z-h.z)**2<(h.r+r)**2)return false;
 }
 return true;
}
function collision(x,z,a){
 if(Math.hypot(x,z-chartZ)>limit-3.8)return '航区边界';
 if(z-portZ<shoreline(-x)+3.8)return '岸线';
 const dx=sin(a),dz=cos(a);
 if(z<portZ+21&&Math.abs(x)<23){
   for(const [off,r] of keel)if(!harborClear(-1,z-portZ+off*dz,-x-off*dx,r))return '港岸或船只';
 }
 const p=buoyPosition();
 if(p&&keel.some(([off,r])=>(x+off*dx-p.x)**2+(z+off*dz-p.z)**2<(r+.22)**2))return '蟹笼';
 for(const h of hazards){
   if(Math.abs(x-h.x)>h.r+4||Math.abs(z-h.z)>h.r+4)continue;
   for(const [off,r] of keel){
     if((x+off*dx-h.x)**2+(z+off*dz-h.z)**2<(h.r+r)**2)
       return h.kind==='buoy'?'浮标':h.kind==='dock'?'栈桥或鱼排':h.kind==='pillar'?'门柱':'浅礁';
   }
 }
 return '';
}
// The rod and the target use the same chart-space origin. Walk the ray
// from the grip, so a quay underfoot is OK but a vessel beyond it is not.
export function aimRod(x,y,z,yaw,id=-1,external=false,shoreTest=null){
 if(castActive()&&boat.pose)return;
 boat.pose={x,y,z,yaw,id,external};
 const dx=sin(yaw),dz=cos(yaw);
 const far=boat.spot?9.37:boat.sailing?7.6:6.2;
 let min=0,max=0;
 for(let n=0;n<=32;n++){
   const d=1.6+(far-1.6)*n/32;
   const wx=z-portZ+dz*(d+.49)-dx*.08,wz=-x-dx*(d+.49)-dz*.08;
   const wet=(!shoreTest||shoreTest(-wz,wx+portZ))&&seaClear(wx,wz,.33,shoreTest)&&harborClear(id,wx,wz,.35);
   if(!wet){if(min)break;continue}
   if(!min)min=d;
   max=d;
 }
 boat.minCast=Math.max(min,Math.min(boat.spot?4.57:boat.sailing?3.65:2.45,max-1));
 boat.maxCast=max;
 boat.clear=!!min&&min<=3.45&&max-boat.minCast>=.9&&y>.68&&y<4.75;
}
function openWater(){
 const dx=sin(boat.yaw),dz=cos(boat.yaw);
 for(const h of hazards){
   const x=h.x-boat.x,z=h.z-boat.z;
   const along=x*dx+z*dz,across=x*dz-z*dx;
   if(along>1-h.r&&along<10.4+h.r&&Math.abs(across-.82)<h.r+1.18)return false;
 }
 return true;
}
function dropPoint(){
 const dx=sin(boat.yaw),dz=cos(boat.yaw);
 for(const side of [-2.93,2.93,0]){
   const p={x:boat.x+side*dz+4.18*dx,z:boat.z-side*dx+4.18*dz};
   if(!hazards.some(h=>dist(h,p)<h.r+.67))return p;
 }
 return null;
}
function turn(delta){
 const a=boat.yaw+delta;
 if(!collision(boat.x,boat.z,a)){boat.yaw=a;return}
 for(const pivot of [-2.42,1.72]){
   const x=boat.x+pivot*(sin(boat.yaw)-sin(a)),z=boat.z+pivot*(cos(boat.yaw)-cos(a));
   if(!collision(x,z,a)){boat.x=x;boat.z=z;boat.yaw=a;return}
 }
}
export function steer(dt,power,rudder,boost,brake){
 const fishing=castActive()||boat.lift>0;
 if(fishing){power=rudder=0;boat.speed=boat.rudder=0}
 const n=Math.max(1,Math.ceil(dt*60)),step=dt/n;
 boat.warning=Math.max(0,boat.warning-dt);
 for(let i=0;i<n;i++){
   const open=smooth(11,30,Math.hypot(boat.x,boat.z-portZ));
   const thrust=life.fuel[5]>0?(power<0?3.75:lerp(4.45,boost?13.6:8.4,open)):(power<0?1.12:1.87);
   const desired=brake?0:power*thrust;
   const slowing=brake?12:power&&power*boat.speed<0?3.4:!power?1.8:1.35;
   boat.speed=lerp(boat.speed,desired,1-Math.exp(-step*slowing));
   if(!desired&&Math.abs(boat.speed)<(brake?.4:.26))boat.speed=0;
   boat.rudder=lerp(boat.rudder,rudder,1-Math.exp(-step*12));
   if(!rudder&&Math.abs(boat.rudder)<.015)boat.rudder=0;
   if(boat.rudder)turn(boat.rudder*step*(1.06-.026*Math.abs(boat.speed)));
   const x=boat.x+(sin(boat.yaw)*boat.speed+drift(boat.x,boat.z,boat.speed))*step,z=boat.z+cos(boat.yaw)*boat.speed*step;
   const hit=boat.speed&&collision(x,z,boat.yaw);
   if(hit){boat.blocked=hit;boat.warning=1.4;boat.speed=0}
   else {boat.x=x;boat.z=z}
 }
 boat.bank=lerp(boat.bank,-boat.rudder*boat.speed*.008,1-Math.exp(-dt*4));
 locate();
}
export function followFleet(s,rudder){
 Object.assign(boat,{fleet:true,x:-s.z,z:s.x+portZ,yaw:s.yaw+H,bank:s.bank,speed:s.speed,rudder});
 boat.warning=0;
 locate();
}
function locate(){
 boat.spot=groundsIds.find(i=>dist(boat,grounds[i])<=(grounds[i].r||fishingRadius))||0;
 const miles=Math.hypot(boat.x,boat.z-portZ);
 boat.waters=miles<22?0:miles<78?8:9;
 boat.travelling=!!boat.speed||!!boat.rudder;
 boat.atLaunch=boat.active&&dist(boat,grounds[0])<=11;
 const open=!!boat.spot&&openWater();
 if(!boat.rod)boat.clear=open;
 boat.drop=open&&!boat.travelling&&!log.pot.spot?dropPoint():null;
 const p=buoyPosition();
 boat.potRange=p?dist(boat,p):Infinity;
}
export function chaseDistance(yaw,pitch,range){
 // Shorten the camera boom when reversing towards cliffs and buildings.
 for(let r=1;r<range;r+=.38){
   const x=boat.x-sin(yaw)*cos(pitch)*r,z=boat.z-cos(yaw)*cos(pitch)*r;
   if(hazards.some(h=>h.high>.42+sin(pitch)*r&&(x-h.x)**2+(z-h.z)**2<(h.r+.58)**2))return r;
   if(z<portZ+19&&Math.abs(x)<19&&basins.some(([a,b,c,d])=>z-portZ>a&&z-portZ<b&&-x>c&&-x<d))return r;
 }
 return range;
}

const mark=(p,tag)=>'<g transform="translate('+(-p.x)+' '+(-p.z)+')">'+tag+'</g>';
export function seaChart(hud){
 const panel=document.createElement('aside');
 panel.id='chart';panel.hidden=true;
 hud.append(panel);
 let track,pot,speed,course,coast,goal;
 function build(){
   panel.innerHTML='<svg viewBox="-154 -154 308 308" role="img" aria-label="白帆礁海图，北方朝上">'+
    '<circle r="148" fill="#0f3343" stroke="#fff1c8" stroke-width="2"/>'+
    '<circle r="140" fill="#176075" stroke="#ffcd86" stroke-width="1.4" stroke-dasharray="3 6"/>'+
    '<path d="M-137 0H137M0-137V137" stroke="#97e3de" opacity=".24"/>'+
    '<g stroke="#9cd7de" fill="none" opacity=".24"><circle r="48"/><circle r="94"/></g>'+
    '<g transform="translate(0 '+(chartZ*140/limit)+') scale('+(140/limit)+')">'+
    '<text y="-281" fill="#ffe7a8" font-size="25">北</text>'+
    '<g id="coast"></g><path id="track" stroke="#ffe59b" stroke-width="2.5" stroke-dasharray="5 6"/>'+
    mark(port,'<path d="M0 0L-48 0" stroke="#ffdb97" stroke-width="2"/><circle cx="-48" r="18" fill="#a64a31" stroke="#ffdb97" stroke-width="2.5"/><text x="-48" y="10" fill="white" font-size="29">4</text>')+
    groundsIds.map(i=>mark(grounds[i],'<circle r="19" fill="#1a4948" stroke="#7ef0dd" stroke-width="2.5"/><text y="10" fill="white" font-size="29">'+i+'</text>')).join('')+
    '<circle id="goal" r="18" stroke="#ffca57" stroke-width="3.5" fill="none"/>'+
    '<path id="pot" d="M0 -8L7 0 0 8 -7 0Z" fill="#fd693b" stroke="#fff9d4" stroke-width="2"/>'+
    '<g id="course"><path d="M0 -9V-47" stroke="#e4ffff" stroke-width="2"/>'+
    '<path id="arrow" transform="scale(1.42)" d="M0 -14L9 10 0 6 -9 10Z" stroke-linejoin="round" fill="#fff6d1" stroke="#082a40" stroke-width="3"/></g></g></svg><b></b>';
   [coast,track,goal,pot,course,speed]=['#coast','#track','#goal','#pot','#course','b'].map(s=>panel.querySelector(s));
   const shore=Array.from({length:57},(_,i)=>{const z=(i-28)*4;return z+','+(-portZ-shoreline(z))});
   coast.innerHTML='<defs><clipPath id="shoredisk"><circle cy="'+(-chartZ)+'" r="'+limit+'"/></clipPath></defs>'+
     '<g clip-path="url(#shoredisk)"><circle cy="'+(-portZ)+'" r="46" fill="#5fd1ba" opacity=".38"/>'+
     '<polygon points="'+shore.join(' ')+' 112,134 -112,134" fill="#729556" stroke="#d8dba1" stroke-width="2"/></g>'+
     tideRaces.map(r=>mark(r,'<ellipse rx="'+r.rx+'" ry="'+r.rz+'" fill="#34d5d4" opacity=".32"/>'+
       '<path d="M-13 -5L-7 0 -13 5M-3 -5L3 0 -3 5M7 -5L13 0 7 5" transform="scale('+(-Math.sign(r.flow))+' 1)" stroke="#b9ffef" stroke-width="2.7" fill="none"/>')).join('')+
     basins.map(([a,b,c,d])=>'<rect x="'+c+'" y="'+(-portZ-b)+'" width="'+(d-c)+'" height="'+(b-a)+'" fill="#d1bc90"/>').join('')+
     chartCoast.map(h=>mark(h,'<circle r="'+Math.max(2.65,h.r)+'" stroke="#ead2a0" stroke-width="1.4" fill="'+(h.kind==='dock'?'#d28755':'#87a85a')+'"/>')).join('');
 }
 return ()=>{
   panel.hidden=!boat.sailing||boat.ashore||castActive();
   if(!boat.sailing||boat.ashore)return '';
   if(!speed)build();
   const point=stationPoint(),net=!point&&winch.next;
   const post=!point&&!net&&postById(boat.landingRoute);
   const id=net?8:post?8+post.id:boat.selected,site=point||net||post?.p||(id===4?port:grounds[id]),buoy=buoyPosition();
   const target=!point&&buoy&&log.pot.spot===id?buoy:site;
   const next=point||courseTo(id,target),via=next!==target;
   const path=route?.steps[0]===next&&route.dest===target?route.steps:
     id===4&&route?.steps[0]===next&&route.dest===fairway?[...route.steps,target]:via?[next,target]:[target];
   const d=path.reduce((sum,w,i)=>sum+dist(i?path[i-1]:boat,w),0);
   const a=Math.atan2(next.x-boat.x,next.z-boat.z)-boat.yaw;
   const error=Math.atan2(sin(a),cos(a))*180/PI;
   if(!panel.hidden){
     goal.setAttribute('cx',-site.x);goal.setAttribute('cy',-site.z);
     goal.setAttribute('r',net?13:point?16:25);goal.setAttribute('stroke',net?'#ff9557':point?.stop?'#80ffda':'#ffca57');
     track.setAttribute('d','M'+(-boat.x)+' '+(-boat.z)+path.map(w=>'L'+(-w.x)+' '+(-w.z)).join(''));
     course.setAttribute('transform','translate('+(-boat.x)+' '+(-boat.z)+') rotate('+(-boat.yaw*180/PI)+')');
     pot.style.display=buoy?'':'none';
     if(buoy)pot.setAttribute('transform','translate('+(-buoy.x)+' '+(-buoy.z)+')');
     const label=(boat.speed<0?'倒船  ':'')+Math.abs(boat.speed).toFixed(1)+' m/s　水深 '+depthAt(boat.z-portZ,-boat.x).toFixed(1)+' m';
     if(speed.textContent!==label)speed.textContent=label;
   }
   const bearing=Math.abs(error)<4?'直行':(error>0?'左转 ':'右转 ')+Math.round(Math.abs(error))+'°';
   const reached=target===buoy?d<=8:id===4?d<=1.65:boat.spot===id;
   const navigation=post?post.name+'　'+Math.ceil(d)+' m　'+bearing:id+'　'+(id===4?'汐见港':siteLabel(id))+(target===buoy?' · 蟹笼':'')+'　 '+(reached?'已到达':Math.ceil(d)+' m　'+bearing);
   let info='1–3 / 5–7 钓场　4 返航';
   if(via)info=next===lane?'沿青羽礁航道直行　留意横流':next===fairway?(id===4?'驶向港口　进港前减速':'沿航道出港　留意转向'):'沿虚线绕过浅礁　留意转向';
   else if(id===4)info=d<=4?'靠堤刹停　E 离舵　H 上岸':'慢速靠近灯塔长堤';
   if(boat.spot)info=boat.travelling?'已进钓区　空格刹停':boat.rod?potHint():boat.driving?'E 离舵　'+potHint(): 'Z 拿竿　'+potHint();
   const flow=currentAt(boat.x,boat.z),cross=flow*cos(boat.yaw);
   if(Math.abs(flow)>.12){
     const side=Math.abs(cos(boat.yaw))<.38?(flow*sin(boat.yaw)>0?'顺流':'逆流'):cross>0?'← 左横流':'右横流 →';
     info=side+'　'+Math.abs(flow).toFixed(1)+' m/s　'+(Math.abs(boat.speed)>9?'松开 R 减速':'留意航向');
   }
   if(boat.warning>0)info='靠近'+boat.blocked+'　请倒船或转向';
   if(buoy&&boat.potRange<=8)info=boat.travelling?'已接近蟹笼　空格刹停':potHint();
   if(point){
     if(!boat.warning&&Math.abs(flow)<=.12)info=point.stop?(d<=point.r&&boat.survey.hold?'停稳巡检　'+Math.ceil(boat.survey.hold*100)+'%':'在碧色圈内按空格刹停'):'穿过金色航标';
     return point.name+'　'+(d<=point.r?'已进圈':Math.ceil(d)+' m　'+bearing)+'\n'+info;
   }
   if(net){
     const hint=d<=7.6?'已靠近':Math.ceil(d)+' m　'+bearing;
     return '漂网　'+net.name+'　'+hint+'\n'+(boat.warning?info:netHint()||'靠近橙色网浮　L 取消导航');
   }
   if(post){
     const near=nearby();
     if(near?.site===post&&near.ok)return arrivalText(near);
     if(near?.site===post&&d<8)return arrivalText(near)+'\n'+(via?'对准黄梯外侧转向点':'黄梯前停船')+'　'+bearing;
     return navigation+'\n'+(boat.warning||via||Math.abs(flow)>.12?info:'靠近黄梯　空格刹停　E 离舵　H 登临');
   }
   if((id===3||id===7)&&boat.spot===id&&!boat.rod&&!boat.travelling)info+='　Tab 查看靠泊点';
   const cleanup=netHint();
   if(cleanup&&!boat.warning)info=cleanup;
   else if(!boat.travelling&&boat.spot&&!boat.rod&&!boat.warning&&!boat.lift&&!(buoy&&boat.potRange<=8))info+='　K 拍摄';
   return navigation+'\n'+info;
 };
}
