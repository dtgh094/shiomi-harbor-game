// The co-op's short-wheelbase delivery truck. Local +Z is the front bumper.
import {C,H,PI,TAU,sin,cos,group,pivot,motion,art,font,textArt,rect,box,disc,ball,round,metal,rod,ring,
 line,beam,quad,wood,path,rope,hull,glass,paint,smooth,randomStream} from './model.js';
import {target} from './interact.js';
import {U} from './light.js';
import {log} from './angling.js';
const ivory=hull(0xfff9e1),teal=hull(0x09817b),rim=metal(0xdbe2d4),frame=metal(0x36515a);
const dark=0x1e3039,tab=0xed4927,rubber=0x1c2833,lens=glass(.22,0x91dde3),sun=0xffbd33;
function logotype(c,x,y,r){
 c.save();c.translate(x,y);c.scale(r,r);c.lineWidth=.061;
 c.fillStyle='#f9e5be';c.beginPath();c.arc(0,0,.98,0,TAU);c.fill();c.clip();
 c.fillStyle='#ee502d';c.beginPath();c.arc(.23,-.26,.48,0,TAU);c.fill();
 c.fillStyle='#176270';c.beginPath();c.moveTo(-1,.5);c.lineTo(-.32,-.54);
 c.lineTo(.42,.36);c.lineTo(.84,-.08);c.lineTo(1,.44);c.lineTo(1,1);c.lineTo(-1,1);c.fill();
 c.fillStyle='#0b8f8b';c.fillRect(-1,.18,2,1);
 for(let j=0;j<3;j++){
   c.beginPath();c.strokeStyle='#fcf2c8';
   for(let i=-50;i<=50;i++)c.lineTo(i/50,.18+.24*j+.072*sin(i*.111+j*.69));
   c.stroke();
 }
 c.restore();
}
function liveries(){
 const mark=art('co-op rising sun',144,144,p=>logotype(p,72,72,71));
 const badge=art('delivery van enamel',692,142,(p,w,h)=>{
   p.fillStyle='#115468';p.fillRect(0,0,w,h);
   p.strokeStyle='#8fddd3';p.lineWidth=4;p.strokeRect(5,5,w-10,h-10);
   logotype(p,80,71,54);
   p.textAlign='left';p.fillStyle='#fff8df';p.font=font(70,900);
   p.fillText('汐 見 漁 協',152,73,339);
   p.fillStyle='#b3fff1';p.font=font(20,700,'Bahnschrift, sans-serif');p.fillText('S H I O M I    C O - O P    •    0 7',157,117);
   p.fillStyle='#e95b33';p.fillRect(514,17,160,108);
   p.fillStyle='#fff5d6';p.textAlign='center';p.font=font(41);p.fillText('配達便',594,54);
   p.font=font(24);p.fillText('港  ⇄  沖',594,98);
 });
 const number=art('kei plate',277,142,(p,w,h)=>{
   p.fillStyle='#ffc332';p.fillRect(0,0,w,h);p.fillStyle=p.strokeStyle='#1e4244';p.lineWidth=3;p.strokeRect(3,3,w-6,h-6);
   p.font=font(34);p.fillText('汐見  480',w/2,31);p.font=font(38);p.fillText('し',36,93);
   p.font=font(79,800,'Bahnschrift, sans-serif');p.fillText('07-21',158,91,199);
 },4);
 const pack=textArt('cold pack','要冷蔵　•　2℃','#e7f8e4','#166376',192,62,.61);
 const milk=textArt('co-op rice','汐見米','#ffedc5','#9c391f',156,66,.64);
 const fuel=textArt('fuel tag','軽 油','#fef1d0','#284758',142,66,.65);
 return {mark,badge,number,pack,milk,fuel};
}
function wheel(p,s,z){
 const g=group(p,s*.648,.287,z,s*H);
 disc(g,rubber,0,0,0,.269,.193,22,H);
 for(const x of [-.056,.053]){
   ring(g,rubber,0,0,x,.246,.045,0,0,0,22,6);
   for(let i=0;i<23;i++)box(g,0x24313b,.282*sin(i*TAU/23),.282*cos(i*TAU/23),x,.045,.014,.065,0,0,-i*TAU/23);
 }
 disc(g,frame,0,0,.097,.164,.023,20,H);
 ring(g,rim,0,0,.11,.148,.014,0,0,0,20,6);
 disc(g,rim,0,0,.112,.131,.015,20,H);
 for(let j=0;j<8;j++){
   const a=j*PI/4;
   ball(g,dark,.101*sin(a),.101*cos(a),.123,.035,.021,.006,8,0,0,-a);
   if(!(j%2))disc(g,frame,.053*sin(a),.053*cos(a),.129,.013,.026,6,H);
 }
 disc(g,frame,0,0,.13,.036,.036,12,H);
 disc(g,rim,0,0,.153,.026,.012,10,H);
 ring(g,0x343f44,0,0,.099,.223,.004,0,0,0,22,4);
}
function undercarriage(g){
 for(const x of [-.45,.45])box(g,frame,x,.368,0,.121,.156,3.04);
 for(const z of [-1.069,1.104]){
   disc(g,dark,0,.289,z,.059,1.38,10,0,0,H);
   for(const s of [-1,1]){
     wheel(g,s,z);
     const arch=group(g,s*.647,.298,z,s*H);
     ring(arch,dark,0,0,0,.33,.034,0,0,0,15,6,PI);
     ring(arch,ivory,0,0,.086,.345,.027,0,0,0,15,6,PI);
     box(g,rubber,s*.65,.327,z-.331,.208,.351,.026,-.058);
     for(let j=0;j<2;j++)path(g,frame,[[s*.466,.364,z-.386],[s*.466,.244+j*.022,z],[s*.466,.364,z+.386]],.016,5,8);
   }
 }
 round(g,frame,0,.401,.017,1.16,.276,1.458,.058);
 for(const s of [-1,1]){
   round(g,metal(0x739397),s*.647,.421,-.218,.126,.236,.689,.024);
   for(const z of [-.431,0])box(g,dark,s*.65,.421,z,.145,.247,.044);
   box(g,frame,s*.673,.35,.431,.144,.042,.4);
 }
 disc(g,frame,.36,.272,-1.289,.081,.548,12,H);
 disc(g,metal(0xafbdb7),.36,.27,-1.57,.031,.169,10,H);
 disc(g,dark,.36,.27,-1.658,.022,.006,10,H);
}
function cabin(g,detail,artwork){
 const upholstery=0x455e69,leather=0x243f4b;
 box(g,ivory,0,.86,.984,1.47,.37,1.327);
 round(g,ivory,0,.621,.98,1.42,.194,1.316,.053);
 box(g,ivory,0,.441,.553,1.44,.301,.474);
 box(g,ivory,0,.443,1.512,1.446,.228,.247);
 box(g,ivory,0,1.089,.347,1.432,.096,.066);
 box(g,ivory,0,1.651,.347,1.431,.103,.066);
 rect(g,lens,0,1.373,.339,1.134,.477,PI);
 for(const x of [-.564,0,.564])box(g,frame,x,1.373,.338,.038,.487,.048);
 for(const y of [1.141,1.608])box(g,frame,0,y,.338,1.15,.022,.051);
 for(const x of [-.633,.633]){
   box(g,ivory,x,1.361,.399,.178,.688,.164);
   beam(g,ivory,[x*1.088,1.011,1.604],[x*1.057,1.717,1.456],.086,.088);
   box(g,dark,x*1.059,1.051,.925,.061,.041,1.188);
 }
 round(g,ivory,0,1.727,.896,1.518,.141,1.262,.063);
 box(g,teal,0,1.679,1.506,1.377,.039,.041);
 for(let j=-3;j<=3;j++)box(detail,ivory,j*.17,1.803,.859,.059,.019,.914);
 for(const s of [-1,1]){
   const side=group(detail,s*.735,0,.94,s*H);
   for(const x of [-.519,.435])box(side,frame,x,.867,.006,.008,.364,.011);
   box(side,frame,-.043,.681,.006,.966,.009,.009);
   box(side,teal,-.038,.747,.011,1.238,.041,.014);
   box(side,teal,-.038,.789,.011,1.238,.011,.014);
   const handle=group(side,s*.26,.964,.013);
   round(handle,dark,0,0,0,.182,.047,.028,.013);
   box(handle,rim,0,.007,.018,.152,.017,.021);
   disc(handle,frame,0,-.047,0,.014,.014,10,H);
   rect(side,artwork.mark,-s*.143,.92,.021,.22,.22);
   quad(g,lens,[.694*s,1.047,.463],[.694*s,1.047,1.592],[.673*s,1.69,1.455],[.676*s,1.69,.463]);
   line(detail,frame,[[s*.674,1.06,.478],[s*.664,1.668,.478],[s*.664,1.668,1.444],[s*.68,1.06,1.576]],.018);
   rod(detail,frame,[.689*s,1.04,1.291],[.666*s,1.678,1.296],.015);
   box(detail,rim,s*.754,1.703,.893,.026,.021,1.28);
   // Two-tone seats, stitching and belt.
   const seat=group(detail,s*.333,0,.67);
   round(seat,leather,0,1.06,.19,.503,.097,.445,.04);
   round(seat,upholstery,0,1.248,0,.515,.51,.125,.054,-.133);
   round(seat,leather,0,1.259,.054,.397,.388,.042,.015,-.133);
   for(let i=-2;i<=2;i++)box(seat,upholstery,.067*i,1.251,.084,.015,.3,.011,-.133);
   for(let i of [-1,1])disc(seat,rim,.087*i,1.51,-.033,.009,.077,8);
   round(seat,upholstery,0,1.564,-.034,.297,.129,.109,.039);
   beam(seat,0x273942,[s*.254,1.552,.042],[-s*.222,1.08,.19],.037,.013);
   box(seat,tab,-s*.243,1.105,.188,.026,.049,.052);
   // Mirrors have separate rubber shells, a silver face and the pivot.
   line(g,dark,[[s*.673,1.096,1.399],[s*.828,1.152,1.409],[s*.843,1.266,1.413]],.022);
   const m=group(g,s*.853,1.271,1.397,-s*.36);
   round(m,frame,0,0,0,.157,.229,.073,.034);
   round(m,metal(0x97ccd4),0,0,-.035,.13,.203,.017,.01);
   box(m,ivory,0,-.034,.036,.151,.021,.01);
 }
 // Angled, see-through glazing, rubber seal and twin sweep arms.
 quad(g,lens,[-.67,1.047,1.613],[.67,1.047,1.613],[.67,1.689,1.478],[-.67,1.689,1.478]);
 const windshield=group(detail,0,1.039,1.622);windshield.rotation.x=-.207;
 for(const y of [.009,.636])box(windshield,frame,0,y,.001,1.362,.029,.018);
 for(const x of [-.653,.653])box(windshield,frame,x,.323,.001,.022,.63,.015);
 for(const x of [-.551,.032]){
   const arm=pivot(windshield,x,.013,.022);
   disc(arm,frame,0,0,0,.023,.017,9,H);
   rod(arm,rubber,[0,0,0],[.31,.082,.002],.009);
   box(arm,dark,.336,.074,.006,.41,.016,.021,0,0,.021);
   motion(t=>{arm.rotation.z=.018+smooth(.13,.4,U.shower.value)*1.244*(.5-.5*cos(4.72*t))});
 }
 const dash=group(detail,0,1.055,1.396);
 round(dash,frame,0,0,0,1.308,.13,.343,.048);
 round(dash,leather,-.316,.086,-.05,.356,.091,.151,.037);
 for(const x of [-.38,-.255]){
   disc(dash,0xf3ecc5,x,.076,-.133,.044,.009,14,H);
   rod(dash,tab,[x,.076,-.142],[x+.022,.103,-.142],.005);
 }
 const wheel=group(dash,-.322,.124,-.277);
 wheel.rotation.x=.62;
 ring(wheel,dark,0,0,0,.165,.017,0,0,0,24,6);
 for(let j=0;j<3;j++)rod(wheel,frame,[0,0,0],[.165*sin(j*TAU/3),-.165*cos(j*TAU/3),0],.016);
 disc(wheel,dark,0,0,0,.049,.048,14,H);
 rod(dash,frame,[-.32,-.025,-.058],[-.322,.124,-.277],.046);
 rod(detail,dark,[0,1.041,.991],[.005,1.211,.93],.014);
 ball(detail,0x172928,.005,1.212,.93,.029);
 box(detail,frame,0,1.623,1.408,.029,.136,.05);
 round(detail,dark,0,1.568,1.389,.259,.074,.046,.02);
 // The cab has a folded manifest and a small glass fishing float.
 const slip=textArt('co-op invoice','7/21　納 品 書','#fff5cf','#164664',180,68,.56);
 const papers=group(dash,.31,.074,-.021,-.126);
 box(papers,C.pale,0,0,0,.263,.017,.182);
 for(let i=0;i<4;i++)box(papers,0x728d90,0,.011,.048-i*.024,.209,.002,.005);
 rect(papers,slip,0,.012,.061,.225,.061,PI,-H);
 const key=pivot(detail,0,1.536,1.386);
 rod(key,C.rope,[0,0,0],[0,-.113,0],.0028);
 ball(key,0x2bb6a6,0,-.147,0,.043);ring(key,C.rope,0,-.147,0,.044,.004,H);
 rod(key,tab,[0,-.192,0],[0,-.244,0],.009,.013);
 motion(t=>{key.rotation.z=.063*sin(2.11*t)+.019*sin(3.88*t)});
}

function face(g,detail,artwork){
 const plate=artwork.number;
 round(g,ivory,0,.848,1.604,1.457,.39,.159,.047);
 round(g,frame,0,.531,1.62,1.472,.189,.202,.036);
 round(g,ivory,0,.559,1.711,1.411,.147,.061,.02);
 round(g,dark,0,.796,1.691,.712,.144,.05,.024);
 for(let j=-1;j<=1;j++)box(detail,rim,0,.796+j*.041,1.716,.637,.012,.009);
 disc(detail,ivory,0,.803,1.745,.068,.031,20,H);
 rect(detail,artwork.mark,0,.803,1.764,.129,.129);
 box(g,teal,0,.921,1.685,1.394,.053,.01);
 box(detail,teal,0,.968,1.685,1.368,.012,.01);
 for(const s of [-1,1]){
   round(g,frame,s*.536,.789,1.685,.308,.173,.067,.029);
   round(g,paint(0xfff2c3,37),s*.499,.789,1.716,.196,.138,.036,.017);
   for(let i=-2;i<=2;i++)box(detail,rim,s*.499+i*.033,.789,1.735,.004,.114,.003);
   box(detail,sun,s*.639,.787,1.719,.061,.124,.024);
   box(detail,frame,s*.503,.543,1.747,.251,.067,.015);
   for(let i=0;i<3;i++)box(detail,dark,s*.503+.066*(i-1),.543,1.758,.009,.063,.009);
   rod(detail,frame,[s*.618,.695,-1.637],[s*.618,.462,-1.637],.028);
   box(g,frame,s*.492,.542,-1.651,.283,.143,.062);
   box(g,tab,s*.449,.542,-1.689,.162,.118,.03);
   box(g,sun,s*.578,.542,-1.689,.082,.118,.03);
   box(detail,C.white,s*.416,.54,-1.707,.037,.103,.01);
 }
 for(const s of [-1,1]){
   const b=group(detail,0,s<0?.451:.537,s<0?-1.669:1.765,s<0?PI:0);
   box(b,frame,0,0,0,.362,.194,.023);
   rect(b,plate,0,0,.014,.344,.179);
   for(const x of [-.128,.128])disc(b,frame,x,.052,.017,.008,.009,7,H);
 }
}
function slattedCrate(p,x,y,z,w,d,c){
 const g=group(p,x,y,z),h=.204;
 box(g,c,0,.018,0,w,.036,d);
 for(const s of [-1,1]){
   for(let j=0;j<3;j++){
     box(g,c,s*(w/2-.013),.058+j*.061,0,.026,.029,d);
     box(g,c,0,.058+j*.061,s*(d/2-.012),w,.029,.023);
   }
   box(g,c,s*(w/2-.013),h,0,.043,.021,d+.016);
   box(g,c,0,h,s*(d/2-.012),w+.017,.021,.043);
   for(const t of [-1,1]){
     box(g,c,s*(w/2-.019),h/2,t*(d/2-.02),.048,h,.044);
     box(g,c,s*(w/2-.013),h/2,t*d*.19,.028,h,.018);
     box(g,c,t*w*.213,h/2,s*(d/2-.012),.022,h,.027);
   }
 }
 return g;
}
function delivery(p,g,artwork){
 box(p,ivory,0,.637,-.661,1.475,.119,1.96);
 box(g,0x536573,0,.704,-.659,1.408,.021,1.935);
 for(let i=-7;i<=7;i++)box(g,0x778e91,.087*i,.716,-.653,.021,.014,1.883);
 for(const s of [-1,1]){
   box(p,ivory,s*.713,.889,-.656,.056,.377,1.965);
   box(p,teal,s*.713,1.055,-.65,.078,.046,1.965);
   box(g,rim,s*.713,.745,-.65,.076,.02,1.951);
   rect(g,artwork.badge,s*.746,.894,-.65,1.41,.28,s*H);
   for(const z of [-1.575,.254]){
     box(g,frame,s*.742,.877,z,.041,.28,.096);
     box(g,rim,s*.769,.912,z,.022,.089,.112);
     box(g,rim,s*.769,1.005,z,.022,.075,.019);
     disc(g,rim,s*.751,.701,z,.032,.192,10,H);
   }
   for(let j=0;j<3;j++)ring(g,frame,s*.756,.674,-1.217+j*.575,.042,.01,0,H,0,10,4);
 }
 box(p,ivory,0,.889,-1.612,1.43,.372,.059);
 box(p,teal,0,1.055,-1.619,1.473,.049,.065);
 for(const x of [-.589,.589]){box(g,frame,x,.802,-1.652,.081,.214,.025);disc(g,rim,x,.709,-1.669,.028,.177,10,0,0,H)}
 const max=textArt('load limit','最大積載量　350 kg','#123f53','#ffefc9',300,56,.67);
 rect(g,max,0,.854,-1.655,.553,.107,PI);
 // Loading rack and a warm strip light under the crossbar.
 for(const x of [-.686,.686]){
   box(g,frame,x,1.275,.225,.044,1.074,.052);
   box(g,rim,x,1.71,.225,.056,.054,.072);
 }
 box(g,teal,0,1.748,.227,1.409,.076,.069);
 box(g,rim,0,1.681,.226,1.112,.074,.088);
 box(g,paint(0xffedab,37),0,1.658,.182,1.07,.022,.031);
 for(const x of [-.407,0,.407])rod(g,frame,[x,1.09,.222],[x,1.747,.222],.013);
 const seeds=randomStream(64303);
 // Food in reusable crates, cans in a separate metal carrier at the tail.
 for(let j=0;j<2;j++){
   let y=.723+.166*j;
   round(g,j?0x3394a0:0x28889a,0,y+.063,-.064,1.21,.126,.503,.018);
   box(g,0x9bdaca,0,y+.144,-.064,1.225,.04,.51);
   for(const x of [-.22,.22])box(g,dark,x,y+.083,-.32,.195,.042,.014);
 }
 const bed=slattedCrate(g,.284,1.055,-.065,.604,.459,0xdb8c2a);
 for(let i=0;i<10;i++){
   const x=(i%3-1)*.158,z=(Math.floor(i/3)%3-1)*.119;
   const r=seeds(.066,.08),y=i===9?.287:seeds(.147,.202);
   const a=i===9?0:x,b=i===9?0:z;
   ball(bed,i%2?0xff9c25:0xff7c21,a,y,b,r,r*.898,r,9);
   ball(bed,0x61994a,a+.01,y+r*.9,b,.033,.006,.015,7,0,.278*i,.19);
 }
 const radish=slattedCrate(g,-.321,1.055,-.065,.532,.467,0x238776);
 for(let j=0;j<5;j++){
   const x=(j%3-1)*.127,veg=group(radish,x,.146+.092*(j>2),.012,j*.076-.05);
   ball(veg,0xf6f0d7,0,.024,0,.061,.066,.197,9,.16);
   rod(veg,C.pale,[0,0,.166],[0,-.009,.221],.027,.003);
   for(let i=0;i<4;i++)ball(veg,i%2?0x95c932:0x478439,(i-1)*.021,.121,-.138,.025,.125,.034,7,-.42,.12,i*.23-.39);
 }
 const ice=group(g,0,.725,-.641);
 round(ice,C.chalk,0,.123,0,1.189,.244,.526,.033);
 round(ice,0x89c3ca,0,.26,0,1.22,.056,.54,.019);
 box(ice,0x194b67,0,.302,0,1.159,.027,.49);
 for(const s of [-1,1]){
   box(ice,dark,s*.603,.157,0,.023,.06,.147);
   rect(ice,artwork.pack,s*.24,.153,-.267,.305,.094,PI);
   line(ice,rope(0xf6a934),[[s*.596,.066,.214],[s*.622,.298,.214],[s*.566,.323,.214],[s*.02,.326,.214]],.014);
 }
 for(let j=0;j<2;j++){
   const sack=group(ice,.349,.33+j*.138,.001,-.04+j*.09);
   round(sack,0xfae5b4,0,.068,0,.415,.138,.341,.06);
   for(const s of [-1,1])box(sack,0xd9ac72,0,.07,s*.172,.341,.008,.019);
   rect(sack,artwork.milk,0,.139,0,.27,.123,-H,-H);
 }
 const parcel=pivot(g,-.302,1.065,-.659,-.035),invoice=parcel;
 for(const s of [-1,1]){
   round(invoice,0x147c83,0,.044+s*.041,0,.519,.046,.361,.019);
   box(invoice,0x184251,.21*s,.043,0,.03,.139,.36);
   box(invoice,sun,.167*s,.033,-.184,.064,.074,.014);
 }
 line(invoice,frame,[[-.081,.093,.021],[-.081,.16,.021],[.081,.16,.021],[.081,.093,.021]],.016);
 const sticker=textArt('fragile light','電球　ワレモノ','#fff2c3','#b53223',220,62,.66);
 rect(invoice,sticker,0,.112,-.092,.273,.07,0,-H);
 // Hinged clipboard: a physical pickup beside the regular goods.
 const board=pivot(g,.589,1.069,-.341,H);
 board.rotation.x=-.65;
 box(board,wood(0x9b593a),0,.167,0,.255,.346,.029);
 const docket=art('night supply docket',244,327,(p,w,h)=>{
   p.fillStyle='#fff6d5';p.fillRect(0,0,w,h);
   p.fillStyle='#17415a';p.font=font(35);p.fillText('灯船便',w/2,56);
   p.font=font(18);p.fillText('K U R O S H I O    •    0 7',w/2,91);
   for(let i=0;i<5;i++){p.fillStyle='#c0c8b7';p.fillRect(21,113+i*39,202,2)}
   p.fillStyle='#2e5b63';p.font=font(22);
   ['□　予備電球','□　気象記録','□　反射鏡'].forEach((s,j)=>p.fillText(s,99,135+j*39));
   p.strokeStyle=p.fillStyle='#de482d';p.lineWidth=4;p.beginPath();p.arc(176,252,41,0,TAU);p.stroke();
   p.font=font(31);p.fillText('急送',176,253);
 });
 rect(board,docket,0,.167,.017,.235,.314);
 box(board,rim,0,.318,.021,.13,.037,.027);
 target(board,[0,.167,.029],[.25,.352,.053],()=>'灯船值班便 · 查看委托',({openSupplies})=>openSupplies('truck',2),2.28);
 const cans=group(g,-.22,.727,-1.254);
 box(cans,frame,0,.039,0,.802,.078,.549);
 for(const s of [-1,1]){
   const j=group(cans,.191*s,.07,0);
   round(j,metal(s>0?0xd84a2a:0xf29c31),0,.237,0,.332,.469,.378,.042);
   for(const q of [-1,1]){
     for(const d of [-1,1])rod(j,0x903e26,[-.128*d,.093,.191*q],[.128*d,.374,.191*q],.01);
     box(j,0x954322,0,.109+q*.04,0,.336,.014,.377);
     line(j,dark,[[-.106,.463,.086*q],[-.106,.54,.086*q],[.018,.54,.086*q],[.018,.463,.086*q]],.018);
   }
   disc(j,rubber,.104,.486,.033,.046,.051,10);
   disc(j,rim,.104,.509,.033,.036,.014,10);
   rect(j,artwork.fuel,0,.329,-.206,.216,.101,PI);
   box(cans,frame,s*.388,.19,0,.033,.347,.55);
 }
 for(const z of [-.24,.24])box(cans,frame,0,.308,z,.785,.046,.027);
 // Delivery drum, meter and a wound dispensing hose.
 const pump=group(g,.401,.726,-1.269);
 round(pump,metal(0xacccca),0,.235,0,.355,.47,.484,.028);
 box(pump,frame,0,.395,-.248,.247,.113,.021);
 const meter=textArt('fuel price','¥38 / L','#173d40','#e3ffbb',138,51,.71,9);
 rect(pump,meter,0,.397,-.261,.206,.081,PI);
 disc(pump,rim,0,.341,0,.182,.237,20,0,0,H);
 for(let i=-2;i<=2;i++)ring(pump,dark,i*.041,.341,0,.157,.02,0,H,0,18,6);
 path(pump,dark,[[.089,.498,0],[.143,.524,-.102],[.189,.549,-.062],[.196,.504,.091],[.18,.36,.145]],.019,6);
 box(pump,sun,.184,.407,.156,.061,.211,.064,-.31);
 rod(pump,frame,[.19,.509,.122],[.163,.52,.019],.021);
 target(g,[.01,1.135,-1.301],[1.43,.633,.674],()=>'船用燃油 · ¥38 / L',({openSupplies})=>openSupplies('truck',1),2.84);
 let picked=null;
 motion((t,w)=>{
   const taken=log.relay>0&&w?.live;
   // The case travels with the manifest once collected.
   if(!taken)picked=null;
   else if(picked===null)picked=t;
   const lift=picked===null?0:smooth(0,.493,t-picked);
   parcel.position.set(-.302+.51*lift*lift,1.065+.496*lift,-.659);
   parcel.rotation.z=.192*lift;
   parcel.scale.setScalar(1-lift**3);
   parcel.visible=lift<1;
 });
}
export function supplyTruck(parent){
 const g=pivot(parent,-21.21,0,5.08),parts=pivot(g);
 const art=liveries();
 undercarriage(parts);cabin(g,parts,art);face(g,parts,art);delivery(g,parts,art);
 target(g,[0,.724,.181],[1.46,.774,2.182],()=>'补给车 · 食材与燃油',({openSupplies})=>openSupplies('truck'),2.89);
 target(g,[0,1.27,1.005],[1.47,.839,1.25],()=>'补给车 · 食材与燃油',({openSupplies})=>openSupplies('truck'),2.65);
 target(g,[0,.833,-1.264],[1.46,.43,.682],()=>'补给车 · 食材与燃油',({openSupplies})=>openSupplies('truck'),2.68);
 motion((t,w,camera)=>{const {x,z}=camera.position;parts.visible=(x+21.21)**2+(z-5.08)**2<68*68});
}
