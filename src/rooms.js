// Domestic rooms on the hill.
import {T,H,PI,TAU,sin,cos,lerp,mod,pulse,group,pivot,motion,box,round,cyl,disc,ball,rod,beam,path,ring,rect,surface,prism,paint,lit,wood,metal,glass,textArt} from './model.js';
import {effects,life,eat} from './life.js';
import {save} from './angling.js';
import {target,toggle,value,phase} from './interact.js';
import {U} from './light.js';
import {mug} from './fittings.js';
import {handbill,origamiBoat} from './keepsakes.js';
import {note,sketch,harborPrint,quilt,stars} from './homeart.js';
import {oak,cedar,dark,maple,brass,glaze,steel,iron,shadow,floorBoards,slippers,table,drawer,books,pot,clock,july,printFrame,pendant,plate,citrus,bowl,cushion} from './housewares.js';

function inRoom(id){
 const b=U.houseSizes.value[id];
 return p=>Math.abs(p.x)<b.x&&Math.abs(p.z)<b.y&&p.y>0&&p.y<b.w;
}
function tatami(p){
 const grid=group(p,-1.706,0,-1.115),unit=.85;
 // Four full mats surround one half mat. The direction of the reeds turns
 // with the long edge of each mat. No four corners meet at a single point.
 for(const [i,j,wi,dj] of [[0,0,2,1],[2,0,1,2],[1,2,2,1],[0,1,1,2],[1,1,1,1]]){
   const w=wi*unit,d=dj*unit,g=group(grid,(i+wi*.5)*unit,0,(j+dj*.5)*unit);
   const along=wi>dj;
   box(g,paint(along?0xe4c777:0xced17c,along?30:31),0,.008,0,w-.002,.034,d-.002);
   for(const side of [-1,1]){
     const line=(color,offset,thick,y)=>{
       const a=(along?d:w)*.5-offset;
       box(g,color,along?0:side*a,y,along?side*a:0,along?w-.003:thick,.002,along?thick:d-.003);
     };
     line(0x406351,.017,.032,.025);line(0x9ca76a,.028,.003,.026);
   }
 }
 box(p,oak,.871,.012,.16,.046,.026,2.55);
}
function fan(p,x,y,z){
 const g=group(p,x,y,z,-.349);
 const jade=metal(0x58b8aa),rim=metal(0x287273);
 shadow(g,0,0,0,.187,.149);
 round(g,jade,0,.028,0,.304,.056,.242,.027);
 for(let i=-1;i<3;i++)box(g,i===-1?0xee642a:glaze,i*.037-.018,.062,.079,.029,.02,.034);
 disc(g,rim,0,.157,-.026,.038,.221);
 disc(g,steel,0,.312,-.026,.023,.173);
 const head=pivot(g,0,.384,-.029);
 head.name='茶の間の扇風機';
 const axis=group(head);axis.rotation.x=.067;
 cyl(axis,jade,0,0,-.064,.068,.059,.135,18,H);
 disc(axis,glaze,0,.071,-.089,.012,.022,8);
 const wheel=pivot(axis,0,0,.046);
 wheel.name='Fan blades';
 for(let i=0;i<4;i++){
   const q=group(wheel);q.rotation.z=i*H;
   surface(q,metal(0x4daba3),8,10,(u,v)=>{
     const width=(.029+.102*v)*Math.sqrt(1-(v*.975)**6);
     const a=(u-.5)*width;
     return [a+.049*v*v,.017+.145*v-.015*v*(u-.5)**2,.31*a+.008*v];
   });
 }
 for(let j=0;j<26;j++){
   const s=cos(j*TAU/26),k=sin(j*TAU/26);
   path(axis,rim,[[0,0,-.014],[s*.147,k*.147,-.009],[s*.184,k*.184,.032],[s*.178,k*.178,.071],[s*.118,k*.118,.105],[s*.034,k*.034,.114]],.0021,4,11);
 }
 for(let [r,z] of [[.185,.041],[.151,.092],[.097,.108],[.044,.113]])ring(axis,rim,0,0,z,r,.004,0,0,0,32,5);
 disc(axis,jade,0,0,.114,.046,.024,24,H);
 disc(axis,glaze,0,0,.129,.027,.009,18,H);
 // The head and the wheel have separate axes. The head's neutral yaw
 // needs to include its parent's angle once the static meshes are baked.
 toggle(p,'fan',[x,y+.279,z],[.511,.613,.376],['打开电扇','关掉电扇'],true,2.56,inRoom(0),.83);
 motion((time,w)=>{
   const t=phase('fan',time,w);
   head.rotation.y=-.349+.416*sin(t*.836+.34);wheel.rotation.z=-TAU*mod(t*1.143,1);
 });
}
function transistor(p,x,y,z){
 const g=group(p,x,y,z,.121);
 shadow(g,0,0,0,.171,.057);
 round(g,dark,0,.094,0,.289,.181,.108,.017);
 round(g,0xefd29a,0,.097,.056,.266,.157,.009,.004);
 box(g,iron,-.048,.097,.061,.144,.132,.004);
 for(let j=-5;j<=5;j++)box(g,brass,-.048,.097+j*.011,.065,.143,.003,.006);
 box(g,metal(0x276375),.076,.128,.064,.079,.044,.008);
 for(let j=-3;j<=3;j++)box(g,glaze,.076+j*.01,.143,.069,.002,.009,.002);
 box(g,0xff4e1a,.059,.13,.071,.003,.042,.003);
 for(const x of [.05,.101]){
   disc(g,cedar,x,.066,.074,.022,.024,14,H);
   disc(g,brass,x,.066,.089,.017,.007,14,H);
 }
 path(g,0x4f3526,[[-.099,.182,0],[-.079,.218,0],[.079,.218,0],[.099,.182,0]],.008,6);
 rod(g,steel,[-.108,.163,-.028],[-.31,.38,-.037],.004,.002,7);
 ball(g,steel,-.31,.38,-.037,.005);
}
function teapot(p,x,z){
 const g=group(p,x,0,z,.142),c=metal(0x287978);
 shadow(g,0,0,0,.117,.102);
 disc(g,0xbd8e46,0,.007,0,.107,.012,24);
 ball(g,c,0,.072,0,.084,.067,.084,24);
 disc(g,brass,0,.125,0,.054,.006,22);
 ball(g,c,0,.133,0,.055,.014,.055,18);
 ball(g,dark,0,.151,0,.014);
 rod(g,c,[-.055,.06,0],[-.14,.111,0],.033,.011,14);
 ring(g,c,-.14,.112,0,.013,.003,-H,0,.21,12,5);
 rod(g,dark,[.036,.059,.044],[.122,.083,.11],.014,.019,14);
 for(let k=0;k<2;k++)ring(g,0xebc17a,0,.081+.012*k,0,k?.08:.083,.0021,H,0,0,24,5);
}
function teaChest(p,x,z){
 const g=group(p,x,0,z);
 box(g,dark,0,.416,-.119,1.291,.832,.027);
 box(g,dark,0,.153,.001,1.273,.306,.263);
 for(let h of [.047,.315,.532,.798,.836])box(g,oak,0,h,.013,1.323,.046,.298);
 for(const s of [-1,1]){
   drawer(g,s*.314,.179,.152,.62,.212,wood(0xb57338));
   box(g,cedar,s*.639,.416,.012,.032,.832,.289);
 }
 for(let i=0;i<4;i++){
   const q=group(g,-.477+i*.322,.337,.077);
   for(let n=0;n<i%3+1;n++)bowl(q,0,n*.028,-.003,.063,glaze);
 }
 for(let j=0;j<4;j++){
   const x=-.481+j*.299;
   disc(g,j%2?0x4b7978:0xbf482d,x,.629,.072,.066,.148,17);
   for(let y of [.58,.674])ring(g,brass,x,y,.072,.067,.003,H);
   disc(g,brass,x,.713,.072,.069,.019,18);
   box(g,glaze,x,.629,.138,.058,.064,.008);
 }
}
function teaRoom(p,ceiling,b){
 tatami(p);
 const room=group(p,0,.027,0);
 const c=group(room,-.405,0,.114,-.167);
 shadow(c,0,.001,0,.461,.428,.176);
 // An 80 cm low round table with turned legs.
 for(let i=0;i<4;i++){
   const a=.785+H*i,x=.271*cos(a),z=.271*sin(a);
   rod(c,cedar,[1.091*x,0,1.091*z],[x,.286,z],.021,.034,11);
   shadow(c,1.091*x,0,1.091*z,.045,.045);
 }
 disc(c,cedar,0,.274,0,.313,.039,38);
 disc(c,wood(0x9e532b),0,.303,0,.4,.036,64);
 ring(c,wood(0x703920),0,.307,0,.398,.0045,H,0,0,62,5);
 const top=group(c,0,.321,0);
 teapot(top,-.137,-.064);
 for(const s of [-1,1]){
   const q=group(top,.071*s,0,.224*s);
   shadow(q,0,0,0,.076,.073);
   disc(q,0x92472d,0,.006,0,.066,.012,18);
   const cup=bowl(q,0,.011,0,.045,s>0?0xf4ead1:0xbedbca);
   disc(cup,0x91a54c,0,.044,0,.041,.003,18);
 }
 const fruit=plate(top,.196,0,-.054,.111,0xfff5d6);
 for(const [x,z,a] of [[-.047,-.033,.7],[.041,-.024,2.07],[-.001,.044,-.76]])citrus(fruit,x,.06,z,a);
 cushion(room,-1.123,.071,.147);
 cushion(room,.337,.217,-.114,0x405780);
 slippers(p,1.036,1.113,.031);
 const back=group(p,0,0,-b.d/2+.119);
 teaChest(back,-.949,.146);
 printFrame(back,.43,1.39,.006,.887);
 july(back,-.206,1.412,.007,.24);
 clock(back,1.33,1.743,0,.167);
 pot(back,-1.408,.859,.124,.082,.133,0xf7e6bc);
 transistor(back,-1.044,.859,.179);
 books(back,-.797,.859,.264,7,216,.219);
 const unit=group(back,1.382,0,.161);
 box(unit,cedar,0,.631,0,.642,1.262,.296);
 for(let j=0;j<6;j++)drawer(unit,0,.137+j*.197,.149,.6,.194);
 box(unit,maple,0,1.25,.006,.689,.049,.347);
 pot(unit,0,1.276,.031,.07,.101,0x38788a);
 fan(room,.566,.001,-.713);
 box(back,glaze,.937,.218,.017,.077,.122,.031);
 box(back,iron,.937,.2,.041,.041,.038,.031);
 path(p,0x414747,[[.6,.046,-.801],[.726,.037,-.884],[.766,.036,-1.057],[.887,.035,-1.1],[.946,.011,-1.227],[.932,.026,-1.343],[.937,.2,-1.383]],.0047,5,19);
 pendant(ceiling,-.413,.144,b.h-.132,1.951,.229,0,true);
}
export function furnish(p,ceiling,b,id){
 floorBoards(p,b);
 if(id===0)teaRoom(p,ceiling,b);
 if(id===1)kitchen(p,ceiling,b);
 if(id===2)study(p,ceiling,b);
}

function steam(p,x,y,z,cooking=false){
 // A cross-section of a plume viewed along the camera's horizontal axis.
 // The origin stays at the spout, and the two strands thin as they rise.
 const plume=new T.Mesh(new T.PlaneGeometry(.205,.322,1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   uniforms:{time:U.time},
   vertexShader:`
    varying vec2 st;
    void main(){
     st=uv;
     vec3 c=(modelMatrix*vec4(0.,0.,0.,1.)).xyz;
     vec3 tangent=normalize(vec3(viewMatrix[0].x,0.,viewMatrix[2].x));
     gl_Position=projectionMatrix*viewMatrix*vec4(c+tangent*position.x+vec3(0.,(position.y+.157)*length(modelMatrix[1].xyz)-.157,0.),1.);
    }`,
   fragmentShader:`
    uniform float time;
    varying vec2 st;
    void main(){
     float y=st.y,t=y*9.0-time*3.1;
     float a=.0;
     for(int i=0;i<2;i++){
       float j=float(i);
       float x=st.x-.5-(.026+y*.134)*sin(t+j*3.+1.5*cos(3.*y+time*.83));
       x+=.095*y*y;
       float w=.055+(.076+sin(t+j*4.)*.045)*y;
       a+=.349*exp(-x*x/(w*w))*(.85+.15*sin(t*1.4+3.2*j));
     }
     a*=smoothstep(0.,.063,y)*(1.-smoothstep(.13,.966,y));
     gl_FragColor=vec4(1.,.987,.898,a);
    }`
 }));
 plume.position.set(x,y+.157,z);plume.name='湯気';
 plume.layers.set(1);plume.renderOrder=4;plume.raycast=()=>{};
 p.add(plume);
 motion((t,w)=>{
   const amount=cooking?(w?.live?Math.min(1,effects.meal*1.7,(3.6-effects.meal)*3):0):value('stove',w);
   plume.visible=amount>.003;plume.scale.y=amount;
 });
}
function stove(p,x,z){
 const g=group(p,x,.85,z),red=metal(0xd5321b);
 shadow(g,0,0,0,.322,.222);
 round(g,iron,0,.031,0,.618,.055,.392,.014);
 round(g,metal(0xebe0c6),0,.057,0,.631,.048,.398,.009);
 box(g,0x405655,0,.047,.205,.561,.05,.021);
 for(const s of [-1,1]){
   const q=group(g,s*.152,.082,0);
   disc(q,iron,0,0,0,.118,.009,24);
   ring(q,metal(0x151f32),0,.009,0,.109,.006,H);
   disc(q,metal(0x977e55),0,.011,0,.054,.012,18);
   disc(q,0x232637,0,.02,0,.043,.007,16);
   for(let j=0;j<6;j++)box(group(q,0,0,0,j*PI/3),iron,0,.02,.091,.011,.031,.089);
   disc(q,iron,0,-.034,.22,.022,.032,14,H);
   box(q,0xe7e4d0,0,-.032,.238,.023,.006,.004,0,0,s*.401);
   disc(q,s<0?lit(0xff682f):0x703428,.044,-.035,.219,.007,.009,8,H);
 }
 const k=group(g,-.152,.117,0,.126);
 // Low, broad, enamelled steel kettle. A rigid handle clears the lid.
 disc(k,iron,0,.006,0,.099,.017,28);
 ball(k,red,0,.076,0,.125,.094,.125,26);
 cyl(k,red,0,.096,0,.1,.12,.082,26);
 for(const s of [-1,1]){
   disc(k,steel,0,.127,s*.095,.024,.037,10,H);
   disc(k,iron,0,.127,s*.117,.013,.009,9,H);
 }
 path(k,iron,[[0,.124,-.11],[0,.253,-.092],[0,.285,0],[0,.253,.092],[0,.124,.11]],.009,7,23);
 path(k,dark,[[0,.259,-.083],[0,.285,0],[0,.259,.083]],.017,10,12);
 ring(k,steel,0,.144,0,.091,.006,H,0,0,30,5);
 ball(k,red,0,.153,0,.089,.033,.089,20);
 disc(k,iron,0,.194,0,.027,.029,16);
 rod(k,red,[.087,.06,.017],[.189,.158,.026],.043,.019,15);
 disc(k,steel,.188,.159,.026,.022,.01,15,0,0,-.611);
 disc(k,0x562722,.192,.164,.026,.017,.002,15,0,0,-.611);
 toggle(p,'stove',[x-.112,1.068,z],[.385,.42,.451],['烧一壶水','关火'],true,2.38,inRoom(1),.78);
 const burner=pivot(g,-.152,.102,0);
 for(let i=0;i<12;i++)ball(burner,lit(0x62ddee),.079*cos(i*PI/6),0,.079*sin(i*PI/6),.008,.016,.008,7);
 motion((t,w)=>{burner.visible=value('stove',w)>.28});
 steam(k,.192,.165,.026);
 // The second ring has its own pot. Its handles, enamel rim, ladle
 // and steam leave the original red kettle independently operable.
 const pot=group(g,.152,.117,.004),blue=metal(0x227580);
 cyl(pot,blue,0,.067,0,.126,.096,.13,28);
 disc(pot,0x302924,0,.13,0,.118,.01,24);
 ring(pot,steel,0,.134,0,.124,.009,H);
 for(const s of [-1,1]){
   const hand=group(pot,0,.094,.134*s);
   round(hand,iron,0,0,0,.094,.021,.053,.007);
   box(hand,steel,0,.003,-.013*s,.057,.026,.029);
 }
 rod(pot,maple,[.062,.137,-.018],[.133,.306,-.124],.009);
 ball(pot,wood(0x8f5535),.059,.142,-.015,.031,.011,.029);
 const dinner=pivot(pot);
 disc(dinner,0xe19c49,0,.136,0,.115,.004,24);
 for(let i=0;i<14;i++){
   const a=i*2.399,r=.094*Math.sqrt(i/14);
   box(dinner,[0xffe3aa,0x4f8244,0xef8a47][i%3],r*sin(a),.138,r*cos(a),.016,.009,.026,0,a,0);
   ball(dinner,lit(0x48bdf8),.077*cos(a),-.016,.077*sin(a),.008,.021,.008,6);
 }
 motion((t,w)=>{dinner.visible=!!w?.live&&effects.meal>0;dinner.rotation.y=.44*sin(3*t)});
 steam(pot,0,.138,0,true);
 target(p,[x+.157,1.064,z],[.318,.43,.451],()=>'厨房 · 烹饪',({openSupplies})=>openSupplies('kitchen'),2.58,inRoom(1));
}
function tiledWall(p){
 const tile=group(p,0,0,-1.05);
 for(let j=0;j<8;j++){
   const right=j>0?-.306:.828;
   box(tile,0x998f77,(right-1.425)/2,.915+j*.123,.007,right+1.425,.123,.016);
   for(let i=0;i<(j?9:18);i++){
     const w=(right+1.425)/(j?9:18);
     const color=j===1||i%5===4&&j===0?0x50999f:[0xc6dfd6,0x99c5bb,0xcbe2cc,0xb3d3c8][(i*73+j*9)%4];
     box(tile,metal(color),-1.425+w*(i+.5),.915+j*.123,.018,w-.003,.12,.012);
   }
 }
 // Enamel range hood with a warm work light and a slatted filter.
 const hood=group(tile,-1.075,1.645,.181);
 box(hood,metal(0xd3e5d6),0,.325,-.046,.474,.437,.237);
 box(hood,metal(0x618986),0,.076,0,.681,.156,.346,.061);
 round(hood,metal(0x297a78),0,-.004,.018,.723,.094,.413,.014);
 box(hood,lit(0xfff2b8),0,-.054,.182,.524,.014,.05);
 box(hood,iron,0,-.046,-.028,.528,.012,.203);
 for(let j=-7;j<=7;j++)box(hood,steel,j*.033,-.054,-.028,.011,.01,.196);
 for(let j=0;j<3;j++)box(hood,j===2?0xe5ac40:glaze,.182+j*.045,0,.226,.032,.017,.016);
 // Cooking tools hanging from a rail, below a spice shelf.
 box(tile,oak,-.509,1.606,.119,.391,.031,.196);
 for(let i=0;i<3;i++){
   const g=group(tile,-.634+.121*i,1.622,.12);
   disc(g,[0xe4b979,0xfff7dc,0xd97e45][i],0,.062,0,.05,.124,14);
   disc(g,cedar,0,.137,0,.053,.026,14);
   box(g,glaze,0,.065,.048,.051,.047,.008);
   box(g,iron,0,.065,.053,.026,.006,.004);
 }
 rod(tile,steel,[-.701,1.509,.102],[-.308,1.509,.102],.011);
 for(const x of [-.69,-.322])rod(tile,steel,[x,1.509,.021],[x,1.509,.125],.009);
 for(let i=0;i<3;i++){
   const q=group(tile,-.64+.131*i,1.493,.104);
   q.rotation.z=(i-1)*.092;
   ring(q,brass,0,0,0,.027,.004,0,H,0,14,5);
   const tint=i===2?oak:steel;
   disc(q,tint,0,-.161,.022,.007,.276,8);
   disc(q,[iron,0xe39731,cedar][i],0,-.08,.022,.013,.12,8);
   if(i===1){
     round(q,iron,0,-.276,.022,.073,.103,.016,.006);
     for(let j=-1;j<=1;j++)box(q,0x9ba8a2,j*.017,-.276,.032,.004,.058,.003);
   }else ball(q,tint,0,-.283,.029,.045,.055,.016,13,.18);
 }
}

function handle(p,x,y,z,width){
 const g=group(p,x,y,z);
 for(let s of [-1,1])disc(g,brass,s*(width/2-.011),0,.019,.009,.038,12,H);
 rod(g,steel,[-width/2,0,.038],[width/2,0,.038],.009,.009,10);
}
// A small enamel cup stays by the sink. Filling it never adds free
// bottled drinks to the backpack. The stream ends at the moving waterline.
function drinkingWater(p,tap,sx,sz){
 let now=0,opened=-6;
 target(p,[sx,.967,sz-.018],[.436,.346,.408],()=>'接一杯水喝',()=>{
   if(life.water>99.49)return '现在不渴';
   const gain=Math.min(100-life.water,18);
   eat(18,0);save();opened=now;
   return '喝了一杯凉水　水分 +'+Math.round(gain);
 },2.45,eye=>now-opened>2.65&&inRoom(1)(eye));
 const valve=pivot(tap,.076,.096,0);
 round(valve,glaze,0,0,0,.073,.017,.019,.005);
 const cup=pivot(tap),fill=pivot(cup),stream=pivot(tap,0,.203,.184);
 const mouth=new T.Vector3();
 const azure=metal(0x23849c);
 cyl(cup,glaze,0,.054,0,.046,.037,.108,22,0,0,0,true);
 disc(cup,azure,0,.004,0,.037,.008,22);
 ring(cup,azure,0,.108,0,.045,.004,H);
 ring(cup,azure,.052,.059,0,.029,.006);
 ring(cup,azure,0,.029,0,.039,.003,H);
 const flow=paint(0xb5faff,0,{layer:1,alpha:.73});
 disc(fill,flow,0,0,0,.041,.003,19);
 cyl(stream,flow,0,-.5,0,.009,.005,1,11);
 const bubbles=[];
 for(let i=0;i<5;i++){
   const b=pivot(fill);ball(b,lit(0xe9fcff),0,0,0,.003,.0035,.003,5);bubbles.push(b);
 }
 motion((t,w,camera)=>{
   const age=w?.clock===undefined?8:t-opened;
   now=t;
   const take=pulse(age,0,.417,2.15,2.61);
   const pour=pulse(age,.412,.548,1.253,1.364);
   const sip=pulse(age,1.445,1.817,2.042,2.29);
   const height=.021+.077*pulse(age,.536,1.329,1.802,2.078);
   valve.rotation.y=-1.26*pour;
   cup.position.set(.212*(1-take),.007+.035*take,.441-.257*take);
   if(sip>0){
     mouth.set(.053,-.182,-.194).applyQuaternion(camera.quaternion).add(camera.position);
     tap.worldToLocal(mouth);
     if(mouth.length()<3.1){
       cup.position.lerp(mouth,sip);
       cup.position.y+=.028*sin(PI*sip);
     }else cup.position.z+=sip*.22;
   }
   cup.rotation.x=.742*sip;
   fill.visible=age>.48&&age<2.049;
   fill.position.y=height;
   stream.visible=pour>.002;
   stream.scale.set(pour,.203-cup.position.y-height,pour);
   for(let i=0;i<bubbles.length;i++){
     const b=bubbles[i],f=mod(t*5+i*.232,1),a=i*2.39;
     b.visible=pour>.22;
     b.position.set(.034*cos(a)*f,.013*sin(PI*f),.034*sin(a)*f);
   }
 });
}
function worktop(p){
 const left=-1.415,right=.783,w=right-left,x=(left+right)*.5;
 box(p,dark,x,.08,-.769,w-.066,.159,.461);
 box(p,metal(0x3c675d),x,.389,-.777,w,.601,.483);
 const widths=[.534,.531,.558,.575];
 let edge=left;
 for(let j=0;j<widths.length;j++){
   const wid=widths[j],q=group(p,edge+wid*.5,.091,-.523);
   edge+=wid;
   const drawer=j<2,count=j===1?3:1,shade=metal(j%2?0xa5d8c6:0x9dd8ca);
   const height=(drawer?.541:.719)/count;
   for(let i=0;i<count;i++){
     const y=height*(i+.5);
     round(q,shade,0,y,0,wid-.007,height-.009,.039,.008);
     box(q,metal(0x82bdab),0,y,.019,wid-.059,height-.052,.008);
     box(q,shade,0,y,.022,wid-.073,height-.069,.009);
     if(j!==3)handle(q,j<2?0:wid/2-.118,y+height*.5-.076,.026,.128);
   }
   if(drawer){
     box(q,metal(0xfff5d8),0,.633,0,wid-.008,.162,.039);
     handle(q,0,.63,.02,.157);
   }
 }
 // A cut-out in the worktop, with the inside of the basin below the lip.
 const sx=.242,sz=-.731,w2=.224,d2=.163;
 const cut=(x0,x1,z0,z1)=>box(p,steel,(x0+x1)*.5,.83,(z0+z1)*.5,x1-x0,.04,z1-z0);
 cut(left,sx-w2,-1.036,-.463); cut(sx+w2,right,-1.036,-.463);
 cut(sx-w2,sx+w2,-1.036,sz-d2);cut(sx-w2,sx+w2,sz+d2,-.463);
 const sink=group(p,sx,.85,sz);
 box(sink,metal(0x65867f),0,-.144,0,.45,.012,.328);
 for(let side of [-1,1]){
   box(sink,metal(0xa4c0c4),w2*side,-.068,0,.009,.14,.327);
   box(sink,metal(0xa4c0c4),0,-.068,d2*side,.443,.14,.009);
   box(sink,steel,side*w2,0,0,.018,.011,.344);
   box(sink,steel,0,0,side*d2,.434,.011,.018);
 }
 disc(sink,iron,.083,-.137,.017,.041,.005,14);
 ring(sink,steel,.083,-.134,.017,.039,.005,H);
 for(let i=0;i<4;i++)box(sink,steel,.062+i*.013,-.134,.017,.005,.009,.062);
 const tap=pivot(sink,.019,0,-.236,.1);
 disc(tap,steel,0,.042,0,.024,.091,16);
 path(tap,steel,[[0,.06,0],[0,.228,0],[0,.281,.102],[0,.247,.172],[0,.202,.184]],.013,12,24);
 disc(tap,iron,0,.208,.184,.017,.026,16);
 for(let s of [-1,1]){
   rod(tap,steel,[0,.048,0],[s*.068,.048,0],.016);
   disc(tap,glaze,s*.076,.051,0,.026,.079,10);
   disc(tap,s>0?0x2078af:0xc13725,s*.076,.091,0,.014,.005,10);
 }
 drinkingWater(p,tap,sx,sz);
 // The drip rack has five upright dishes leaning against the wire dividers.
 const rack=group(p,.625,.85,-.754);
 round(rack,metal(0x3c7b82),0,.013,0,.252,.027,.33,.009);
 for(let side of [-1,1]){
   const z=side*.139;
   path(rack,steel,[[-.116,.022,z],[-.114,.11,z],[.114,.11,z],[.116,.022,z]],.005,6);
   rod(rack,steel,[-.117,.039,side*.078],[.117,.039,side*.078],.004);
 }
 for(let i=0;i<6;i++){
   const x=-.1+.039*i;
   path(rack,steel,[[x,.03,-.123],[x+.018,.095,-.076],[x+.018,.095,.076],[x,.03,.123]],.0038,5,10);
   if(i<5){
     const r=i<3?.098:.079,z=i<3?0:.013;
     disc(rack,i%2?0x97baba:glaze,x+.031,r+.04,z,r,.009,24,0,0,-1.363);
     ring(rack,0x377285,x+.037,r+.04,z,r*.911,.0026,0,H,.203,24,5);
   }
 }
 // A checked towel folded over the handle beside the sink.
 const wet=group(p,.55,.738,-.452);
 rod(wet,steel,[-.118,0,0],[.118,0,0],.011);
 for(let s of [-1,1])rod(wet,steel,[s*.114,0,0],[s*.114,0,-.089],.006);
 const pos=(u,v,o=0)=>[(u-.5)*.19,-.309*v+.006*sin(u*9)*v,.016+.012*v*sin(u*14)+o];
 surface(wet,0xffeacf,14,9,(u,v)=>pos(u,v));
 surface(wet,0xf8eacc,14,5,(u,v)=>[(u-.5)*.19,.015*sin(PI*v),.016*cos(PI*v)]);
 for(const a of [.77,.86])surface(wet,0x387285,16,1,(u,v)=>pos(u,a+.033*v,.002));
 for(const a of [.123,.796])surface(wet,0x387285,2,10,(u,v)=>pos(a+.033*u,v,.004));
}
function icebox(p){
 const g=group(p,1.116,0,-.734);
 shadow(g,0,0,0,.332,.314);
 const sea=metal(0x79bdaf),green=metal(0x297678);
 box(g,iron,0,.044,0,.504,.086,.443);
 round(g,green,0,.821,-.031,.584,1.551,.516,.038);
 for(const [y,h] of [[.585,1.078],[1.376,.481]]){
   round(g,sea,0,y,.244,.583,h,.114,.036);
   round(g,green,-.198,1.129+(y<1?-.186:.156),.304,.055,.195,.038,.017);
   round(g,steel,-.193,1.129+(y<1?-.186:.156),.333,.028,.209,.042,.012);
 }
 box(g,brass,.121,1.448,.306,.188,.049,.013);
 box(g,glaze,.121,1.448,.314,.156,.009,.006);
 const label=group(g,.031,.955,.305);
 label.rotation.z=.07;
 rect(label,note(),0,0,0,.142,.179);
 disc(label,metal(0xdc4228),.012,.082,.007,.02,.018,13,H);
 for(const [x,y,tone] of [[.19,.744,0xffbe33],[-.131,.547,0x276899]])disc(g,tone,x,y,.309,.021,.013,11,H);
 // A woven market basket, tucked back from the door.
 const bag=group(g,.014,1.618,-.043);
 bag.scale.z=.76;
 cyl(bag,wood(0xd8994d),0,.094,0,.218,.162,.187,28,0,0,0,true);
 disc(bag,cedar,0,.01,0,.172,.018,24);
 for(let j=0;j<9;j++)ring(bag,maple,0,.017+j*.021,0,.169+.006*j,.006,H,0,0,30,5);
 for(let j=0;j<19;j++){
   const a=j*TAU/19;
   rod(bag,oak,[.169*cos(a),.002,.169*sin(a)],[.222*cos(a),.188,.222*sin(a)],.005);
 }
 ring(bag,maple,0,.189,0,.222,.009,H,0,0,30,6);
 path(bag,oak,[[-.215,.181,0],[-.175,.289,0],[0,.344,0],[.175,.289,0],[.215,.181,0]],.011,7,21);
}

function riceBall(p,x,y,z,yaw){
 const g=group(p,x,y,z,yaw);
 shadow(g,0,0,0,.053,.032);
 prism(g,0xefe4c9,[[-.033,.014],[.033,.014],[.004,.066],[-.004,.066]],.029,0,0,0,0,0,0,.012);
 for(let s of [-1,1])round(g,0x1d423c,0,.026,s*.027,.044,.046,.005,.002);
 for(let j=0;j<9;j++)ball(g,0x74472a,.022*sin(j*7),.059+.008*cos(j*3)-Math.abs(.018*sin(j*7)),.027,.0016,.0025,.0015,7);
}
function bento(p){
 const g=group(p,-.026,.004,-.016,-.156);
 shadow(g,0,0,0,.204,.125);
 round(g,metal(0x923423),0,.024,0,.306,.048,.194,.019);
 round(g,metal(0xe25830),0,.043,0,.309,.018,.197,.009);
 round(g,0x63271d,0,.052,0,.291,.009,.179,.004);
 box(g,cedar,.046,.062,0,.006,.014,.173);
 riceBall(g,-.079,.057,-.039,-.079);
 riceBall(g,-.03,.057,.042,.084);
 for(let i=0;i<3;i++){
   round(g,0xf4bf34,.067+i*.029,.074,-.037,.024,.043,.076,.009);
   box(g,0xffe690,.066+i*.029,.096,-.037,.011,.003,.058);
 }
 for(let i=0;i<7;i++)ball(g,i%2?0x69a82e:0x609647,.062+i*.012,.061,.049,.016,.012,.033,10,.213,-.349+i*.153);
 for(const x of [.079,.116])ball(g,0xda3316,x,.086,.043,.021);
 const rest=group(g,0,0,.149);
 box(rest,0x3c7f94,.061,.01,0,.019,.019,.048);
 for(let s of [-1,1]){
   rod(rest,dark,[-.097,.006,s*.011],[.137,.027,s*.007],.005,.0025);
   rod(rest,0xe12e1c,[-.097,.006,s*.011],[-.037,.0111,s*.01],.0053,.0047);
 }
}
function dining(p){
 const g=table(p,-.738,.463,1.028,.562,.733),top=group(g,0,.733,0);
 shadow(g,0,0,0,.623,.394,.128);
 const cloth=group(top,-.063,0,0);
 box(cloth,0xf5e5bb,0,.002,0,.484,.004,.556);
 for(const s of [-1,1])for(let i=0;i<2;i++)box(cloth,0xc04734,s*(.193+.017*i),.004,0,.008,.001,.554);
 bento(cloth);
 const soup=bowl(top,-.395,0,.072,.07,0x9a3a28);
 disc(soup,0xb77a32,0,.069,0,.062,.004,18);
 for(let i=-1;i<=1;i++){
   box(soup,glaze,.031*i,.071,.033*sin(i*4+.1),.016,.012,.016,0,i*.7);
   ring(soup,0x5e973a,.018*i,.073,.027*cos(i*3-1),.008,.002,H);
 }
 mug(top,.273,0,.069,0xe7dbbe,.884);
 const fruit=plate(top,.37,0,-.134,.113);
 for(let i=0;i<3;i++)citrus(fruit,.048*cos(i*2.1),.059,.048*sin(i*2.1),i*2.1);
 const seat=group(p,.022,0,.436,.296);
 shadow(seat,0,0,0,.246,.248);
 disc(seat,cedar,0,.408,0,.172,.042,24);
 round(seat,0xc45433,0,.445,0,.301,.054,.278,.026);
 for(let i=0;i<4;i++){
   const a=group(seat,0,0,0,H*i);
   rod(a,oak,[.148,0,0],[.116,.408,0],.019,.024);
   rod(a,oak,[.136,.154,0],[0,.154,.136],.012);
 }
}
function kitchen(p,ceiling,b){
 tiledWall(p);worktop(p);stove(p,-1.056,-.739);icebox(p);
 dining(p);
 slippers(p,.847,.742,.075,0xd66a32);
 const top=group(p,-.324,.85,-.72);
 round(top,maple,0,.014,.038,.435,.028,.268,.011);
 const dish=plate(top,.052,.028,.047,.109,0xfdf7da);
 riceBall(dish,.017,.024,-.032,.154);riceBall(dish,-.029,.024,.037,-.217);
 for(let i=0;i<2;i++){
   const q=group(top,-.281+.146*i,0,-.222);
   disc(q,i?0x462723:0x9bc7af,0,.083,0,.047,.162,14);
   cyl(q,i?0x462723:0x9bc7af,0,.174,0,.024,.047,.045,14);
   disc(q,i?0xe74c26:glaze,0,.21,0,.026,.032,12);
   disc(q,i?glaze:0xefbd67,0,.091,0,.048,.076,14);
   const label=textArt('condiment-'+i,i?'醤油':'米酢',i?'#b53721':'#326670','#ffeec9',126,81,.61);
   rect(q,label,0,.091,.0481,.054,.035);
 }
 pot(p,-.154,.85,-.941,.057,.088,0x377882);
 pendant(ceiling,-.51,.224,b.h-.132,1.873,.176,0x2f7a80);
 const right=group(p,1.45,0,0,-H);
 july(right,-.232,1.569,.004,.223);
}

function singleBed(p){
 target(p,[-1.061,.431,-.119],[.96,.515,2.04],
   ()=>life.minutes>=1110||life.minutes<360?'睡到清晨 06:00':'卧床 · 夜里可以睡觉',
   ({sleep})=>sleep(),2.72,inRoom(2));
 const bed=group(p,-1.061,0,-.119);
 shadow(bed,0,0,0,.511,1.116);
 const base=wood(0x99633f);
 for(const s of [-1,1]){
   for(const j of [-1,1]){
     const tall=j<0?.793:.362;
     const x=s*.423,z=j*.97;
     box(bed,base,x,tall*.5,z,.061,tall,.062);
     round(bed,maple,x,tall,z,.066,.032,.071,.009);
     shadow(bed,x,0,z,.073,.064);
   }
   box(bed,oak,s*.419,.249,0,.045,.124,1.918);
   box(bed,base,0,.248,s*.969,.836,.129,.046);
 }
 box(bed,oak,0,.244,0,.845,.087,1.905);
 for(let i=-5;i<=5;i++)box(bed,maple,i*.071,.511,-.959,.048,.454,.024);
 box(bed,oak,0,.739,-.966,.888,.076,.05);
 round(bed,0xf9edd3,0,.353,0,.86,.153,1.916,.054);
 const pillow=group(bed,.011,.433,-.691,-.085);
 round(pillow,0xe3eedf,0,.047,0,.594,.11,.346,.054);
 const loft=(u,v)=>{
   const a=u*2-1,b=v*2-1,edge=Math.max(Math.abs(a),Math.abs(b));
   return [a*.322*(1-.086*b*b),.115-.075*edge**6+.011*cos(22*a)*b**4+.021*(a*a+b*b)*(.9-edge),b*.198*(1-.092*a*a)];
 };
 surface(pillow,0xfaf1d2,25,18,loft);
 for(const at of [.108,.852]){
   surface(pillow,0x358892,3,18,(u,v)=>{
     const [x,y,z]=loft(at+u*.039,v);
     return [x,y+.003,z];
   });
 }
 // The duvet turns over the side rail and curls back at the head. The
 // cover pattern uses the actual folds, including the hanging corners.
 const drape=(u,v)=>{
   const a=u*2-1;
   const side=Math.max(0,(Math.abs(a)-.824)/.176);
   const end=Math.max(0,(.109-v)/.109);
   const x=a*.4975-Math.sign(a)*(.052-.007*sin(19*v))*side*side;
   const z=1.073-1.476*v-.077*end*end+.036*sin(4*a)*v;
   const y=.488+.026*cos(a*4.01+v*3.2)+.009*cos(14*a-5*v)+.01*sin(v*28+a*2)-.178*side*side-.064*end*end;
   const dx=.952*(x-.109)+.307*(z-.349),dz=.952*(z-.349)-.307*(x-.109);
   const margin=Math.max(Math.abs(dx)-.09,Math.abs(dz)-.114);
   const pressure=Math.min(1,Math.max(0,(.076-margin)*15.2));
   return [x,lerp(y,.481,pressure),z];
 };
 surface(bed,quilt(),52,54,drape);
 for(const a of [0,1]){
   surface(bed,0x2d6280,1,54,(u,v)=>{
     const [x,y,z]=drape(a,v);return [x+(1-2*a)*.023*u,y-.022*u,z];
   });
   surface(bed,0xf2dbad,52,1,(u,v)=>{
     const [x,y,z]=drape(u,a);return [x,y-.058*v,z-(1-2*a)*.021*v];
   });
 }
 surface(bed,0xcee7d6,52,12,(u,v)=>{
   const [x,y,z]=drape(u,1-.147*v);return [x,y+.009+.021*sin(PI*v),z+.006];
 });
 for(const at of [.874,.896])surface(bed,0x3a94a0,52,2,(u,v)=>{
   const t=at+v*.008,[x,y,z]=drape(u,t);
   return [x,y+.012+.021*sin(PI*(1-t)/.147),z+.006];
 });
 const book=group(bed,.109,.48,.349,-.312);
 shadow(book,0,.001,0,.126,.131,.25);
 round(book,0x203563,0,.012,0,.165,.024,.215,.004);
 box(book,0xf7e9d2,.004,.012,.001,.163,.016,.209);
 rect(book,stars(),0,.0244,0,.164,.214,0,-H);
 box(book,0xd85326,.041,.014,.116,.012,.002,.036);
 const shelf=group(p,-1.07,.902,-1.077);
 box(shelf,oak,0,-.019,0,.848,.038,.205);
 for(const side of [-1,1])beam(shelf,cedar,[.32*side,-.033,.067],[.32*side,-.183,-.101],.027,.028);
 books(shelf,-.386,0,.075,5,405,.205);
 origamiBoat(shelf,.27,0,.003,-.283).scale.setScalar(.61);
 const alarm=group(shelf,.019,0,-.036,.09);
 clock(alarm,0,.117,0,.087);
 for(const s of [-1,1]){
   rod(alarm,brass,[s*.067,0,.055],[s*.043,.068,.055],.009);
   rod(alarm,brass,[s*.038,.183,.022],[s*.065,.21,.022],.006);
   ball(alarm,metal(0xc9412d),s*.066,.201,.022,.047,.024,.04,14,0,0,-s*.673);
 }
}

function readingLamp(p,x,z){
 const frame=group(p,x,0,z,-.783),shade=metal(0xe6982d);
 shadow(frame,0,0,0,.108,.101);
 cyl(frame,shade,0,.019,0,.084,.103,.037,24);
 disc(frame,iron,0,.045,0,.036,.031,18);
 const joints=[[0,.048,0],[0,.264,-.04],[0,.436,.188]];
 for(let i=0;i<2;i++)for(const s of [-1,1]){
   const u=joints[i],v=joints[i+1],dx=.017*s;
   beam(frame,iron,[dx,u[1],u[2]],[dx,v[1],v[2]],.014,.012);
 }
 for(const p of joints){
   disc(frame,shade,...p,.024,.058,14,0,0,H);
   disc(frame,steel,...p,.01,.069,12,0,0,H);
 }
 const light=group(frame,...joints[2]);light.rotation.x=-.383;
 disc(light,shade,0,-.025,0,.041,.073,20);
 cyl(light,shade,0,-.093,0,.04,.102,.111,26,0,0,0,true);
 ring(light,shade,0,-.148,0,.101,.006,H,0,0,30,6);
 const bulb=pivot(light);
 disc(light,0x90785a,0,-.139,0,.094,.004,24);
 ball(light,0xb6b4a4,0,-.134,0,.039,.043,.039,16);
 disc(bulb,lit(0xffe096),0,-.142,0,.094,.004,24);
 ball(bulb,lit(0xfff5c1),0,-.134,0,.043,.047,.043,16);
 motion((t,w)=>{bulb.visible=value('desk',w)>.5});
}
function metronome(p,x,z){
 const g=group(p,x,0,z,.077);
 shadow(g,0,0,0,.072,.064);
 round(g,dark,0,.02,0,.124,.04,.112,.007);
 prism(g,wood(0xa75930),[[-.057,.034],[.057,.034],[.021,.209],[-.021,.209]],.081,0,0,-.006);
 prism(g,0xffe5a7,[[-.032,.047],[.032,.047],[.012,.197],[-.012,.197]],.003,0,0,.037);
 for(let i=0;i<12;i++)box(g,iron,0,.068+.01*i,.039,.029-i*.0012,.0014,.002);
 const wand=pivot(g,0,.061,.046);
 wand.name='校楽団のメトロノーム';
 box(wand,metal(0x303b55),0,.057,0,.005,.168,.006);
 box(wand,brass,0,.082,.003,.026,.024,.016);
 disc(g,brass,0,.056,.051,.011,.016,11,H);
 // 76 beats per minute, one beat at each end of the stroke.
 motion((t,w)=>wand.rotation.z=.389*sin(phase('metronome',t,w)*PI*76/60+.52)*value('metronome',w));
}
function notebook(p,x,z){
 const book=group(p,x,.001,z,-.175);
 shadow(book,0,0,0,.189,.149);
 round(book,0x2b646d,0,.003,0,.277,.007,.212,.003);
 box(book,0xf2debd,0,.01,0,.272,.013,.205);
 surface(book,sketch(),19,14,(u,v)=>[(u-.5)*.273,.0169+.0025*sin(u*PI)+.014*Math.max(0,5*(u+v-1.8))**2,(.5-v)*.206]);
 for(let i=0;i<9;i++)ring(book,iron,-.134,.015,-.087+i*.0217,.008,.0012,0,0,0,10,4);
 const pencil=group(book,.166,.009,.008,-.099);
 rod(pencil,0xe49723,[0,0,.079],[0,0,-.076],.005,.005,6);
 rod(pencil,maple,[0,0,-.076],[0,0,-.09],.005,.0007,8);
 rod(pencil,iron,[0,0,-.086],[0,0,-.091],.002,.0003);
 rod(pencil,steel,[0,0,.066],[0,0,.079],.0053);
 rod(pencil,0xd4593e,[0,0,.079],[0,0,.088],.005);
}
function writingDesk(p){
 const desk=table(p,.013,-.84,1.05,.60,.73,wood(0xc48043));
 const stand=group(desk,.309,0,-.011);
 box(stand,oak,0,.334,0,.322,.57,.481);
 for(let i=0;i<4;i++)drawer(stand,0,.129+i*.136,.251,.308,.131,maple);
 drawer(desk,-.163,.641,.263,.609,.092,maple);
 const top=group(desk,0,.73,0);
 round(top,0x438981,-.106,.003,.092,.601,.006,.336,.003);
 notebook(group(top,0,.006,0),-.122,.109);
 toggle(p,'desk',[.267,1.001,-.88],[.328,.54,.386],['打开台灯','熄灭台灯'],true,2.5,inRoom(2),.18);
 toggle(p,'metronome',[-.414,.849,-1],[.241,.302,.204],['启动节拍器','停下节拍器'],true,2.47,inRoom(2));
 readingLamp(top,.346,-.136);
 metronome(top,-.427,-.163);
 const cup=group(top,.135,0,-.163);
 disc(cup,0x3a6c84,0,.059,0,.047,.118,18);
 disc(cup,0x272a3a,0,.119,0,.044,.003,18);
 ring(cup,brass,0,.119,0,.046,.003,H);
 for(let i=0;i<8;i++){
   const q=group(cup,0,0,0,i*2.4),h=.183+.022*cos(i*5.21);
   const color=[0xb33d32,0xf0af3e,0x284179,0x318075][i%4];
   rod(q,color,[.01,.069,0],[.044,h,0],.006,.006,6);
   rod(q,0xd8ae7f,[.044,h,0],[.049,h+.014,0],.006,.001,6);
 }
 books(top,-.317,0,-.09,7,589,.209);
 for(let i=0;i<3;i++){
   const q=group(top,.319,i*.034,.116,.073*i-.09);
   const cover=[0x348476,0x2e4f67,0xa74a22][i];
   for(let y of [.002,.031])box(q,cover,0,y,0,.186,.004,.245);
   box(q,0xf9e7bd,.002,.016,0,.176,.026,.237);
   box(q,cover,-.089,.016,0,.009,.031,.245);
   if(i===2)rect(q,textArt('field-guide','海の生き物',null,'#fff4da',256,68,.8),0,.0333,-.053,.14,.037,0,-H);
 }
 const wall=group(p,.006,0,-1.188);
 box(wall,oak,0,1.511,.022,1.068,.699,.044);
 box(wall,wood(0xad713d),0,1.511,.048,.997,.63,.016);
 const pin=(x,y,w,h,ink,a,color=0xd42f29)=>{
   const f=group(wall,x,y,.059);
   f.rotation.z=a;
   box(f,glaze,0,0,0,w+.018,h+.018,.004);
   rect(f,ink,0,0,.0025,w,h);
   disc(f,brass,0,h*.476,.009,.004,.015,8,H);
   ball(f,color,0,h*.476,.015,.011,.011,.012,9);
 };
 pin(-.231,1.511,.365,.479,handbill(),.029);
 pin(.242,1.626,.36,.219,harborPrint(),-.063,0xfbcc38);
 const list=textArt('club-list','部活　16時集合','#f7de8b','#234557',321,91,.57);
 pin(.199,1.379,.284,.079,list,.112,0x28727d);
 box(wall,brass,.479,1.232,.081,.009,.023,.043);
}

function study(p,ceiling,b){
 singleBed(p);
 writingDesk(p);
 stripedMat(p);
 schoolChair(group(p,0,.013,0));
 lowChest(p);
 slippers(p,.951,.882,.077,0x306384);
 pendant(ceiling,-.107,.227,b.h-.132,1.945,.16,0x387495);
}

function schoolChair(p){
 const g=group(p,-.108,0,-.192,.235);
 shadow(g,0,0,0,.317,.311,.164);
 const tube=metal(0x435956),seat=wood(0xbf6d35);
 for(let s of [-1,1]){
   path(g,tube,[[.195*s,.016,-.201],[.18*s,.372,-.165],[.168*s,.386,.152],[.196*s,.022,.185]],.014,8,21);
   for(let z of [-.201,.185]){
     disc(g,0x323b39,.195*s,.018,z,.018,.036,8);
     shadow(g,.195*s,0,z,.032,.031);
   }
   rod(g,tube,[.166*s,.371,.156],[.166*s,.811,.246],.012);
   disc(g,0x323b39,.166*s,.812,.246,.014,.017,9);
 }
 round(g,seat,0,.416,0,.409,.04,.394,.017);
 round(g,seat,0,.744,.213,.43,.145,.036,.016,.182);
 for(let s of [-1,1])disc(g,brass,.166*s,.763,.244,.01,.01,10,H);
 // A school satchel hanging by its handle over the chair back.
 const bag=group(g,.012,.594,.296,-.053),blue=0x193951,trim=wood(0x803c27);
 path(bag,trim,[[-.072,.066,0],[-.058,.218,-.055],[.052,.218,-.055],[.068,.065,0]],.011,6,16);
 round(bag,blue,0,0,0,.332,.258,.132,.031);
 round(bag,0x2a5671,0,.024,.053,.344,.222,.053,.022);
 for(const s of [-1,1]){
   const x=.103*s;
   round(bag,trim,x,.016,.078,.036,.231,.017,.008);
   box(bag,brass,x,-.041,.093,.049,.047,.015);
   box(bag,trim,x,-.041,.101,.036,.031,.006);
   box(bag,brass,x,-.047,.106,.012,.022,.007);
 }
 box(bag,brass,0,.063,.081,.081,.035,.007);
 box(bag,0xffefbc,0,.063,.086,.066,.022,.004);
}
function stripedMat(p){
 const g=group(p,.018,0,.072);
 round(g,0xdbb678,0,.005,0,1.064,.01,1.137,.005);
 for(let j=-5;j<=5;j++){
   const z=j*.099;
   box(g,Math.abs(j)%2?0xeed394:0xe6bb7d,0,.01,z,1.026,.004,.097);
   if(Math.abs(j)>2)for(let s of [-1,1])box(g,j%2?0x387687:0xb14723,0,.013,z+.023*s,1.054,.003,.014);
 }
 for(const s of [-1,1]){
   box(g,0x7e4c37,s*.511,.011,0,.018,.004,1.133);
   for(let i=0;i<37;i++){
     const x=i*.027-.486;
     rod(g,0xf4e1b0,[x,.006,.565*s],[x+.003*sin(i*7),.004,(.597+.009*cos(i*2))*s],.005,.007,4);
   }
 }
}
function goldfish(p,x,z){
 // Preserve the bowl's origin when static cabinet geometry is merged.
 // The swimmer's orbit is relative to that point, never to the floor.
 const water=pivot(p);
 const swimmer=pivot(water,x,0,z);
 swimmer.name='窓辺の金魚';
 const coral=0xfc4419,orange=0xff971b,fin=0xf77018;
 // Length is 67 mm including the fan tail. The fish faces local +X.
 ball(swimmer,coral,0,0,0,.023,.014,.013,16);
 ball(swimmer,0xffedd2,-.004,-.006,0,.017,.009,.012,13);
 for(const s of [-1,1]){
   ball(swimmer,glaze,.013,.003,s*.009,.004,.004,.0036,9);
   ball(swimmer,0x252435,.014,.003,s*.012,.0028);
   const flap=pivot(swimmer,.002,-.004,s*.012);
   ball(flap,orange,-.006,0,s*.005,.011,.0014,.005,12,0,s*.48);
   motion(t=>flap.rotation.x=s*(.437+.386*sin(9*t)));
 }
 ball(swimmer,orange,-.004,.011,0,.013,.006,.002,12,0,0,-.197);
 const tail=pivot(swimmer,-.016,.001,0);
 for(let s of [-1,1])surface(tail,fin,9,7,(u,v)=>[-(.024+.006*sin(PI*v))*u,(v-.5)*(.007+.027*u)+.005*u,s*.011*u*u]);
 motion(t=>{
   const a=t*.64+1.72+.127*sin(t*1.38);
   swimmer.position.set(x+.084*sin(a),.153+.032*sin(.875*t+.14),z+.094*cos(a));
   swimmer.rotation.y=a;
   swimmer.rotation.z=.131*cos(.875*t);
   tail.rotation.y=.473*sin(t*8.3)+.137;
 });
}
function fishBowl(p,x,y,z){
 const g=group(p,x,y,z);
 const r=.184,cy=.157,radius=y=>Math.sqrt(Math.max(0,r*r-(y-cy)**2));
 shadow(g,0,0,0,.207,.176);
 disc(g,wood(0x735635),0,.007,0,.15,.012,32);
 disc(g,0x407d87,0,.014,0,.128,.007,32);
 surface(g,glass(.104,0xabdddd),44,23,(u,v)=>{
   const y=.018+v*.277,q=radius(y);
   return [q*cos(TAU*u),y,q*sin(TAU*u)];
 });
 ring(g,glass(.43,0xe1f9ee),0,.295,0,radius(.295),.008,H,0,0,44,6);
 surface(g,paint(0x39bcda,0,{alpha:.204,layer:1}),44,21,(u,v)=>{
   const y=.019+v*.215,q=radius(y)-.002;
   return [q*cos(TAU*u),y,q*sin(TAU*u)];
 });
 const top=radius(.234)-.002;
 disc(g,glass(.35,0x5ed4da),0,.234,0,top,.001,40);
 ring(g,glass(.42,0xe5ffff),0,.234,0,top,.003,H,0,0,44,5);
 cyl(g,0xdcb974,0,.034,0,.142,.117,.031,31);
 for(let i=0;i<54;i++){
   const a=i*2.399,rr=.133*Math.sqrt(i/54);
   ball(g,[0x987656,0xfbe0ac,0x448397,0xd89a63][i%4],rr*sin(a),.048,rr*cos(a),.016,.009,.013,8,0,a);
 }
 for(let i=0;i<9;i++){
   const a=i*2.399,grow=group(g,-.076+.015*cos(a),.046,-.098+.014*sin(a),a);
   surface(grow,i%2?0x56a442:0x277e65,4,12,(u,v)=>[(u-.5)*.018*sin(v*3.14),v*(.088+.067*sin(a*2)),sin(v*8)*.008+.018*v]);
 }
 goldfish(g,.031,.022);
}

function lowChest(p){
 const g=group(p,1.057,0,-.928);
 box(g,dark,0,.43,-.173,.755,.856,.051);
 box(g,dark,0,.205,0,.743,.406,.394);
 for(let s of [-1,1]){
   box(g,oak,s*.358,.439,0,.032,.879,.426);
   drawer(g,s*.171,.129,.201,.333,.183,wood(0xb77543));
   drawer(g,s*.171,.315,.201,.333,.183,wood(0xb77543));
 }
 for(let y of [.419,.772])box(g,oak,0,y,0,.747,.036,.433);
 box(g,wood(0xb87947),0,.832,0,.802,.094,.465);
 books(g,-.31,.437,.184,7,21,.261);
 round(g,0x448586,.156,.537,.044,.298,.198,.297,.012);
 round(g,0x2e6873,.156,.643,.046,.308,.04,.311,.01);
 box(g,brass,.156,.57,.196,.115,.058,.01);
 box(g,0xf8e6bf,.156,.57,.202,.098,.043,.008);
 box(g,metal(0x955b35),.156,.503,.201,.083,.014,.013);
 fishBowl(g,-.102,.88,.016);
 pot(g,.248,.88,-.025,.068,.106,0xf2d27a);
 // A straw sun hat rests by its brim against a wooden peg.
 const hook=group(g,0,1.73,-.174);
 box(hook,oak,0,.067,0,.775,.082,.049);
 for(let i=-1;i<=1;i++){
   disc(hook,brass,.31*i,.067,.067,.013,.107,11,H);
   ball(hook,cedar,.31*i,.067,.117,.022);
 }
 const hat=group(hook,-.009,-.049,.065);
 hat.rotation.order='YXZ';hat.rotation.z=-.28;hat.rotation.x=H-.097;
 const straw=wood(0xe9b758);
 cyl(hat,straw,0,.017,0,.125,.235,.03,38);
 ball(hat,straw,0,.052,0,.135,.109,.135,24);
 for(let i=0;i<7;i++)ring(hat,wood(0xc88d3f),0,.027-.0034*i,0,.137+.015*i,.0024,H,0,0,42,4);
 cyl(hat,0x2e5980,0,.062,0,.132,.137,.044,28);
 ring(hat,0x264565,0,.001,0,.232,.0055,H,0,0,38,5);
}

