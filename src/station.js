import {T,C,D,H,PI,TAU,cos,sin,pick,mod,group,pivot,motion,box,round,disc,ball,ring,rod,beam,path,line,rect,paint,stone,lit,glass,metal,wood,rope,art,font,textArt} from './model.js';
import {device,target,value} from './interact.js';
import {roof,gable,windowFrame,drain,ac,laminar,scuff,beamLight,planter} from './carpentry.js';
import {kettle,mug} from './fittings.js';
import {seaChime} from './strand.js';
import {exhibition} from './journal.js';
import {ferryStop} from './keepsakes.js';
function schedule(){
 return art('timetable',512,382,(p,w,h)=>{
   p.fillStyle='#f2e7c8';p.fillRect(0,0,w,h);
   p.fillStyle='#276677';p.fillRect(0,0,w,65);
   p.fillStyle='#fffbdf';p.font=font(35);p.fillText('汐見港　定期船 時刻表',w/2,34);
   p.fillStyle='#bb5a3b';p.font=font(22);p.fillText('汐見　→　白波島',132,92);p.fillText('白波島　→　汐見',381,92);
   p.strokeStyle='#638e89';p.lineWidth=2;
   const a=['06:40','08:05','10:20','12:15','14:00','16:35','18:10'];
   const b=['07:10','09:05','11:25','12:50','15:10','17:05','18:40'];
   for(let i=0;i<7;i++){
    p.strokeRect(16,112+i*31,480,31);p.fillStyle=i%2===0?'#355869':'#4e7167';p.font=font(21,600);
    p.fillText(a[i]+'　しおかぜ',133,129+i*31);p.fillText(b[i]+'　しらなみ',382,129+i*31);
   }
   p.strokeRect(253,112,2,217);
   p.fillStyle='#b95338';p.font=font(17);p.fillText('大人　480円　　 こども　240円　　 片道  15分',w/2,354);
   scuff(p,w,h,2.2);
 });
}
function print(){
 return art('travelPrint',262,372,(p,w,h)=>{
  p.fillStyle='#fee9bd';p.fillRect(0,0,w,h);
  p.fillStyle='#65c7d5';p.fillRect(8,8,w-16,h-16);
  p.fillStyle='#ffeba1';p.beginPath();p.arc(176,141,52,0,TAU);p.fill();
  for(let j=0;j<4;j++){
    p.fillStyle=['#8dcba3','#67a97d','#417a66','#286473'][j];
    p.beginPath();p.moveTo(8,243);for(let x=8;x<255;x+=4)p.lineTo(x,189+j*13+20*sin(x*.024+j*1.42)+6*cos(.058*x+j));
    p.lineTo(254,247);p.fill();
  }
  p.fillStyle='#158eac';p.fillRect(8,227,w-16,137);
  p.fillStyle='#fffbde';p.beginPath();p.moveTo(56,286);p.lineTo(137,182);p.lineTo(137,286);p.fill();
  p.fillStyle='#fda56e';p.beginPath();p.moveTo(142,282);p.lineTo(144,203);p.lineTo(195,282);p.fill();
  p.fillStyle='#f4fbcc';p.fillRect(48,293,151,8);
  p.font=font(38,900);p.fillText('夏の白波島',w/2,49,w-24);
  p.font=font(19);p.fillText('海まで、あと少し。',w/2,337);
  scuff(p,w,h,2.6);
 });
}
function clock(g){
 let h=group(g,.379,2.321,-1.982,-.058);h.rotation.z=-.113;
 const brown=wood(0x81432a);
 disc(h,brown,0,0,0,.356,.128,32,H);
 disc(h,C.pale,0,0,.073,.312,.034,32,H);
 ring(h,metal(0xc49860),0,0,.089,.303,.013,0,0,0,33);
 rect(h,art('clock',255,255,(p,w,h)=>{
   p.fillStyle='#394941';p.font=font(25,700);
   for(let i=1;i<=12;i++){
    let a=i*PI/6;p.fillText(String(i),127+sin(a)*107,128-cos(a)*106);
    for(let j=1;j<5;j++){let b=a+j*PI/30;p.fillRect(127+sin(b)*117,127-cos(b)*117,2,3)}
   }
   p.font=font(12,700);p.fillText('NAGI',127,173);
 }),0,0,.099,.59,.59);
 const hour=pivot(h,0,0,.112),minute=pivot(h,0,0,.118);
 rod(hour,C.ink,[0,0,0],[0,.17,0],.012);
 rod(minute,C.ink,[0,0,0],[0,.248,0],.007);
 let sec=pivot(h,0,0,.124);
 rod(sec,C.red,[0,-.05,0],[0,.277,0],.004);
 disc(h,C.gold,0,0,.139,.02,.016,11,H);
 // There are just under eight minutes left until the 16:35 sailing.
 motion((t,w)=>{
   const s=w?.clock??(16*3600+27*60+13+Math.floor(t));
   hour.rotation.z=-TAU*mod(s,43200)/43200;
   minute.rotation.z=-TAU*mod(s,3600)/3600;
   sec.rotation.z=-TAU*mod(s,60)/60;
 });
}
function radio(g,x,y,z,a=.05){
 let q=group(g,x,y,z,a),walnut=wood(0x945032);
 round(q,walnut,0,.221,0,.676,.424,.243,.041);
 round(q,C.rope,0,.221,.132,.609,.351,.039,.012);
 round(q,C.ink,-.123,.222,.156,.289,.306,.025,.012);
 disc(q,0x564a3d,-.124,.226,.169,.14,.012,18,H);
 for(let j=-5;j<=5;j++)box(q,0xba9059,-.127+j*.023,.223,.178,.011,.305,.023);
 box(q,C.ink,.155,.278,.154,.229,.128,.025);
 box(q,lit(0xffc75b),.157,.272,.174,.203,.049,.016);
 for(let j=-5;j<=5;j++)box(q,0x794936,.154+.018*j,.281,.185,.006,.019+(j%2===0?.01:0),.009);
 for(let s of [-1,1]){
   disc(q,C.iron,.156+.068*s,.143,.177,.048,.036,14,H);
   disc(q,C.silver,.156+.068*s,.143,.203,.037,.028,14,H);
 }
 path(q,C.walnut,[[-.19,.428,0],[-.175,.521,0],[.175,.521,0],[.189,.428,0]],.018);
 rod(q,metal(C.silver),[.245,.423,-.047],[.498,.975,-.047],.011,.006);
 ball(q,C.iron,.498,.975,-.047,.02);
}
export function bench(p,x,y,z,width=2.215,angle=0){
 const g=group(p,x,y,z,angle);
 for(let s of [-1,1]){
  let u=s*width*.382;
  for(let d of [-1,1])box(g,C.iron,u,.222,d*.211,.068,.455,.076);
  box(g,C.iron,u,.377,0,.072,.081,.58);
  beam(g,C.iron,[u,.301,-.2],[u,1.013,-.322],.066);
  rod(g,C.iron,[u,.415,.223],[u,.706,.23],.029);
  box(g,wood(C.wood),u,.702,.01,.096,.049,.491);
 }
 for(let j=0;j<4;j++)round(g,wood(j%2?0xb47036:0xc78247),0,.443,j*.143-.211,width,.069,.132,.018);
 for(let j=0;j<3;j++)round(g,wood(j%2?0xc98341:0xb76d38),0,.641+j*.142,-.223-j*.026,width,.13,.065,.016,-.16);
 for(let s of [-1,1])for(let j=0;j<3;j++)disc(g,metal(C.steel),s*width*.383,.642+j*.141,-.189-j*.026,.013,.009,7,H);
}
function interior(g){
 let p=group(g,0,.148,0);
 for(let j=0;j<26;j++){
   box(p,wood(pick([0xba8a5c,0xcd9862,0xb27a4f,0xc48a5b])),0,-.051,-1.986+j*.16,5.722,.091,.156);
 }
 for(let j=-12;j<=12;j++){
   box(p,wood(j%2?0x986948:0xa7744f),j*.228,.573,-2.031,.224,1.124,.051);
 }
 box(p,wood(C.walnut),0,1.15,-1.983,5.769,.079,.095);
 box(p,C.walnut,0,.076,-1.984,5.699,.152,.139);
 box(p,wood(C.wood),-1.271,1.979,-1.976,1.971,1.44,.093);
 rect(p,schedule(),-1.271,1.979,-1.919,1.891,1.385);
 rect(p,print(),1.763,2.031,-1.996,.847,1.189,0,0,.033);
 for(let s of [-1,1])box(p,0xece2be,1.763+.29*s,2.611,-1.977,.117,.073,.008);
 clock(p);
 bench(p,-1.18,0,-1.311,2.532);
 bench(p,-2.29,0,.482,1.827,H);
 let side=group(p,1.437,0,-1.456);
 box(side,wood(C.wood),0,.791,0,1.613,.109,.697);
 for(let j of [-1,1])for(let k of [-1,1])box(side,wood(0x825038),.668*j,.387,.261*k,.088,.779,.089);
 box(side,wood(C.wood),0,.267,0,1.433,.069,.527);
 radio(side,-.297,.851,.046,-.165);
 kettle(side,.42,.85,-.017,0xe3bc62,.162);
 mug(side,.223,.849,.186,0xd1eae5,1.41);
 for(let j=0;j<4;j++)box(side,[0x6c8e87,0xb7794a,0xe2deb2,0x9daa8b][j],-.386,.351+j*.067,0,.36,.066,.387,0,.071*j);
 planter(p,2.293,0,-.734,1.085,0x58a442);
 planter(p,-2.331,0,1.51,.701,0x529347);
 // A side map and a brochure rack near the sliding door.
 let rack=group(p,2.601,0,1.147,-H);
 box(rack,wood(C.walnut),0,.551,0,.737,1.102,.419);
 for(let j=0;j<3;j++){
   box(rack,C.rope,0,.609+j*.204,.218,.754,.116,.063);
   for(let i=-1;i<=1;i++){
    rect(rack,i?print():schedule(),.224*i,.724+j*.199,.211,.212,.222,0,-.112);
   }
 }
 laminar(p,0,2.831,-.686,1.851);
 beamLight(g,[-2.764,2.835,.45],[-.345,.121,-1.313],.501,.089);
}
function officeSign(){
 return art('waitSign',644,131,(p,w,h)=>{
  p.fillStyle='#f3edd6';p.fillRect(0,0,w,h);
  p.strokeStyle='#286265';p.lineWidth=5;p.strokeRect(7,7,w-14,h-14);
  p.fillStyle='#276268';p.font=font(65,900);p.fillText('汐 見 港　待 合 所',w*.5,54,557);
  p.font=font(21);p.fillText('S H I O M I   •   F E R R Y   T E R M I N A L',w*.5,103,501);scuff(p,w,h);
 });
}
export function waitingRoom(p){
 let g=group(p,-13.001,D,8.017,H);
 const cream=0xece1c3,brown=wood(0x744935),teal=0x397c79;
 const w=5.869,d=4.289;
 box(g,stone(C.stone),0,.021,0,w,.046,d);
 round(g,stone(0xc8c9ba),0,.079,.02,w+.133,.104,d+.119,.022);
 box(g,cream,0,1.651,-d*.5,w,3.321,.147);
 for(let s of [-1,1]){
   let q=group(g,s*w*.5,0,0,s*H);
   box(q,cream,0,.679,0,d,1.327,.116);
   box(q,cream,0,3.063,0,d,.618,.141);
   for(let j=0;j<8;j++)box(q,wood(j%2?0x955d36:0xaa704a),0,.167+j*.141,.062,d,.134,.055);
   for(let i of [-1,1])box(q,cream,i*1.767,2.027,0,.771,1.481,.129);
   windowFrame(group(q,0,2.027,0),2.778,1.447,4,1,brown,glass(.114));
   for(let k of [-1,1])box(g,brown,s*(w/2-.027),1.689,d*.5*k,.189,3.346,.169);
   drain(g,(w/2+.098)*s,1.929,3.524,0x496d6a,s*.239);
   let frame=group(g,s*1.944,1.421,d/2);
   windowFrame(frame,1.702,2.616,2,1,teal,glass(.096));
   box(frame,teal,0,-.781,.071,1.681,.049,.054);
 }
 for(let s of [-1,1]){
   box(g,brown,s*1.072,1.479,d/2+.04,.132,2.845,.137);
   box(g,wood(0x956340),s*1.432,1.439,-2.238,.091,2.878,.064);
 }
 // Sliding glass door, left ajar.
 const track=pivot(g,0,1.425,2.269),door=pivot(track,.402);
 const open=device('waiting',false,.63);
 target(door,[0,0,0],[1.301,2.514,.232],()=>open.on?'拉回玻璃门':'推开玻璃门',({camera,mode})=>{
   const p=camera.position;
   if(mode==='walk'&&open.on&&Math.abs(p.x+10.732)<.31&&p.z>7.56&&p.z<9.33)return '请先让开门口';
   open.on=!open.on;
 });
 motion((t,w)=>door.position.x=.402+.932*value('waiting',w));
 windowFrame(door,1.294,2.561,1,1,0x315759,glass(.138),false);
 box(door,teal,0,-1.091,.018,1.256,.36,.071);
 rod(door,metal(C.silver),[-.516,-.237,.156],[-.516,.179,.156],.019);
 rect(door,textArt('open','営 業 中','#fbecd6','#a94e3b',198,66),-.307,.81,.051,.328,.115,0,0,-.044);
 line(door,C.iron,[[-.397,.851,.047],[-.297,1.023,.047],[-.209,.851,.047]],.0028,4);
 box(g,metal(0xa8b8b2),0,.121,2.254,2.243,.037,.227);
 box(g,cream,0,3.06,d/2,w,.617,.134);
 box(g,wood(0x654737),0,2.773,d/2+.077,w+.281,.131,.198);
 round(g,stone(0xdcd9c5),0,.064,2.661,5.833,.128,.817,.041);
 for(let j=0;j<7;j++)box(g,0xc5c5af,-2.46+.82*j,.131,2.643,.015,.008,.819);
 box(g,paint(0xf3ecd1,10),0,3.32,0,w,.088,d);
 gable(g,w,d,3.331,1.05,cream);
 roof(g,6.601,5.26,3.278,1.238,0xa8523b,true);
 box(g,brown,0,3.391,2.491,3.361,.813,.184);
 rect(g,officeSign(),0,3.391,2.592,3.224,.661);
 // Old painted verandah with narrow canvas scallops.
 let awning=group(g,0,2.887,2.754);
 awning.rotation.x=.133;
 for(let j=0;j<22;j++){
  let x=(j-10.5)*.262,c=j%2?0xeae5cc:0x387e7b;
  box(awning,c,x,0,0,.263,.069,1.141);
  box(awning,c,x,-.111,.533,.264,.161,.069);
  disc(awning,c,x,-.174,.538,.131,.052,14,H);
 }
 for(let s of [-1,1]){
   disc(g,metal(0x3c7170),s*2.744,1.414,3.166,.044,2.798,9);
   rod(g,metal(0x3c7170),[s*2.738,2.29,3.166],[s*2.738,2.794,2.648],.024);
 }
 ac(g,-1.68,.011,-2.451,PI);
 interior(g);
 planter(g,-2.492,.131,2.574,.806,0x59904f,true);
 planter(g,2.422,.131,2.57,.567,0x5a8c4b,true);
 ferryStop(g);exhibition(g);seaChime(g,-.837,2.852,2.935);
}

