import {V,C,H,PI,TAU,D,cos,sin,group,pivot,motion,box,round,cyl,disc,ball,ring,rod,rect,surface,
 wood,metal,paint,glass,lit,art,font,textArt,path,lerp} from './model.js';
import {hinged,target,toggle,value} from './interact.js';
import {shadow,drawer,books,pendant} from './housewares.js';

// Local +Z runs down the breakwater. The sill is 48 cm above the quay.
export const towerPoint=(x,y,z)=>V(4.94-z,D+y,-9.78+x);
const pine=wood(0xbb7041),oak=wood(0x79452c),brass=metal(0xe1a648),iron=metal(0x305464);
const teal=metal(0x25757c),ivory=0xffedcf;
export function keeper(p,red,white,brick,radius){
 const g=pivot(p,4.94,D,-9.78,-H);
 g.name='汐見灯台';
 // Taper both faces around rectangular openings. Sampling the same
 // angular seams above and below each opening prevents light leaks.
 const ys=[.46,.73,1.36,1.54,1.69,2.445,2.49,3.28,3.73,4.51,4.65,5.7];
 for(let j=0;j<4;j++){
   const q=group(g,0,0,0,j*H),w=j===0?.47:j===2?.217:.266;
   for(let i=1;i<ys.length;i++){
     const lo=ys[i-1],hi=ys[i];
     const hole=j===0?lo<2.49:j===2?lo>=3.73&&hi<=4.51:lo>=1.69&&hi<=2.445;
     for(const depth of [0,.107]){
       const c=depth?(lo<.73?oak:lo<1.54?0x5c9e99:0xffeaca):
         lo<1.36||lo>=3.28&&lo<4.65?red:white;
       for(const k of [-1,0,1]){
         if(k===0&&hole)continue;
         surface(q,c,k===0?10:5,1,(u,v)=>{
           const y=lerp(lo,hi,v),r=radius(y)-depth,b=Math.asin(w/r);
           const a=k===0?lerp(-b,b,u):k<0?lerp(-PI/4,-b,u):lerp(b,PI/4,u);
           return [sin(a)*r,y,cos(a)*r];
         });
       }
     }
   }
   if(j===0)continue;
   const y=j===2?4.12:2.067,z=radius(y)-.087;
   const frame=group(q,0,y,z);frame.rotation.x=-.076;
   for(const s of [-1,1]){
     box(frame,white,s*w,0,0,.083,.866,.238);
     box(frame,white,0,s*.39,0,2*w+.113,.072,.268);
     box(frame,teal,s*(w-.039),0,0,.031,.737,.122);
     box(frame,teal,0,s*.353,0,2*w-.077,.036,.122);
   }
   rect(frame,glass(.094),0,0,0,w*2-.074,.71);
   box(frame,teal,0,.086,0,w*2-.064,.026,.051);
   box(frame,teal,0,0,0,.022,.699,.051);
   box(frame,pine,0,-.385,-.1,w*2+.112,.045,.191);
 }
 for(const [y,c,r] of [[.61,brick,.032],[1.36,red,.021],[1.46,white,.032],[3.214,white,.032],[3.28,red,.021],[4.61,red,.032],[4.65,white,.021],[5.445,red,.032]]){
   const gap=y<2.49?Math.asin(.47/radius(y)):0;
   ring(g,c,0,y,0,radius(y),r,H,-H-gap,0,56,7,TAU-gap*2);
 }
 for(const y of [.638,1.532,1.57,3.16,5.49]){
   const gap=y<2.49?Math.asin(.47/(radius(y)-.107)):0;
   ring(g,y===1.57?brass:pine,0,y,0,radius(y)-.108,.022,H,-H-gap,0,56,6,TAU-gap*2);
 }
 disc(g,oak,0,.483,0,1.154,.014,48);
 for(let i=-6;i<=6;i++){
   const x=i*.166,z=Math.sqrt(1.16**2-(Math.abs(x)+.055)**2);
   box(g,wood([0xc78b57,0xc0804e,0xc98953][(i+6)%3]),x,.486,0,.164,.019,z*2);
 }
 box(g,pine,0,.485,1.168,1.05,.036,.28);
 for(const [z,y] of [[1.756,.159],[1.556,.323],[1.361,.48]]){
   box(g,0xe1dbbf,0,y-.056,z,1.173,.112,.332);
   box(g,brick,0,y-.012,z+.161,1.192,.027,.019);
   for(let j=0;j<2;j++)box(g,iron,0,y+.003,z+.044+.047*j,1.082,.005,.013);
 }
 box(g,0xa1aaa2,0,.128,1.516,1.124,.251,.528);
 for(const s of [-1,1]){
   box(g,brick,s*.493,1.502,1.038,.106,2.035,.362);
   box(g,ivory,s*.456,1.501,1.151,.049,2.021,.118);
   box(g,pine,s*.461,1.502,.865,.069,2.031,.042);
 }
 box(g,brick,0,2.497,1.039,1.091,.102,.384);
 box(g,red,0,2.586,1.226,1.218,.087,.602,.093);
 box(g,iron,0,2.732,1.464,.931,.236,.106);
 for(const s of [-1,1])box(g,brick,s*.376,2.629,1.44,.041,.148,.053);
 rect(g,textArt('lightTitle','汐 見 港 灯 台','#215165','#ffefce',320,77,.68),0,2.732,1.52,.905,.215);
 const leaf=pivot(g,-.431,.514,1.238);
 const hinge=hinged(leaf,'tower',.431,.862,1.91,-1.502,'灯塔门',true);
 motion((t,w)=>hinge(w));
 leaf.name='灯台扉';
 round(leaf,teal,.431,.957,0,.861,1.908,.069,.025);
 for(const s of [-1,1]){
   disc(leaf,iron,.431,1.386,s*.042,.224,.022,30,H);
   disc(leaf,0x528091,.431,1.386,s*.056,.184,.015,30,H);
   ring(leaf,brass,.431,1.386,s*.07,.188,.014);
   for(let j=0;j<8;j++)disc(leaf,brass,.431+.211*sin(j*PI/4),1.386+.211*cos(j*PI/4),s*.057,.009,.012,6,H);
   for(let j=0;j<6;j++)box(leaf,iron,.431,.213+j*.05,s*.049,.537,.023,.032);
   disc(leaf,brass,.742,.882,s*.05,.057,.036,16,H);
   rod(leaf,brass,[.742,.882,s*.081],[.6,.882,s*.081],.019);
 }
 for(let y of [.205,.914,1.69])disc(leaf,brass,0,y,0,.029,.136);
 return ()=>cabin(g);
}

function chart(){
 return art('strait',546,408,(p,w,h)=>{
   p.fillStyle='#fff0c4';p.fillRect(0,0,w,h);p.fillStyle='#a2d2cd';p.fillRect(13,14,520,380);
   for(let i=0;i<3;i++){
     p.beginPath();p.moveTo(13,14);p.lineTo(143-i*18,14);
     for(let y=15;y<395;y+=3)p.lineTo(146+47*sin(y*.021)+18*cos(y*.072)+6*sin(y*.22)-16*i,y);
     p.lineTo(13,394);p.fillStyle=['#d6e6c6','#f7e7b4','#bac383'][i];p.fill();
     for(let [x,y,r] of [[324,163,34],[389,311,45],[441,236,20],[299,67,13],[431,129,15],[197,233,10]]){
       p.beginPath();p.ellipse(x,y,r-i*4,r*1.36-i*5,.78,0,TAU);p.fill();
     }
   }
   p.strokeStyle='#53858991';p.lineWidth=1;
   for(let x=16;x<530;x+=47)p.strokeRect(x,14,1,380);
   for(let y=15;y<394;y+=47)p.strokeRect(13,y,520,1);
   p.strokeStyle='#c25335';p.setLineDash([9,5]);p.lineWidth=3;
   p.beginPath();p.moveTo(193,104);p.lineTo(232,130);p.lineTo(266,296);p.lineTo(333,389);p.stroke();p.setLineDash([]);
   p.fillStyle='#465f62';p.font=font(13,500);
   for(let i=0;i<52;i++)p.fillText(5+i*13%39,218+(i*43%299),87+(i*79%292));
   p.fillStyle='#fff5d9';p.fillRect(20,22,174,56);p.fillStyle='#334c58';p.font=font(23);p.fillText('汐 見 海 峡',107,44);
   p.font=font(13);p.fillText('SHIOMI    1 : 25 000',107,65);
   p.translate(462,75);p.strokeStyle='#374e59';
   p.beginPath();p.arc(0,0,33,0,TAU);p.stroke();
   for(let j=0;j<16;j++){p.fillRect(-1,-31,2,j%4?5:28);p.rotate(PI/8)}
   p.fillText('N',0,-42);
 });
}
function dial(){
 return art('tideMeter',240,240,(p,w,h)=>{
   p.translate(120,120);p.fillStyle='#fff7df';p.fillRect(-120,-120,240,240);
   p.font=font(19);p.fillStyle='#30434a';p.fillText('V',0,52);
   for(let j=-24;j<=24;j++){
     p.save();p.rotate(j*.09);p.fillStyle=j>16?'#c43722':'#263a41';
     p.fillRect(-1.6,-102,3.2,j%6?10:21);
     if(j%6===0)p.fillText((j+24)/2,0,-65);p.restore();
   }
 });
}
function cabin(g){
 // A staggered service shaft with a landing just above the windows.
 const up=group(g,0,0,0,-.965);
 const inside=(q,p)=>Math.hypot(p.x-4.94,p.z+9.78)<1.16&&p.y<4.5&&p.y>1.84;
 function transit(top){
   return ({face,ground,mode,stop})=>{
     stop();
     if(top)face(towerPoint(1.212,7.474,.01),V(-5.59,2.311,4.9));
     else face(towerPoint(.045,2.035,.59),towerPoint(-.096,1.534,-.55));
     if(mode==='walk')ground.land(top);
     return top?'已到灯室外廊   低头对准脚边的舱盖按 E 下楼':'已回到值班室';
   };
 }
 target(up,[0,1.918,-.736],[.53,2.43,.233],()=>'登上灯室外廊',transit(true),2.5,inside);
 const hatch=group(g,1.208,5.943,.011,H);
 box(hatch,iron,0,0,0,.596,.02,.404);
 box(hatch,teal,0,.013,0,.562,.01,.379);
 for(let s of [-1,1])box(hatch,brass,s*.239,.022,0,.034,.011,.354);
 ring(hatch,brass,0,.027,0,.087,.011,H);
 target(hatch,[0,.05,0],[.79,.315,.585],()=>'返回值班室',transit(false),2.6,(q,p)=>p.y>7.25);
 for(const s of [-1,1]){
   rod(up,iron,[s*.184,.497,-.806],[s*.184,5.618,-.565],.026);
   for(let i=0;i<6;i++){
     const y=.77+i*.901;
     rod(up,brass,[s*.184,y,-.828+y*.048],[s*.184,y,-1.16+y*.076],.015);
   }
 }
 for(let i=0;i<18;i++){
   const y=.71+i*.276;
   rod(up,i%4===0?brass:metal(C.steel),[-.195,y,-.828+y*.048],[.195,y,-.828+y*.048],.018);
 }
 for(let y of [3.17,5.538]){
   const r=1.155-.076*(y-.4);
   for(let i=-5;i<=5;i++){
     const x=i*r/5.5;
     for(let k=0;k<4;k++){
       const a=x+(k-1.5)*r/22,z=Math.sqrt((r+.023)**2-a*a),edge=Math.abs(i)<2?-.233:-z;
       box(up,wood(i%2?0x935535:0x985b38),a,y,(z+edge)/2,r/22,.054,z-edge);
     }
   }
   for(let s of [-1,1])box(up,iron,s*.27,y-.049,0,.044,.094,r*1.89);
   box(up,brass,0,y-.032,-.221,.521,.072,.039);
 }
 const landing=group(up,0,3.198,0,PI);
 box(landing,oak,0,.207,-.536,.91,.41,.371);
 for(let i=-1;i<=1;i++)drawer(landing,i*.286,.228,-.348,.282,.316,pine);
 box(landing,pine,0,.423,-.536,.947,.031,.398);
 for(let j=0;j<3;j++){
   const a=group(landing,.107+.129*j,.441,-.447);
   disc(a,iron,0,.033,0,.039,.064);
   for(let i=0;i<3;i++)ring(a,brass,0,.021+i*.017,0,.038,.006,H);
   ball(a,glass(.55,0xffeca2),0,.126,0,.057,.076,.057,16);
   rod(a,brass,[0,.056,0],[0,.136,0],.006);
 }
 const spool=group(landing,-.22,.578,-.489);
 for(let i=0;i<9;i++)ring(spool,0xbe5329,0,-.103+i*.026,0,.117,.014,H);
 for(const s of [-1,1])disc(spool,teal,0,s*.125,0,.147,.019,20);
 disc(spool,iron,0,0,0,.043,.285,16);
 for(let s of [-1,1])rod(up,brass,[s*.184,5.348,-.56],[s*.184,5.612,-.56],.028);
 box(up,iron,0,5.615,-.462,.514,.041,.458);
 box(up,teal,0,5.588,-.462,.422,.026,.379);
 ring(up,brass,0,5.541,-.445,.111,.014,H);
 pendant(g,-.132,-.19,3.16,2.621,.179,0x2e7175);
 for(let s of [-1,1]){
   const x=s*.402;
   box(g,oak,x,.858,-.633,.058,.734,.333);
   box(g,brass,x,.535,-.633,.062,.07,.341);
 }
 box(g,oak,0,1.112,-.626,.806,.168,.333);
 for(let s of [-1,1])drawer(g,s*.192,1.13,-.449,.37,.135,pine);
 box(g,pine,0,1.232,-.628,.913,.062,.429);
 box(g,oak,0,.658,-.645,.767,.041,.301);
 books(g,-.311,.679,-.514,7,712);
 for(let i=0;i<3;i++)disc(g,ivory,.076+.081*i,.718,-.633,.035,.249,12,H);
 box(g,oak,0,1.962,-.848,.748,.573,.06);
 rect(g,chart(),0,1.962,-.816,.7,.524);
 target(g,[0,1.962,-.788],[.746,.581,.092],()=>'查看航海图',({openAtlas})=>openAtlas(),
   2.38,(_,p)=>Math.hypot(p.x-4.94,p.z+9.78)<1.16&&p.y<4.5&&p.y>1.84);
 for(let s of [-1,1])for(let k of [-1,1])ball(g,brass,s*.33,1.962+k*.247,-.81,.011);
 const log=group(g,.059,1.274,-.546,-.137);
 box(log,0x27343d,0,-.003,0,.325,.015,.221);
 box(log,ivory,0,.007,0,.31,.011,.208);
 rect(log,art('towerLog',366,226,(p,w,h)=>{
   p.fillStyle='#fff7da';p.fillRect(0,0,w,h);
   p.fillStyle='#365966';p.font=font(14);
   for(let i=0;i<2;i++){
     const x=i*183;p.fillText(i?'風向  /  気圧':'灯 台 日 誌',x+87,24);
     for(let j=0;j<10;j++){
       p.fillStyle='#889b98';p.fillRect(x+10,39+17*j,162,1);
       if(j>6||j===0)continue;
       p.fillStyle='#2d4b69';p.fillText(i?'SE     '+(1013-j*.5).toFixed(1)+' hPa':(5+j)+':00     点検  ○',x+90,29+17*j);
     }
   }
   p.fillStyle='#b7a787';p.fillRect(181,0,3,226);
 }),0,.013,0,.309,.207,0,-H);
 rod(log,0x263f56,[.153,.02,.084],[.183,.02,-.077],.006);
 const mug=group(g,.348,1.266,-.663);
 shadow(mug,0,0,0,.06,.052);
 disc(mug,ivory,0,.053,0,.048,.104,18);
 ring(mug,teal,0,.105,0,.047,.005,H);
 disc(mug,0x733718,0,.106,0,.042,.002,18);
 ring(mug,ivory,-.048,.056,0,.032,.009);
 // Marine VHF set with channel display, speaker grille and handset.
 const radio=group(g,-.278,1.266,-.667,.16);
 round(radio,iron,0,.085,0,.287,.168,.148,.013);
 box(radio,C.navy,0,.085,.076,.266,.145,.011);
 rect(radio,textArt('channel','16   CH','#b6eb92','#254535',128,55,.74,9),.045,.113,.086,.109,.047);
 for(let i=0;i<8;i++)box(radio,C.steel,-.073,.04+i*.013,.085,.079,.004,.005);
 for(let x of [.007,.064,.11])disc(radio,brass,x,.048,.091,.016,.022,14,H);
 round(radio,iron,-.163,.093,.046,.048,.112,.061,.017);
 path(radio,C.navy,[[-.16,.061,.06],[-.161,-.012,.295],[-.153,-.155,.293],[-.097,-.129,.289],[-.019,.032,.096]],.006,6,28);
 const panel=group(g,0,0,0,.914);
 for(let x of [-.081,.081]){
   rod(panel,metal(0xb17643),[x,2.201,-.926],[x,3.137,-.86],.017);
   for(let y of [2.419,2.818])box(panel,iron,x,y,-.911+(y-2.419)*.069,.074,.025,.042);
 }
 round(panel,iron,0,1.87,-.95,.432,.684,.138,.023);
 box(panel,metal(0x649c95),0,1.87,-.869,.399,.641,.03);
 disc(panel,brass,0,1.997,-.838,.14,.044,28,H);
 disc(panel,ivory,0,1.997,-.813,.124,.014,28,H);
 rect(panel,dial(),0,1.997,-.805,.194,.194);
 const needle=pivot(panel,0,1.997,-.798);
 box(needle,C.red,0,.044,0,.006,.096,.004);ball(needle,iron,0,0,.003,.014);
 motion((t,w)=>needle.rotation.z=-.733+.029*sin(t*2)-.39*value('beacon',w));
 toggle(panel,'beacon',[0,1.89,-.829],[.482,.754,.217],['试亮塔灯','恢复自动灯号'],false,2.33,inside);
 for(let x of [-.135,.135]){
   disc(panel,iron,x,1.666,-.845,.042,.052,16,H);
   ball(panel,x<0?lit(0xc6f07a):paint(0xb63827,24),x,1.666,-.824,.029);
 }
 box(panel,iron,0,1.673,-.831,.103,.164,.058);
 const lever=pivot(pivot(panel,0,1.67,-.798));
 lever.name='試験スイッチ';
 motion((t,w)=>lever.rotation.x=-1.311*value('beacon',w));
 rod(lever,brass,[0,0,0],[0,-.064,.085],.012);
 rod(lever,C.red,[-.048,-.064,.085],[.048,-.064,.085],.023);
 rect(panel,textArt('beaconSwitch','灯 火 試 験','#234554','#faf2d3',204,51,.75),0,1.787,-.847,.211,.052);
}

