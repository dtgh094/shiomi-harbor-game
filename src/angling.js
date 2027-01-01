import {life,restoreLife,feeding,bestTimes,vessels} from './life.js';
import {randomStream,sin,sat,smooth} from './model.js';

// The first three IDs are also used on the painted market board and in older saves.
export const names=['竹荚鱼','青花鱼','真鲷','黑鲷','赤石斑','鲣鱼','黄尾鰤'];
export const prices=[1280,980,3600,2100,4100,2450,3200];
const average=[.48,.89,1.36,1.17,1.62,2.31,3.15];
const strength=[.05,.15,.34,.46,.66,.82,1];
export const bait=['南极虾','银匙亮片','沙丁鱼'];
export const packs=[[5,45],[4,80],[3,105]];
export const baitLabel=i=>bait[i]+' ×'+log.baits[i];
export const spots=['港内','青羽礁','白帆洞','潮风筏','汐见港','月牙沙洲','双子岬','黑潮灯船','近海','外海散钓'];
export const groundsIds=[1,2,3,5,6,7];
export const catchMap=[[0,1,2],[3,2,4],[4,5,6],[2,6,5],null,[0,1,2],[3,4,5],[4,5,6]];
// Origin follows each fish into the basket. Legacy catches have no
// origin, so keep their original full market value.
export const trade=[.28,1,1,1,1,1.2,1.6,2.25,.48,.65];
// Adjust casting, reaction, drag and recovery with one ordinal scale.
export const difficulty=[0,.53,.81,1.02,0,.23,1.23,1.41];
export const grades=['散钓','初阶','进阶','熟练','返港','入门','挑战','高难'];
const biteOdds=[.27,1,1,1,1,1,1,1,.42,.53];
export const siteLabel=id=>spots[id]+(id===4?'':' ×'+trade[id]);
export const fishValue=f=>Math.round(prices[f.id]*f.kg*(trade[f.from]??1));
const orders=[1,3,5,2,4,6,0];
const rng=randomStream(Math.floor(Math.random()*4294967296));
export const limits=vessels.map(v=>v[3]*v[4]);
export const log={
 cargo:null,life,relay:0,call:0,baits:[3,2,2],glass:0,flotsam:0,stamps:0,
 records:names.map(()=>0),basket:[],coin:600,landed:0,upgraded:false,shrine:false,best:0,survey:0,orders:0,trophies:0,
 pot:{owned:false,spot:0,wait:0,crabs:0}
};
export const order=()=>orders[log.orders%orders.length];
const key='shiomi.harbour.log.1';
export function save(){
 if(log.cargo?.stage==='aboard'&&trip.sailing){
   const {x,z,yaw}=trip;
   Object.assign(log.cargo,{x,z,yaw});
 }
 log.lure=trip.lure;
 try{localStorage.setItem(key,JSON.stringify(log))}catch{}
}
try{
 const d=JSON.parse(localStorage.getItem(key));
 const valid=n=>Number.isFinite(n)&&n>=0;
 if(d&&[d.coin,d.landed,d.best].every(valid)&&[3,names.length].includes(d.records.length)&&d.records.every(valid)&&
   d.basket.length<=3&&d.basket.every(f=>Number.isInteger(f.id)&&names[f.id]&&valid(f.kg))){
   log.records.splice(0,d.records.length,...d.records);
   log.basket.push(...d.basket.map(({id,kg,from})=>({id,kg,from:Number.isInteger(from)&&spots[from]?from:undefined})));
   restoreLife(d.life);
    if([1,3,5,7,15].includes(d.relay))log.relay=d.relay;
    if(Number.isInteger(d.call)&&d.call>=0&&d.call<6)log.call=d.call;
   if(Number.isInteger(d.lure)&&bait[d.lure])log.lure=d.lure;
   if(Array.isArray(d.baits)&&d.baits.length===3&&d.baits.every(n=>Number.isInteger(n)&&n>=0&&n<=99))log.baits=d.baits;
   const c=d.cargo;
   if(c&&Number.isInteger(c.boat)&&c.fish?.length>=0&&c.fish.length<=limits[c.boat]&&
      Array.isArray(c.fish)&&c.fish.every(f=>Number.isInteger(f.id)&&names[f.id]&&valid(f.kg))&&
      [c.x,c.z,c.yaw].every(Number.isFinite)&&Math.hypot(c.x,c.z-90)<221&&
      ['aboard','carrying','weighing','waiting'].includes(c.stage)&&
      (c.stage==='aboard'||c.fish.length&&Array.isArray(c.landing)&&c.landing.length===2&&c.landing.every(Number.isFinite))&&
      (!c.pending||Array.isArray(c.pending)&&c.pending.length<=limits[c.boat]/2&&c.pending.every(f=>Number.isInteger(f.id)&&names[f.id]&&valid(f.kg)))){
     log.cargo=c;
   }
   log.best=d.best;
   if(valid(d.survey))log.survey=d.survey;
   for(const k of ['coin','landed','orders','trophies','stamps','flotsam','glass'])if(valid(d[k])&&Number.isInteger(d[k]))log[k]=d[k];
   log.upgraded=d.upgraded===true;
   log.shrine=d.shrine===true;
   const p=d.pot;
   if(p?.owned===true&&[0,...groundsIds].includes(p.spot)&&valid(p.wait)&&valid(p.crabs)){
     log.pot={owned:true,spot:p.spot,wait:p.wait,crabs:p.crabs,x:p.x,z:p.z};
   }
 }
}catch{}
const {records}=log;
const empty=[];
export const catchList=()=>log.cargo?.fish??(trip.sailing?empty:log.basket);
export const capacity=()=>limits[log.cargo?.boat??(trip.sailing?trip.boat:-1)]??3;
export function loadLabel(){
 const n=catchList().length;
 if(!trip.sailing)return '鱼箱 '+n+'/'+(log.cargo?vessels[log.cargo.boat][4]:3);
 const [,,,boxes,size]=vessels[trip.boat];
 return (boxes===1?'鱼箱 ':boxes+' 箱 · ')+n+'/'+capacity();
}
// Finish only the box physically on the scale. A second load remains
// at the pier until the player returns for it.
export function finishBox(){
 const c=log.cargo;
 line.loaded=false;trip.carrying=false;
 if(c?.pending?.length){
   c.fish=c.pending;delete c.pending;c.stage='waiting';
 }else log.cargo=null;
}
// Hull-local (starboard, height, aft) in the vessel's own units.
export function binMount(id){
 if(id===4)return [-.217,.159,.647];
 if(id===5)return [.572,.205,.866];
 return [.62,.68,id===0?1.874:1.386];
}
export const cabinBoat=()=>trip.boat>=1&&trip.boat<=3;
export const weight=()=>catchList().reduce((n,f)=>n+f.kg,0);
const eligible=f=>f.id===order()&&(trade[f.from]??1)>=1;
export const bonus=()=>catchList().some(eligible)?1500:0;
export const total=()=>bonus()+catchList().reduce((n,f)=>n+fishValue(f),0);
export const full=()=>catchList().length>=capacity();
export const trip={beach:false,outpost:null,get ashore(){return this.beach||!!this.outpost},landingRoute:0,boat:-1,driving:false,carrying:false,pace:0,deckX:0,deckZ:0,active:false,fleet:false,get sailing(){return this.active||this.fleet},spot:0,waters:0,
 get area(){return this.spot||this.waters},rod:false,pose:null,travelling:false,lure:log.lure??0,lift:0};
if(!log.baits[trip.lure])trip.lure=Math.max(0,log.baits.findIndex(n=>n>0));
export function buyBait(i){
 const pack=packs[i];
 if(!pack)return '';
 const [size,cost]=pack;
 if(i===0&&!log.baits.some(Boolean)&&log.coin<cost){
   log.baits[0]=1;trip.lure=0;save();return '渔协赠送一份应急虾饵';
 }
 if(log.coin<cost||log.baits[i]+size>99)return '';
 log.coin-=cost;
 if(!log.baits[trip.lure])trip.lure=i;
 log.baits[i]+=size;save();
 return bait[i]+' +'+size+'　−¥'+cost;
}
export const line={stage:'',time:0,fish:null,loaded:log.cargo?.stage==='weighing',school:.52};
const pot=log.pot;
export function potHint(){
 if(!pot.owned)return 'B 购蟹笼 ¥1800';
 if(!pot.spot)return 'B 下蟹笼';
 return spots[pot.spot]+(pot.wait>0?'　蟹笼 '+Math.ceil(pot.wait)+' s':trip.potRange<=8?'　B 提笼':'　按 '+pot.spot+' 标记蟹笼');
}
export function tendPot(){
 if(line.stage||trip.travelling||trip.lift)return '等船停稳、收好鱼竿再操作';
 if(!trip.spot&&!(pot.spot&&trip.potRange<=8))return '请驶入钓区再下笼';
 if(!pot.owned){
   if(log.coin<1800)return '还差 ¥'+(1800-log.coin)+'　去鱼市卖鱼可以攒钱买蟹笼';
   log.coin-=1800;pot.owned=true;save();
   return '购入蟹笼　再按 B 投放　·　可重复使用';
 }
 if(!pot.spot){
   if(!trip.drop)return '请先将船头转向开阔水面';
   pot.x=trip.drop.x;pot.z=trip.drop.z;
   pot.wait=36;pot.spot=trip.spot;save();
   return '蟹笼已下水　旗子升起后回这里按 B 提笼';
 }
 if(pot.wait||trip.potRange>8)return potHint();
 const count=Math.floor(rng(2,6)),income=count*480;
 log.coin+=income;pot.crabs+=count;pot.spot=0;trip.lift=3.1;trip.count=count;save();
 return '梭子蟹 × '+count+'　潮风筏代收 ¥'+income+'　　余额 ¥'+log.coin;
}
export function advancePot(dt){
 trip.lift=Math.max(0,trip.lift-dt);
 if(!pot.wait)return;
 pot.wait=Math.max(0,pot.wait-dt);
 if(!pot.wait)save();
}
window.addEventListener('pagehide',save);
const a=line;
function specimen(i){
 const scale=[.78,.84,1.12,1.06,1.04,.9,.73][i];
 const [body,fin]=[
   ['#6c9994','#d5a343'],['#498ca7','#285b79'],['#eb8872','#bd4332'],
   ['#7c8c9b','#324a60'],['#f28948','#a5382b'],['#4c9fb9','#244a77'],['#599d96','#e6a732']
 ][i];
 const marks=[
   '<path d="M17 13H48" stroke="#f9d36c" stroke-width="2"/>',
   '<path d="M21 6l2 5 3-4 3 4 3-4 3 4 3-3 2 3" stroke="#184769" fill="none"/>',
   '<path d="M20 9H36M23 12H39" stroke="#ffe8c1" stroke-width="2" stroke-dasharray="2 4"/>',
   '<path d="M20 7v11m6-12v13m6-12v10m6-8v7" stroke="#3b5166" stroke-width="2"/>',
   '<path d="M20 9H35M17 12h24m-20 3h12" stroke="#973c27" stroke-width="2" stroke-dasharray="2 3"/>',
   '<path d="M17 14h23m-21 3h16" stroke="#204574"/>',
   '<path d="M16 12h32" stroke="#facc55" stroke-width="2.6"/>'
 ][i];
 return '<svg aria-hidden="true" viewBox="0 0 64 26"><g transform="translate(0 '+13*(1-scale)+') scale(1 '+scale+')">'+
   '<path d="M15 7L27 1 38 8 M23 15l7 9 4-7 M44 12L60 3 55 13 60 23 44 14" fill="'+fin+'"/>'+
   '<path d="M2 13Q14 -1 36 8L50 13Q20 28 2 13" fill="'+body+'" stroke="#254b5c"/>'+
   '<path d="M4 14Q22 25 47 13Q24 18 4 14" fill="#fff9db"/>'+marks+
   '<circle cx="10" cy="11" r="2.4" stroke="#ffeaac" fill="#18353e"/></g></svg>';
}
export const pictures=names.map((_,i)=>specimen(i));
let bookCache='';
export function logbook(book){
 // Only numeric save fields and fixed labels are rendered in the guide.
 const focus=trip.rod?trip.spot:trip.sailing?(trip.spot||(groundsIds.includes(trip.selected)?trip.selected:0)):0;
 const basket=catchList();
 const stamp=[capacity(),...log.baits,...records,...basket.map(f=>f.id),weight(),total(),log.coin,log.landed,log.orders,log.best,log.survey,log.upgraded,log.shrine,log.relay,log.stamps,log.flotsam,log.glass,pot.crabs,focus,trip.lure].join('/');
 if(book&&bookCache===stamp)return;
 const rows=names.map((n,i)=>{
   const site=catchMap[focus].includes(i)?focus:catchMap.findIndex(row=>row?.includes(i));
   const label=(site||'P')+' '+spots[site]+' · '+bait[catchMap[site].indexOf(i)];
   return '<tr'+(i===catchMap[focus][trip.lure]?' class="selected"':'')+'><th>'+pictures[i]+n+'</th><td>'+
     (records[i]?records[i].toFixed(2)+' kg':'未钓获')+'</td><td>'+label+'</td><td>'+bestTimes[i]+'</td><td>¥'+prices[i]+'</td></tr>';
 });
 const seal=log.shrine?'<span class="seal" title="乘船穿过朱松鸟居"><svg viewBox="0 0 24 22" aria-hidden="true"><path d="M1 2Q12 5 23 2M3 9H21M7 4L6 21M17 4L18 21M12 4V9" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>朱松</span>':'';
 const summary=names.flatMap((name,i)=>{
   const n=basket.filter(f=>f.id===i).length;
   return n?[name+(n>1?'×'+n:'')]:[];
 }).join(' · ');
 const text='<header>渔事手记　'+records.filter(Boolean).length+' / '+names.length+'　·　'+(log.upgraded?'海蓝竿':'竹竿')+(log.relay===15?' · 夜光漂':'')+seal+'<small>J 收起</small></header>'+
  '<table><thead><tr><th>鱼种</th><td>个人纪录</td><td>钓点与饵</td><td>适钓时段</td><td>基价/kg</td></tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
  '<strong>鱼市收购　'+names[order()]+'　加 ¥1500　·　已交 '+log.orders+' 单</strong><br>'+
  loadLabel()+'　'+(summary||'空')+'　'+weight().toFixed(2)+' kg　¥'+total()+'<br>'+
  '回港 B 补饵　'+bait.map((_,i)=>baitLabel(i)).join('　')+'<br>5 沙洲 ×1.2　6 双子岬 ×1.6　7 黑潮 ×2.25<br>'+
  '余额 ¥'+log.coin+'　 钓获 '+log.landed+' 尾　 金冠 '+log.trophies+' 尾<br>'+
  '梭子蟹 '+pot.crabs+' 只　　浮标巡航　'+(log.best?log.best.toFixed(2)+' 秒':'暂无纪录')+
  '<br>K 拍摄　O 观察册　L 漂网回收 '+((log.flotsam&255).toString(2).split('1').length-1)+' / 8　海玻璃 '+((log.glass&63).toString(2).split('1').length-1)+' / 6<br>外海巡检　'+(log.survey?log.survey.toFixed(2)+' 秒':'港内钓艇按 T　首胜 ¥1200');
 if(book){bookCache=stamp;book.innerHTML=text}
 return text;
}
export function cancelCast(){a.stage='';a.fish=null;a.reeling=false;a.lean=0}
export const castActive=()=>!!a.stage;
export const targetFish=()=>catchMap[trip.spot][trip.lure];
export function changeBait(){
 if(a.stage)return '这竿结束后可以换饵　 X 收竿';
 if(!log.baits.some(Boolean))return outOfBait();
 do{trip.lure=(trip.lure+1)%bait.length}while(!log.baits[trip.lure]);
 save();return baitLabel(trip.lure)+'　·　主钓 '+names[targetFish()];
}
const outOfBait=()=>log.baits.some(Boolean)?'这种饵已用完　Q 换饵':trip.sailing?'鱼饵用尽　返港上岸后按 B 去鱼饵柜':'鱼饵用尽　按 B 前往鱼市补饵';
function phase(s){a.stage=s;a.time=0}
export function reel(){
 if(!a.stage){
   if(full()||a.loaded)return trip.sailing?'鱼箱已满　收竿后按 4 导航返港':'按 M 去鱼市过秤出售';
   if(!log.baits[trip.lure])return outOfBait();
   a.power=0;a.startSchool=a.school;phase('aim');
 }else if(a.stage==='wait'){
   if(a.time<a.bite){cancelCast();return '提早了，等红漂沉下再按 E'}
   a.perfect=Math.abs(a.time-a.bite-.43)<.27;
   a.remaining=a.range;
   a.tension=.35;a.risk=0;a.side=0;a.turn=0;a.rush=0;a.warning=false;
   a.pull=a.offset<3?1:-1;a.lean=0;a.steady=0;a.braced=false;
   a.next=1.85-.6*a.force+rng(0,.48);
   phase('fight');
 }
 return '';
}
export const reach=p=>trip.rod?trip.minCast+(trip.maxCast-trip.minCast)*p:trip.spot?4.57+4.8*p:2.45+2.64*p;
const chop=()=>difficulty[trip.spot];
const demand=()=>Math.max(0,chop()-.5);
export const tolerance=()=>(log.upgraded?.124:.097)-.038*chop()-.005*demand();
const margin=()=>.24+.042*chop()+.048*chop()*a.force;
const hookWindow=()=>(log.upgraded?2.02:1.64)-.56*chop()-.12*demand();
export function castChance(id,spot,area,ideal){
 const activity=feeding(id,area===0);
 if(!spot)return Math.min(.94,(biteOdds[area]+(ideal?.15:0))*activity);
 const level=difficulty[spot];
 const chance=ideal?.972-.046*level:.89-.095*level;
 // A feeding peak helps but even the best cast may go unanswered.
 return chance*Math.min(1,activity*1.06);
}
function cast(){
 a.ideal=Math.abs(a.power-a.school)<=tolerance();
 // Precise casts pick a species, but daylight still affects feeding.
 const menu=catchMap[trip.spot],index=trip.lure;
 // Commit only on release. A cancelled wind-up is free, a lost fish isn't.
 if(!log.baits[index]){cancelCast();return}
 log.baits[index]--;save();
 const id=menu[a.ideal||rng()<.67-.19*chop()?index:(index+(rng()<.5?1:2))%3];
 a.fish={id,from:trip.area};a.force=strength[id];a.range=reach(a.power);
 const activity=feeding(id,trip.area===0);
 const delay=1/Math.max(.77,Math.min(1.22,activity));
 const patience=4.05+chop()*.69+(a.ideal?0:1.38)+rng(0,5.6+chop()*.92);
 a.miss=rng()>=castChance(id,trip.spot,trip.area,a.ideal);
 a.bite=a.miss?Infinity:patience*delay;
 a.timeout=(8.4+rng(0,4.2)+chop())*delay;
 a.nudge=(a.miss?a.timeout:a.bite)*rng(.43,.72);
 a.offset=rng(0,6);a.school=rng(.29,.86);
 phase('wait');
}
function landed(say){
 const f=a.fish,id=f.id;
 const steady=a.steady>=.4;
 const quality=rng(.72,1.21)+(a.perfect?.13:0)+(a.ideal?.26:0)+(log.upgraded?.09:0)+(steady?.09:0);
 f.kg=Math.round(100*quality*average[id]*(trip.spot?1:.79))/100;
 const trophy=quality>=1.45;
 const record=f.kg>records[id];
 log.landed++;if(trophy)log.trophies++;
 if(trip.sailing&&!log.cargo)log.cargo={stage:'aboard',boat:trip.boat,fish:[]};
 records[id]=Math.max(records[id],f.kg);catchList().push(f);save();
 phase('land');
 say((trophy?'金冠　':'')+names[id]+'　'+f.kg.toFixed(2)+' kg'+(record?'　新纪录':'')+
   (steady?'　稳竿加成':'')+(eligible(f)?'　符合收购单':'')+'　¥'+fishValue(f)+'　'+loadLabel()+(full()&&trip.sailing?'　满箱，按 4 返航':''),3500);
}
export function fishStep(dt,held,say,lean=0){
 if(!a.stage)return;
 a.time+=dt;
 if(a.stage==='aim'){
   if(!held){cast();return}
   const sea=chop();
   a.school=Math.max(.16,Math.min(.875,a.startSchool+(.103+.018*demand())*sea*sin(a.time*(3.25+.52*demand()))));
   a.power=1-Math.abs((a.time*(.84+.19*sea+.061*demand()))%2-1);return;
 }
 if(a.stage==='wait'){
   if(a.miss&&a.time>a.timeout){cancelCast();say('没有咬钩　换饵或按 J 查看适钓时段',2450);return}
   if(a.time>a.bite+hookWindow()){
     cancelCast();say('鱼脱钩了　红漂沉下时按 E 提竿');
   }
   return;
 }
 if(a.stage==='land'){if(a.time>2.65)cancelCast();return}
 // Fish accelerate in short, telegraphed runs. The drag gives line on release.
 const t=a.time,k=a.force,sea=chop(),run=t-a.next,duration=.62+.38*k+.087*sea+.07*demand();
 a.rush=smooth(-.1,.14,run)*smooth(duration+.11,duration-.12,run);
 a.warning=run>-(sea?.74:.56)&&run<0;
 if(run>duration+.11){
   a.next=t+Math.max(duration+1.04,rng(2.74,3.74)-k*.39-.43*sea-.15*demand());
   if(sea&&rng()<.75)a.pull*=-1;
 }
 // In the boat's frame +X is left. A run to port calls for a rod
 // sweep to starboard. Only the part of the sweep under load counts.
 const cue=sea&&(a.warning||a.rush>.05);
 a.braced=cue&&lean===-a.pull;
 a.lean+=((cue?lean:0)-a.lean)*(1-Math.exp(-dt*13));
 const effort=a.braced&&!held?1:0;
 a.steady+=dt*a.rush*effort;
 const sweep=sea?smooth(-.72,-.18,run)*smooth(duration+.11,duration-.17,run):0;
 a.side=sin(t*(1.67+k)+a.offset)*(.52+.46*a.rush)*smooth(0,.6,t)*(1-sweep)
     +a.pull*sweep*(.76+.45*a.rush-.46*effort*a.rush);
 a.reeling=!!held;
 // A long fight tires the fish. A player managing just the reel can
 // still make headway after several runs instead of reaching a stalemate.
 const stamina=1-Math.min(.86,.72*sea)*smooth(9+4*demand(),18+7*demand(),t);
 const push=sea*stamina*(.194+.25*k+.045*demand())+(cue&&lean===a.pull?.16:0);
 const resistance=.06*sin(5.1*t+a.offset)+a.rush*(.37+.25*k+push-effort*(.18+.3*k+.11*demand()));
 const rate=(held?.23+k*.12:-.37-k*.09)+resistance;
 a.tension=sat(a.tension+dt*rate*(log.upgraded?.81:1));
 const loose=a.tension<.095,tight=a.tension>.923;
 a.risk=Math.max(0,a.risk+dt*(loose||tight?1:-1.85));
 if(a.risk>1.03+(log.upgraded?.34:0)-.335*sea-.051*demand()){
   cancelCast();say(loose?'线太松，鱼脱钩了　按住 E 收线':'鱼线绷断了　冲刺时松开 E');return;
 }
 const green=a.tension>=margin()&&a.tension<=1-margin();
 const speed=(green?1:.58)*(trip.spot?2.58-.51*demand():1.78)*(1-.21*k)*(a.perfect?1.17:1)*(log.upgraded?1.15:1)*(1-.68*sea*a.rush);
 if(held&&!tight)a.turn+=dt*speed*8;
 a.remaining=Math.min(a.range+1.24,a.remaining+dt*((held&&!tight?-speed:0)+a.rush*(.43+.21*k+.36*sea+.12*demand())*stamina*(1-.92*effort)));
 if(a.remaining<=0)landed(say);
}

export function meter(hud){
 const panel=document.createElement('section');
 panel.id='angler';panel.hidden=true;
 panel.innerHTML='<header><b></b><strong></strong></header><div><i></i><em></em></div><footer></footer>';
 hud.append(panel);
 const [label,readout,zone,pin,note]=panel.querySelectorAll('b,strong,i,em,footer');
 const set=(element,text)=>{if(element.textContent!==text)element.textContent=text};
 return near=>{
   let s=a.stage;
   const sailing=trip.sailing&&!trip.rod&&!s;
   panel.hidden=((!trip.sailing||trip.ashore)&&!trip.rod&&!s&&!near)||s==='land';
   if(panel.hidden)return;
   let left=.24,right=.76,p=0,title='',num='',hint='',danger=false;
   if(trip.survey){
     const {time,index}=trip.survey;
     title='外海巡检　'+(index+1)+' / '+trip.survey.count;
     num='剩余 '+Math.max(0,60-time).toFixed(1)+' 秒';
     danger=time>=50;
     hint='金圈通过　碧色圈停稳 1 秒　 T 取消';
   }else if(sailing){
     title=trip.switchFocus?'移开准星可操作船舵':trip.driving?(trip.travelling?'W / S 前进倒船　 A / D 转向':'E 离开驾驶位')+'　F5 视角':trip.deckTitle;
     num=loadLabel();
     hint=trip.driving?(trip.travelling?'R 加速　空格刹停　1–3 / 5–7 钓场　4 港口':trip.spot?'已到钓区　停船后离舵钓鱼　B 蟹笼':'W 起航　T 挑战　空格刹停　4 返航'):trip.deckHint;
   }else if(!s){
     const pier=!trip.sailing&&trip.pose&&Math.hypot(trip.pose.x-10.25,trip.pose.z+84.82)<1.8;
     title=(pier?'灯塔堤 ×'+trade[0]:siteLabel(trip.area))+'　'+baitLabel(trip.lure)+' › '+names[targetFish()];
     const act=feeding(targetFish(),trip.area===0);
     title+=act>1.06?' ↑':act<.75?' ↓':'';
     num=loadLabel();
     hint=full()||a.loaded?(trip.ashore?'收竿后到栈桥尽头按 H 回船':trip.sailing?'Z 收竿　回舵位按 E 驾驶　4 导航返港':'M 去鱼市过秤　·　J 查看收购单'):trip.rod&&!trip.clear?'面向开阔水面　Z 收起钓竿':
       !log.baits[trip.lure]?outOfBait():'Q 换饵　E 蓄力抛竿　'+(trip.rod?'Z 收竿':'Z 拿竿')+'　J 图鉴';
   }else if(s==='aim'){
     p=a.power;left=a.school-tolerance();right=a.school+tolerance();
     title='抛投距离';num=reach(p).toFixed(1)+' m';
     hint=trip.spot?'鱼群正在移动　·　指针进入金色区时松开':'指针进入金色区时松开　·　瞄准鱼群';
   }else if(s==='wait'){
     const bite=a.time>=a.bite;
     title=bite?'咬钩了！　按 E 提竿':!trip.spot?(a.ideal?'落点准确　·　等待咬钩':'散钓　·　等待红漂下沉…'):a.ideal?'正中鱼群　·　等待咬钩':'等待红漂下沉…';
     num=bite?'提竿 '+Math.max(0,hookWindow()-a.time+a.bite).toFixed(1)+' s':baitLabel(trip.lure);
     if(bite){const span=hookWindow();left=.16/span;right=.70/span;p=(a.time-a.bite)/span}
     s=bite?'bite':'wait';
     hint=bite?'绿区提竿有加成　·　按住收线，松开卸力':trip.spot?'E 提竿　冲刺时松开 E，按 A / D 反向压竿':'E 提竿　　X 收竿';
   }else{
     p=a.tension;danger=a.risk>.02;
     left=margin();right=1-left;
     const rush=a.rush>.08;
     title=p<.16?'线松了！ 按住收线':p>.84?'太紧了！ 松开卸力':a.warning?'准备冲刺 · 松开':rush?'鱼在冲刺 · 松开':p>.68?'松开卸力':p<.38?'按住收线':a.perfect?'漂亮提竿　·　张力适中':'张力适中';
     num='剩余 '+a.remaining.toFixed(1)+' m';
     hint='按住 E 收线　·　松开卸力　·　保持在绿色区';
     if(trip.spot&&(rush||a.warning)){
       hint=(a.pull>0?'鱼向左窜　　D 向右压竿 →':'鱼向右窜　　← A 向左压竿')+
         (a.braced&&!a.reeling?'　✓ 稳住':'　松开 E');
     }
   }
   set(label,title);set(readout,num);set(note,hint);
   panel.dataset.state=s;
   panel.classList.toggle('risk',danger);
   panel.dataset.brace=s==='fight'&&trip.spot&&(a.warning||a.rush>.08)?(a.braced&&!a.reeling?'ok':'cue'):'';
   zone.style.left=(100*left)+'%';zone.style.width=(100*(right-left))+'%';pin.style.left=(100*p)+'%';
 };
}
