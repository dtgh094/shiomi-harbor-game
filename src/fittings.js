import {T,V,C,D,H,PI,TAU,cos,sin,rnd,pick,lerp,group,box,round,cyl,disc,ball,rock,ring,rod,path,orient,tri,rect,paint,rust,metal,rope,textArt,randomStream,surface,art} from './model.js';

// Small castings and deck fittings use local +Z as their outward face.
export function tire(p,x,y,z,r=.33,ry=0,aged=false){
 const g=group(p,x,y,z,ry);
 const main=aged?0x354c50:0x283945;
 ring(g,main,0,0,0,r*.765,r*.246,0,0,0,28,10);
 for(const s of [-1,1]){
  ring(g,aged?0x476061:0x455463,0,0,s*r*.184,r*.64,r*.033,0,0,0,24,5);
  ring(g,0x1e3038,0,0,s*r*.135,r*.91,r*.031,0,0,0,24,5);
 }
 for(let i=0;i<26;i++){
  let a=i/26*TAU;
  box(g,aged?0x394f51:0x34454f,cos(a)*r*.988,sin(a)*r*.988,0,r*.058,r*.115,r*.26,.32,0,a);
 }
 return g;
}
export function buoyRing(p,x,y,z,r=.305,a=0){
 const g=group(p,x,y,z,a);
 ring(g,C.orange,0,0,0,r*.79,r*.211,0,0,0,40,10);
 for(let i=0;i<4;i++){
  let phi=PI*.25+i*H;
  ring(g,C.white,0,0,0,r*.79,r*.22,0,0,phi-.17,6,9,.34);
  ring(g,0xe4a264,0,0,0,r*.79,r*.225,0,0,phi-.19,3,8,.037);
  let at=(ang,d)=>[cos(ang)*r*d,sin(ang)*r*d,.014];
  path(g,rope(C.pale),[at(phi-.18,.98),at(phi+.27,1.1),at(phi+1.31,1.1),at(phi+H+.18,.98)],r*.032,5,12);
 }
 return g;
}
export function coil(p,x,y,z,r=.3,width=.025,turns=5,c=C.rope,vertical=false){
 const g=group(p,x,y,z);g.rotation.x=vertical?H:0;
 let pts=[];
 for(let i=0;i<=turns*16;i++){
  let a=TAU*i/16,rad=r-width*1.4*i/16;
  pts.push([cos(a)*rad+sin(3*a)*.021,width*1.1+width*.26*sin(a*2.9)+.005*i/16,sin(a)*rad]);
 }
 path(g,rope(c),pts,width,6,turns*20);
 return g;
}
// Fish lie on one side. Each painted flank wraps over the actual top half
// of the fish from the dorsal fin to the belly.
function flank(species){
 const mackerel=species==='サバ',bream=species==='真鯛';
 return art('catch-'+species,712,220,(q,w,h)=>{
   const bands=bream?['#a24338','#ed6456','#f8a792','#ffd9ac','#ffecd5','#f6c3a3']:
     mackerel?['#183656','#1d7894','#52b9bf','#c8dfd2','#f3fde9','#aecfd0']:
     ['#335052','#538272','#94afa2','#f7da78','#f2f3d8','#bdd7cd'];
   const g=q.createLinearGradient(0,2,0,h);
   bands.forEach((ink,i)=>g.addColorStop([0,.212,.371,.485,.632,1][i],ink));
   q.fillStyle=g;q.fillRect(0,0,w,h);
   const rng=randomStream(9421);
   q.save();q.beginPath();q.rect(163,0,w-163,188);q.clip();
   if(mackerel){
     for(let i=0;i<19;i++){
       const x=145+i*31,y=rng(76,99);
       q.lineWidth=rng(7,12);q.strokeStyle='#114160';
       q.beginPath();q.moveTo(x+15,-6);
       q.bezierCurveTo(x-32,25,x+41,33,x,56);
       q.quadraticCurveTo(x-12,68,x+8,y);q.stroke();
     }
   }else if(bream){
     for(let j=0;j<2;j++)for(let i=0;i<13;i++){
       q.fillStyle='#a5e1ef';q.beginPath();q.arc(201+40*i+12*j,rng(17,36)+41*j,rng(3,6),0,TAU);q.fill();
     }
   }else{
     q.strokeStyle='#e9c64a';q.lineWidth=9;q.beginPath();
     q.moveTo(144,76);q.bezierCurveTo(344,32,367,122,539,106);q.lineTo(711,103);q.stroke();
     for(let x=373;x<702;x+=12){
       q.strokeStyle='#867532';q.lineWidth=2;q.beginPath();
       q.moveTo(x-4,92);q.lineTo(x+1,106);q.lineTo(x-4,121);q.stroke();
     }
   }
   for(let j=0;j<420;j++){
      const x=rng(0,w),y=rng(66,179);
      q.strokeStyle=j%5?'#fffce981':'#29697666';q.lineWidth=2;q.beginPath();
      q.arc(x,y,rng(1.9,4.4),-1.22,1.22);q.stroke();
   }
   q.restore();
   q.strokeStyle=bream?'#bd5546':'#256172';q.lineWidth=6;
   q.beginPath();q.moveTo(130,41);q.bezierCurveTo(181,67,173,140,125,168);q.stroke();
   q.beginPath();q.moveTo(0,111);q.quadraticCurveTo(50,146,89,133);q.stroke();
   q.strokeStyle='#fff3cb';q.lineWidth=3;q.beginPath();q.moveTo(129,42);q.quadraticCurveTo(184,107,119,162);q.stroke();
   q.fillStyle=bream?'#cb6853':'#376777';q.beginPath();q.moveTo(165,108);
   q.quadraticCurveTo(247,112,289,145);q.quadraticCurveTo(181,142,165,108);q.fill();
   q.strokeStyle='#f4f3bf';q.lineWidth=2;
   for(let j=0;j<4;j++){q.beginPath();q.moveTo(166,112+j*3);q.lineTo(239,124+j*4);q.stroke()}
 },22);
}
export function landedFish(p,kind){
 const tint=kind==='真鯛'?0xd85849:kind==='サバ'?0x326782:0xdca03b;
 const side=flank(kind);
 const radius=u=>.126*u+Math.sin(PI*u**.766)**.73*(1-.19*u);
 const bend=u=>.008*sin(PI*u)*cos(u*4.617);
 function skin(u,v){
   const a=PI*(v-.5),r=radius(u);
   return [-.235+.46*u,.054*r*cos(a),bend(u)-.065*r*sin(a)];
 }
 surface(p,side,23,11,skin);
 surface(p,metal(kind==='真鯛'?0xe6a598:0xadcac9),12,5,(u,v)=>skin(u,1+v));
 // Paired swept lobes and fine rays on the tail.
 for(let s of [-1,1]){
   tri(p,tint,[.2,0,-s*.015],[.309,.019,s*.064],[.266,.009,0]);
   tri(p,tint,[.2,0,-s*.015],[.222,0,s*.015],[.309,.019,s*.064]);
   for(let j=1;j<=3;j++)rod(p,0xb4b584,[.223,.003,0],[.263+.01*j,.011+.0023*j,s*.014*j],.0014,.0007,4);
 }
 tri(p,tint,[-.105,0,-.059],[-.035,.004,-.083],[.011,0,-.051]);
 const [x,y,z]=skin(.127,.588);
 disc(p,0xffdd80,x,y+.001,z,.019,.008,13);
 ball(p,0x142c3b,x,y+.007,z,.014,.008,.014,10);
 ball(p,C.white,x-.004,y+.014,z+.004,.0043,.002,.0043,6);
}
export function crate(p,x,y,z,blue=false,ry=0,packed=false){
 let g=group(p,x,y,z,ry);
 const w=.83,d=.544,h=.304,b=blue?0x2288b6:0xf7f8eb,c=blue?0x50b0ce:0xe4eee9;
 box(g,b,0,.023,0,w,.042,d);
 for(let s of [-1,1]){
  box(g,c,s*(w/2-.017),h*.45,0,.029,h*.81,d);
  box(g,b,s*w/2,h*.86,0,.039,h*.24,d+.035);
  box(g,b,s*(w/2+.003),h*.66,0,.038,h*.36,d*.42);
  box(g,blue?0x195678:0x789a9e,s*(w/2+.0235),h*.698,0,.006,.042,d*.31);
  box(g,c,0,h*.47,s*(d/2-.012),w,h*.88,.023);
  box(g,b,0,h*.9,s*d/2,w+.051,.054,.041);
  box(g,b,0,.042,s*d/2,w+.028,.033,.035);
  if(blue){
    for(let j=-4;j<=4;j++)box(g,0x146593,j*.081,h*.469,s*(d*.5+.001),.05,.129,.006);
    for(let j=-2;j<=2;j++)box(g,0x1c96be,j*.167,h*.48,s*(d/2+.01),.016,.25,.018);
  }else{
   for(let j of [-1,1])box(g,C.chalk,j*.37,h*.47,s*(d/2+.01),.037,h*.82,.016);
   rect(g,textArt('fishbox','汐 見　漁 協',null,'#497b94',200,50),0,.142,s*(d/2+.008),.32,.078,s<0?PI:0);
  }
 }
 if(packed){
   const kind=typeof packed==='string'?packed:['マアジ','サバ','マアジ','真鯛'][Math.floor(Math.abs(x*17+z*4))%4];
   const local=randomStream(Math.round(x*75919+z*9137));
   box(g,0xc3dfe3,0,.126,0,.776,.159,.49);
   for(let i=0;i<12;i++)rock(g,paint(pick([0xceedf3,0xfffef1,0xdcebe9]),22),rnd(-.328,.328),rnd(.187,.207),rnd(-.18,.18),rnd(.058,.088),.044,.068,0,0,rnd(0,6),rnd(-.3,.3));
   for(let i=0;i<45;i++){
     const s=local(-1,1),x=i%3?local(-.346,.343):Math.sign(s)*local(.284,.349);
     const z=i%3?Math.sign(s)*local(.17,.209):local(-.181,.193);
     const r=local(.018,.046);
     rock(g,paint([0xd5faff,0xfffee6,0x9dcad9,0xe1f8f5][i%4],22),x,local(.219,.257),z,r,.78*r,.837*r,0,local(-1,1),local(-3,3),local(-1,1));
   }
   for(let i=0;i<32;i++){
     const x=local(-.317,.304),z=i%4*.142-.219+local(-.015,.015),r=local(.021,.043);
     rock(g,paint(i%3?0xe6fcf7:0xb2e1eb,22),x,.218+local(.0,.025),z,r,.873*r,r,0,local(-.5,.5),local(0,PI),.32);
   }
   for(let j=0;j<3;j++){
    const fish=group(g,rnd(-.083,.006),.264+(j%2)*.013,(j-1)*.149,rnd(-.071,.076));
    fish.rotation.x=local(.396,.593);
    fish.scale.set(local(.904,1.03)*(kind==='真鯛'?.812:1),1,kind==='真鯛'?1.073:.973);
    landedFish(fish,kind);
   }
 }
 return g;
}
export const stackBounds=[];
export function pile(p,x,y,z,rows=3,blue=false,a=0,packed=false){
 const base=p.localToWorld(V(x,y,z)),axis=p.localToWorld(V(x+cos(a),y,z-sin(a))).sub(base);
 if(Math.abs(base.y-D)<.07)stackBounds.push([base.x,base.z,.83,.544,Math.atan2(-axis.z,axis.x),rows*.308]);
 for(let i=0;i<rows;i++)crate(p,x+rnd(-.02,.02),y+i*.308,z+rnd(-.02,.02),blue,a+rnd(-.048,.048),i===rows-1&&packed);
}
export function pail(p,x,y,z,c=0x6abdc7,r=.22){
 const g=group(p,x,y,z);g.scale.setScalar(r/.22);
 cyl(g,c,0,.188,0,.219,.161,.377,20,0,0,0,true);
 disc(g,0x285969,0,.21,0,.188,.011,20);
 ring(g,metal(C.silver),0,.373,0,.217,.016,H);
 ring(g,metal(C.steel),0,.034,0,.166,.012,H);
 ring(g,C.steel,0,.31,0,.231,.01,-.35,0,0,21,5,PI);
 rod(g,C.ink,[-.066,.524,-.077],[.066,.524,-.077],.021);
 return g;
}
export function mooring(p,x,z,wrap=true,scale=1){
 const g=group(p,x,D,z);g.scale.setScalar(scale);
 round(g,0x445765,0,.04,0,.606,.08,.53,.031);
 for(let s of [-1,1])for(let j of [-1,1])disc(g,metal(C.steel),s*.234,.091,j*.196,.033,.027,6);
 cyl(g,C.rubber,0,.249,0,.138,.169,.392,18);
 round(g,0x233341,.022,.456,0,.491,.134,.373,.065);
 box(g,0x556471,.022,.527,0,.197,.007,.067);
 if(wrap){
  for(let i=0;i<3;i++)ring(g,rope(i===0?0xb26b36:0xe99950),0,.153+i*.083,0,.186,.044,H+.064*i,0,0,26,8);
 }
 return g;
}
export function bollardRope(p,x,z,dx,dz){
 let a=[x,D+.28,z],b=[x+dx*.58,D+.04,z+dz*.58],c=[x+dx,D-.09,z+dz],d=[c[0]+.04,.12,c[2]+.07];
 path(p,rope(0xe79447),[a,b,c,d],.045,8,20);
 path(p,rope(0x75543a),[d,[d[0]-.02,-.25,d[2]],[d[0]-.09,-.89,d[2]-.03]],.044,8,12);
}
export function handrail(p,a,b,y,h=.86,r=.027,c=0xc6d4d2,spacing=1.35){
 let pa=V(a[0],y,a[1]),pb=V(b[0],y,b[1]),n=Math.max(1,Math.round(pa.distanceTo(pb)/spacing));
 for(let i=0;i<=n;i++){
  let q=pa.clone().lerp(pb,i/n);
  rod(p,metal(c),q,[q.x,y+h,q.z],r);
  disc(p,metal(C.iron),q.x,y+.033,q.z,r*2.05,.066,10);
 }
 for(let dy of [h,h*.5])rod(p,metal(c),[a[0],y+dy,a[1]],[b[0],y+dy,b[1]],dy===h?r:r*.66);
}
export function hooks(p,x,y,z,a){
 let g=group(p,x,y,z,a);
 box(g,rust(C.iron),0,0,.02,.268,.242,.036);
 disc(g,rust(0x7b6552),0,0,.065,.07,.08,12,H);
 ring(g,rust(0x925637),0,-.105,.136,.145,.032,.145);
 for(let i of [-1,1])for(let j of [-1,1])disc(g,C.steel,i*.091,j*.079,.045,.017,.023,6,H);
}
export function ladder(p,x,z,a=0,y=D,bottom=-1.56){
 const g=group(p,x,y,z,a),h=bottom-y;
 for(let s of [-1,1]){
   let b=s*.289;
   path(g,rust(0x975a3c),[[b,0,-.228],[b,.32,-.228],[b,.426,-.062],[b,.403,.156],[b,.264,.218],[b,-.079,.218]],.041,9,23);
   rod(g,rust(0xa5663e),[b,-.05,.218],[b,h,.218],.041);
   disc(g,C.iron,b,.038,-.228,.074,.076,12);
   for(let k=-.45;k>h;k-=.86)rod(g,C.iron,[b,k,0],[b,k,.218],.03);
 }
 for(let i=0;i>h;i-=.283)rod(g,rust(0xbd7951),[-.29,i,.218],[.29,i,.218],.031);
 return g;
}
export function rustyStain(p,x,y,z,w,h,a=0){
 const g=group(p,x,y,z,a);
 for(let j=0;j<8;j++){
   let x0=rnd(-w,w)*.48,l=rnd(.16,1)*h;
   tri(g,paint(pick([0xb66a45,0xd19561,0xb98c5a]),12),[x0,.001,.002*j],[x0+rnd(.01,w*.19),0,.002*j],[x0,-l,.002*j]);
 }
}
export function chain(p,pts,r=.073,n=28){
 let crv=new T.CatmullRomCurve3(pts.map(x=>V(...x)));
 for(let i=0;i<n;i++){
  let a=crv.getPointAt(i/(n-1)),t=crv.getTangentAt(i/(n-1));
  let dir=V(0,1,0);if(Math.abs(t.y)>.88)dir=V(1,0,0);
  dir.cross(t).normalize();if(i%2)dir.cross(t).normalize();
  orient(p,rust(C.iron),a.x,a.y,a.z,r,r*.23,dir,10);
 }
}
export function kettle(p,x,y,z,col=C.mint,r=.105){
 let g=group(p,x,y,z);g.scale.setScalar(r/.105);
 cyl(g,metal(col),0,.125,0,.095,.122,.219,20);
 disc(g,C.iron,0,.024,0,.12,.027);
 disc(g,C.chalk,0,.241,0,.103,.022);
 ball(g,C.rubber,0,.266,0,.042,.036,.042);
 path(g,C.iron,[[.082,.222,0],[.165,.219,0],[.168,.077,0],[.1,.063,0]],.017);
 cyl(g,C.iron,-.078,.208,0,.042,.03,.111,12,0,0,.8);
 return g;
}
export function mug(p,x,y,z,col=C.white,scale=1){
 let g=group(p,x,y,z);g.scale.setScalar(scale);
 disc(g,col,0,.061,0,.049,.12,16);
 disc(g,0x774126,0,.122,0,.044,.003,20);
 ring(g,C.blue,0,.125,0,.048,.0058,H);
 ring(g,col,.053,.067,0,.034,.009);
 return g;
}

