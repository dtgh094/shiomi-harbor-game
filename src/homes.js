// The cottages use the harbour's world unit, one metre.
import {hinged} from './interact.js';
import {V,C,H,PI,motion,cos,sin,group,pivot,box,round,cyl,disc,ring,ball,rod,rect,surface,paint,stone,metal,wood,lit,glass} from './model.js';
import {roof,gable,drain,ac,planter} from './carpentry.js';
import {U} from './light.js';
import {furnish} from './rooms.js';
import {namePlate} from './homeart.js';
import {bead} from './raindrops.js';

export const houses=[
 {x:-13.289,z:-13.285,base:6.058,w:3.77,d:3.117,h:2.49,yaw:.078,clay:0x39586b,ivory:0xffebc7,door:1.107,front:[-.593,2.086,.152,2.026],name:'森 川'},
 {x:-9.098,z:-13.709,base:4.621,w:3.143,d:2.339,h:2.384,yaw:H-.083,clay:0xb85c3d,ivory:0xf8e9d8,door:.789,front:[-.576,1.556,.694,2.006],name:'浜 田'},
 {x:-13.764,z:-8.314,base:4.052,w:3.332,d:2.614,h:2.43,yaw:H-.008,clay:0x356b78,ivory:0xf6e1b9,door:.871,front:[-.597,1.708,.515,2.02],name:'青 木'}
];
export function homePoint(id,x,y,z){
 const b=houses[id],c=cos(b.yaw),s=sin(b.yaw);
 return V(b.x+c*x+s*z,b.base+y,b.z+c*z-s*x);
}
const deck=.132,cedar=wood(0x814c30),trim=wood(0x663e2c),oak=wood(0xb27246);
const rails=metal(0x475f62),brass=metal(0xcf9546),paper=0xffedc9;
function casement(g,w,h,style,id){
 const a=group(g,0,0,0);
 const fresh=style==='front',screen=fresh&&id===0;
 // The reveals go the full depth of the plaster. The two glass leaves
 // ride on separate tracks, leaving a clear opening down the middle.
 for(let sign of [-1,1]){
   box(a,cedar,sign*(w/2+.006),0,-.038,.061,h+.102,.216);
   box(a,trim,0,sign*h/2,-.041,w+.126,.064,.222);
   box(a,oak,0,sign*(h/2-.029),-.074,w-.048,.026,.091);
   for(let dz of [-.021,.022])box(a,rails,0,sign*(h/2-.044),dz,w-.05,.01,.012);
 }
 box(a,wood(0xa36943),0,-h/2-.033,-.043,w+.159,.052,.298);
 if(fresh){
   box(a,oak,0,h/2-.212,-.025,w-.043,.032,.075);
   const n=screen?10:7;
   for(let i=1;i<n;i++)box(a,cedar,w*(i/n-.5),h/2-.116,-.012,.021,.154,.047);
   rect(a,glass(.169,0xbde1dc),0,h/2-.12,.001,w-.055,.152);
 }
 const wh=h-(fresh?.273:.091),y=fresh?-.092:0;
 for(const s of [-1,1]){
   const sw=(w-.06)*(fresh?.246:.486);
   const x=s*(w*.5-.03-sw/2),q=group(a,x,y,s*.021);
   for(const j of [-1,1]){
     box(q,cedar,j*(sw*.5-.015),0,0,.03,wh,.038);
     box(q,oak,0,j*(wh*.5-.014),0,sw,.029,.041);
   }
   rect(q,screen?paint(0xffeecd,17,{alpha:.79,layer:1}):glass(fresh?.16:.105,0xbadde2),0,0,.002,sw-.034,wh-.024);
   if(screen||!fresh)box(q,oak,0,0,.003,.016,wh-.033,.028);
   const n=screen?6:fresh?2:style==='side'?2:1;
   for(let j=1;j<n;j++)box(q,oak,0,(j/n-.5)*wh,.006,sw,.016,.031);
   if(fresh){
     box(q,metal(C.iron),-s*(sw/2-.018),-.066,.022,.019,.096,.008);
     box(q,brass,-s*(sw/2-.018),-.068,.026,.012,.058,.004);
   }
 }
 // A little folded curtain inside the jamb. Only the free hem can move.
 if(style==='drape'){
   rod(a,metal(C.steel),[-w/2-.068,h*.5+.072,-.196],[w/2+.068,h*.5+.072,-.196],.012);
   for(const side of [-1,1]){
     const tone=id===1?0xf2d18c:0xa6dad3;
     const pos=(u,t)=>{
       const pinch=1-.57*Math.exp(-64*(t-.696)**2);
       const x=side*(w/2-.061+(u-.307)*.331*pinch);
       return [x,h*.5+.047-(h+.082)*t,-.202-.031*sin(u*23.9)-.032*sin(t*PI)];
     };
     for(let j=0;j<6;j++)ring(a,metal(0x917349),side*(w/2-.158+j*.063),h*.5+.057,-.196,.021,.004,0,H,0,9,4);
     surface(a,paint(tone,33),24,18,pos);
     for(const at of [.897,.939]){
       const stripe=surface(a,paint(C.chalk,33),24,1,(u,v)=>{
         const [x,y,z]=pos(u,at+v*.015);return [x,y,z-.004];
       });
       const uv=stripe.userData.part.geo.attributes.uv;
       for(let j=0;j<uv.count;j++)uv.setY(j,at+uv.getY(j)*.015);
     }
     box(a,0xe1974a,side*(w/2-.034),h*.5+.047-(h+.082)*.694,-.23,.179,.042,.102);
   }
 }
}
function entrance(g,id){
 const w=.854,h=1.905;
 const frame=pivot(g,0,deck+h*.5,-.033);
 for(const side of [-1,1]){
   box(frame,trim,side*(w/2+.008),0,0,.071,h+.121,.201);
   box(frame,cedar,0,side*h/2,0,w+.077,.075,.183);
 }
 const leaf=pivot(frame,-.398,-h/2,-.105),panel=group(leaf,.398,h/2,0);
 leaf.name='格子戸 '+id;
 const animate=hinged(leaf,'door'+id,.398,.796,h,1.535,'格栅门');
 motion((t,w)=>animate(w));
 for(let s of [-1,1])box(panel,cedar,s*.383,0,0,.033,1.859,.068);
 box(panel,wood(0x905838),0,-.739,0,.811,.382,.078);
 for(let i=-3;i<=3;i++)box(panel,cedar,i*.1,-.733,.046,.016,.306,.023);
 box(panel,cedar,0,-.546,0,.833,.062,.092);
 rect(panel,glass(.31,0x8fbdc8),0,.181,-.003,.796,1.445);
 for(let i=-4;i<=4;i++)box(panel,wood(0x965e38),.085*i,.178,.032,.023,1.441,.037);
 for(let y of [-.08,.461,.748])box(panel,cedar,0,y,.029,.808,.038,.059);
 for(let a of [-1,1]){
   for(let y of [-.351,-.142])rod(panel,brass,[.337,y,0],[.337,y,a*.112],.012);
   rod(panel,metal(C.iron),[.337,-.371,a*.112],[.337,-.125,a*.112],.017);
 }
 box(g,stone(0xb1af98),0,.068,.139,.99,.131,.514);
 box(g,stone(0xd1cdb2),0,.132,.139,.984,.029,.506);
 for(let j=-3;j<=3;j++)box(g,0xada693,.106*j,.147,.269,.008,.003,.125);
}
// Local +Z points outdoors on every facade. Only the actual spandrels,
// piers and lintels are solid, including the cedar lower courses.
function facade(g,width,b,id,holes){
 let last=-width/2;
 const panel=(l,r,lo,hi)=>{
   if(r-l<.001||hi-lo<.001)return;
   const w=r-l,x=(r+l)*.5,y=(hi+lo)*.5;
   box(g,b.ivory,x,y,-.059,w,hi-lo,.118);
   const top=Math.min(.749,hi);
   if(top>lo){
     const n=Math.max(1,Math.round(w/.18));
     for(let j=0;j<n;j++)box(g,wood(j%2?0x8f5c3f:0x9d6845),l+w*(j+.5)/n,(lo+top)*.5,.012,w/n-.004,top-lo,.029);
     for(let a of [.124,.723])if(lo<a&&a<top+.025)box(g,trim,x,a,.027,w,.059,.064);
   }
   if(lo<deck+.075)box(g,cedar,x,deck+.037,-.121,w,.078,.034);
 };
 for(let [center,w,low,hi,style] of holes){
   const l=center-w/2,r=center+w/2;
   panel(last,l,0,b.h);panel(l,r,0,low);panel(l,r,hi,b.h);
   if(style==='door')entrance(group(g,center,0,0),id);
   else casement(group(g,center,(low+hi)/2,0),w,hi-low,style,id);
   last=r;
 }
 panel(last,width/2,0,b.h);
 for(let z of [-.126,.027])box(g,trim,0,b.h-.127,z,width+.027,.124,.092);
 box(g,wood(0x96613b),0,b.h-.013,-.057,width,.036,.149);
}
function porch(g,b,id){
 const x=b.w*.5-.157;
 const f=group(g,0,0,b.d*.5);
 const shade=[0xb4472d,0x28736a,0x9e3d27][id];
 const p=group(f,x,.98,.114);
 round(p,metal(shade),0,0,0,.204,.282,.193,.017);
 box(p,0x322a24,0,.063,.099,.169,.035,.013);
 box(p,metal(0xdef4ec),0,.061,.112,.159,.019,.014,.099);
 box(p,metal(shade),0,.09,.107,.192,.032,.042,.254);
 box(p,0xffe5a6,0,-.063,.102,.098,.038,.008);
 disc(p,brass,.067,-.069,.107,.011,.016,9,H);
 const plate=group(f,b.door-.521,1.464,.088);
 box(plate,trim,0,0,0,.097,.241,.058);
 rect(plate,namePlate(b.name),0,0,.031,.088,.224);
 const light=group(f,b.door-.534,1.804,.116);
 disc(light,metal(0x4f5d4c),0,.025,-.08,.061,.051,13,H);
 rod(light,C.iron,[0,.038,-.092],[0,.062,.062],.012);
 cyl(light,metal(0x38625e),0,.039,.052,.031,.094,.064,20);
 ball(light,lit(0xffd97a),0,-.024,.052,.062,.068,.062,16);
 ring(light,metal(0x4a5147),0,.007,.052,.092,.007,H);
 for(let i=-2;i<=2;i++)box(f,wood(0x644738),b.door+i*.165,2.065,.121,.093,.067,.323);
 box(f,wood(0x905936),b.door,2.112,.128,.997,.048,.361,.091);
 box(f,metal(0x435b60),b.door,2.14,.129,1.037,.022,.387,.091);
 // Small exterior service box, two conduits and a glass meter.
 const a=group(f,-b.w*.5+.104,1.16,.058);
 box(a,metal(0xccd7c8),0,0,0,.147,.227,.104);
 disc(a,metal(0x3f5a64),0,.027,.058,.059,.039,18,H);
 disc(a,0xc0d5ca,0,.027,.08,.045,.014,18,H);
 box(a,0x3d5556,0,.029,.088,.056,.018,.007);
 for(let s of [-1,1]){
   rod(a,metal(0x877e71),[s*.033,-.113,0],[s*.033,-.846,0],.01);
   box(a,metal(C.silver),s*.033,-.38,0,.025,.021,.029);
 }
 // A fired-ceramic switch and the household keys are on the room side
 // of the narrow post between the sliding window and the entrance.
 const wall=(b.front[0]+b.front[1]*.5+b.door-.427)*.5;
 const sw=group(f,wall,1.285,-.12,PI);
 round(sw,trim,0,0,.008,.097,.158,.02,.007);
 round(sw,paper,0,0,.022,.084,.138,.014,.007);
 box(sw,0x7a6a54,0,0,.022,.056,.064,.016);
 box(sw,0xe4d4ad,0,0,.037,.042,.054,.016,.23);
 for(let s of [-1,1])disc(sw,rails,0,s*.055,.03,.004,.004,7,H);
 disc(sw,oak,0,.251,.02,.024,.042,12,H);
 ball(sw,brass,0,.251,.047,.013);
 ring(sw,brass,0,.229,.035,.025,.0027,0,0,0,18,5);
 const key=group(sw,0,.19,.032);
 ring(key,metal(C.steel),0,.006,0,.011,.003);
 box(key,metal(C.steel),0,-.021,0,.007,.037,.006);
 for(let j=0;j<2;j++)box(key,metal(C.steel),.004,-.036+j*.008,0,.011,.004,.006);
 round(sw,metal(shade),.017,.181,.043,.028,.06,.012,.005,0,0,.391);
 for(let j=-2;j<=2;j++)bead(f,b.door+j*.223,2.099,.319,j%2?.006:.009);
}
function laundry(g,b){
 const p=group(g,-1.217,0,b.d*.5+.299);
 for(let s of [-1,1]){
   const x=s*.546;
   box(p,stone(0xbab99e),x,.07,-.047,.151,.121,.19);
   disc(p,metal(0x90a39f),x,.841,0,.017,1.499,9);
   ball(p,metal(C.steel),x,1.596,0,.025);
 }
 rod(p,metal(0xb0cbcd),[-.572,1.557,0],[.572,1.557,0],.011);
 for(let j=0;j<3;j++){
   const cx=(j-1)*.33,w=.299,l=[.584,.497,.462][j],tint=[0xfaf4e5,0x419798,0xffcf63][j];
   for(let s of [-1,1])box(p,j?0x435d6b:0xda6d37,cx+s*.108,1.551,.004,.018,.07,.036);
   surface(p,paint(tint,29),12,9,(u,t)=>[cx+w*(u-.5),1.561-t*(l+.014*sin(u*4)),.011+.017*sin(u*12)*t+.032*t]);
 }
}
export function cottage(parent,b,id){
 const {x,z,base,w,d,h,yaw,clay,ivory}=b;
 const g=pivot(parent,x,base,z,yaw);
 g.name='House '+id;g.userData.house=id;
 U.houseFrames.value[id].set(x,z,cos(yaw),sin(yaw));
 U.houseSizes.value[id].set(w*.5,d*.5,base+deck,h-deck);
 box(g,stone(0x798979),0,-.651,0,w+.559,1.222,d+.642);
 box(g,stone(0xbcc0ad),0,-.075,0,w+.624,.178,d+.691);
 box(g,wood(0x7b4d36),0,.059,0,w-.081,.114,d-.081);
 const wall=(side,holes)=>facade(group(g,sin(side*H)*w/2,0,cos(side*H)*d/2,side*H),side%2?d:w,b,id,holes);
 wall(0,[[...b.front,'front'],[b.door,.854,deck,deck+1.905,'door']]);
 // Side and back windows sit clear of the shelves, sink and desk.
 if(id===0){
   wall(1,[[-.184,1.338,.813,2.01,'side']]);
   wall(-1,[[.283,1.566,.715,2.014,'drape']]);
   wall(2,[[1.065,.969,1.37,2.025,'back']]);
 }else if(id===1){
   wall(1,[[-.403,.852,1.281,1.977,'side']]);
   wall(-1,[[.291,1.064,1.011,1.984,'drape']]);
   wall(2,[[-.213,.967,1.152,1.977,'back']]);
 }else{
   wall(1,[[-.442,.994,.927,1.983,'side']]);
   wall(-1,[[.038,1.433,.972,2.018,'drape']]);
   wall(2,[[1.002,.74,1.413,2.011,'back']]);
 }
 for(const s of [-1,1]){
   for(const a of [-1,1]){
     box(g,wood(0x684535),s*(w/2-.038),h/2,a*(d/2-.038),.168,h,.168);
     box(g,cedar,s*(w/2-.121),h/2,a*(d/2-.121),.06,h,.06);
   }
   drain(g,s*(w/2+.127),d/2-.219,h,0x475c60,s*.152);
   for(const y of [.45,1.713])box(g,rails,s*(w/2+.059),y,d/2-.219,.133,.047,.067);
 }
 const cap=pivot(g);cap.name='Roof '+id;cap.userData.lid=id;
 box(cap,wood(0xe6c697),0,h-.007,0,w-.117,.061,d-.117);
 for(let i=-2;i<=2;i++)box(cap,wood(0x97643e),i*w*.192,h-.065,0,.068,.064,d-.212);
 box(cap,wood(0x735139),0,h-.237,d/2+.215,w+.137,.092,.683,.131);
 for(let j=0;j<15;j++)box(cap,paint(clay,13),w*(j/15-.471),h-.167,d/2+.214,.069,.064,.701,.131);
 gable(cap,w,d,h,.997,ivory);
 roof(cap,w+.68,d+.723,h-.041,1.163,clay,true);
 if(id===0){
   const a=group(cap,-.7,0,-.279);
   disc(a,C.iron,0,h+1.522,0,.016,2.061,7);
   rod(a,C.iron,[-.446,h+2.397,0],[.447,h+2.396,0],.012);
   for(let m=-2;m<=2;m++)rod(a,C.iron,[m*.204,h+2.398,-.268],[m*.204,h+2.398,.271],.01);
   ac(g,w*.53+.133,.015,.332,H);
   laundry(g,b);
 }
 const sill=id===1?group(g,-w/2+.045,0,-.712,-H):group(g,id===0?.345:-.965,0,d/2);
 if(id===1)sill.scale.setScalar(.622);
 box(sill,stone(0xb4b9a2),0,.066,.223,.51,.123,.446);
 planter(sill,0,.127,.251,.386,0x6a973b,true);
 return ()=>{
   porch(g,b,id);
   const room=pivot(g,0,deck,0);room.name='Room '+id;room.userData.inside=id;
   furnish(room,group(cap,0,deck,0),b,id);
 };
}

