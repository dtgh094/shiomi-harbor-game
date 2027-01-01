// Small hand-painted details at the ferry stop and on the quay.
import {V,C,D,H,PI,TAU,cos,sin,lerp,mod,randomStream,group,pivot,motion,box,cyl,disc,ball,ring,rod,path,rect,tri,quad,surface,metal,paint,wood,glass,art,font} from './model.js';
import {bead} from './raindrops.js';

function oval(c,fill,x,y,rx,ry=rx,a=0){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fill();
}
function stroke(c,ink,r,points){
 c.strokeStyle=ink;c.lineWidth=r;c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.stroke();
}
function shape(c,ink,points){
 c.fillStyle=ink;c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();c.fill();
}
function summerGoldfish(c,x,y,size,angle){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);
 const vermilion='#eb4021',coral='#ff7240',honey='#ffa03b';
 c.fillStyle=vermilion;
 c.beginPath();c.moveTo(31,2);
 c.bezierCurveTo(55,-9,64,-59,116,-45);
 c.bezierCurveTo(84,-32,107,-3,58,1);
 c.bezierCurveTo(88,7,98,48,122,47);
 c.bezierCurveTo(80,68,65,22,31,13);c.fill();
 c.fillStyle=honey;
 c.beginPath();c.moveTo(46,6);c.bezierCurveTo(75,-12,103,22,129,10);
 c.bezierCurveTo(101,41,77,12,46,9);c.fill();
 oval(c,coral,-3,-24,29,13,-.38);
 oval(c,vermilion,-5,0,56,35,.15);
 oval(c,'#ffbf5c',-23,13,32,17,.35);
 oval(c,coral,-14,4,37,24,.24);
 oval(c,vermilion,-35,-5,28,24);
 oval(c,'#fffcdb',-41,-10,9.4);
 oval(c,'#1b3339',-43,-11,5.7);
 oval(c,'#fff9d8',-45,-13,2);
 oval(c,'#fc572d',-6,30,23,8.5,.68);
 for(let i=0;i<4;i++)oval(c,'#ffddb0',-2+10*i,-11+7*(i%2),3.9,2.2,-.245);
 c.restore();
}
function ripples(c,y,w,ink,spacing){
 c.strokeStyle=ink;c.lineWidth=2.8;
 for(let j=0;j<3;j++)for(let x=-spacing;x<=w+spacing;x+=spacing){
   const a=x+(j%2)*spacing/2;
   for(let i=1;i<5;i++){
    c.beginPath();c.arc(a,y+j*spacing*.31,spacing*(.13+i*.093),-PI*.85,-PI*.15);c.stroke();
   }
 }
}
// The rim is open. The inner striker and the paper streamer pivot at
// different points, so a gust reaches the thin paper first.
function furin(station){
 const x=-1.307,y=2.803,z=3.117;
 const hook=group(station,x,y,z);
 disc(hook,metal(0xbd8644),0,-.007,0,.027,.018,16);
 ring(hook,metal(C.gold),0,-.032,0,.023,.0047,0,0,0,23,6);
 const suspension=pivot(hook,0,-.053,0);
 suspension.name='金魚の風鈴';
 const glassBell=group(suspension,0,-.186,0);
 const cord=0xac3031,r=.119,center=-.227,lip=2.32;
 rod(suspension,cord,[0,0,0],[0,-.186,0],.003);
 for(let j=-1;j<=1;j++)ball(suspension,j?metal(C.gold):0x3899a7,0,-.141+j*.015,0,j?.007:.011,.009,.009,10);
 const point=(a,b,delta=0)=>[(r+delta)*sin(b)*sin(a),center+(r+delta)*cos(b),(r+delta)*sin(b)*cos(a)];
 for(const side of [-1,1]){
   path(glassBell,cord,[[0,0,0],[.008*side,-.032,0],[.003*side,-.1,0]],.0025,5);
   ring(glassBell,cord,side*.012,-.087,.002,.011,.0025,0,0,side*.35,18,5);
 }
 disc(glassBell,metal(0xc5974e),0,-.103,0,.021,.015,16);
 ring(glassBell,0x67cdc8,0,-.112,0,.024,.006,H);
 surface(glassBell,glass(.229,0x83daf0),40,19,(u,v)=>point(TAU*u,lerp(lip,.095,v)));
 const rim=center+r*cos(lip),radius=r*sin(lip);
 ring(glassBell,glass(.678,0x2a96af),0,rim,0,radius,.005,H,0,0,40,8);
 ring(glassBell,glass(.584,0xd8fff4),0,rim+.004,0,radius+.004,.002,H,0,0,40,7);
 const fish=art('enamel-goldfish',620,396,(c,w,h)=>{
   summerGoldfish(c,229,221,1.81,-.28);
   for(let [a,b,d] of [[96,187,22],[66,117,13],[121,61,9],[523,91,15],[548,269,8]]){
     c.strokeStyle='#2388a4';c.lineWidth=5;c.beginPath();c.arc(a,b,d,0,TAU);c.stroke();
     oval(c,'#fffdea',a-.32*d,b-.49*d,d*.26);
   }
 });
 surface(glassBell,fish,25,14,(u,v)=>point((u-.5)*2.09+.122,2.28-1.33*v,.00092));
 for(let i=0;i<14;i++){
   const a=i*TAU/14;
   ball(glassBell,i%2?0x2a8caa:0x78c7b2,...point(a,2.177),.0044,.0033,.0044,6);
 }
 // White brushstrokes break up the specular rim like hand-blown glass.
 for(let [a,b,w,h] of [[-.764,.955,.099,.353],[-.766,1.256,.065,.09],[.93,1.822,.043,.34]]){
   surface(glassBell,paint(0xf8fffd,25,{layer:2,alpha:.92}),3,9,(u,v)=>
     point(a+(u-.5)*w*sin(PI*v)**.54-v*.087,b+h*(v-.5),.0018));
 }
 for(let [a,b,s] of [[-.521,1.996,.0074],[1.195,1.42,.0044],[-1.21,2.184,.0058]])bead(glassBell,...point(a,b,.001),s);
 const striker=pivot(glassBell,0,-.111,0);
 rod(striker,cord,[0,0,0],[0,-.306,0],.0024);
 ball(striker,glass(.85,0x1d83a3),0,-.187,0,.033,.028,.033,18);
 disc(striker,metal(C.gold),0,-.217,0,.013,.012,12);
 ball(striker,0xed613b,0,-.29,0,.012,.011,.012,10);
 const tag=pivot(striker,0,-.306,0);
 tag.name='風鈴の短冊';
 ring(tag,metal(C.gold),0,-.014,.002,.011,.0024,0,0,0,15,5);
 const paper=art('tanzaku',186,540,(c,w,h)=>{
   c.fillStyle='#fff6d8';c.fillRect(0,0,w,h);
   c.strokeStyle='#188898';c.lineWidth=5;c.strokeRect(8,8,w-16,h-16);
   for(let j=0;j<2;j++){
     c.font=font(92,800,'Yu Mincho, SimSun, serif');
     c.fillStyle='#16576f';c.fillText('汐見'[j],87,122+98*j);
   }
   c.fillStyle='#cd4c34';c.fillRect(120,272,38,38);
   c.fillStyle='#fff6d8';c.font=font(29);c.fillText('夏',139,292);
   summerGoldfish(c,73,354,.67,-.35);
   ripples(c,468,w,'#1e929e',73);
 });
 surface(tag,paper,4,12,(u,v)=>[(u-.5)*.099,-.012-.293*(1-v),.012*sin((1-v)*4.36)+.026*(u-.5)*(1-v)]);
 const site=hook.localToWorld(V());
 motion(t=>{
   const d=site.x*.87+site.z*.5-(52-4.9*mod(t+1.6,33));
   const w=Math.exp(-.017*d*d),lag=Math.exp(-.017*(d-2.4)**2);
   const swing=.05*sin(3.36*t)+.027*sin(5.031*t)+lag*(.172+.126*sin(4.845*t));
   // The station faces east, so the wind points mostly into the awning.
   suspension.rotation.set(.71*swing,H-.121+.17*sin(1.318*t)+.21*w,.54*swing,'YXZ');
   striker.rotation.set(.06*sin(6.58*t)+.102*w,.1*sin(2.43*t),.086*sin(5.06*t+.68)+.087*w);
   tag.rotation.set(.143+.161*sin(3.651*t)+w*(.41+.189*sin(6.97*t)),.278*sin(2.182*t)+.338*w,.186*sin(3.4*t+.554)+.284*w,'YXZ');
 });
}
export function handbill(){
 return art('school-concert',580,760,(c,w,h)=>{
   c.fillStyle='#ffebc2';c.fillRect(0,0,w,h);
   c.fillStyle='#236584';c.fillRect(10,10,w-20,h-20);
   c.fillStyle='#fff4cf';c.font=font(32,700);
   c.fillText('汐見中学校　吹奏楽部',290,58);
   c.font=font(82,900);c.fillText('潮風コンサート',290,133,521);
   c.fillStyle='#65b9c4';c.fillRect(24,198,532,353);
   oval(c,'#ffdf85',409,334,110);
   for(let i=0;i<3;i++)stroke(c,'#fff5d1',5,[[55+55*i,279-23*i],[72+55*i,287-23*i],[95+55*i,273-23*i]]);
   // A little brass trumpet drawn by the school band.
   c.save();c.translate(266,382);c.rotate(-.269);
   c.strokeStyle='#994821';c.lineWidth=29;
   c.beginPath();c.roundRect(-121,-9,251,94,45);c.stroke();
   c.strokeStyle='#ffb83f';c.lineWidth=21;c.stroke();
   shape(c,'#fa8a34',[[53,-21],[146,-29],[207,-70],[207,47],[142,9],[53,4]]);
   shape(c,'#ffd970',[[53,-21],[147,-29],[207,-70],[207,-14],[53,-7]]);
   oval(c,'#ffe184',211,-11,16,66);oval(c,'#c6552a',215,-12,11,56);
   stroke(c,'#ffce60',20,[[-187,-10],[69,-10]]);
   stroke(c,'#ffe8a2',11,[[-195,-26],[-195,5]]);
   for(let x of [-56,-16,24]){
     stroke(c,'#ea8633',22,[[x,-29],[x,61]]);
     stroke(c,'#ffe49c',8,[[x-4,-42],[x-4,55]]);
     stroke(c,'#fff6df',12,[[x-12,-43],[x+12,-43]]);
   }
   c.restore();
   c.save();c.beginPath();c.rect(24,199,532,352);c.clip();ripples(c,546,610,'#e3f4db',111);c.restore();
   c.fillStyle='#ffefc9';c.font=font(61,900);c.fillText('7.21',111,615);
   c.fillStyle='#ffc35d';c.font=font(45,800);c.fillText('白波島 海の広場',365,613,351);
   c.fillStyle='#fff7d9';c.font=font(33,600);c.fillText('開演  17:30　　 入場無料',290,693,448);
   const rng=randomStream(17214);
   for(let i=0;i<2400;i++){
     c.fillStyle=i%3?'#ffffec29':'#894c2a20';c.fillRect(rng(0,w),rng(0,h),rng(.9,2.6),rng(.9,2.7));
   }
 });
}
function boardingPass(i){
 return art('paper-pass-'+i,545,239,(c,w,h)=>{
   const sea='#225b68',coral='#c7402c';
   c.fillStyle='#f5eaca';c.fillRect(0,0,w,h);
   for(let j=0;j<10;j++)for(let k=0;k<7;k++){
     const x=62*j+26*(k%2),y=42*k;
     for(let r of [22,28,34]){c.strokeStyle='#67babc47';c.lineWidth=2;c.beginPath();c.arc(x,y,r,-PI,0);c.stroke()}
   }
   c.strokeStyle=sea;c.lineWidth=4;c.strokeRect(7,7,w-14,h-14);
   c.fillStyle=sea;c.fillRect(9,8,407,43);
   c.font=font(27,800);c.fillStyle='#fff4d3';c.fillText('汐見航路　乗 船 券',210,32,361);
   c.fillStyle=sea;c.font=font(48,900);c.fillText('汐見 ▶ 白波島',213,99,361);
   c.font=font(32,800);c.fillText('7.21      16:35',145,160);
   c.font=font(23,700);c.fillText('しおかぜ   ／   片道',145,204);
   for(let y=14;y<230;y+=16)c.fillRect(418,y,4,9);
   c.font=font(29);c.fillText('480円',478,61);
   c.font=font(21);c.fillText('大 人',477,121);
   c.fillStyle=coral;c.font=font(24,600,'monospace');c.fillText('0482'+(7+i),477,197);
   c.save();c.translate(329,160);c.rotate(-.27);
   for(let r of [50,57]){c.strokeStyle=coral;c.lineWidth=3;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()}
   c.font=font(25);c.fillText('汐見',0,-20);c.fillText('7.21',0,20);
   stroke(c,coral,3,[[-50,0],[50,0]]);c.restore();
   c.globalCompositeOperation='destination-out';oval(c,'black',0,76+i*75,11);
 });
}
export function origamiBoat(parent,x=-.884,y=.0005,z=-.065,yaw=-.186){
 const p=group(parent,x,y,z,yaw);
 const white=0xfff2d8,cream=0xffe9ba,blue=0x267d9e;
 for(const side of [-1,1]){
   const a=[-.197,.097,0],b=[.197,.097,0],l=[-.119,0,.048*side],r=[.119,0,.048*side];
   const fold=[.03*side,.046,.071*side],keel=[-.004,0,.055*side];
   tri(p,side<0?0xf5d7ab:cream,a,fold,l);tri(p,white,b,fold,r);
   tri(p,0xf5debe,keel,l,fold);tri(p,0xf9e8ca,keel,r,fold);
   const apex=[0,.142,0],lf=[-.118,.011,0],rf=[.118,.011,0],tip=[0,.004,.05*side];
   tri(p,side<0?cream:white,lf,apex,tip);tri(p,side<0?white:0xe9d1ac,tip,apex,rf);
   tri(p,0xf4e4b9,lf,tip,l);tri(p,0xffe8c4,rf,tip,r);
   tri(p,cream,lf,l,a);tri(p,cream,rf,r,b);
   for(const [end,foot] of [[a,l],[b,r]]){
     const edge=(u,v)=>V(...end).lerp(V(...fold),u).lerp(V(...foot),v).add(V(0,.0006,.0011*side)).toArray();
     quad(p,blue,edge(.012,.054),edge(.965,.054),edge(.965,.124),edge(.012,.124));
   }
   // A small vermilion kite at the peak of the centre fold.
   for(const s of [-1,1])tri(p,0xe86743,[0,.1426,.001*side],[s*.027,.1114,.0007*side],[0,.1114,.012*side]);
 }
 return p;
}
function benchTop(station){
 const seat=group(station,0,.148+.4775,-1.311);
 // Curl only the paper corners. All three sheets rest on the wooden slats.
 function sheet(x,z,w,d,a,material,lift,curl){
   const g=group(seat,x,lift,z,a);
   surface(g,material,16,12,(u,v)=>{
     let edge=Math.max(0,1-u-v-.58,u+v-1.72);
     return [(u-.5)*w,.0018+curl*edge*edge+.0015*sin(PI*u),(.5-v)*d];
   });
 }
 sheet(-1.364,.014,.304,.387,.167,handbill(),0,.049);
 origamiBoat(seat);
 for(let j=0;j<2;j++)sheet(-.776+j*.123,.116+.056*j,.204,.087,j?.122:-.227,boardingPass(j),j*.0032,.011);
 const pencil=group(seat,-1.126,.011,.006,-.14);
 cyl(pencil,0xd97129,0,0,.004,.011,.011,.197,6,H);
 cyl(pencil,wood(0xe6bf86),0,0,.117,.0026,.011,.031,6,H);
 disc(pencil,C.ink,0,0,.134,.0024,.005,6,H);
 disc(pencil,metal(C.silver),0,0,-.095,.0113,.029,9,H);
 disc(pencil,0xf29680,0,0,-.116,.011,.016,9,H);
}
export function ferryStop(station){
 furin(station);
 benchTop(station);
}

// One coloured cast-iron lid by the passenger terminal. The other drains
// keep their narrow slots and the same outer diameter.
function shiomiEnamel(){
 return art('shiomi-rain-drain',824,824,(c,w,h)=>{
   const iron='#2d4041',cream='#fff0bb',red='#dc5036',brass='#e7b64c';
   const outline=(col,pts,width=10)=>{
     shape(c,col,pts);stroke(c,iron,width,[...pts,pts[0]]);
   };
   oval(c,iron,412,412,412);
   c.save();
   c.beginPath();c.arc(412,412,386,0,TAU);c.clip();
   c.fillStyle='#70c6bf';c.fillRect(0,0,w,h);
   oval(c,iron,268,256,132);oval(c,'#ffca58',268,256,121);
   for(let [x,y,d] of [[28,266,122],[175,170,119],[245,292,122],[618,192,126],[673,324,121]]){
     stroke(c,iron,29,[[x,y],[x+d,y]]);stroke(c,cream,15,[[x,y],[x+d,y]]);
   }
   outline('#729b5f',[[0,379],[73,318],[144,333],[192,321],[306,383],[405,341],[479,372],[542,348],[615,391],[738,326],[829,304],[825,538],[0,525]]);
   outline('#236f6b',[[0,347],[91,390],[159,376],[265,428],[414,371],[631,432],[825,370],[825,525],[0,525]]);
   for(let [x,y,r] of [[358,229,1],[148,298,.653],[604,262,.72]]){
     c.save();c.translate(x,y);c.scale(r,r);
     outline('#fff5da',[[-94,-25],[-43,-25],[-7,-10],[23,-31],[86,-42],[45,-17],[10,12],[3,28],[-12,25],[-48,-3]],7);c.restore();
   }
   // Red-and-white beacon, brass lantern and the three steps of its footing.
   outline(cream,[[437,261],[523,261],[564,489],[398,489]]);
   for(let [y,r] of [[263,43],[377,63]]){
     outline(red,[[480-r,y],[480+r,y],[490+r,y+60],[470-r,y+60]],8);
   }
   outline(iron,[[465,400],[495,400],[495,472],[465,472]],5);
   outline(red,[[411,238],[549,238],[549,262],[411,262]],9);
   outline(cream,[[428,166],[532,166],[532,237],[428,237]]);
   oval(c,iron,480,203,32);oval(c,brass,480,203,25);
   stroke(c,iron,12,[[480,152],[480,85]]);
   outline(red,[[407,163],[476,113],[546,163]]);
   for(let x of [403,557])stroke(c,iron,8,[[x,193],[x,251]]);
   stroke(c,iron,8,[[400,209],[560,209]]);
   for(let j=0;j<3;j++){
     const y=466+j*24,r=92+24*j;
     outline('#aaa688',[[480-r,y],[480+r,y],[480+r,y+25],[480-r,y+25]],8);
   }
   for(let j=0;j<3;j++){
     const row=[];
     for(let x=0;x<=850;x+=8)row.push([x,504+j*67+23*sin(.0207*x+j*3.12)]);
     outline(['#168b9b','#55c7be','#225571'][j],[...row,[850,825],[0,825]],11);
     stroke(c,cream,11,row.map(([x,y])=>[x,y+17]));
   }
   c.save();c.translate(236,461);c.rotate(-.28);
   outline('#99d1cd',[[-99,6],[-148,-41],[-138,3],[-152,49],[-95,25],[-14,48],[87,31],[135,0],[57,-36],[11,-44],[-24,-73],[-30,-39]],9);
   oval(c,iron,79,-7,12);
   for(let j=-2;j<=2;j++)stroke(c,'#295969',7,[[22*j,-22+Math.abs(j)*3],[26*j-13,7]]);
   c.restore();
   c.font=font(61,900);c.fillStyle=cream;c.fillText('し お み',413,713,249);
   const rng=randomStream(196232);
   for(let j=0;j<4900;j++){
     c.fillStyle=j%5?'#f0dcb523':'#29454555';
     c.fillRect(rng(0,w),rng(0,h),rng(.6,4),rng(.6,4));
   }
   c.restore();
   c.strokeStyle='#79826b';c.lineWidth=10;c.beginPath();c.arc(412,412,398,0,TAU);c.stroke();
 },3);
}
function leaf(parent,x,y,z,yaw,size,ink){
 const g=group(parent,x,y,z,yaw);g.scale.setScalar(size);
 const shape=(t,k)=>[(t-.5)*.161,.0025+.012*(t-.334)**2+.009*k*k*sin(PI*t),.009*sin(PI*t)+.038*k*Math.pow(sin(PI*t),.78)];
 for(const s of [-1,1]){
   surface(g,paint(ink,18),9,2,(u,v)=>shape(u,s*v));
   for(let j=0;j<4;j++){
     const u=.191+j*.137;rod(g,0xe6b653,shape(u,0),shape(u+.136,.811*s),.00088,.0005,4);
   }
 }
 path(g,0xb28235,[[-.123,.003,-.013],...Array.from({length:7},(_,j)=>shape(j/6,0))],.0017,5,14);
 bead(g,.015,.009,.023,.006);
}
export function harborLid(parent,x,z){
 const g=group(parent,x,D,z,.77);
 disc(g,metal(0x556668),0,.009,0,.326,.019,56);
 ring(g,metal(0x3e494c),0,.015,0,.312,.012,H,0,0,56,7);
 disc(g,metal(0x394848),0,.02,0,.293,.013,56);
 ring(g,metal(0x8a8b6e),0,.028,0,.243,.006,H,0,0,50,6);
 rect(g,shiomiEnamel(),0,.027,0,.482,.482,0,-H);
 for(let i=0;i<42;i++){
   const a=TAU*i/42;
   if(i%7===0){
     disc(g,C.ink,.271*sin(a),.027,.271*cos(a),.019,.006,11);
     disc(g,metal(0xa59c7b),.271*sin(a),.033,.271*cos(a),.0128,.009,6);
   }else box(g,metal(i%3?0x687774:0x797d6a),.271*sin(a),.029,.271*cos(a),.016,.007,.027,0,a+.52);
 }
 leaf(parent,x-.23,D+.005,z+.312,-.33,.88,0xcb8b32);
 leaf(parent,x-.448,D+.008,z+.461,.415,.975,0x849545);
 leaf(parent,x+.183,D+.01,z+.58,2.21,.69,0xe7ad37);
}

// A souvenir cast from the same design, linked to the trumpet case handle.
export function keyFob(g){
 const brass=metal(0xd29943),edge=metal(0xffcd65);
 ring(g,brass,.062,.104,.267,.032,.0043,0,H,0,26,7);
 ring(g,edge,.067,.104,.267,.032,.0025,0,H,0,23,7);
 // Adjacent links meet on the intersection of their planes. The pitch
 // accounts for the wire thickness so that each passes through the next.
 const center=V(.065,.104,.267),axis=V(0,0,1),fall=V(1,-1,1);
 const normals=[V(0,.316,1),V(1,0,-.11),V(0,.627,.76),
   V(.9,.08,-.45),V(0,1,0),V(.64,0,-.77)];
 let prev=V(1,0,0);
 for(const [i,n] of normals.entries()){
   const along=V().crossVectors(n.normalize(),prev).normalize();
   center.addScaledVector(along,(i?.02485:.0401)*Math.sign(along.dot(fall)));
   const link=ring(g,i%2?brass:edge,...center.toArray(),.0157,.0033,0,0,0,24,8);
   link.quaternion.setFromUnitVectors(axis,n);
   prev=n;
 }
 rod(g,brass,[.118,.005,.365],[.155,-.001,.387],.0037);
 ball(g,glass(.9,0x1caaa8),.128,.001,.371,.014,.014,.014,12);
 const fob=group(g,.202,-.005,.416,-.283);
 disc(fob,brass,0,0,0,.066,.016,40);
 ring(fob,edge,0,.006,0,.063,.0036,H,0,0,39,7);
 rect(fob,shiomiEnamel(),0,.0087,0,.119,.119,.86,-H);
 ring(fob,edge,-.064,.001,-.014,.012,.0036,H,0,0,16,6);
 // Rain collects between the ribs of the aluminium shell.
 for(const a of [[-.312,.126,.014],[-.282,.117,.007],[-.175,.036,.009],
   [.012,-.048,.013],[.296,-.11,.01],[.378,.129,.007]]){
   bead(g,a[0],.23+a[2]*.67,a[1],a[2]);
 }
}

