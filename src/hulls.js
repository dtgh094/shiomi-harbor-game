import {C,H,PI,TAU,cos,sin,lerp,group,pivot,motion,box,round,cyl,disc,ball,ring,rod,beam,path,sag,surface,quad,rect,paint,metal,wood,hull,rope,textArt} from './model.js';
import {buoyRing,tire,coil,pile,crate,pail,rustyStain} from './fittings.js';
import {U} from './light.js';
import {bowLamp,lampPanel} from './tides.js';
import {dockBox} from './activities.js';
import {trip} from './angling.js';
import {cabin} from './wheelhouse.js';
import {bead,moistGunwale} from './raindrops.js';
const profiles=[
 // Forefoot, stem, sheer, maximum half-beam, longitudinal station
 [-2.39,-3.56,1.312,.018],
 [-2.33,-3.29,1.269,.414],
 [-2.18,-2.927,1.204,.705],
 [-1.96,-2.501,1.104,.928],
 [-1.69,-2.02,1.017,1.095],
 [-1.35,-1.44,.998,1.183],
 [-.886,-.866,.97,1.244],
 [-.27,-.172,.955,1.258],
 [.38,.51,.942,1.237],
 [1.14,1.285,.926,1.203],
 [1.907,2.073,.923,1.151],
 [2.501,2.643,.935,1.081],
 [2.91,3.06,.969,.962]
];
export const boatPaint=[0x328fa3,0x21749a,0x199383,0x43649b,0x277e87];
export const marks=['夕 凪','汐 風 丸','第 八 朝 日 丸','白 波 丸','朝 凪 丸'];
function hullShape(g,accent,type){
 let white=hull(0xfcfcf1),rubber=0x344856;
 let sections=[
  [0,.077,0,-.754,0x1b3b4c],[.067,.476,0,-.654,0x964433],
  [.337,.836,0,-.321,0x16566b],[.58,.911,0,.047,hull(accent)],
  [.665,.939,0,.198,white],[.749,.956,.31,.063,hull(accent)],
  [.815,.971,.41,.048,white],[.978,.997,1,-.107,rubber],[1,1.018,1,-.033,white],
  [1.007,1.016,1,.023,white],[1.003,.936,1,.024,hull(0xbfd4d2)],
  [.885,.916,0,.644,0x8caaae]
 ];
 const loc=(i,j,s)=>{
   let [lo,hi,top,w]=profiles[i],[z,k,d,y]=sections[j];
   return [s*w*k,top*d+y,lerp(lo,hi,z)];
 };
 let count=profiles.length-1;
 for(let s of [-1,1]){
  for(let j=0;j<sections.length-1;j++){
    surface(g,sections[j][4],count,1,(_,__,i,v)=>loc(i,j+v,s));
  }
  let row=profiles.map((a,i)=>loc(i,8,s));
  path(g,rubber,row,.032,7,28);
  for(let i of [0,count]){
   for(let j=0;j<sections.length-1;j++){
    if(s===1)quad(g,sections[j][4],loc(i,j,1),loc(i,j,-1),loc(i,j+1,-1),loc(i,j+1,1));
   }
  }
 }
 surface(g,C.ink,count,1,(_,__,i,j)=>loc(i,0,j===0?1:-1));
 const deck=type===2?0xe0d2ab:0xd2dcd1;
 surface(g,paint(deck,1),count,1,(_,__,i,j)=>loc(i,11,j===0?1:-1));
 // Painted rubbing strakes, transom board, cleats and fasteners.
 for(let j=2;j<=count;j++){
   const h=profiles[j];
   for(let s of [-1,1]){
     const a=loc(j,7,s);
     disc(g,C.iron,a[0],a[1]-.121,a[2],.024,.036,8,0,0,H);
     if(j%3===0)rustyStain(g,a[0],a[1]-.127,a[2],.069,.128,s*H);
   }
 }
 for(let j=0;j<7;j++){
   let z=.965+j*.267;
   box(g,metal(0x9eada2),0,.656,z,1.93,.012,.016);
 }
 round(g,white,0,.803,3.016,1.96,.354,.13,.043);
 box(g,accent,0,.951,3.025,1.98,.079,.174);
 rect(g,textArt('name'+type,marks[type],null,'#163d52',353,78,.82),0,.733,3.095,1.233,.268);
 for(let s of [-1,1]){
  let mark=group(g,s*1.117,.687,-1.668,s*H+(s===1?.138:-.138));
  rect(mark,textArt('name'+type,marks[type],null,'#163d52',353,78),0,0,.016,.99,.207,0,.04,0);
  for(let z of [-2.44,2.32]){
   let x=s*(z<0?.86:1.02),y=z<0?1.13:.968;
   box(g,C.iron,x,y,z,.122,.081,.244);
   rod(g,metal(C.steel),[x,y+.062,z-.164],[x,y+.062,z+.164],.029);
  }
  for(let z of [1.21,2.451]){
   let x=s*(z>2?1.133:1.224),r=z>2?.278:.305;
   let bumper=pivot(g,x+s*.081,.509,z,s*H);
   tire(bumper,0,0,0,r);
   let offset=type*.73+s+z*.98;
   motion(t=>{
    let f=Math.max(0,cos(t*1.116+offset))**9;
    bumper.rotation.x=.055+.016*sin(t*1.6+offset)+.125*f;
    bumper.position.y=.503+.036*sin(t*1.58+offset);
   });
   let P=group(g,x+s*.095,0,z,s*H);
   for(let side of [-1,1])path(P,rope(side===-1?0xd5a75c:0xcf7c37),[[side*.163,.975,-.139],[side*.126,.925,.039],[side*.035,.731,.075],[0,.679,-.016],[0,.812,-.079]],.016,6,12);
  }
 }
}
function foredeck(g,type,accent){
 // Each half of the pulpit follows the rise of the bow.
 const topLine=[[-3.367,.0,1.739],[-3.151,.431,1.666],[-2.751,.722,1.6],[-2.366,.891,1.536],[-1.98,1.034,1.461],[-1.515,1.12,1.414]];
 for(let s of [-1,1]){
   for(let y of [0,-.197]){
     const pts=topLine.map(([z,x,h])=>[s*x,h+y,z]);
     path(g,metal(C.silver),pts,y===0?.021:.013,7,22);
   }
   for(let i of [0,2,5]){
     if(i===0&&s<0)continue;
     let [z,x,h]=topLine[i];
     rod(g,metal(C.steel),[x*s,h-.48,z],[x*s,h,z],.023);
   }
   round(g,C.steel,s*.602,1.055,-2.22,.14,.157,.147,.018);
 }
 const pts=profiles.slice(0,5).map(([l,z,y,w])=>[w*.961,y-.129,z+.079]);
 for(let j=0;j<pts.length-1;j++){
   let l=pts[j],r=pts[j+1];
   quad(g,hull(0xf7f3dc),[-l[0],l[1],l[2]],l,r,[-r[0],r[1],r[2]]);
 }
 disc(g,metal(C.iron),0,1.18,-2.876,.201,.154);
 disc(g,C.silver,0,1.271,-2.876,.239,.077);
 for(let j=0;j<4;j++)ring(g,rope(C.rope),0,1.128+.026*j,-2.876,.217,.023,H,0,0,17,6);
 round(g,hull(0xe1ece8),0,1.089,-2.16,.764,.132,.422,.035,.12);
 box(g,metal(C.steel),0,1.17,-2.18,.675,.022,.267,.12);
 if(type===2||type===0)coil(g,.331,1.179,-2.244,.178,.014,5,C.orange);
 for(let s of [-1,1]){
  if(type&&!(type===3&&s===-1))buoyRing(g,s*1.017,1.656,type===2?-.704:-.267,.299,s*H);
  path(g,C.steel,[[s*1.148,.967,.742],[s*1.148,1.413,.889],[s*1.023,1.423,2.666],[s*.953,.948,2.874]],.024);
  rod(g,C.steel,[s*1.109,.94,1.728],[s*1.109,1.41,1.728],.02);
  sag(g,rope(0xecd2ab),[s*1.154,1.246,.931],[s*1.056,1.26,2.71],.096,.012);
 }
}
function fishingGear(p,type,accent){
 const spares=pivot(p),cargo=pivot(p),stores=pivot(p);
 dockBox(p,type);
 motion((t,w)=>{
   const working=w?.live&&trip.fleet&&trip.boat===type;
   spares.visible=!working;
   cargo.visible=!(w?.live&&U.offshore.value);
   stores.visible=cargo.visible;
 });
 for(let s of [-1,1]){
   let x=s*1.024;
   if(type){
    let height=type===2?2.522:2.402;
    rod(p,metal(C.steel),[x,.92,2.47],[x,height,2.47],.025);
    rod(p,metal(C.silver),[x,height,2.47],[x,2.591,.637],.024);
    rod(p,metal(C.iron),[x,1.917,2.47],[x,height+.027,2.056],.013);
    if(type===2){
      rod(p,C.pale,[x,height,2.47],[-x,height,2.47],.027);
      surface(p,paint(0x218c9d,20),14,5,(u,v)=>[(2*u-1)*1.082,2.728-.169*v-.039*sin(u*PI*2),.73+1.911*v]);
      for(let j=0;j<3;j++)rod(p,C.steel,[x,2.684-j*.064,.887+j*.804],[-x,2.684-j*.064,.887+j*.804],.023);
    }else{
      rod(p,C.steel,[x,height,2.47],[-x,height,2.47],.023);
      sag(p,C.iron,[x,2.457,2.454],[x,2.66,.721],.087,.008);
    }
   }
   for(let j=0;j<(type===3?3:1);j++){
    let rodG=group(spares,x*.87-j*.11*s,1.032,2.744);
    rodG.rotation.z=-s*(.143+j*.104);rodG.rotation.x=.315+.071*j;
    disc(rodG,C.iron,0,.046,0,.038,.432,10);
    disc(rodG,C.honey,0,.278,0,.02,.097,10);
    cyl(rodG,0x445659,0,1.073,0,.006,.018,1.523,7);
    disc(rodG,metal(0xbdbd94),0,.176,.038,.051,.084,10,0,0,H);
    for(let i=0;i<3;i++)ring(rodG,C.rubber,0,.672+i*.51,.015,.019,.004,H,0,0,8,4);
   }
 }
 if(type===1||type===3){
   round(stores,hull(0xffffff),-.485,.851,1.753,.768,.38,.483,.047);
   round(stores,accent,-.485,1.049,1.753,.787,.113,.53,.028);
   box(stores,C.steel,-.485,1.008,2.03,.188,.056,.024);
   pile(cargo,.45,.677,1.829,type===1?2:1,true,.067,true);
   coil(spares,-.307,.688,2.547,.315,.026,4,C.orange);
   pail(spares,.52,.681,2.578,0xe8ae44,.202);
 }else if(type===2){
   for(let j=-1;j<=1;j+=2)for(let i=0;i<2;i++)crate(j<0?stores:cargo,j*.477,.689,1.426+i*.657,i===0,.041*j,i===1);
   coil(spares,0,.688,2.722,.207,.021,4,C.rope);
 }
 if(type===0||type===2){
   let out=group(p,0,.24,3.223);
   out.rotation.x=-.153;
   round(out,C.iron,0,.455,0,.543,.652,.488,.094);
   round(out,0x2b4054,0,.746,0,.578,.265,.512,.087);
   box(out,0xcc3729,0,.577,.251,.532,.052,.024);
   rect(out,textArt('outboard','60 S',null,'#e4efe8',128,52),0,.739,.267,.258,.126);
   box(out,C.iron,0,-.326,0,.153,.967,.219);
   disc(out,C.ink,0,-.683,.051,.148,.371,14,H);
   for(let j=0;j<3;j++){
    let a=TAU*j/3;
    ball(out,C.steel,.149*cos(a),-.683+.149*sin(a),.254,.172,.074,.046,7,.04,.12,a);
   }
 }
}
function openBoat(g){
 lampPanel(g,0,-.19,1,-.181);
 for(let z of [-1.291,-.181,1.164]){
  round(g,hull(0xf5f2e2),0,.923,z,2.127,.091,.442,.045);
  box(g,wood(C.honey),0,.979,z,2.079,.042,.31);
  for(let s of [-1,1])box(g,C.white,s*.84,.786,z,.07,.286,.38);
 }
 const coilStore=pivot(g),boxes=pivot(g);
 for(let x of [-.447,.449])pile(x<0?coilStore:boxes,x,.663,1.787,2,x<0,.061*x,x>0);
 coil(coilStore,.18,.694,2.449,.333,.038,4);
 motion((t,w)=>{boxes.visible=coilStore.visible=!(w?.live&&U.offshore.value)});
 buoyRing(g,-1.269,.632,-.627,.308,-H);
 pail(g,-.572,.673,-.771,C.blue,.231);
 let oar=group(g,.727,1.14,.347,-.154);
 rod(oar,wood(C.wood),[0,0,-1.857],[0,0,1.713],.04);
 round(oar,wood(C.honey),0,0,1.734,.218,.057,.466,.027);
 rod(g,C.iron,[.92,.88,1.2],[.92,2.577,1.2],.029);
 surface(g,paint(C.orange,20),8,2,(u,v)=>[.92-.647*u,2.536-.25*v-.087*u,1.2+.044*sin(u*7.)]);
}
export function fishingBoat(g,type){
 let accent=boatPaint[type];
 hullShape(g,accent,type);
 foredeck(g,type,accent);bowLamp(g,type,1.74,-3.366);
 if(type)cabin(g,type,accent);else openBoat(g);
 fishingGear(g,type,accent);
 moistGunwale(g,type);
}

// Asanagi is a 4.25 m work skiff. Dimensions here are in metres like the
// quay, not a scale transform of the cabin boats. The stem points down -Z.
const stations=[
 // z, half-beam, sheer, keel, setback of the foot
 [-2.234,.023,.674,.036,.454],[-2.08,.245,.645,-.071,.303],
 [-1.81,.497,.602,-.219,.173],[-1.379,.674,.562,-.303,.083],
 [-.78,.789,.523,-.329,.013],[-.18,.822,.497,-.322,.009],
 [.44,.812,.479,-.303,.008],[1.04,.774,.467,-.269,-.008],
 [1.62,.709,.473,-.234,-.056],[2.016,.635,.484,-.221,-.116]
];
function skiffShell(g){
 const white=hull(0xfffbee),blue=hull(boatPaint[4]),trim=hull(0x164768);
 const sheer=hull(0x89ccc4),inside=hull(0xb6dcce),bilge=hull(0x639c9e);
 // Stations run continuously from keel to rubbing strake, then down
 // the inside of the hull to the removable floorboards.
 const coats=[0x1c4451,0x1f5361,blue,white,trim,white,blue,white,C.rubber,
   white,sheer,inside,bilge];
 function at(i,j,s){
   const [z,w,h,k,d]=stations[i];
   const [beam,y,cut]=[
     [.047,k,1],[.58,k*.79,.88],[.837,k*.55,.709],[.911,.062,.524],
     [.925,.119,.428],[.928,.135,.399],[.976,h-.153,.165],
     [.988,h-.097,.099],[1,h-.059,.039],[1,h-.029,.017],
     [1,h,.0],[.907,h,0],[.887,h-.059,.042],[.767,.118,.411]
   ][j];
   return [s*w*beam,y,z+cut*d];
 }
 const last=stations.length-1;
 for(const s of [-1,1]){
   for(let j=0;j<coats.length;j++){
     surface(g,coats[j],last,1,(_,__,i,v)=>at(i,j+v,s));
   }
   path(g,C.rubber,stations.map((_,i)=>at(i,8,s)),.017,7);
   path(g,white,stations.map((_,i)=>at(i,10,s)),.015,7);
   for(const i of [3,4,5,6,7,8]){
     const a=at(i,12,s),b=at(i,13,s);
     rod(g,sheer,a,b,.034,.043,7);
     disc(g,metal(C.steel),a[0],a[1]+.061,a[2],.014,.012,7);
   }
   // Wrap the lettering onto the two sloping sides, following the sheer.
   const badge=(ink,start,length,base,height)=>{
     surface(g,ink,28,4,(u,v)=>{
       const f=start+(s===1?1-u:u)*length,i=Math.floor(f);
       const p=at(i,5,s),q=at(i,6,s),a=at(i+1,5,s),b=at(i+1,6,s);
       const t=base+height*v;
       return p.map((_,j)=>lerp(lerp(p[j],q[j],t),lerp(a[j],b[j],t),f-i)+(j?0:s*.004));
     });
   };
   badge(textArt('asanagi-name',marks[4],null,'#113c56',488,104,.793),2.843,1.369,.243,.713);
   badge(textArt('skiff-reg','SM  0611','#fffde3','#205068',281,78,.733),7.114,.757,.237,.642);
 }
 for(const i of [0,last]){
   for(let j=0;j<10;j++)quad(g,coats[j],at(i,j,1),at(i,j,-1),at(i,j+1,-1),at(i,j+1,1));
   quad(g,sheer,at(i,10,1),at(i,10,-1),at(i,11,-1),at(i,11,1));
   quad(g,inside,at(i,11,1),at(i,11,-1),at(i,13,-1),at(i,13,1));
 }
 for(let j of [0,13])surface(g,j?bilge:trim,last,1,(_,v,i)=>at(i,j,v?1:-1));
 // A sealed forepeak, with a varnished access hatch.
 surface(g,white,3,1,(_,v,i)=>at(i,11,v?1:-1));
 quad(g,inside,at(3,11,1),at(3,11,-1),at(3,13,-1),at(3,13,1));
 round(g,trim,0,.603,-1.72,.609,.035,.359,.017,.083);
 round(g,wood(C.honey),0,.623,-1.722,.576,.021,.32,.01,.083);
 for(const s of [-1,1])box(g,metal(C.steel),s*.188,.652,-1.857,.071,.012,.077,.083);
 ring(g,metal(C.iron),0,.631,-1.614,.032,.007,H);
 for(let j=-4;j<=4;j++){
   const len=Math.abs(j)===4?2.127:3.222;
   box(g,wood(j%2?0xc6a071:0xe1bd84),j*.12,.133,.26,.113,.037,len);
 }
}

function skiffEngine(g){
 const dark=metal(0x1d3447),steel=metal(0x658497);
 for(const s of [-1,1]){
   round(g,steel,.119*s,.424,2.012,.059,.201,.152,.019);
   rod(g,dark,[.119*s,.44,1.912],[.119*s,.44,2.17],.026);
   disc(g,dark,s*.119,.442,1.904,.042,.023,11,H);
 }
 const m=group(g,0,.427,2.135);
 m.rotation.x=-.24;
 round(m,dark,0,.145,.081,.386,.398,.542,.084);
 round(m,metal(0x304a62),0,.253,.091,.397,.223,.541,.074);
 round(m,hull(C.orange),0,.128,.091,.399,.043,.544,.02);
 const number=textArt('skiff-hp','15',null,'#fffce0',142,87,.93);
 rect(m,number,0,.239,.363,.136,.085);
 for(let j=-3;j<=3;j++)box(m,C.rubber,j*.029,.037,.353,.016,.043,.011);
 for(const s of [-1,1]){
   rect(m,number,s*.2,.224,.171,.132,.082,s*H);
   box(m,steel,.069*s,-.251,.033,.033,.471,.077);
 }
 round(m,dark,0,-.361,.075,.132,.691,.181,.032);
 box(m,steel,0,-.583,.144,.231,.024,.376);
 disc(m,C.iron,0,-.74,.125,.082,.288,17,H);
 cyl(m,steel,0,-.74,.292,.033,.059,.091,12,H);
 for(let j=0;j<3;j++){
   const a=TAU*j/3;
   ball(m,steel,.077*cos(a),-.74+.077*sin(a),.268,.091,.043,.015,10,.19,.24,a);
 }
 path(g,dark,[[.123,.571,2.087],[.217,.55,1.915],[.253,.574,1.503]],.023,9,12);
 rod(g,C.rubber,[.247,.569,1.667],[.259,.58,1.432],.033,.031);
 const tank=group(g,-.299,.155,1.588,.064);
 round(tank,hull(0xd84f32),0,.117,0,.337,.238,.495,.042);
 for(let i=0;i<2;i++)round(tank,C.rubber,0,.119,-.139+.276*i,.351,.247,.042,.019);
 disc(tank,C.rubber,-.056,.265,.067,.051,.062,13);
 path(g,C.rubber,[[-.351,.397,1.642],[-.479,.237,1.898],[-.344,.431,1.92],[-.137,.579,2.11]],.011,6,15);
}

export function workSkiff(g){
 skiffShell(g);skiffEngine(g);dockBox(g,4);lampPanel(g,4,-.415,.423,.146);bowLamp(g,4,.674,-2.178);
 const brass=metal(0xc39e57),steel=metal(C.steel),buff=rope(0xc38d4b);
 for(const [z,w] of [[-.844,1.376],[.146,1.431],[1.149,1.345]]){
   for(const s of [-1,1]){
     box(g,hull(0xc7e5d8),s*(w*.5-.104),.264,z,.071,.26,.253);
     box(g,wood(s===1?0xb7793a:0xd89a53),0,.395,z+.079*s,w,.056,.151);
     for(const j of [-1,1])disc(g,brass,j*(w*.5-.116),.426,z+.079*s,.012,.008,8);
   }
 }
 // Full-size oars bundled on the thwarts. The blades rest just below the rail.
 for(let i=0;i<2;i++){
   const o=group(g,.319+.143*i,.445,.212,-.042);
   rod(o,wood(C.honey),[0,0,-1.434],[0,0,1.117],.023,.028,10);
   rod(o,wood(C.walnut),[0,0,-1.434],[0,0,-1.239],.024);
   rod(o,brass,[0,0,.972],[0,0,1.028],.03);
   round(o,wood(0xd08d45),0,0,1.271,.123,.041,.526,.018);
   for(const z of [1.42,1.5])box(o,hull(0x248185),0,0,z,.124,.042,.032);
 }
 for(const z of [-.814,1.163]){
   const x=.398-.042*(z-.212);
   for(let i=-1;i<=1;i++)path(g,buff,[[x-.14,.353,z+.025*i],[x-.136,.448,z+.025*i],[x,.478,z+.025*i],[x+.136,.449,z+.025*i],[x+.144,.359,z+.025*i]],.009,6,14);
 }
 coil(g,-.225,.423,-.847,.145,.012,5,C.rope);
 pail(g,-.285,.154,-.344,0x268fac,.164);
 const life=buoyRing(g,.867,.368,.533,.314,H);
 life.rotation.x=-.135;
 for(const z of [.408,.655])path(g,rope(C.pale),[[.685,.44,z],[.77,.523,z],[.831,.526,z],[.887,.603,z]],.011,6,12);
 const tiePoints=[];
 for(const [x,y,z] of [[-.539,.563,-1.39],[-.563,.477,1.686]]){
   for(const dx of [-.046,.046])box(g,steel,x+dx,y+.024,z,.036,.073,.049);
   rod(g,steel,[x-.118,y+.066,z],[x+.117,y+.066,z],.022,.022);
   for(let i=0;i<2;i++)ring(g,buff,x,y+.012+i*.024,z,.074,.014,H,0,0,22,7);
   tiePoints.push([x-.06,y+.042,z]);
 }
 for(const [z,x,h] of [[-.615,-.886,.52],[.891,-.859,.486]]){
   const f=pivot(g,x,h,z);
   tire(f,0,-.211,0,.228,-H);
   path(f,buff,[[.157,-.071,0],[.106,.036,0],[.009,.037,0],[-.055,-.042,0],[.016,-.106,0],[.064,-.027,0]],.012,6,18);
   motion(t=>{f.rotation.x=.077*sin(1.94*t+z);f.rotation.z=.037*sin(2.19*t-z)});
 }
 for(const s of [-1,1])ring(g,C.iron,s*.79,.493,.026,.041,.011,0,H,0,14,6);
 for(const [x,z,r] of [[-.17,.083,.012],[-.221,.099,.007],[.104,-.938,.009],[-.42,1.09,.014],[-.395,1.152,.007]])bead(g,x,.426+r*.68,z,r);
 return tiePoints;
}

