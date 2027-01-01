import {T,V,C,D,H,PI,TAU,cos,sin,rnd,pick,group,box,round,cyl,disc,ring,rod,rect,paint,stone,wall,rust,lit,glass,metal,wood,art,font,textArt} from './model.js';
import {puddle} from './water.js';
import {pivot,ball,path} from './model.js';
import {target} from './interact.js';
import {weigh,prices} from './activities.js';
import {roof,gable,windowFrame,splitWindow,drain,ac,laminar,logo,scuff,beamLight} from './carpentry.js';
import {crate,pile,pail,buoyRing} from './fittings.js';

function marketSign(){
 return art('marketname',768,128,(p,w,h)=>{
   p.fillStyle='#155474';p.fillRect(0,0,w,h);
   p.strokeStyle='#eeeece';p.lineWidth=3;p.strokeRect(7,7,w-14,h-14);
   logo(p,74,64,42,'#fff7d8');
   p.fillStyle='#fffae9';p.font=font(74,900);p.fillText('汐 見 港 漁 業 協 同 組 合',427,57,578);
   p.font=font(16,600);p.fillText('S H I O M I    F I S H E R I E S    C O O P E R A T I V E',422,104,536);
   scuff(p,w,h,2);
 });
}
function auction(){
 return art('auction',648,351,(p,w,h)=>{
  p.fillStyle='#203e38';p.fillRect(0,0,w,h);
  for(let j=0;j<1000;j++){p.fillStyle='#f6ffff06';p.fillRect(rnd(0,w),rnd(0,h),rnd(2,31),rnd(1,6))}
  p.fillStyle='#f8d78b';p.font=font(38,700);p.fillText('本日のセリ市況',202,35);
  p.font=font(23,500);p.fillStyle='#dcead6';p.fillText('七月二十一日　晴・雨',491,39);
  p.lineWidth=3;p.strokeStyle='#b9d5c2';
  for(let x of [18,181,292,451,632]){p.beginPath();p.moveTo(x,68);p.lineTo(x,329);p.stroke()}
  for(let y=68;y<=330;y+=52){p.beginPath();p.moveTo(18,y);p.lineTo(w-16,y+.7);p.stroke()}
  const rate=prices.map(n=>n.toLocaleString('ja-JP'));
  const rows=[['魚 種','水揚','円 / kg','漁 場'],['マアジ','36 箱',rate[0],'汐見沖'],['カツオ','18 箱','2,450','北ノ島'],['真 鯛','12 箱',rate[2],'灯台下'],['サバ','24 箱',rate[1],'沖ノ瀬']];
  rows.forEach((row,j)=>row.forEach((a,i)=>{
   p.font=font(j===0?25:32,500);p.fillStyle=j===0?'#ffea98':i===2?'#ffbc91':'#deeddf';
   p.fillText(a,[96,236,371,546][i],97+52*j+rnd(-2,1.5),i===0?129:107);
  }));
  scuff(p,w,h,1.28);
 });
}
function weighing(g,x,z){
 let p=pivot(g,x,0,z,-.36);
 round(p,metal(0x458a7b),0,.139,0,.824,.227,.686,.042);
 round(p,metal(C.steel),0,.285,.068,.772,.081,.572,.032);
 for(let i=-3;i<=3;i++)box(p,C.silver,i*.089,.336,.069,.018,.017,.48);
 rod(p,metal(0x458575),[0,.23,-.268],[0,1.042,-.268],.066);
 disc(p,C.ocean,0,1.081,-.212,.266,.231,28,H);
 disc(p,metal(C.silver),0,1.081,-.075,.248,.056,32,H);
 disc(p,C.pale,0,1.081,-.039,.224,.024,32,H);
 for(let i=0;i<28;i++){
   let a=TAU*i/28;
   box(p,C.ink,.186*cos(a),1.081+.186*sin(a),-.021,i%4===0?.048:.024,.009,.009,0,0,a);
 }
 const needle=pivot(p,0,1.081,-.009);
 rod(needle,C.red,[0,0,0],[.067,.149,0],.012,.005);
 disc(p,C.iron,0,1.081,0,.026,.016,10,H);
 rect(p,textArt('kg','30 kg',null,'#364648',106,44),0,.987,-.005,.159,.059);
 const batch=pivot(p);
 const lot=crate(batch,0,.344,.08,false,.027,'サバ');
 weigh(p,needle,batch);
 // Match the auction board behind the scale.
 const slip=art('lot-slip',380,247,(c,w,h)=>{
   c.fillStyle='#fff2c4';c.fillRect(0,0,w,h);
   c.fillStyle='#cd4a29';c.fillRect(0,0,w,58);
   c.font=font(34);c.fillStyle='#fff9dc';c.fillText('7.21　 沖 ノ 瀬',w/2,33);
   c.fillStyle='#14495a';c.font=font(72);c.fillText('サバ',90,122);
   c.font=font(44,700);c.fillText('980 円 / kg',130,205);
   c.fillStyle='#bf4929';c.font=font(105);c.fillText('24',293,112);
 });
 const card=group(lot,.264,.371,.279,.031);
 card.rotation.x=-.202;
 round(card,0xffe9a2,0,0,0,.208,.138,.006,.002);
 rect(card,slip,0,0,.0038,.204,.132);
 round(card,metal(0x395061),.067,-.057,.011,.043,.027,.018,.004);
 ring(card,metal(C.silver),.067,-.04,.019,.014,.0024);
 box(lot,C.iron,.331,.302,.278,.043,.028,.061);
}
function boots(g,x,y,z,c){
 let p=group(g,x,y,z,.172);
 for(let s of [-1,1]){
   let a=group(p,.139*s,0,0,.131*s);
   cyl(a,c,0,-.225,.054,.118,.088,.451,11);
   disc(a,C.ink,0,-.023,.054,.126,.034,13);
   disc(a,C.gold,0,-.054,.054,.118,.027,13);
   round(a,c,0,-.458,.144,.199,.166,.396,.071);
   round(a,C.rubber,0,-.536,.143,.212,.044,.397,.018);
   ring(a,C.iron,0,.051,.037,.065,.011);
   rod(a,C.iron,[0,.11,-.119],[0,.11,.097],.017);
 }
}
function iceBox(g){
 let a=group(g,.463,.015,-1.932);
 round(a,metal(0xe8eee5),0,.493,0,1.882,.934,.873,.064);
 box(a,metal(0x7b9498),0,.061,0,1.853,.1,.811);
 round(a,C.ocean,0,.942,0,1.945,.11,.912,.043);
 for(let s of [-1,1]){
   round(a,metal(C.white),.476*s,1.001,0,.929,.083,.88,.032);
   box(a,C.iron,s*.39,.946,.497,.216,.048,.087);
 }
 for(let i=0;i<5;i++)box(a,0x667987,.65,.182+i*.047,.441,.333,.016,.015);
 box(a,C.iron,-.682,.657,.441,.31,.14,.027);
 for(let s of [-1,1])disc(a,lit(s>0?0x53e082:0xff4d30),-.682+s*.067,.651,.463,.033,.024,9,H);
 rect(a,textArt('ice','氷','#177ab2','#f0f8ff',158,140,.83),0,.547,.443,.411,.375);
}
// The co-op sells bait from a small chilled case on the stacked crates.
function tackleCase(p){
 const cold=0x247783,ivory=0xfaf1d2,edge=metal(0x345863);
 const c=pivot(p,-1.725,.623,1.165);
 round(c,cold,0,.089,0,.884,.194,.57,.036);
 box(c,edge,0,.18,0,.847,.044,.518);
 for(const s of [-1,1]){
   round(c,edge,s*.422,.297,0,.033,.368,.54,.012);
   box(c,edge,s*.414,.537,-.222,.036,.278,.036);
 }
 for(let j=0;j<6;j++)box(c,C.ink,.077+j*.043,.09,.286,.019,.076,.005);
 for(let j=0;j<3;j++){
   const tray=group(c,(j-1)*.26,.301,0);
   tray.rotation.x=.327;
   round(tray,ivory,0,0,0,.244,.099,.424,.016);
   box(tray,0xabcbd2,0,.049,0,.223,.01,.4);
   for(let k=0;k<5;k++){
     const piece=group(tray,.013*sin(k*8),.067,(k-2)*.075,sin(k*5)*.12);
     if(!j){
       path(piece,0xff8960,[[-.076,0,0],[-.041,.005,-.021],[.016,.005,-.013],[.026,.005,.014],[.003,.005,.021]],.014,6,10);
       ball(piece,C.ink,-.069,.012,0,.005,.005,.005,6);
       ball(piece,0xffcca3,-.093,0,.011,.016,.005,.007,6);
     }else if(j===1){
       ball(piece,metal(C.silver),-.024,.003,0,.056,.01,.021,10);
       ball(piece,C.red,-.049,.011,0,.019,.004,.017,7);
       ring(piece,C.iron,.047,.003,0,.018,.003,H);
     }else{
       ball(piece,0x72acc4,-.01,.004,0,.072,.018,.023,9);
       ball(piece,C.ink,-.054,.015,.006,.006,.006,.006,7);
       ball(piece,0x508ba0,.066,.004,0,.018,.005,.025,7);
     }
   }
   rect(c,textArt('feedTag'+j,['オキアミ','スプーン','イワシ'][j],['#cf4f38','#158388','#284e83'][j],'#fffde5',112,36),tray.position.x,.194,.291,.236,.075);
 }
 box(c,lit(0xfff3ca),0,.486,-.203,.772,.022,.036);
 box(c,glass(.13),0,.451,.036,.797,.013,.538,.326);
 round(c,cold,0,.658,-.219,.882,.22,.065,.023);
 rect(c,textArt('feedSign','つりえさ  •  BAIT','#196570','#ffeda9',256,56,.71,9),0,.658,-.183,.825,.181);
 rect(c,textArt('feedIce','冷 蔵　❄',null,'#c5ebe3',108,30),-.216,.091,.287,.268,.068);
 target(c,[0,.319,.021],[.934,.881,.597],()=>'鱼饵柜 · 购买鱼饵',({openSupplies})=>openSupplies('bait'),2.68);
}
function marketInterior(g){
 const p=group(g,0,.013,0);
 const cream=0xf0ebd9;
 for(let x=-3.6;x<3.68;x+=.391)box(p,0xc0c9bd,x,1.879,-2.568,.021,3.75,.053);
 box(p,0x497369,0,.673,-2.517,7.242,1.31,.083);
 box(p,0x557169,0,1.373,-2.442,7.31,.057,.124);
 box(p,0x734833,-.621,2.314,-2.444,2.811,1.555,.102);
 rect(p,auction(),-.621,2.314,-2.387,2.686,1.428);
 box(p,C.wood,-.621,1.557,-2.34,2.821,.069,.206);
 for(let i=0;i<5;i++)box(p,i%3?C.white:C.gold,-1.55+i*.28,1.602,-2.281,.112,.022,.019);
 box(p,wood(0x94724c),2.211,2.511,-2.45,1.84,.096,.157);
 boots(p,1.751,2.337,-2.257,0xffb91a);boots(p,2.507,2.337,-2.244,0x32688a);
 iceBox(p);tackleCase(p);
 weighing(p,.277,.362);
 for(let j=0;j<3;j++){
   for(let k=0;k<2;k++){
    pile(p,-2.857+k*.921,0,-1.738+j*.684,3+(j+k)%3,j===1,.025,false);
   }
 }
 for(let a of [[-1.686,.423,3,false],[-2.693,1.109,4,true],[-1.725,1.165,2,false],[1.748,-1.389,3,true],[2.717,-1.43,2,false],[2.717,-.653,3,false],[2.426,.452,1,true],[1.688,.756,2,false]])pile(p,a[0],0,a[1],a[2],a[3],rnd(-.093,.093),true);
 for(let i=0;i<39;i++){
  let x=rnd(-1.536,1.83),z=rnd(.915,2.673);
  if(i%3===0)z=rnd(-1.442,-.442);
  let ice=paint(pick([0xbce9eb,0xd9f5f5,0xe9fff5,0xd6faff]),22);
  round(p,ice,x,.055,z,rnd(.039,.144),rnd(.066,.117),rnd(.067,.122),.012,rnd(-.53,.53),rnd(0,3),rnd(-.37,.53));
 }
 for(let j of [-1,1])pail(p,2.327+j*.281,0,1.453,j===1?C.blue:0xb9cdc9,.234);
 // The visible underside of the mezzanine receives caustics.
 box(g,paint(0xf0f0d9,10),0,4.11,0,7.63,.118,5.33);
 for(let i of [-1,0,1]){
  box(g,C.iron,0,3.985,i*1.982,7.578,.18,.142);
  box(g,metal(C.steel),0,3.877,i*1.982,7.585,.042,.221);
 }
 for(let x of [-2.428,.217,2.578])laminar(g,x,3.556,-.246,1.514);
 for(let x of [-2.21,-1.639,-.535,.83,1.603,2.396]){
   beamLight(g,[x,3.712,2.61],[x+1.43,.09,-.267],rnd(.129,.336),rnd(.127,.221));
 }
 for(let j=0;j<4;j++){
   let z=-1.95+j*1.323;
   beamLight(g,[-3.753,3.188,z],[-1.153,.073,z-1.437],.312,.198);
 }
}
export function wharfMarket(p){
 const g=group(p,-12.817,D,-.302,H);
 const w=7.64,d=5.34,cream=0xe4e5d7,teal=0x217788,roofblue=0x33728a;
 box(g,stone(0xbdbdb0),0,.006,0,w,.012,d);
 box(g,cream,0,2.05,-d*.5,w,4.1,.135);
 for(let s of [-1,1]){
   let side=group(g,s*w*.5,0,0,s*H);
   box(side,cream,0,1.351,0,d,2.705,.14);
   box(side,0x549590,0,.621,.051,d,1.249,.102);
   box(side,cream,0,3.911,0,d,.43,.132);
   for(let j=0;j<32;j++){
    let x=-2.56+j*.165;
    box(side,j%5===0?0xccd1c5:0xe8e8d9,x,1.975,.091,.032,1.458,.054);
    box(side,0x619e99,x,.689,.124,.032,1.124,.052);
   }
   box(side,0x869e98,0,.089,.127,d,.181,.13);
   for(let j of [-1,1])box(side,cream,j*2.517,3.214,.03,.342,1.072,.149);
   windowFrame(group(side,0,3.179,0),4.748,1.015,6,1,0x385566,glass(.121));
   let h=group(g,3.289*s,0,d*.5);
   box(h,cream,0,2.011,0,1.073,4.027,.149);
   box(h,teal,0,.596,.072,1.104,1.206,.088);
   box(h,0x37626d,s*.472,2.07,.089,.188,4.14,.198);
   box(h,C.iron,-s*.531,1.709,.079,.163,3.422,.221);
   for(let j=0;j<6;j++)box(h,0xd9dcd3,-.394+j*.159,2.513,.083,.033,2.586,.045);
   drain(g,s*3.912,2.374,4.13,0x376175,s*.221);
 }
 for(let i=0;i<38;i++)box(g,0xcad2c9,-3.727+.201*i,1.832,-2.762,.039,3.666,.043);
 box(g,0x4c8d89,0,.608,-2.807,w,1.219,.044);
 box(g,teal,0,3.484,2.697,5.633,.234,.322);
 box(g,0xc4cdc6,0,4.121,2.682,7.77,.125,.156);
 windowFrame(group(g,0,3.831,2.677),5.604,.534,8,1,0x345866,glass(.13));
 // Open below shoulder height, with the slats rolled to just below the clerestory.
 const opening=2.222;
 for(let i=0;i<15;i++){
   let y=opening+.038+i*.077;
   box(g,metal(i%3===0?0xa8babc:0xb4c5c0),0,y,2.69,5.399,.075,.11);
   box(g,0x859fa1,0,y+.034,2.756,5.385,.011,.037);
 }
 box(g,metal(0x597780),0,opening,2.692,5.461,.084,.145);
 for(let x of [-1.453,1.453])box(g,C.iron,x,opening+.104,2.786,.306,.066,.051);
 rect(g,textArt('stock','第一荷捌所　　01',null,'#487479',432,72),0,2.757,2.784,2.078,.344);
 for(let s of [-1,1]){
   disc(g,0xadc5c4,s*2.992,3.258,2.84,.171,.158,12,H);
   disc(g,lit(0xffefb9),s*2.992,3.257,2.933,.124,.06,15,H);
 }
 gable(g,w,d,4.099,1.523,0xd9e4db);
 for(let j=-16;j<=16;j++){
  let h=1.45-Math.abs(j)*.087;
  box(g,0xb8ccc7,j*.218,4.126+h*.5,2.751,.039,h,.068);
  box(g,0xcad9d7,j*.218,4.126+h*.5,-2.755,.041,h,.051);
 }
 roof(g,8.317,6.061,3.998,1.716,roofblue,false);
 box(g,wood(0x6c4f3a),0,4.512,2.894,4.177,.79,.168);
 rect(g,marketSign(),0,4.512,2.987,4.09,.693);
 for(let j of [-1,1])for(let i of [-1,1])disc(g,metal(C.steel),2.019*j,4.512+.318*i,2.999,.026,.021,6,H);
 // Pitched exhaust caps and flashed roof penetrations.
 for(let z of [-1.6,.85]){
   disc(g,rust(C.steel),-.762,5.461,z,.213,.563,12);
   disc(g,C.iron,-.762,5.713,z,.268,.072,14);
   cyl(g,C.silver,-.762,5.81,z,.06,.366,.171,14);
 }
 ac(g,2.369,.009,-2.97,PI);
 ac(g,1.071,.009,-2.97,PI);
 box(g,rust(0xb7afa0),-3.197,1.826,2.84,.614,.761,.234);
 rect(g,textArt('power','高圧危険','#edbe52','#764536',192,57),-3.192,1.98,2.963,.478,.138);
 for(let j=0;j<3;j++)box(g,0x566364,-3.211,1.543+j*.056,2.964,.348,.024,.033);
 buoyRing(g,3.263,1.777,2.878,.381);
 // Repair shop on the short wall.
 let side=group(g,-3.981,0,-.267,-H);
 box(side,wood(0x8a7458),0,1.084,0,1.34,2.16,.067);
 for(let i=-3;i<=3;i++)box(side,wood(0x967956),i*.168,1.081,.049,.151,2.11,.036);
 splitWindow(side,0,1.537,.063,.968,.803,0,3,1);
 box(side,metal(teal),0,2.221,.136,1.741,.078,.621,.16);
 disc(side,metal(C.steel),.463,1.053,.113,.052,.094,12,H);
 marketInterior(g);
 puddle(p,-10.662,-.221,1.52,.818,-.62,D+.024);
 puddle(p,-12.943,.658,1.53,.686,.62,D+.024);
}

