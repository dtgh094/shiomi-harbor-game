import {C,H,PI,TAU,cos,sin,rnd,pick,group,pivot,motion,box,round,cyl,disc,ball,ring,rod,beam,path,line,surface,quad,rect,paint,lit,glass,lightGlass,metal,wood,hull,rope,art,font,textArt} from './model.js';
import {lampPanel} from './tides.js';
import {mug} from './fittings.js';
import {beamLight} from './carpentry.js';

function instrumentArt(kind){
 return art('device'+kind,288,204,(p,w,h)=>{
  p.fillStyle='#082f42';p.fillRect(0,0,w,h);
  p.fillStyle='#0d4147';p.fillRect(5,20,226,172);
  p.strokeStyle='#267573';p.lineWidth=1.25;
  if(kind===0){
   for(let i=0;i<4;i++){p.beginPath();p.arc(114,104,20*(i+1),0,TAU);p.stroke()}
   for(let j=0;j<8;j++){p.beginPath();p.moveTo(114,104);p.lineTo(114+cos(j*PI/4)*85,104+sin(j*PI/4)*85);p.stroke()}
   let grad=p.createConicGradient(-1.92,114,104);grad.addColorStop(0,'#54ffcf');grad.addColorStop(.025,'#6dfff366');grad.addColorStop(.21,'#3bffa200');grad.addColorStop(1,'#0f727800');
   p.fillStyle=grad;p.beginPath();p.arc(114,104,81,0,TAU);p.fill();
   for(let i=0;i<37;i++){p.fillStyle=pick(['#68ffc8','#ffd849','#80e8bf']);let a=rnd(0,TAU),r=rnd(11,80);p.fillRect(114+cos(a)*r,104+sin(a)*r,4,2.8)}
   p.fillStyle='#50fa9f';p.beginPath();p.moveTo(66,44);p.lineTo(49,68);p.lineTo(52,97);p.lineTo(39,128);p.lineTo(24,90);p.lineTo(40,54);p.fill();
  }else{
   for(let j=0;j<8;j++)p.strokeRect(7,20,222,j*24);
   for(let x=0;x<221;x+=2){
    let a=127+13*sin(x*.056)+rnd(-6,6)+21*cos(.032*x);
    for(let i=0;i<4;i++){p.fillStyle=['#1ac9de','#89d887','#ffdb4d','#fd7145'][i];p.fillRect(x+7,a+i*6,2,185-a-i*6)}
    p.fillStyle='#26dbe9';p.fillRect(x+7,21,2,rnd(3,9));
   }
   for(let i=0;i<24;i++){
    p.strokeStyle=pick(['#f2d140','#3ad5bd','#ff7c38']);p.lineWidth=2;p.beginPath();p.arc(rnd(16,215),rnd(36,103),rnd(3,9),4,5.41);p.stroke();
   }
  }
  p.fillStyle='#96fff1';p.font=font(13);p.fillText(kind?'FISH FINDER    50 kHz':'MARINE  RADAR     NM   0.5',110,10);
  p.fillStyle='#ffeb86';p.font=font(14);p.fillText(kind?'18.3m':'23°',259,29,53);
  for(let i=0;i<6;i++){p.fillStyle=['#7ddfcc','#c8e4bb','#b8ede0'][i%3];p.fillRect(244,57+i*22,32-i%3*6,4)}
 },9);
}
function notes(type){
 return art('cabinNote'+type,type===1?172:254,type===0?203:252,(p,w,h)=>{
   p.fillStyle='#ffefd2';p.fillRect(0,0,w,h);
   if(type===0){
    p.fillStyle='#9ddad5';p.fillRect(7,7,w-14,h-14);
    p.strokeStyle='#6298aa';p.lineWidth=1;
    for(let i=0;i<10;i++){p.strokeRect(6,6,w-12,i*20);p.strokeRect(7,7,i*25,h-14)}
    p.fillStyle='#e2d794';
    for(let j=0;j<3;j++){
      p.beginPath();
      for(let i=0;i<26;i++){let a=TAU*i/26,r=rnd(17,34);p.lineTo([63,200,153][j]+cos(a)*r*1.21,[64,131,34][j]+sin(a)*r)}
      p.closePath();p.fill();p.stroke();
    }
    p.strokeStyle='#a05036';p.setLineDash([5,3]);p.lineWidth=2.2;p.beginPath();p.moveTo(29,147);p.lineTo(101,114);p.lineTo(144,86);p.lineTo(231,71);p.stroke();
    p.setLineDash([]);p.beginPath();p.arc(51,147,17,0,TAU);p.stroke();
    p.fillStyle='#245262';p.font=font(12);p.fillText('汐見湾　1 : 25,000',161,182);
   }else if(type===1){
    p.fillStyle='#27507b';p.fillRect(6,8,w-12,34);p.fillStyle='#fff9db';p.font=font(20);p.fillText('潮 汐 表',w/2,25);
    p.font=font(11,500);p.strokeStyle='#6a969e';
    for(let j=0;j<12;j++){
      p.fillStyle=j%4?'#30425b':'#bd4d30';p.fillText((10+j)+'     0'+(j%9)+':24      1'+(j+3)%10+':36',w/2,54+16*j);p.strokeRect(10,45+j*16,w-20,16);
    }
   }else{
    let y=11;p.fillStyle='#7fcfe3';p.fillRect(12,y,w-24,h-55);
    p.fillStyle='#197e99';p.fillRect(12,86,w-24,h-133);
    p.fillStyle='#f4da9c';p.fillRect(12,138,w-24,68);
    p.save();p.translate(w/2,117);p.rotate(-.23);p.fillStyle='#20475a';p.beginPath();p.ellipse(0,0,73,34,0,0,TAU);p.fill();
    p.beginPath();p.moveTo(54,0);p.lineTo(99,-38);p.lineTo(98,36);p.fill();p.fillStyle='#dfebcd';p.beginPath();p.ellipse(-4,7,62,21,0,0,TAU);p.fill();
    p.fillStyle='#061b20';p.beginPath();p.arc(-38,-7,5,0,TAU);p.fill();p.restore();p.fillStyle='#634132';p.font=font(18,500);p.fillText('7.21　初鰹  6.8 kg',w/2,h-21);
   }
 });
}
function instruments(p){
 // Consoles face the open after door. Radar sweep has a real eccentric pivot.
 for(let j=0;j<2;j++){
  let g=group(p,j===0?-.296:.23,1.728,-.708);
  g.rotation.x=-.148;
  round(g,0x1c3742,0,0,0,.416,.318,.11,.025);
  round(g,0x314e58,0,.001,.051,.392,.291,.02,.009);
  rect(g,instrumentArt(j),-.013,.006,.067,.337,.237);
  for(let i=0;i<4;i++)disc(g,lit([C.red,C.gold,C.mint,C.pale][i]),.173,.09-i*.055,.07,.013,.012,10,H);
  let foot=group(p,j===0?-.296:.23,1.5,-.708);
  rod(foot,C.iron,[0,0,0],[0,.15,0],.032);
  if(!j){
    let sweep=pivot(g,-.048,.003,.069);
    rod(sweep,lit(0x85ffad),[0,0,0],[0,.09,0],.0022,.0012,5);
    motion(t=>sweep.rotation.z=-1.51*t);
  }
 }
}
function coat(p){
 let g=group(p,-.826,1.646,.64,H);
 rod(g,C.iron,[0,.551,-.03],[0,.551,.119],.016);
 ring(g,C.silver,0,.51,.091,.046,.008,0,0,0,14,6,PI*1.5);
 line(g,C.honey,[[0,.49,.091],[-.247,.352,.094],[.247,.352,.094],[0,.49,.091]],.011);
 let main=0xffbb0a,side=0xe29011;
 surface(g,main,18,8,(u,t)=>{
  let a=u*TAU,r=.221-.027*t+.021*cos(a*6+.41*t);
  return [cos(a)*r,.4-.926*t+.023*cos(a*3+.5)*t,.101+sin(a)*r*.45];
 });
 for(let s of [-1,1]){
  rod(g,main,[s*.179,.358,.09],[s*.29,-.236,.109],.091,.06,11);
  rod(g,side,[s*.284,-.204,.11],[s*.295,-.279,.124],.066,.069,11);
  box(g,side,s*.111,-.248,.195,.127,.141,.019,0,0,s*.084);
 }
 ball(g,main,0,.373,.134,.193,.133,.114,12);
 ball(g,side,0,.396,.182,.122,.075,.077,10);
 line(g,0xba7716,[[0,.278,.212],[.01,-.033,.217],[.018,-.509,.218]],.006);
 for(let j=0;j<5;j++)ball(g,C.iron,.022,.223-j*.155,.218,.01,.009,.008,6);
}
export const steering=[];
function wheel(p,type){
 const base=pivot(p,-.271,1.384,-.287);base.rotation.x=-.232;
 const g=pivot(base);
 motion((t,w)=>g.rotation.z=w?.live?(steering[type]||0):0);
 disc(g,metal(C.steel),0,0,-.094,.058,.207,14,H);
 ring(g,C.rubber,0,0,0,.196,.022,0,0,0,32,8);
 ring(g,metal(C.silver),0,0,.018,.195,.0044);
 for(let j=0;j<6;j++){
  let a=TAU*j/6;
  rod(g,C.silver,[0,0,0],[cos(a)*.191,sin(a)*.191,0],.014,.011);
 }
 disc(g,C.iron,0,0,.006,.057,.046,16,H);
 disc(g,C.gold,0,0,.035,.033,.017,16,H);
 ball(g,C.ink,.132,.148,.048,.028,.029,.034);
}
function detail(p,type){
 // Compass, twin throttles, binocular radio, coiled handset cable, chart and log book.
 round(p,0x648892,0,1.123,-.738,1.678,.876,.499,.052);
 round(p,metal(0x294650),0,1.524,-.736,1.748,.086,.536,.024);
 box(p,wood(0xb0733e),0,1.469,-.455,1.69,.052,.056);
 for(let j=0;j<12;j++){
   let xx=-.694+j*.128;
   disc(p,j%3===0?lit(0xff672d):C.ink,xx,1.367,-.479,.032,.038,12,H);
   box(p,C.pale,xx,1.287,-.487,.067,.013,.012);
 }
 for(let i=0;i<2;i++){
   rod(p,C.ink,[.19+.082*i,1.29,-.45],[.19+.082*i,1.477,-.314],.012);
   ball(p,i?C.red:C.ink,.19+.082*i,1.477,-.314,.032);
 }
 wheel(p,type);instruments(p);lampPanel(p,type,-.644,1.565,-.621);
 disc(p,metal(0x417776),.674,1.738,-.675,.071,.329,20);
 disc(p,metal(C.silver),.674,1.922,-.675,.073,.056,20);
 disc(p,C.ink,.674,1.962,-.675,.058,.034);
 disc(p,C.ink,.674,1.587,-.675,.075,.035);
 ring(p,C.ink,.747,1.802,-.672,.067,.014,0,0,0,15,6,PI*1.73);
 mug(p,.493,1.572,-.554,C.white,1.13);
 let star=group(p,.874,1.49,.158,-H);
 box(star,wood(0x99633a),0,0,0,.752,.573,.032);
 rect(star,notes(0),-.129,.004,.022,.426,.352,0,0,-.029);
 rect(star,notes(1),.216,-.041,.03,.226,.364,0,0,.076);
 for(let x of [-.114,.215])round(star,metal(C.silver),x,.181,.044,.124,.056,.03,.013);
 const port=group(p,-.866,1.799,-.244,H);
 rect(port,notes(2),0,.15,.031,.247,.244,0,0,-.129);
 rect(port,notes(1),.317,-.005,.037,.192,.298,0,0,.063);
 box(port,C.rope,-.021,.275,.042,.095,.036,.008);
 box(port,C.rope,.311,.152,.043,.095,.036,.008);
 const charm=group(p,-.637,2.271,-.751,.34);
 ring(charm,C.red,0,.155,0,.047,.009);
 path(charm,C.red,[[-.064,.103,.01],[0,.129,.006],[.072,.101,.01]],.007);
 round(charm,0xbc2e26,0,0,0,.159,.217,.029,.016);
 rect(charm,textArt('safety','大漁','#fdd776','#913e22',112,62),0,.011,.018,.135,.075);
 for(let i=-2;i<=2;i++)rod(charm,C.gold,[0,-.113,.01],[.009*i,-.189,.01],.004);
 coat(p);
 // Swivel seat leaving the companionway open.
 disc(p,C.steel,-.305,.943,.243,.062,.543);
 disc(p,C.iron,-.305,.725,.243,.161,.082);
 round(p,0x4b878d,-.305,1.138,.246,.493,.129,.421,.057);
 round(p,0x55999b,-.305,1.37,.45,.479,.406,.086,.041,.14);
 for(let s of [-1,1])rod(p,metal(C.iron),[-.305+s*.151,1.084,.327],[-.305+s*.153,1.462,.454],.022);
}
function roofGear(g,accent,type){
 // Radome, anchor light, VHF whips, small metal searchlight.
 disc(g,C.ink,-.382,2.919,-.526,.249,.067);
 cyl(g,metal(C.white),-.382,3.005,-.526,.264,.265,.164,24);
 ball(g,hull(C.white),-.382,3.102,-.526,.27,.212,.27,24);
 ring(g,accent,-.382,3.038,-.526,.262,.017,H);
 rect(g,textArt('radome','SHIOMI',null,'#25506f',168,48),-.383,2.979,-.249,.301,.078);
 let h=type===1?4.813:4.416;
 rod(g,metal(C.white),[0,2.864,.371],[0,h,.371],.057,.027,12);
 for(let s of [-1,1]){
   rod(g,C.steel,[s*.429,2.858,.607],[0,3.584,.371],.024);
   rod(g,metal(C.iron),[s*.85,2.85,.83],[s*.962,h+.4*s,.988],.015,.008);
   disc(g,C.white,s*.85,2.97,.83,.033,.216);
   disc(g,C.white,s*.876,2.937,-.577,.089,.151,12);
   ball(g,lit(s===1?0x3ad09f:0xff4b2a),s*.876,3.032,-.577,.077,.065,.079,9);
 }
 rod(g,C.ink,[-.413,h-.298,.372],[.413,h-.298,.372],.026);
 disc(g,C.rubber,0,h,.371,.09,.046,12);
 disc(g,lit(0xffefac),0,h+.074,.371,.066,.116,10);
 disc(g,C.iron,0,h+.136,.371,.081,.027,12);
 box(g,metal(C.silver),.46,2.971,-.796,.28,.124,.241);
 disc(g,C.iron,.46,3.087,-.815,.143,.225,17,H);
 disc(g,lit(C.pale),.46,3.087,-.94,.119,.041,20,H);
 if(type!==2){
  let scanner=pivot(g,0,h-.136,.371);
  round(scanner,C.white,0,0,0,1.069,.113,.151,.037);
  box(scanner,0x266893,0,0,.077,.284,.054,.008);
  motion(t=>scanner.rotation.y=t*.51+.32*type);
 }
 // A triangular burgee bound only at its luff.
 surface(g,paint(type===1?C.red:C.gold,27),9,3,(u,v)=>[.023-.607*u,h-.451-v*.298*(1-u)-u*.125,.37+.061*sin(u*6.1)]);
}
export function cabin(parent,type,accent){
 let g=group(parent,0,0,-.424);
 let base=hull(C.white);
 box(g,wood(0xb2966b),0,.672,0,1.924,.086,2.058);
 for(let i=-5;i<=5;i++)box(g,wood(0xd4a86e),.17*i,.731,0,.165,.034,2.003);
 box(g,base,0,1.094,-1.031,1.882,.786,.096);
 box(g,accent,0,1.439,-1.091,1.906,.111,.053);
 for(let s of [-1,1]){
   box(g,base,s*.917,1.114,-.021,.073,.84,2.068);
   box(g,accent,s*.953,1.435,-.018,.046,.125,2.09);
   box(g,metal(C.iron),s*.911,1.531,-.004,.078,.073,2.054);
   // Two side lights and an opening aft of them.
   for(let j=0;j<2;j++){
     let z=-.513+j*.987;
     rect(g,glass(.104),s*.919,2.07,z,.932,1.05,s*H);
     if(j===0)box(g,base,s*.916,2.079,.011,.084,1.208,.061);
   }
   for(let j of [1,-1])box(g,base,s*.903,2.073,j*1.018,.103,1.18,.112);
   box(g,C.ink,s*.909,2.57,-.052,.092,.085,2.18);
   box(g,base,s*.608,1.108,1.015,.568,.867,.075);
   box(g,base,s*.345,1.655,1.016,.071,1.886,.078);
   rect(g,lightGlass,s*.626,2.03,1.023,.503,1.016);
   rod(g,metal(C.silver),[s*.406,1.243,1.095],[s*.406,1.653,1.095],.018);
   quad(g,glass(.144),[s*.864,1.512,-1.076],[.0,1.512,-1.076],[.0,2.598,-1.225],[s*.864,2.598,-1.225]);
   beam(g,C.ink,[s*.868,1.473,-1.084],[s*.868,2.638,-1.23],.066);
   line(g,C.rubber,[[s*.57,2.593,-1.25],[s*.522,2.013,-1.193],[s*.305,1.826,-1.154]],.017);
   rod(g,C.ink,[s*.791,2.136,-1.217],[s*.269,1.797,-1.163],.022);
 }
 beam(g,C.ink,[0,1.45,-1.077],[0,2.624,-1.234],.066);
 // Slide the transparent companionway door alongside the port window.
 for(let x of [-.984,-.369])box(g,metal(C.silver),x,1.678,1.111,.034,1.837,.042);
 for(let y of [.768,1.51,2.566])box(g,metal(C.steel),-.676,y,1.118,.639,.048,.041);
 rect(g,glass(.13),-.686,2.037,1.121,.584,1.036);
 box(g,base,-.676,1.137,1.113,.617,.705,.031);
 box(g,C.iron,-.417,1.33,1.15,.047,.21,.038);
 detail(g,type);
 round(g,paint(0xe9f0e8,10),0,2.652,-.081,2.077,.134,2.61,.046);
 round(g,accent,0,2.762,-.077,2.179,.122,2.73,.049);
 round(g,base,0,2.842,-.072,2.112,.069,2.68,.031);
 for(let s of [-1,1]){
   for(let z of [-.938,.803])rod(g,C.steel,[s*1.009,2.862,z],[s*1.009,3.014,z],.018);
   rod(g,C.silver,[s*1.009,3.014,-.98],[s*1.009,3.014,.836],.018);
 }
 rect(g,textArt('shipno'+type,['','SM  0718','SM  0226','SM  0821'][type],'#fcf9df','#215577',250,52),0,2.68,1.229,.887,.128);
 roofGear(g,accent,type);
 beamLight(g,[.765,2.508,-1.119],[-.417,.806,.519],.119,.119);
 beamLight(g,[.84,2.442,-.368],[-.71,.75,.821],.087,.084);
}

