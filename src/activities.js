import {T,smooth,V,D,H,PI,TAU,sin,cos,pivot,group,motion,rod,box,round,ring,metal,lit} from './model.js';
import {U} from './light.js';
import {target} from './interact.js';
import {modelFish,fishingRig} from './tackle.js';
import {vessels,effects} from './life.js';
import {finishBox,catchList,binMount,names,prices,log,full,line,weight,total,save,castActive,reel,cancelCast,fishStep,trip,bonus,order} from './angling.js';
export {prices,logbook,castActive,reel,cancelCast} from './angling.js';

const jetty=V(.18,D,-8.97);
const {basket}=log;
const route=['09','21','18'];
let leg=-1,elapsed=0,course='',wait=0;
const marks={};
export function activity(dt,camera,helm,say,held=false,lean=0){
 wait=Math.max(0,wait-dt);
 if(castActive()){
   if(!trip.rod&&!trip.spot&&(helm||camera.position.distanceTo(jetty)>4.2))cancelCast();
   else fishStep(dt,held,say,lean);
 }
 if(!helm){leg=-1;course='';return}
 if(leg<0)return;
 elapsed+=dt;
 const {x,z}=marks[route[leg]],dx=x-helm.x,dz=z-helm.z,d=Math.hypot(dx,dz);
 const a=Math.atan2(-dx,-dz)-helm.yaw;
 const deg=Math.atan2(sin(a),cos(a))*180/PI;
 course=route[leg]+' 号浮标　'+(Math.abs(deg)<13?'直行':(deg>0?'左转 ':'右转 ')+Math.round(Math.abs(deg))+'°')+
   '　'+d.toFixed(1)+' m　　'+elapsed.toFixed(1)+' s';
 if(d<2.85){
   leg++;
   if(leg===route.length){
     const record=!log.best||elapsed<log.best;
     if(record){log.best=elapsed;save()}
     say((record?'新纪录！':'巡航完成')+'　'+elapsed.toFixed(2)+' 秒　　T 再挑战',4300);
     leg=-1;course='';
   }else say('已通过 '+route[leg-1]+' 号浮标　下一站 '+route[leg]+' 号',1700);
 }
}
export function status(){return course}
export function race(){
 course='';elapsed=0;leg=leg<0?0:-1;
 return leg<0?'已退出巡航':'靠近金色光圈内的浮标　09 → 21 → 18　 T 取消';
}
export function endRace(){leg=-1;course=''}
export function marker(p,num,x,z){
 const i=route.indexOf(num);if(i<0)return;
 marks[num]={x,z};
 const halo=pivot(p,x,.162,z);
 for(let j=0;j<16;j++)ring(halo,lit(0xffc441),0,0,0,2.825,.046,H,j*TAU/16,0,5,5,.236);
 const pointer=pivot(halo);
 for(let s of [-1,1])rod(pointer,lit(0xffce4d),[0,0,0],[s*.239,.221,0],.046);
 motion((t,w,c)=>{
   halo.visible=!!w?.live&&leg===i;
   if(!halo.visible)return;
   pointer.position.y=1.095+.089*sin(t*4);
   pointer.rotation.y=Math.atan2(c.position.x-x,c.position.z-z);
 });
}


// One crate changes support from the deck to the player and then the scale.
// Use the actual vessel matrix, including its pitch and roll, even at anchor.
let support,scale;
const berths=[];
export function attachBin(g){support=g}
export const scalePoint=V(-12.484,1.7,-.58);
export function unload(){
 const fish=catchList();
 if(!fish.length)return '收购 '+names[order()]+'　整单加 ¥1500　　J 查鱼价和钓点';
 if(log.cargo?.stage==='waiting')return '请回卸货点抬第二箱';
 if(log.cargo?.stage==='aboard')return '请把船上的鱼箱搬到鱼市';
 if(wait>0)return '等秤针停稳…';
 if(!line.loaded){
   line.loaded=true;wait=.86;
   if(log.cargo){log.cargo.stage='weighing';trip.carrying=false;save()}
   return '净重 '+weight().toFixed(2)+' kg'+(bonus()?'　收购奖励 ¥1500':'')+'　　等秤针停稳，按 E 出售';
 }
 const income=total();if(bonus())log.orders++;
 log.coin+=income;line.loaded=false;
 if(log.cargo)finishBox();else fish.length=0;
 save();
 if(log.cargo?.stage==='waiting')return '第一箱入账 ¥'+income+'　沿上方指引回到卸货点，按 H 取第二箱';
 return '入账 ¥'+income+'　　余额 ¥'+log.coin+(!log.upgraded&&log.coin>=1200?'　　P 回钓点，Z 收竿后对准鱼箱升级':'　　收购 '+names[order()]+'　 N 出海');
}
function iceCrate(g){
 const edge=metal(0x29748b),blue=0x279ca6,cream=0xffefca,amber=0xffb13b;
 round(g,edge,0,.026,0,.676,.052,.437,.016);
 box(g,0xc4e3dc,0,.083,0,.633,.088,.395);
 for(let s of [-1,1]){
   box(g,blue,0,.133,.212*s,.67,.212,.023);
   box(g,blue,.325*s,.111,0,.023,.171,.422);
   for(const i of [-1,1])box(g,blue,.325*s,.21,.153*i,.023,.054,.123);
   for(const y of [.064,.235]){
     round(g,edge,0,y,s*.22,.696,.033,.029,.007);
     round(g,edge,.336*s,y,0,.029,.033,.455,.007);
   }
   round(g,amber,.343*s,.234,0,.021,.029,.188,.007);
   for(let j=-4;j<=4;j++)if(Math.abs(j)>1)box(g,blue,.073*j,.149,.225*s,.017,.16,.014);
   box(g,cream,0,.15,.226*s,.191,.093,.008);
   for(let j=0;j<3;j++)box(g,j===0?amber:edge,0,.176-.025*j,.231*s,j===1?.083:.132,.013,.004);
 }
 for(let j=0;j<46;j++){
   const x=.56*((j*.618)%1-.5),z=.336*((j*.283)%1-.5);
   box(g,j%3?0xf3ffff:0x9fd8e1,x,.133,z,.039,.028,.047,j*.27,j*.48,j*.17);
 }
}
// At a berth, the player's removable crate has a static counterpart.
// Hide it until the delivered load has been sold.
export function dockBox(boat,id){
 berths[id]=boat;
 const [x,y,z]=binMount(id),side=id===5?-1:1;
 const rack=pivot(boat);
 for(let i=0;i<vessels[id][3];i++){
   const g=group(rack,(i===1?-1:1)*side*x,y,side*z,H);
   iceCrate(g);g.scale.setScalar((id>=4?.81:1)/boat.scale.x);
 }
 motion((t,w)=>{
   rack.visible=!!(w?.live&&U.offshore.value&&!(trip.sailing&&trip.boat===id)&&log.cargo?.boat!==id);
 });
}
function fishSlots(g){
 iceCrate(g);
 const rows=[];
 for(let j=0;j<6;j++){
   const row=pivot(g,0,j<3?.182:.261,(j%3-1)*.124,j%2?PI-.032:.044);
   rows.push(names.map((_,i)=>{const f=pivot(row);modelFish(f,i);return f}));
 }
 return (fish,offset=0,size=6)=>{
   rows.forEach((row,j)=>{
     const f=j<size&&fish?.[j+offset];
     for(let i=0;i<row.length;i++){
       const obj=row[i];obj.visible=f?.id===i;
       if(obj.visible)obj.scale.set(.92,.8,i===4||i===3?.66:.82);
     }
   });
 };
}
function fishBin(root){
 const g=pivot(root),extra=pivot(root);
 g.name='Catch crate';extra.name='Second crate';
 const fill=fishSlots(g),fillExtra=fishSlots(extra);
 const start=V(),startQ=g.quaternion.clone(),up=V(0,1,0),turn=startQ.clone();
 function mount(bin,ship,id,side){
   ship.updateWorldMatrix(true,false);
   const sign=id===5?-1:1,[x,y,z]=binMount(id);
   bin.position.set(sign*side*x,y,sign*z).applyMatrix4(ship.matrixWorld);
   ship.getWorldQuaternion(bin.quaternion);
   bin.quaternion.multiply(turn.setFromAxisAngle(up,H));
   bin.scale.setScalar(id>=4?.81:1);
 }
 const look=new T.Euler(0,0,0,'YXZ');
 let previous='',when=0,startSize=1;
 motion((t,w,camera)=>{
   const cargo=log.cargo,stage=trip.carrying?'lift':trip.sailing?'deck':cargo?.stage==='weighing'?'scale':cargo?.stage==='waiting'?'waiting':'';
   g.visible=!!(w?.live&&U.offshore.value&&stage&&(!trip.sailing||support));
   extra.visible=false;
   if(!g.visible){if(w?.live)previous='';return}
   if(previous!==stage){
     start.copy(g.position);startQ.copy(g.quaternion);startSize=g.scale.x;
     when=previous&&stage!=='waiting'?t:t-1;previous=stage;
   }
   const id=cargo?.boat??trip.boat,small=id>=4,k=small?.81:1;
   const size=vessels[id][4],deck=trip.sailing?support:berths[id];
   extra.visible=!small&&!!deck&&(trip.sailing||!!cargo?.pending);
   if(extra.visible){
     mount(extra,deck,id,-1);
     fillExtra(cargo?.pending??cargo?.fish,cargo?.pending?0:size,size);
   }
   if(stage==='deck'||stage==='waiting'){
     mount(g,deck,id,stage==='waiting'?-1:1);
   }else if(stage==='lift'){
     const pace=trip.stride||0;
     look.setFromQuaternion(camera.quaternion,'YXZ');
     const bob=trip.pace*.014;
     g.position.set(bob*sin(pace),-.522+bob*cos(pace*2),-.842).applyQuaternion(camera.quaternion).add(camera.position);
     g.rotation.set(look.x*.73-.084,look.y,bob*sin(pace),'YXZ');
     g.scale.setScalar(k);
   }else{
     g.position.copy(scalePoint);
     scale.getWorldQuaternion(g.quaternion);
     g.scale.setScalar(k);
   }
   const mix=smooth(0,.64,t-when);
   if(mix<1){
     g.position.lerp(start,1-mix);
     g.position.y+=.171*sin(mix*PI);
     g.quaternion.slerp(startQ,1-mix);
     g.scale.setScalar(startSize+(g.scale.x-startSize)*mix);
   }
   fill(cargo?.fish,0,size);
 });
}

export function weigh(p,needle,lot){
 scale=p;
 scale.updateWorldMatrix(true,false);
 scalePoint.set(0,.348,.073).applyMatrix4(scale.matrixWorld);
 const tray=pivot(p,0,.348,.064);
 round(tray,metal(0x56a5aa),0,.037,0,.778,.074,.519,.02);
 box(tray,0xdff7f5,0,.077,0,.735,.016,.473);
 const fish=[];
 for(let j=0;j<3;j++)for(let i=0;i<names.length;i++){
   const f=pivot(tray,0,.137,(j-1)*.148,.06*(j-1));modelFish(f,i);fish.push({f,j,i});
 }
 target(p,[0,.73,0],[1.03,1.51,.88],()=>!catchList().length?'查看收购单':line.loaded?'出售鱼获　¥'+total():log.cargo?'放下鱼箱称重':'放上鱼获称重',unload,2.75);
 motion((t,w)=>{
   const loaded=!!w?.live&&line.loaded;
   lot.visible=!loaded&&!(w?.live&&log.cargo);tray.visible=loaded&&!log.cargo;
   needle.rotation.z=loaded?.416-weight()*TAU/30+.29*wait*wait*sin(wait*20):0;
   if(!tray.visible)return;
   for(const {f,i,j} of fish){
     f.visible=basket[j]?.id===i;
     if(f.visible)f.scale.setScalar(Math.min(1,.76+.22*Math.sqrt(basket[j].kg)));
   }
 });
}

function heldFish(root){
 const grip=pivot(root);
 grip.name='Fish in hand';
 // The painted fish lie with their dorsal fin on -Z, the sculpted ones
 // on +Z. Keep each detailed flank facing the eye, with the back on top.
 const skins=names.map((_,i)=>{const f=pivot(grip,0,0,0,i>=3?PI:0);modelFish(f,i);return f});
 motion((t,w,camera)=>{
   const action=effects.fish;
   grip.visible=!!(w?.live&&action);
   if(!grip.visible)return;
   const {elapsed:s,duration:d,id,kind}=action;
   const u=s/d,raise=smooth(0,Math.min(.44,d*.37),s);
   const bite=kind==='eat'?smooth(.48,.93,u):0;
   const put=kind==='eat'?0:smooth(1-Math.min(.46/d,.3),1,u);
   const curl=sin(s*17)*Math.exp(-s*2.1),bob=.008*sin(s*4.5);
   const x=.034+.24*(1-raise)+.32*put-.16*bite;
   const y=-.079-.59*(1-raise)-.57*put+.041*bite+bob;
   grip.position.set(x,y,-.626-.17*(1-raise)+.514*bite-.07*put)
       .applyQuaternion(camera.quaternion).add(camera.position);
   grip.quaternion.copy(camera.quaternion);
   grip.rotateZ(.085-.31*(1-raise)-.48*put+.105*curl+.052*sin(3.1*s));
   grip.rotateY(-.12+.12*sin(3.7*s)+.21*curl);
   grip.rotateX(1.32+.14*sin(s*4.8));
   grip.scale.setScalar((kind==='show'?1.13:1)*(1-smooth(.83,1,u)*Number(kind==='eat')));
   skins.forEach((g,i)=>{g.visible=i===id});
 });
}
export function fishing(p){
 fishBin(p);heldFish(p);
 const g=pivot(p,...jetty.toArray()),steel=metal(0x53717b),gold=metal(0xe5a843);
 const rest=pivot(g);
 fishingRig(rest);
 motion((t,w)=>{rest.visible=!w?.live||!trip.rod});
 const chest=group(g,-.73,0,-.014,.08);
 round(chest,0x187890,0,.189,0,.748,.356,.434,.044);
 round(chest,0xfff6d8,0,.361,0,.778,.062,.456,.025);
 box(chest,0xc6e8eb,0,.394,0,.684,.009,.369);
 for(let s of [-1,1]){
   box(chest,steel,.25*s,.311,-.226,.062,.102,.024);
   box(chest,gold,.25*s,.312,-.242,.038,.062,.013);
 }

 const display=names.map((_,i)=>{
   const f=pivot(chest,0,.452,0);modelFish(f,i);return f;
 });
 target(g,[0,.481,.109],[.69,1.048,1.117],()=>full()||line.loaded?'鱼获待售 · M 去鱼市':'抛竿钓鱼',reel,2.78);
 const canBuy=()=>!log.upgraded&&log.coin>=1200&&!basket.length;
 target(g,[-.73,.223,0],[.773,.501,.466],()=>canBuy()?'换上海蓝竿　¥1200':'查看鱼箱',()=>{
   if(canBuy()){
     log.upgraded=true;log.coin-=1200;save();return '已换海蓝竿　更容易瞄准鱼群，控线更稳';
   }
   return basket.length?basket.map(f=>names[f.id]+' '+f.kg.toFixed(2)+' kg').join('　')+'　 M 过秤':
     log.upgraded?'海蓝竿已装备　按 Z 拿竿':'鱼箱空着　攒够 ¥1200 可在此换海蓝竿';
 },2.53);
 motion((t,w)=>{
   display.forEach((f,i)=>{f.visible=!!w?.live&&!line.loaded&&basket.at(-1)?.id===i&&line.stage!=='land'});
 });
}
