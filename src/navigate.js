import {boarding,nearby,arrivalText,postWalk,mayCast,outsideDeck,nextSite} from './landings.js';
import {routeNote,sent} from './relay.js';
import {U} from './light.js';
import {life,effects,clockLabel,phaseName,vessels,survival,burn} from './life.js';
import {resetHaul,haulStep,findNets,lampTips,lampPanels,winch} from './tides.js';
import {atBeach,beachWalk,beachCourse,offSand} from './strand.js';
import {seaAtlas} from './atlas.js';
import {journal} from './journal.js';
import {vitalPanel,supplyPanel} from './provisions.js';
import {homePoint} from './homes.js';
import {T,V,PI} from './model.js';
import {towerPoint} from './keeper.js';
import {homeView} from './tour.js';
import {aim} from './interact.js';
import {boats,takeHelm,sail,stopHelm,resetFleet,deckAt,holdTraffic} from './sailing.js';
import {walker,marketWaypoint} from './walk.js';
import {activity,unload,scalePoint,logbook,castActive,reel,status,race,cancelCast,endRace} from './activities.js';
import {trip,log,line,save,binMount,cabinBoat,spots,meter,changeBait,tendPot} from './angling.js';
import {conditions,setWeather,skyNames} from './weather.js';
import {atSea,clearWake} from './offshore.js';
import {launch,steer,canFish,seaChart,seaClear,followFleet,portZ,depthAt,startSurvey,surveyStep,chartZ,limit,aimRod,passedShrine} from './chart.js';

const clamp=T.MathUtils.clamp;
export function navigator(camera,canvas,explore){
 const keys=new Set(),dir=V(),right=V(),velocity=V(),input=V();
 const angles=new T.Euler(0,0,0,'YXZ');
 const ground=walker(camera),island=beachWalk(camera),pierWalk=postWalk(camera);
 const mouse=turnInput();
 let mode='',paused=false,speed=3.5,requesting=false,help=false,quiet=false;
 let inMenu=false,hadLock=false,openedAt=0;
 let helm=null,outside=false,pan=0,tilt=0,range=9;
 const steerHelp='W / S 前进倒船　A / D 转向　R 加速　空格刹停　F5 视角\nTab 海图　1–3、5–7 钓区　4 返港　停稳后 E 离舵\n低头对准仪表盘按 E 开关船首灯　Y 快捷键';
 const seaHelp=steerHelp+'\n大船用 WASD 出入船舱，到舵位按 E 驾驶\n船尾或小船上按 Z 拿竿　Q 换饵　X 取消\n按住 E 或左键蓄力后松开抛竿\n红漂下沉按 E 提竿　按住收线，松开卸力\n鱼冲刺时松开 E　A / D 向反方向压竿\nZ 收竿　靠岸后 H 搬箱，再按 H 上岸\nB 蟹笼　J 手记　C 回正　I 背包与鲜鱼\nK 拍摄　O 观察册　Y 船首灯或手电筒\nL 搜索失落渔网　靠近停稳后按住 L 回收\n5 月牙沙洲　靠近栈桥离舵后 H 登岛或回船\n8 值班便导航　靠近黄梯停稳、离舵，按 H 登临';
 const deckHelp='WASD 探索　R 疾跑　空格跳跃\nE 开关舱门、操作仪器或整理器材\nTab 海图可查看灯船值班便进度\nK 拍照　Y 手电筒　I 背包　J 手记\nZ 在平台边缘拿竿　E 抛竿或收线\n船边黄梯 H 回船　8 下一站　4 返港';
 const beachHelp='月牙沙洲　WASD 移动　R 疾跑　空格跳跃\n对准海玻璃按 E 拾取　K 拍照　O 观察册　Y 开灯\n海滩或栈桥按 Z 拿竿，按住 E 蓄力后松开\n红漂下沉按 E 提竿　收线时留意张力\n收竿后按 I，在鱼箱里取出鲜鱼\n对准伞后的红色炭炉按 E 烤鱼\n栈桥靠船的一端按 H 回船　掌舵后按 4 返港';
 let moored=null,seaPan=0,seaTilt=0,seaOutside=false,seaRange=10.8;
 let checkpoint=0,walkOff=0,saveIn=8;
 const atWheel=()=>!cabinBoat()||trip.deckZ<.39;
 const byBox=()=>{
   const [x,,z]=binMount(trip.boat);
   return !cabinBoat()||trip.deckZ>.91&&Math.hypot(trip.deckX-x,trip.deckZ-z)<1.64;
 };
 const ship=()=>helm||{x:trip.z-portZ,z:-trip.x,yaw:trip.yaw-PI/2};
 let berth;
 function pier(){
   const {x,z,yaw}=trip;
   if(trip.travelling||Math.hypot(x,z-portZ)>22)return false;
   if(!berth||berth.x!==x||berth.z!==z||berth.yaw!==yaw){
     berth={x,z,yaw,ok:ground.ashore(ship(),true)};
   }
   return berth.ok;
 }
 function stow(){
   cancelCast();
   if(!trip.rod)return;
   trip.rod=false;trip.pose=null;stop();
   if(!trip.sailing){trip.waters=0;trip.clear=false}
   outside=seaOutside=false;
 }
 function shoreAim(){
   trip.waters=trip.outpost?.id===1?8:0;
   const p=camera.position;
   aimRod(-p.z,p.y,p.x+portZ,angles.y+PI/2,-1,false,trip.outpost?outsideDeck:trip.beach?offSand:null);
   if(trip.outpost&&!mayCast(camera))trip.clear=false;
 }
 function equip(){
   if(trip.survey||trip.lift||trip.sailing&&trip.travelling){
     say(trip.survey?'先按 T 结束巡检':'停稳并收好蟹笼后再拿竿',1900);return false;
   }
   if(trip.driving){
     if(cabinBoat()){say('按 E 离开驾驶位，再走到船尾拿竿');return false}
     helmMode(false);
   }
   if(trip.sailing&&!trip.ashore&&cabinBoat()&&trip.deckZ<1.8){say('走到后甲板再按 Z 拿竿');return false}
   if(trip.outpost&&!mayCast(camera)){say('走到甲板边缘，朝开阔海面拿竿');return false}
   trip.rod=true;book.hidden=true;help=false;
   stop();endRace();
   if(trip.sailing&&!trip.ashore){
     outside=seaOutside=false;
     if(cabinBoat()&&Math.cos(pan)>.38)pan=PI;
     seaTilt=tilt=-.066;
     if(helm)drive(0);else atSea(camera,0,seaPan,seaTilt,false,seaRange);
   }else{
     angles.x=clamp(angles.x,-.54,-.21);look(0,0);shoreAim();
   }
   say('面向水面　按住 E 或左键蓄力　Z 收竿',2100);
   return true;
 }
 function clearFleet(){
   resetHaul();
   trip.fleet=trip.driving=false;trip.spot=trip.waters=0;trip.travelling=false;trip.lift=0;cancelCast();chart();
 }
 function leaveBoat(){
   if(!helm)return;
   stopHelm(helm);helm=null;stop();endRace();clearFleet();
 }
 function board(id,restore=null){
   if(id===5){embark(true);return}
   stow();clearWake();trip.selected=restore?4:1;
   if(!restore)atlas.depart();else trip.landingRoute=0;
   stop();helm=takeHelm(id);outside=false;pan=0;tilt=-.11;help=false;
   if(restore)Object.assign(helm,{x:restore.z-portZ,z:-restore.x,yaw:restore.yaw-PI/2,speed:0,bank:0});
   const x=camera.position.x-helm.x,z=camera.position.z-helm.z;
   // Land just inside the gunwale, at the longitudinal position of the jump.
   const aft=(x*Math.sin(helm.yaw)+z*Math.cos(helm.yaw))/boats[id].scale.x;
   Object.assign(trip,{boat:id,driving:false,carrying:false,deckX:0,
     deckZ:id===4?.49:id===0?2.42:restore?.15:clamp(aft,1.32,2.6)});
   line.loaded=false;
   drive(0);
   say(restore?'已回到上次的船位　按 E 继续返港':cabinBoat()?'已落在后甲板　按 W 穿过舱门，到舵前按 E 驾驶':'已站上船　E 驾驶　Z 拿竿　鼠标自由环视',3100);
 }
 function helmMode(next){
   if(trip.travelling||trip.lift){say('按住空格刹停，等船停稳再离舵');return}
   if(next&&!atWheel()){say('穿过中间的舱门，到舵前按 E');return}
   stop();endRace();outside=seaOutside=false;centerSea();pan=tilt=0;
   trip.driving=next;
   if(cabinBoat()){
     trip.deckX=0;trip.deckZ=.094;
   }
   if(next)say(steerHelp,3100);
   else say(cabinBoat()?'已离舵　按住 S 退到船尾，按 Z 拿竿':'已离舵　自由环视　Z 拿竿　E 再次驾驶',2200);
 }
 function moveDeck(dt){
   if(!cabinBoat()||trip.driving||castActive()||trip.carrying)return;
   const f=held('KeyW')-held('KeyS'),r=held('KeyD')-held('KeyA');
   const step=dt*(held('KeyR')?2.14:1.36)/Math.max(1,Math.hypot(f,r));
   const x=trip.deckX+step*(r*Math.cos(pan)-f*Math.sin(pan));
   const z=trip.deckZ-step*(f*Math.cos(pan)+r*Math.sin(pan));
   // The open sliding door is centred on local z=.59. Keep the roof
   // posts, cabin bulkhead and the starboard box out of the eye path.
   const width=trip.deckZ<.35?.48:trip.deckZ<.88?.171:.782;
   trip.deckX=clamp(x,-width,width);
   const side=Math.abs(trip.deckX);
   if(side>.29&&Math.min(z,trip.deckZ)<.87&&Math.max(z,trip.deckZ)>.36)return;
   trip.deckZ=clamp(z,trip.rod?1.82:-.23,2.78);
   if(trip.deckZ<.87&&trip.deckZ>.36)trip.deckX=clamp(trip.deckX,-.17,.17);
   if(trip.deckZ>.91&&trip.deckZ<1.88)trip.deckX=clamp(trip.deckX,-.23,.23);
 }
 function deckHud(){
   if(trip.driving||trip.rod)return;
   const large=cabinBoat(),box=!!log.cargo?.fish.length;
   trip.deckTitle=trip.carrying?'H 搬箱上岸　E 放回':atWheel()?'E 开始驾驶':trip.deckZ>=1.8?'Z 在船尾钓鱼':'WASD 进入船舱';
   trip.deckHint=trip.carrying?'上岸后沿指引步行到鱼市台秤':
     box&&pier()?(byBox()?'I 取鲜鱼　H 抬箱，再按 H 上岸':'走到后甲板，在蓝色鱼箱旁按 H'):
     large?(atWheel()?'S 退到船尾　Z 拿竿': 'WASD 走动　进舱按 E 驾驶'):'自由环视　Z 拿竿　B 蟹笼';
   if(!box&&pier())trip.deckHint+='　H 上岸';
   if(box&&!pier())trip.deckHint+='　I 取鲜鱼';
   const post=boarding();
   if(post)trip.deckHint='H 登上'+post.name+'　Tab 查看值班便';
   else if(atBeach())trip.deckHint='H 登上月牙沙洲　炭炉烤鱼 · 寻找海玻璃';
 }
 function drive(dt){
   const s=helm,fixed=!trip.driving||trip.lift>0;
   moveDeck(dt);
   const rudder=fixed?0:held('KeyA')-held('KeyD');
   sail(s,fixed?0:held('KeyW')-held('KeyS'),rudder,dt,seaClear,held('KeyR'),fixed||held('Space'));
   followFleet(s,rudder);
   const yaw=s.yaw+pan,g=boats[s.id],small=s.id===4;
   if(outside){
     const stern=trip.rod&&!small;
     const pitch=clamp((stern?.345:.463)-tilt,.17,1.38),d=range*(small?.75:stern?1.13:1);
     const at=V(s.x,small?.58:1.44,s.z);
     // Look across the transom so both the angler and the float fit in frame.
     const view=stern?yaw+1.06-(cabinBoat()?PI:0):yaw;
     if(stern)at.add(V(2.48*Math.sin(s.yaw),-.38,2.48*Math.cos(s.yaw)));
     const eye=at.clone().add(V(Math.sin(view)*Math.cos(pitch),Math.sin(pitch),Math.cos(view)*Math.cos(pitch)).multiplyScalar(d));
     face(eye,at);
   }else{
     const eye=small?V(0,1.43,1.23):s.id===0?V(-.18,2.09,1.33):V(-.259,2.073,.103);
     eye.multiplyScalar(g.scale.x).applyAxisAngle(V(0,1,0),s.yaw);
     camera.position.set(s.x+eye.x,eye.y+.54*g.position.y,s.z+eye.z);
     angles.set(clamp(tilt-.214,-1.42,1.42),yaw,0,'YXZ');camera.quaternion.setFromEuler(angles);
   }
   atSea(camera,dt,pan,tilt,outside,range,s,g.scale.x);
   prompt.textContent='';action=null;
   notice.hidden=!help&&performance.now()>noticeUntil;
 }
 let noticeUntil=0,action=null;
 const hud=document.createElement('div');
 hud.id='explore';hud.hidden=true;
 const prompt=document.createElement('span'),notice=document.createElement('span');
 const task=document.createElement('div'),book=document.createElement('div');
 task.id='task';book.id='book';book.hidden=true;
 hud.append(prompt,task,book);
 const updateMeter=meter(hud),chart=seaChart(hud);
 const vitals=vitalPanel(hud);
 const atlas=seaAtlas(message=>{play();if(message)say(message,2600)});
 const photos=journal(camera,canvas,hud,visit=>{play();if(visit)go(14)});
 hud.append(notice);document.body.append(hud);
 const capture=document.createElement('div');
 capture.id='capture';capture.hidden=true;
 capture.setAttribute('role','status');document.body.append(capture);
 let failed=false;
 const locked=()=>document.pointerLockElement===canvas;
 const live=()=>mode&&!paused&&!inMenu;
 const shade=document.createElement('div');
 shade.id='rest';shade.hidden=true;shade.innerHTML='<b></b><span></span>';
 document.body.append(shade);
 let rest=null;
 function sleep(){
   if(life.minutes>=360&&life.minutes<1110)return '天还亮着　18:30 后可以入睡';
   stop();effects.fish=null;help=false;book.hidden=true;
   rest={time:0,from:life.minutes};
   shade.classList.remove('dawn');shade.hidden=false;shade.style.opacity=0;
   hud.hidden=true;
 }
 function wake(){
   if(!rest)return;
   rest=null;shade.hidden=true;stop();sync();save();
   say('清晨 06:00　'+(life.locked?'时间仍已锁定':'天亮了'),2600);
 }
 function restStep(dt){
   const t=rest.time+=dt;
   const ease=x=>clamp(x,0,1)**2*(3-2*clamp(x,0,1));
   const k=ease((t-.48)/1.07);
   shade.style.opacity=ease(t/.54)*(1-ease((t-1.66)/.83));
   const until=(rest.from<360?360:1800)-rest.from;
   const label=clockLabel(Math.floor(rest.from+until*k)%1440);
   shade.firstChild.textContent=label;
   shade.lastChild.textContent=t<1.32?'汐见港　·　夜深了':'汐见港　·　清晨';
   shade.classList.toggle('dawn',t>=1.32);
   if(t>=.92&&!rest.dawn){
     rest.dawn=true;life.minutes=360;save();
   }
   if(t>=2.49)wake();
 }
 function interruptRest(){
   if(!rest)return;
   life.minutes=360;wake();
 }
 const menu=document.createElement('div');
 menu.id='pause';menu.hidden=true;menu.setAttribute('role','dialog');
 menu.setAttribute('aria-modal','true');menu.setAttribute('aria-labelledby','pauseTitle');
 menu.innerHTML=`<article>
 <svg aria-hidden="true" viewBox="0 0 96 48" shape-rendering="crispEdges">
 <path fill="#fff2b9" d="M43 15 14 8v14l29-4zm10 0L82 8v14l-29-4z"/>
 <path fill="#122f46" d="M47 0h2v5h4v3h4v3h2v3h-3v6h3v3h-3v8h2v8h6v4H32v-4h6v-8h2v-8h-3v-3h3v-6h-3v-3h2V8h4V5h4z"/>
 <path fill="#f7694b" d="M41 10h4V7h6v3h4v2H41zM39 20h18v2H39zM42 28h12v5H42z"/>
 <path fill="#fff3cb" d="M42 23h12v5H42zm-2 10h16v6H40z"/>
 <path fill="#ffca4b" d="M43 14h4v5h-4zm6 0h4v5h-4z"/>
 <path fill="#2eb7b6" d="M9 39h18v3H9zm60 0h18v3H69zM20 44h56v3H20z"/>
 <path fill="#bbfff2" d="M0 44h13v2H0zm83 0h13v2H83zM24 35h9v2h-9zm39 0h9v2h-9z"/>
 </svg>
 <h1 id="pauseTitle">游戏暂停</h1><small></small>
 <div class="forecast">
   <label>天气 <select id="sky" aria-label="天气">${skyNames.map(s=>'<option>'+s+'</option>').join('')}</select></label>
   <label><input type="checkbox" id="skyLock"> 锁定天气</label>
 </div>
 <div class="forecast solar">
   <label for="sunTime">时间 <output id="sunRead"></output></label>
   <label><input type="checkbox" id="timeLock"> 锁定时间</label>
   <input type="range" min="0" max="1439" step="1" id="sunTime" aria-label="一天中的时间">
   <div><button data-hour="6">日出</button><button data-hour="12">正午</button><button data-hour="18">日落</button><button data-hour="23">夜晚</button></div>
 </div>
 <aside hidden></aside>
 <nav><button>继续游戏</button><button></button><button>操作说明</button><button>返回观察模式</button></nav>
 </article>`;
 document.body.append(menu);
 const [resume,switcher,guide,exit]=menu.querySelectorAll('nav button'),tips=menu.querySelector('aside');
 const sky=menu.querySelector('#sky'),skyLock=menu.querySelector('#skyLock');
 const timeLock=menu.querySelector('#timeLock'),slider=menu.querySelector('#sunTime'),timeRead=menu.querySelector('#sunRead');
 const supplies=supplyPanel(msg=>{
   play();
   if(msg)say(msg,2750);
 });
 function openAtlas(){
   if(!live())return;
   if(castActive()||trip.survey||trip.lift){say('结束抛竿、巡检或提笼后可规划航线');return}
   if(!trip.sailing&&log.cargo){unloadHelp();return}
   help=false;book.hidden=true;inMenu=true;openedAt=performance.now();
   release();photos.putAway();atlas.open();sync();
 }
 function openJournal(board=false){
   if(!live())return;
   if(castActive()||trip.survey){say('先结束当前抛竿或巡检');return}
   if(trip.rod)stow();
   help=false;book.hidden=true;inMenu=true;openedAt=performance.now();
   release();photos.open(board);sync();
 }
 function cameraMode(){
   if(photos.active){photos.putAway();stop();return}
   if(castActive()||trip.survey||trip.lift||trip.carrying){say('先收好手上的物品，结束巡检后再拍摄');return}
   if(trip.sailing&&trip.travelling){say('请先按空格刹停，再按 K 拍摄');return}
   stow();stop();effects.fish=null;book.hidden=true;help=false;noticeUntil=0;quiet=false;
   photos.enter();sync();
 }
 function openSupplies(place,tab=0){
   if(!live())return;
   if(castActive()){say('先收竿，等这一竿结束再打开背包');return}
   if(trip.survey){say('按 T 结束巡检后可使用背包');return}
   if(trip.rod)stow();
   if(!trip.driving)outside=seaOutside=false;
   help=false;book.hidden=true;inMenu=true;openedAt=performance.now();
   release();photos.putAway();supplies.open(place,tab);sync();
 }
 function clockSettings(){
   slider.value=Math.floor(life.minutes);timeLock.checked=life.locked;
   timeRead.textContent=clockLabel()+' '+phaseName();
   slider.setAttribute('aria-valuetext',timeRead.textContent);
 }
 slider.oninput=()=>{life.minutes=+slider.value;clockSettings()};
 slider.onchange=save;
 timeLock.onchange=()=>{life.locked=timeLock.checked;save()};
 for(const b of menu.querySelectorAll('[data-hour]'))b.onclick=()=>{
   life.minutes=+b.dataset.hour*60;clockSettings();save();
 };
 function describe(){
   const area=trip.sailing?spots[trip.area]:'汐见港';
   const state=trip.outpost?trip.outpost.name:trip.beach?'沙洲步行':trip.carrying?'搬运鱼箱':trip.rod?'钓鱼':trip.sailing?(trip.driving?'驾驶':'甲板'):mode==='fly'?'自由飞行':'步行探索';
   menu.querySelector('small').textContent=area+'　·　'+state+'　·　'+conditions.name;
 }
 sky.onchange=skyLock.onchange=()=>{setWeather(sky.value,skyLock.checked);describe()};
 function sync(){
   menu.hidden=!inMenu||paused||supplies.visible||photos.visible||atlas.visible;
   hud.hidden=!live()||quiet;
   // Don't hide a free OS pointer. An unlocked cursor can leave the tab.
   canvas.classList.toggle('roaming',!!live()&&locked());
   canvas.classList.toggle('awaiting',!!live()&&!locked());
   capture.hidden=!live()||locked();
   capture.textContent=failed?'未锁定鼠标 · 单击重试，或用 Edge / Chrome 打开':'单击画面锁定鼠标　·　Esc 释放';
 }
 function openMenu(){
   if(!live())return;
   interruptRest();
   inMenu=true;openedAt=performance.now();release();sync();
   sky.value=conditions.name;skyLock.checked=conditions.locked;clockSettings();describe();save();
   switcher.disabled=!!log.cargo;
   switcher.textContent=log.cargo?'交货后可飞行':mode==='walk'?'切换飞行':'切换步行';
   tips.hidden=true;guide.textContent='操作说明';
   resume.focus({preventScroll:true});
 }
 function dismiss(){
   supplies.hide();photos.hide();atlas.hide();inMenu=false;sync();
   if(!help)noticeUntil=0;
 }
 function play(){
   dismiss();lock();
 }
 function escape(){
   if(!inMenu)openMenu();
   else if(supplies.visible||photos.visible||atlas.visible)play();
   else if(!tips.hidden)guide.click();
   else if(performance.now()-openedAt>130)play();
 }
 resume.onclick=play;
 switcher.onclick=()=>{dismiss();explore(mode==='fly'?'walk':'fly',true)};
 exit.onclick=()=>explore('');
 guide.onclick=()=>{
   tips.hidden=!tips.hidden;
   guide.textContent=tips.hidden?'操作说明':'收起说明';
   tips.textContent=(trip.outpost?deckHelp:trip.beach?beachHelp:trip.sailing?seaHelp+(helm?'\nT　浮标巡航　　0　空船复位':'\nT　外海巡检　　N　离开空艇　　0　空艇复位'):
     'WASD　移动　　R　加速　　E　互动\n'+(mode==='fly'?'空格　上升　　Shift　下降　　滚轮　调速':'空格　跳跃　　9　登船点　　0　复位船队')+
     '\n1–3　民居　　4　灯塔　　5　码头\n6　售货机　　7　山阶　　8　候船室\nZ　钓竿　P　岸钓　N　出海　M　鱼市　J　手记\nI　背包与鲜鱼　U　货车　B　鱼饵柜　2　厨房\nTab　航海图　K　拍摄　O　观察册　Y　开灯')+
     '\n鼠标　环视　　V　隐藏提示　　Esc　暂停';
 };
 const instructions=()=> trip.beach?beachHelp:trip.sailing?seaHelp:(mode==='fly'?'飞行   WASD 移动   R 加速   空格上升   Shift 下降   滚轮调速':'步行   WASD 移动   R 疾跑   空格跳跃   9 登船点')+
    '   鼠标转向\n'+
    'Z 拿竿   P 岸钓   N 出海   M 鱼市   J 手记   E 互动   Esc 暂停   V 隐藏提示   ? 帮助\nI 背包与鲜鱼   6 饮料   B 鱼饵   U 补给   2 厨房   Tab 海图   K 拍摄   O 观察册   Y 开灯'+
    (help?'\n1–3 民居   4 灯塔   5 码头   6 售货机   7 山阶   8 候船室':'');
 function say(msg,ms=2400){
   noticeUntil=performance.now()+ms;
   notice.textContent=msg;
 }
 function showHelp(){say(instructions(),5200)}
 function stop(){
   keys.clear();velocity.set(0,0,0);mouse.reset();
 }
 function release(){
   stop();hadLock=false;requesting=false;
   if(locked())document.exitPointerLock();
 }
 function lockFailed(){
   if(!requesting||locked())return;
   requesting=false;failed=true;sync();
 }
 function lock(){
   if(!live()||locked()||requesting)return;
   requesting=true;
   if(!canvas.requestPointerLock){lockFailed();return}
   try{
     canvas.focus({preventScroll:true});
     canvas.requestPointerLock()?.catch(lockFailed);
   }catch{lockFailed()}
 }
 document.addEventListener('pointerlockchange',()=>{
   requesting=false;
   if(!live()){if(locked())document.exitPointerLock();return}
   if(!locked()){if(hadLock)openMenu();else sync();return}
   hadLock=true;failed=false;sync();
 });
 document.addEventListener('pointerlockerror',lockFailed);
 window.addEventListener('blur',openMenu);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)openMenu()});
 function look(dx,dy){
   dx*=photos.ratio;dy*=photos.ratio;
   if((!trip.sailing||trip.ashore)&&trip.rod&&castActive())return;
   if(trip.active&&!trip.ashore){
     seaPan-=dx*.00225;seaTilt=clamp(seaTilt-dy*.00225,-1.24,1.7);
     return;
   }
   if(helm&&!trip.ashore){pan-=dx*.0026;tilt=clamp(tilt-dy*.0026,-1.29,1.52);return}
   angles.y-=dx*.00225;
   angles.x=clamp(angles.x-dy*.00225,-PI*.495,PI*.495);
   camera.quaternion.setFromEuler(angles);
 }
 function face(eye,at){
   camera.position.copy(eye);camera.lookAt(at);
   angles.setFromQuaternion(camera.quaternion,'YXZ');angles.z=0;look(0,0);
 }
 function centerSea(){
   mouse.reset();seaPan=seaTilt=0;
 }
 function embark(jumped=false){
   const fishing=trip.rod,berth=trip.parked;
   trip.parked=null;
   stow();
   if(!trip.active){
     if(helm)leaveBoat();
     moored={eye:camera.position.clone(),q:camera.quaternion.clone(),fishing,jumped};
     if(jumped&&berth?.landing)moored.eye.set(berth.landing[0],2.89,berth.landing[1]);
     holdTraffic();
   }
   stop();endRace();cancelCast();help=false;book.hidden=true;
   launch();clearWake();centerSea();seaOutside=false;atlas.depart();
   if(berth)Object.assign(trip,{x:berth.x,z:berth.z,yaw:berth.yaw});
   Object.assign(trip,{boat:5,driving:false,carrying:false,deckZ:.91,deckX:0,travelling:false});
   line.loaded=false;
   say('已站上钓艇　E 驾驶　Z 钓鱼　鼠标自由环视',2600);
 }
 function dock(){
   trip.beach=false;trip.outpost=null;trip.landingRoute=0;
   stow();
   if(!trip.active)return;
   resetHaul();cancelCast();stop();trip.active=trip.driving=false;trip.survey=null;trip.spot=trip.waters=0;trip.travelling=false;trip.lift=0;help=false;chart();
   camera.position.copy(moored.eye);camera.quaternion.copy(moored.q);
   angles.setFromQuaternion(moored.q,'YXZ');
   if(moored.jumped&&mode==='walk')ground.place();
   moored=null;
 }
 function go(i){
   photos.putAway();
   if(log.cargo){unloadHelp();return}
   if(i===12){embark();return}
   dock();
   leaveBoat();stop();cancelCast();help=false;
   if(i<4)face(...homeView(i-1,false,camera.aspect));
   else if(i===4){
     if(mode==='fly')face(towerPoint(-.014,1.96,.74),towerPoint(-.063,1.546,-.58));
     else face(V(1.24,2.89,-9.78),V(4.94,3.05,-9.78));
   }
   else if(i===13){face(V(-18.84,2.89,4.62),V(-21.21,2.25,4.86));say('补给车　E 采购、加油或接灯船值班便',2700)}
   else if(i===10)face(V(.18,2.89,-10.25),V(.18,1.87,-8.574));
   else if(i===11){face(V(-10.966,2.89,-.174),V(-12.455,2.255,-.579));say('对准台秤按 E 过秤　再按一次出售',3500)}
   else if(i===6)face(V(-7.924,2.924,4.221),V(-10.04,2.505,4.221));
   else if(i===7)face(V(-9.374,2.89,-4.579),V(-9.374,5.196,-9.193));
   else if(i===9)face(V(-6.82,2.89,4.37),V(-4.43,1.04,4.37));
   else if(i===16)face(V(-9.786,2.89,1.418),V(-11.647,2.326,1.423));
   else if(i===15)face(V(-6.646,2.89,9.845),V(-6.779,1.596,8.795));
   else if(i===14)face(V(-9.116,2.89,9.933),V(-10.688,3.023,9.945));
   else if(i===8)face(V(-9.181,2.89,7.914),V(-10.811,2.723,7.914));
   else face(V(-7.5,3.56,5.7),V(-8.2,2.68,-6.2));
   if(mode==='walk'){
     ground.place(i);
     if(i===9&&!help)say('按住 W 再按空格跳上船   走进船舱按 E 驾驶   0 复位',4800);
     if(i<4)face(camera.position,homePoint(i-1,...[[.13,.771,-.561],[-.887,1.034,-.725],[-.94,.593,-.422]][i-1]));
   }
   if(i===16)say('鱼市 · 鱼饵柜　E 购买　I 查看余量　Q 切换',2500);
   if(i===15)say('等港猫趴下来，对准它按 E 轻抚',2200);
   if(i===14)say('候船室摄影栏　E 查看委托与投稿　K 举起相机',2900);
   if(i===8)say('门边是摄影栏　K 拍照　O 观察册',2400);
   if(i===3)say('卧室　夜里对准床铺按 E 睡到清晨',2500);
   if(i===2)say('炉灶烹饪　红壶烧水　水槽接水喝',2700);
   if(i===10){equip();say('灯塔堤　E 抛竿　Q 换饵　Z 收竿后可操作鱼箱',3500)}
 }
 function enter(next,gesture,resume,wide){
   photos.putAway();
   dock();
   const initial=!mode;
   if(helm)leaveBoat();
   stop();mode=next;paused=false;help=false;
   gesture=gesture||window.navigator.userActivation?.isActive;
   failed=!canvas.requestPointerLock;
   sync();
   camera.fov=67;camera.updateProjectionMatrix();
   if(log.cargo){resumeCargo();if(gesture)lock();return}
   if(initial&&!resume&&camera.position.length()>32&&!(wide&&next==='fly'))go(5);
   else face(camera.position,camera.position.clone().add(camera.getWorldDirection(dir)));
   if(next==='walk'){
     const p=camera.position,id=deckAt(p.x,p.z);
     if(id>=0&&p.y<4.8&&p.y>.35){board(id);if(gesture)lock();return}
     if(!ground.place())go(5);
   }
   showHelp();
   if(gesture)lock();
 }
 function leave(){
   interruptRest();save();supplies.hide();photos.hide();atlas.hide();photos.putAway();effects.fish=null;
   dock();
   cancelCast();endRace();book.hidden=true;
   leaveBoat();trip.carrying=false;
   mode='';paused=false;inMenu=false;release();sync();
 }
 function pause(v){
   document.body.classList.toggle('exporting',v);
   paused=v;sync();
   if(v)release();
   else if(live())showHelp();
 }
 function unloadHelp(){
   if(log.cargo?.stage==='waiting'){say('回到卸货点按 H 抬起第二箱');return}
   say(trip.sailing?(trip.carrying?'按 H 搬箱上岸':'船上有渔获　按 4 导航，驶回港口靠堤停稳后按 E 离舵'):line.loaded?'在台秤前按 E 出售':'请步行把鱼箱搬到鱼市台秤',2350);
 }
 function landing(){
   if(trip.survey||trip.rod||trip.lift){say('先结束巡检、收竿或提完蟹笼');return}
   if(trip.driving){say('空格停稳后按 E 离舵');return}
   if(trip.ashore){
     if(trip.outpost?!pierWalk.mooring():!island.mooring()){say(trip.outpost?'走到黄色登船梯旁，再按 H 回船':'先沿栈桥走到靠船的一端，再按 H 返回甲板');return}
     const back=trip.outpost;
     stop();trip.beach=false;trip.outpost=null;centerSea();pan=tilt=0;trip.deckX=0;trip.deckZ=cabinBoat()?2.399:trip.boat===4?.49:.91;
     if(back){
       if(trip.landingRoute===back.id)trip.landingRoute=log.relay&&!sent(8)?nextSite().id:0;
       if(sent(8)&&back.id===3)trip.selected=4;
       save();say((cabinBoat()?'W 进舱　':'')+'E 掌舵　'+(log.relay&&!sent(8)?routeNote():'4 返航'),2900);return;
     }
     save();say(cabinBoat()?'已回甲板　W 走进船舱　E 掌舵':'已回到船上　E 掌舵　4 返航');return;
   }
   const post=boarding();
   if(post&&!trip.travelling){
     stop();help=false;endRace();outside=seaOutside=false;book.hidden=true;
     trip.switchFocus=false;pierWalk.arrive(post,face);
     say(post.name+'　E 开门和操作设备　黄梯旁 H 回船',3100);return;
   }
   if(nearby(14)){say(arrivalText()||'靠近黄梯，刹停后按 H 登临',2300);return}
   if(atBeach()&&!trip.travelling){
     stop();help=false;endRace();outside=seaOutside=false;book.hidden=true;
     island.arrive(face);save();say('月牙沙洲　E 拾海玻璃或用炭炉　Z 钓鱼　栈桥尽头 H 回船',4500);return;
   }
   if(trip.spot===5){say('靠近两盏灯之间的栈桥，刹停离舵后按 H 登岛');return}
   if(!pier()){say('请驶回汐见港，靠近码头或灯塔长堤再上岸　4 导航');return}
   if(log.cargo&&!log.cargo.fish.length){
     log.cargo=null;save();
   }
   if(log.cargo&&!trip.carrying){
     if(walkOff>0)return;
     if(!byBox()){say('请到后甲板的蓝色鱼箱旁');return}
     stop();outside=seaOutside=false;
     trip.carrying=true;walkOff=.64;trip.pace=0;
     say('已抬箱　按 H 上岸，或按 E 放回船上',2300);
     return;
   }
   if(walkOff>0)return;
   const s=ship();
   if(!ground.ashore(s))return;
   const eye=camera.position.clone();
   if(trip.active){
     moored.jumped=false;
     trip.parked={x:trip.x,z:trip.z,yaw:trip.yaw,landing:[eye.x,eye.z]};
   }
   dock();leaveBoat();mode='walk';stop();
   if(log.cargo){
     const c=log.cargo;
     c.stage='carrying';c.landing=[eye.x,eye.z];
     const size=vessels[c.boat][4];
     if(c.fish.length>size)c.pending=c.fish.splice(size);
     save();
     face(eye,marketWay(eye));say('按上方指引步行至鱼市　对准台秤按 E 放箱',3200);
   }else{face(eye,V(s.x,1.12,s.z));say('已上岸')}
 }
 function fetchBox(){
   const c=log.cargo,p=camera.position;
   if(Math.hypot(p.x-c.landing[0],p.z-c.landing[1])>1.58){say('沿上方的指引回到卸货点再取箱');return}
   stop();c.stage='carrying';c.second=true;trip.carrying=true;save();
   face(p,marketWay(p));say('第二箱已抬起　继续送往鱼市',1850);
 }
 function marketWay(p){
   if(log.cargo?.stage==='waiting'){
     const [x,z]=log.cargo.landing;
     return marketWaypoint(p,log.cargo.landing)||V(x,2.27,z);
   }
   if(Math.hypot(p.x-scalePoint.x,p.z-scalePoint.z)>2.42){
     const next=marketWaypoint(p);
     if(next)return next;
   }
   return scalePoint.clone().add(V(0,.37,0));
 }
 function marketGuide(){
   const p=camera.position,to=marketWay(p);
   const waiting=log.cargo.stage==='waiting';
   const [x,z]=waiting?log.cargo.landing:[scalePoint.x,scalePoint.z];
   const d=Math.hypot(p.x-x,p.z-z);
   const a=Math.atan2(p.x-to.x,p.z-to.z)-angles.y;
   const deg=Math.atan2(Math.sin(a),Math.cos(a))*180/PI;
   const bearing=Math.abs(deg)<11?'直行':(deg>0?'左转 ':'右转 ')+Math.round(Math.abs(deg))+'°';
   if(waiting)return '第二箱 · 卸货点　'+d.toFixed(1)+' m　'+(d<1.58?'H 抬箱':bearing);
   return '鱼市台秤　'+d.toFixed(1)+' m　'+(d<2.42?'对准台秤按 E '+(line.loaded?'出售':'放下鱼箱'):bearing);
 }
 function resumeCargo(){
   const c=log.cargo;
   mode='walk';trip.carrying=c.stage==='carrying';
   if(c.stage==='aboard'){
     if(c.boat===5){
       embark();
       Object.assign(trip,{x:c.x,z:c.z,yaw:c.yaw,selected:4});
       say('已回到上次的船位　按 E 继续返港');
     }else board(c.boat,c);
   }else{
     if(c.boat===5)trip.parked={x:c.x,z:c.z,yaw:c.yaw,landing:c.landing};
     else Object.assign(takeHelm(c.boat),{x:c.z-portZ,z:-c.x,yaw:c.yaw-PI/2,speed:0,bank:0});
     const [x,z]=trip.carrying&&Array.isArray(c.landing)&&c.landing.length===2&&c.landing.every(Number.isFinite)?c.landing:[-10.966,-.174];
     camera.position.set(x,2.89,z);ground.place();
     face(camera.position,marketWay(camera.position));unloadHelp();
   }
 }
 function use(){
   if(rest)return;
   if(photos.active){photos.shutter();return}
   if(onSwitch()){toggleLamp();return}
   if(trip.survey){say('按 T 结束巡检后可钓鱼或上岸',1450);return}
   if(trip.rod){castRod();return}
   if(trip.sailing&&!trip.ashore){
     if(trip.carrying){trip.carrying=false;walkOff=.64;say('已将鱼箱放回甲板');return}
     if(!trip.driving&&!atWheel()&&log.cargo&&byBox()&&pier()){landing();return}
     helmMode(!trip.driving);return;
   }
   if(log.cargo?.stage==='waiting'){fetchBox();return}
   const hit=aim(camera);
   if(!trip.ashore&&log.cargo&&hit?.activate!==unload){unloadHelp();return}
   if(!hit)return;
   if(hit.activate===reel){if(equip())castRod();return}
   const msg=hit.activate({camera,mode,face,ground,stop,openSupplies,openJournal,openAtlas,sleep});
   if(msg){help=false;say(msg,3000)}
 }
 function castRod(){
   if(!castActive()){
     if(!trip.sailing||trip.ashore)shoreAim();
     const blocked=canFish();
     if(blocked){say(blocked,2300);return}
     velocity.set(0,0,0);
   }
   help=false;book.hidden=true;noticeUntil=0;
   const msg=reel();if(msg)say(msg,2600);
 }
 canvas.tabIndex=-1;
 canvas.addEventListener('pointerdown',e=>{
   if(!live()||e.pointerType!=='mouse')return;
   if(!locked()){lock();return}
   if(e.button===0){keys.add('Mouse0');use()}
 });
 for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{
   if(!e.button||name==='pointercancel')keys.delete('Mouse0');
 });
 // Relative motion has no screen or viewport boundary. Never switch back
 // to absolute cursor coordinates on pointerleave or mouseout.
 document.addEventListener('pointermove',e=>{
   if(!live()||(!locked()&&(requesting||!failed))||e.pointerType!=='mouse')return;
   // A busy frame can merge a whole sweep. Filter the original samples,
   // not their sum, so a genuine fast turn keeps its full angle.
   const samples=e.getCoalescedEvents?.();
   if(samples?.length){for(const s of samples)mouse.add(s)}
   else mouse.add(e);
 });
 canvas.addEventListener('wheel',e=>{
   if(!live()||e.ctrlKey)return;
   e.preventDefault();
   if(photos.active){photos.wheel(Math.sign(e.deltaY));return}
   if(trip.active){
     if(seaOutside)seaRange=clamp(seaRange+.72*Math.sign(e.deltaY),6.4,18);
     return;
   }
   if(helm){if(outside)range=clamp(range+.63*Math.sign(e.deltaY),6.3,14);return}
   if(mode!=='fly')return;
   speed=clamp(speed*Math.exp(-Math.sign(e.deltaY)*.25),.45,16);
   if(!help)say('飞行速度   '+speed.toFixed(1)+' m/s',1250);
 },{passive:false});
 window.addEventListener('keyup',e=>{keys.delete(e.code);keys.delete('rod'+e.code)});
 function key(e){
   if(rest){if(e.code==='F5'||e.code==='Tab')e.preventDefault();return}
   const code=e.code;
   if(code==='Tab'){e.preventDefault();if(!e.repeat)openAtlas();return}
   if(code==='KeyI'){if(!e.repeat)openSupplies('bag');return}
   if(!e.repeat&&!locked())lock();
   if(code==='KeyY'){
     if(!e.repeat){
       if(trip.sailing&&trip.driving)toggleLamp();
       else{life.light=!life.light;save();say('手电筒'+(life.light?'已开启':'已关闭'),1400)}
     }
     return;
   }
   if(code==='KeyO'){if(!e.repeat)openJournal();return}
   if(code==='KeyK'||photos.active&&code==='KeyX'){if(!e.repeat)cameraMode();return}
   if(photos.active){
     if(code==='F5'||code==='Space')e.preventDefault();
     if(code==='KeyE'&&!e.repeat)photos.shutter();
     return;
   }
   if(code==='KeyB'&&!trip.sailing){
     if(!e.repeat){
       if(castActive()){say('先结束抛竿再去鱼市');return}
       go(16);
     }
     return;
   }
   if(code==='KeyU'&&!e.repeat){
     if(trip.sailing){say('请先回到港内并上岸，再按 U 前往补给车');return}
     go(13);return;
   }
   if(code==='KeyH'&&log.cargo?.stage==='waiting'){if(!e.repeat)fetchBox();return}
   if(trip.ashore&&/^(Key[NPM]|Digit[089]|Numpad[089])$/.test(code)){
     if(!e.repeat)say(trip.outpost?'走到黄色登船梯旁按 H 回船':'沿栈桥走到尽头按 H 返回船上');return;
   }
   if(trip.sailing&&!trip.ashore&&(code==='Digit8'||code==='Numpad8')){
     if(!e.repeat){
       if(trip.survey||castActive()){say('请先结束巡检或收竿');return}
       resetHaul();trip.landingRoute=nextSite().id;
       say('标记 '+nextSite().name+'　Tab 可改选其他靠泊点',2500);
     }
     return;
   }
   if(log.cargo&&(/^(Key[NPM]|Digit[089]|Numpad[089])$/.test(code)||!trip.sailing&&/^(Digit|Numpad|Key[QZX])/.test(code)||trip.carrying&&/^(Key[ZBXT]|F5)$/.test(code))){
     e.preventDefault();if(!e.repeat)unloadHelp();return;
   }
   if(code==='KeyE'){
     if(!e.repeat){keys.add(code);use()}
     return;
   }
   if(e.repeat&&!/^Key[WASDR]$/.test(code)){if(code==='F5')e.preventDefault();return}
   if(code==='KeyZ'||code==='KeyX'&&trip.rod&&!castActive()){
     if(trip.rod){stow();say(trip.outpost?'已收竿　黄色登船梯旁 H 回船':trip.beach?'已收竿　栈桥尽头按 H 回船':trip.sailing?(cabinBoat()?'已收竿　C 面向舱门，走入船舱按 E 驾驶':'已收竿　E 驾驶'):'已收起钓竿',1780)}
     else equip();
     return;
   }
   if(code==='KeyN'){
     if(helm)say('这艘船可以直接出港　1–3 / 5–7 标记钓场　4 返航',2450);
     else if(trip.active){
       const fishing=moored.fishing;
       dock();
       if(fishing)equip();else showHelp();
     }else go(12);
     return;
   }
   if(code==='KeyX'&&castActive()){cancelCast();say('已收竿',1200);return}
   if(code==='KeyQ'&&(trip.sailing||trip.rod||aim(camera)?.activate===reel)){
     if(!e.repeat)say(changeBait(),1600);
     return;
   }
   if(trip.ashore){
     if(code==='KeyH'){landing();return}
     if(code==='F5'){e.preventDefault();return}
     if(code==='Space'&&!castActive()){e.preventDefault();(trip.outpost?pierWalk:island).jump();return}
     if(castActive()&&/^Key[AD]$/.test(code)){keys.add('rod'+code);return}
     if(!/^(Key[WASDRJV]|Slash|F1)$/.test(code)){
       if(!e.repeat)say(trip.outpost?'走到黄色登船梯旁按 H 回船':'沿栈桥走到尽头按 H 返回船上');return;
     }
   }else if(trip.sailing){
     if(code==='KeyH'){landing();return}
     if(code==='KeyT'&&!trip.driving){say('先到舵位按 E 开始驾驶');return}
     if(trip.active&&code==='KeyT'){help=false;say(startSurvey(),2700);return}
     if(trip.survey&&(/^(Digit|Numpad)[1-7]$/.test(code)||code==='KeyB')){
       say('按 T 结束巡检后可切换钓场或使用蟹笼',1500);return;
     }
     if(castActive()&&/^Key[AD]$/.test(code)){
       e.preventDefault();if(!e.repeat)keys.add('rod'+code);return;
     }
     if(/^(Key[WASDR]|Space)$/.test(code)){
       e.preventDefault();
       if(!e.repeat){
         if(castActive()&&/^Key[WASD]$/.test(code)){say('按 Z 收竿后可在甲板上走动',1700);return}
         keys.add(code);
       }
       return;
     }
     if(code==='F5'&&trip.active){
       e.preventDefault();seaOutside=!seaOutside;mouse.reset();
       say(seaOutside?'船外视角　滚轮调整远近':'船上视角',1250);return;
     }
     if(code==='KeyC'){
       centerSea();tilt=0;pan=trip.rod&&cabinBoat()?PI:0;
       if(trip.rod&&castActive())pan=seaPan=trip.pose.yaw-trip.yaw;
       return;
     }
     if(code==='KeyL'){
       if(!e.repeat){keys.add(code);say(findNets(),2600)}
       return;
     }
     if(code==='KeyB'){say(tendPot(),3300);return}
     if(/^(Digit|Numpad)[1-7]$/.test(code)){
       resetHaul();trip.landingRoute=0;trip.selected=Number(code.slice(-1));help=false;
       say(trip.selected===4?'已标记汐见港　沿红绿浮标驶回港内':'已标记 '+spots[trip.selected]+'　请自行驶往钓区',1800);return;
     }
     if(trip.active&&(code==='Digit0'||code==='Numpad0')){embark();say('已回到汐见港');return}
     if(code==='KeyP'||code==='KeyM'){go(code==='KeyP'?10:11);return}
     if(trip.active&&!['KeyJ','KeyV','Slash','F1'].includes(code))return;
   }
   if(code==='F5'){
     e.preventDefault();
     if(!e.repeat&&helm){mouse.reset();outside=!outside;drive(0);say(outside?'船外视角':trip.rod?'手持视角':'驾驶视角',1050)}
     return;
   }
   if(code==='Space'&&!e.repeat&&!helm&&!castActive()&&mode==='walk')ground.jump();
   if(/^(Key[WASDR]|Space|ShiftLeft|ShiftRight)$/.test(code)){
     e.preventDefault();if(!e.repeat)keys.add(code);return;
   }
   if(e.repeat)return;
   if(code==='KeyJ'){book.hidden=!book.hidden;quiet=false;sync();return}
   if(helm&&code==='KeyT'){help=false;say(race(),3200);return}
   if(!helm&&code==='KeyP')go(10);
   if(!helm&&code==='KeyM')go(11);
   if(code==='Digit0'||code==='Numpad0'){leaveBoat();resetFleet();go(9);say('船只已复位   朝船按 W + 空格登船');return}
   if(/^(Digit|Numpad)[1-9]$/.test(code))go(Number(code.slice(-1)));
   if(code==='KeyV'){quiet=!quiet;hud.hidden=quiet}
   if(code==='Slash'||code==='F1'){
     e.preventDefault();quiet=false;hud.hidden=false;
     help=!help;if(help)showHelp();else noticeUntil=0;
   }
 }
 const held=k=>Number(keys.has(k));
 function update(dt){
   if(inMenu)return;
   if(rest){restStep(dt);return}
   mouse.apply(look,dt);
   const lastX=trip.x,lastZ=trip.z;
   walkOff=Math.max(0,walkOff-dt);
   if(log.cargo?.stage==='aboard'&&(checkpoint-=dt)<=0){save();checkpoint=2}
   if(!trip.ashore&&trip.active){
     steer(dt,trip.driving?held('KeyW')-held('KeyS'):0,trip.driving?held('KeyA')-held('KeyD'):0,held('KeyR'),!trip.driving||held('Space'));
     surveyStep(dt,say);
   }
   else if(!trip.ashore&&helm)drive(dt);
   if(trip.sailing&&trip.driving){
     const fuel=life.fuel[trip.boat],max=vessels[trip.boat][1];
     burn(trip.boat,Math.hypot(trip.x-lastX,trip.z-lastZ),held('KeyR')&&trip.speed>4);
     if(fuel>0&&life.fuel[trip.boat]===0){
       say('燃油已用尽　W / S 低速划行　4 返港　上岸后 U 买油',4800);save();
     }else if(fuel>max*.2&&life.fuel[trip.boat]<=max*.2)say('燃油剩余两成　请留意返程距离',3000);
   }
   const alive=mode==='walk'||trip.sailing;
   const effort=trip.sailing&&!trip.ashore?(trip.driving&&!life.fuel[trip.boat]?1:.06):Math.min(1.25,velocity.length()*.22)+(trip.carrying?.28:0);
   if(alive&&survival(dt,effort)){
     const fee=Math.min(300,Math.floor(log.coin*.1));
     log.coin-=fee;stop();say('体力不支，救援队已送达补给　−¥'+fee,4700);save();
   }
   for(const k of ['meal','drink','flash'])effects[k]=Math.max(0,effects[k]-dt);
   if(effects.fish&&(effects.fish.elapsed+=dt)>=effects.fish.duration)effects.fish=null;
   if((saveIn-=dt)<=0){save();saveIn=8}
   hud.classList.toggle('emergency',alive&&life.hp<25);
   vitals(alive);
   if(trip.sailing&&!trip.ashore&&passedShrine(lastX,lastZ))say('穿过朱松鸟居　·　渔事手记添了一枚朱印',3800);
   activity(dt,camera,trip.active?null:helm,say,held('KeyE')||held('Mouse0'),held('rodKeyA')-held('rodKeyD'));
   haulStep(dt,!!held('KeyL'),say);
   task.classList.toggle('sea',trip.sailing);
   const navigation=trip.sailing?chart():'';
   let msg=status()||navigation;
   if(castActive())msg='';
   else if(trip.outpost)msg=pierWalk.guide();
   else if(trip.beach)msg=island.guide();
   else if(boarding()&&!trip.rod&&!trip.lift&&!trip.survey)msg=arrivalText();
   else if(!trip.sailing&&log.cargo)msg=marketGuide();
   else if(trip.sailing&&trip.selected===5&&trip.spot===5&&!trip.rod&&!winch.next&&!trip.survey&&!trip.lift&&!status()){
     if(atBeach())msg=trip.travelling?'月牙栈桥　空格停稳':trip.driving?'月牙栈桥　E 离舵　H 登岛':'月牙栈桥　H 登岛';
     else if(trip.driving&&!trip.warning&&trip.potRange>8)msg='5　月牙沙洲　已到达\n'+beachCourse();
   }
   if(task.textContent!==msg)task.textContent=msg;
   if(!book.hidden)logbook(book);
   if(!trip.ashore&&(trip.active||helm)){
     trip.switchFocus=onSwitch();
     deckHud();updateMeter(false);
     if(!trip.active)return;
     atSea(camera,dt,seaPan,seaTilt,seaOutside,seaRange);
     prompt.textContent='';action=null;notice.hidden=!help&&performance.now()>noticeUntil;return;
   }
   camera.getWorldDirection(dir);
   right.set(Math.cos(angles.y),0,-Math.sin(angles.y));
   const shift=held('ShiftLeft')||held('ShiftRight'),walk=mode==='walk'||trip.ashore;
   if(walk)dir.set(right.z,0,-right.x);
   input.copy(dir).multiplyScalar(held('KeyW')-held('KeyS')).addScaledVector(right,held('KeyD')-held('KeyA'));
   if(!walk)input.y+=held('Space')-shift;
   input.normalize().multiplyScalar(trip.carrying?1.82:walk?(held('KeyR')?4.24:2.16):speed*(held('KeyR')?2.35:1));
   if(castActive())input.set(0,0,0);
   velocity.lerp(input,1-Math.exp(-dt*(walk?29:18)));
   if(velocity.lengthSq()<.00001)velocity.set(0,0,0);
   const p=camera.position;
   if(trip.outpost)pierWalk.move(velocity,dt);
   else if(trip.beach)island.move(velocity,dt);
   else if(walk){
     trip.pace=trip.carrying?Math.min(1,velocity.length()/1.82):0;
     trip.stride=(trip.stride||0)+dt*trip.pace*6.1;
     const id=ground.move(velocity,dt,!log.cargo);
     if(id!==undefined){board(id);return}
   }
   else{
     p.addScaledVector(velocity,dt);
     p.y=clamp(p.y,.14-depthAt(p.x,p.z),196);
     const r=Math.hypot(p.x+portZ-chartZ,p.z);
     if(r>limit+14){p.x=(p.x+portZ-chartZ)*(limit+14)/r-portZ+chartZ;p.z*=(limit+14)/r}
   }
   if(trip.rod&&!castActive())shoreAim();
   if(quiet)return;
   const hit=trip.rod?null:aim(camera);
   const target=effects.fish||log.cargo?.stage==='waiting'||log.cargo&&!trip.ashore&&hit?.activate!==unload?null:hit;
   updateMeter(target?.activate===reel);
   const title=target?'E   '+target.label():'';
   if(title!==action){action=title;prompt.textContent=title}
   notice.hidden=!help&&performance.now()>noticeUntil;
 }
 const source=V(),toward=V(),gaze=V();
 function onSwitch(){
   if(!trip.sailing||trip.ashore||trip.carrying||trip.rod||photos.active||outside||seaOutside||!atWheel())return false;
   const panel=lampPanels[trip.boat];
   if(!panel)return false;
   toward.set(-.02,.121,.043);
   panel.localToWorld(toward).sub(camera.position);
   camera.getWorldDirection(gaze);
   const projection=toward.dot(gaze);
   return projection>.14&&projection<2.16&&toward.addScaledVector(gaze,-projection).lengthSq()<.026;
 }
 function toggleLamp(){
   const id=trip.boat;
   life.lamps[id]=!life.lamps[id];save();
   say('船首探照灯'+(life.lamps[id]?'已开启':'已关闭'),1320);
 }
 function pointLight(){
   const point=U.taskLight.value,dir=U.taskAxis.value;
   if(trip.sailing&&!trip.ashore&&trip.switchFocus){
     prompt.textContent='E   '+(life.lamps[trip.boat]?'关闭':'打开')+'船首探照灯';
   }
   if(trip.sailing&&life.lamps[trip.boat]){
     const tip=lampTips[trip.boat];
     tip.getWorldPosition(source);
     tip.getWorldDirection(U.bowAxis.value);
     U.bowLight.value.set(source.x,source.y,source.z,32);
   }
   if(life.light&&!trip.driving){
     camera.getWorldDirection(dir);
     point.set(camera.position.x,camera.position.y,camera.position.z,19);
   }
 }
 return {pointLight,get sleeping(){return !!rest},get mode(){return mode},get inMenu(){return inMenu},get inBag(){return supplies.visible},get inAlbum(){return photos.visible},get inAtlas(){return atlas.visible},afterRender:photos.frame,escape,dismiss,enter,leave,key,go,pause,update};
}

function turnInput(){
 let x=0,y=0,last=-Infinity,recent=0,suspect=null;
 function reset(){
   x=y=recent=0;last=-Infinity;suspect=null;
 }
 function add({movementX:dx,movementY:dy,timeStamp:t}){
   const size=Math.hypot(dx,dy);
   if(!size||!Number.isFinite(size))return;
   if(t-last>40)recent=0;
   last=t;
   // A single spurious pointer displacement must not rotate the camera.
   // Only an unusually large sample waits for a confirming neighbour.
   if(suspect){
     const s=suspect;suspect=null;
     if(t-s.t<=32&&size>s.size*.28&&size<s.size*3.5){
       const alignment=(dx*s.dx+dy*s.dy)/(size*s.size);
       if(alignment>.68){
         x+=s.dx;y+=s.dy;recent=s.size;
       }else if(alignment<-.92&&Math.abs(size-s.size)<s.size*.18)return;
     }
   }
   if(size>Math.max(82,4.5*recent)){
     suspect={dx,dy,size,t};return;
   }
   recent=Math.max(size,recent*.72);
   x+=dx;y+=dy;
 }
 function apply(look,dt){
   if(!dt||(!x&&!y))return;
   // Limit a burst after a delayed frame, without adding lag to small moves.
   const length=Math.hypot(x,y),limit=clamp(dt*5500,54,134);
   const scale=Math.min(1,limit/length);
   look(x*scale,y*scale);
   const carry=Math.min(1-scale,550/length);
   x*=carry;y*=carry;
 }
 return {reset,add,apply};
}
