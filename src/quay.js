import {C,D,H,PI,sin,rnd,pick,group,pivot,box,round,cyl,disc,rock,ring,rod,path,line,surface,rect,paint,stone,wall,metal,rope,noShadow,art} from './model.js';
import {hooks,ladder,mooring,bollardRope,handrail,tire,rustyStain} from './fittings.js';
import {puddle} from './water.js';
import {harborLid} from './keepsakes.js';

function pavement(p,x,z,w,d,nx,nz,top=D){
 let dx=w/nx,dz=d/nz;
 box(p,0x727f80,x+w/2,top-.22,z+d/2,w-.031,.34,d-.031);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
  const a=x+i*dx,b=z+j*dz;
  const c=pick([0xd3d6ce,0xd2d5ce,0xd1d1c8,0xd5d7ce,0xcfd2cb,0xd8d8cd,0xd3d4c9]);
  round(p,stone(c),a+.5*dx,top-.124,b+.5*dz,dx-.011,.246,dz-.011,.018);
  if(rnd()<.37){
   let pts=[[a+.01,top+.002,b+dz*rnd(.1,.8)]];
   for(let m=0;m<6;m++)pts.push([pts[m][0]+rnd(.04,.21),top+.002,pts[m][2]+rnd(-.14,.14)]);
   line(p,noShadow(0x89918d),pts,.006,4);
  }
 }
}
// A separate running bond for each wall face, with a cap, core holes and tidal accretion.
function face(p,x,z,yaw,len,top=D,detail=true){
 let g=group(p,x,0,z,yaw);
 let n=Math.round(len/1.97),w=len/n;
 box(g,0x50696c,len*.5,(top-3.45)*.5,-.08,len,top+2.92,.089);
 for(let j=0;j<6;j++){
  let high=top-.271-j*.77,hh=j===5?.445:.751;
  let u=j%2;
  for(let i=0;i<n+u;i++){
   let start=Math.max(0,(i-u*.5)*w),end=Math.min((i+1-.5*u)*w,len),cx=(start+end)*.5;
   let c=pick([0xb8beb3,0xb1b7ad,0xa3b2ad,0xc1c3b7,0xb0bab4,0xb1bab1]);
   round(g,wall(c),cx,high-hh/2,-.18+rnd(-.004,.004),end-start-.019,hh,.36,.025);
   if(j<2){
    for(let s of [-1,1]){
     let xx=cx+s*(end-start)*.28;
     disc(g,0x738782,xx,high-.34,.005,.027,.008,9,H);
     disc(g,C.stone,xx,high-.337,.011,.017,.009,8,H);
    }
   }
  }
 }
 if(detail){
  for(let i=0;i<Math.ceil(len*1.72);i++){
   let xx=rnd(.15,len-.15),y=rnd(-.69,.17);
   for(let j=0;j<rnd(5,11);j++){
    let s=rnd(.024,.076),cx=xx+rnd(-.163,.163),cy=y+rnd(-.118,.126);
    if(j%3){
      cyl(g,noShadow(pick([0xb6b593,0xd9d4b8,0xa8b1a3])),cx,cy,.027,s*.5,s,s,6,H,rnd(-.34,.34));
      disc(g,0x61726b,cx,cy,.031+s*.51,s*.34,.008,7,H);
    }else{
      rock(g,noShadow(0x86968a),cx,cy,.032,s*.83,s*1.44,s*.66,0,.26,0,rnd(-.42,.42));
    }
   }
  }
  for(let j=0;j<Math.floor(len/1.8);j++){
   let u=rnd(.25,len-.25);
   for(let i=0;i<5;i++){
    let xx=u+rnd(-.19,.19),l=rnd(.39,1.11);
    surface(g,paint(pick([0x667d3d,0x437049,0x2b6354]),8,{layer:3}),1,7,(s,t)=>[
       xx+(s-.5)*.075*(1.-t)+.068*sin(t*7),-.11-l*t,.061+.33*t+.11*sin(t*4)]);
   }
  }
 }
 return g;
}
function curb(p,x,z,a,len,striped=true,y=D){
 const g=group(p,x,y,z,a);
 const w=.267,h=.245;
 let n=Math.max(1,Math.round(len/1.9));
 for(let j=0;j<n;j++)round(g,stone(C.stone),len*(j+.5)/n,.118,0,len/n-.018,.236,w,.02);
 if(!striped)return;
 const stripes=art('fenderPaint',768,132,(ctx,w,h)=>{
   ctx.fillStyle='#23303a';ctx.fillRect(0,0,w,h);ctx.fillStyle='#ffc93a';
   for(let i=-1;i<=7;i++){let x=i*128;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+62,0);ctx.lineTo(x-26,h);ctx.lineTo(x-88,h);ctx.fill()}
   for(let i=0;i<1840;i++){
     ctx.fillStyle=pick(['#989681','#b0ac94','#646863','#d7ccaa99']);
     let px=rnd(0,w),py=i%3?rnd(0,h):rnd(h*.89,h);
     ctx.fillRect(px,py,rnd(.01,5),rnd(.25,2.6));
   }
 });
 let m=Math.max(1,Math.round(len/3.55));
 for(let j=0;j<m;j++){
  let xx=(.5+j)*len/m;
  rect(g,stripes,xx,.123,w/2+.002,len/m,.192);
  rect(g,stripes,xx,h-.007,0,len/m,.222,0,-H);
  rect(g,stripes,xx,.123,-w/2-.002,len/m,.192,PI);
 }
 for(let j=0;j<=n;j++){
  let x=.033+j*(len-.066)/n;
  box(g,0x8e9388,x,.126,0,.045,h,w+.008);
 }
}
function bed(p){
 // A narrow enamel-and-brass plinth beneath the exposed harbour section.
 const base=pivot(p);base.name='Harbour plinth';
 round(base,0x213f50,0,-3.644,0,31.92,.188,31.92,.086);
 round(base,0x31576a,0,-3.426,0,32.15,.352,32.15,.072);
 round(base,metal(0xd6b775),0,-3.355,0,32.166,.038,32.166,.017);
 round(base,0x638584,0,-3.239,0,32.024,.104,32.024,.028);
 box(base,paint(0x93ada0,16),0,-3.212,0,31.998,.112,31.998);
 // Land is filled independently of the visible courses.
 box(p,wall(C.stone),-11,-1.02,0,9.91,4.39,31.91);
 box(p,wall(C.stone),-.033,-1.02,13,11.96,4.39,5.91);
 box(p,wall(C.stone),.17,-1.02,-9.7,12.38,4.391,2.48);
 pavement(p,-16,-16,10,32,4,13);
 pavement(p,-6,10,12,6,5,3);
 pavement(p,-6,-11,12.40,2.6,6,2);
 face(p,-16,16,0,22,D,false);
 face(p,6,16,H,6);
 face(p,6,10,PI,12);
 face(p,-6,10,H,18.4);
 face(p,-6,-8.4,0,12.4);
 face(p,6.4,-8.4,H,2.6);
 face(p,6.4,-11,PI,12.4);
 face(p,-6,-11,H,5);
 face(p,-6,-16,PI,10,D,false);
 face(p,-16,-16,-H,32,D,false);
 for(let x=-15;x<6;x+=2){
    box(p,0x607573,x,-.71,16.009,.036,4.07,.019);
    box(p,stone(0xb8b7aa),x,-.68,16.039,.166,4.22,.107);
 }
 // A thin dark aggregate stratum at the bottom of the cut.
 box(p,stone(0x617576),-5,-2.988,16.03,22,.337,.047);
 for(let i=0;i<136;i++)rock(p,noShadow(pick([0x879592,0x9fa69b,0x7e908e])),rnd(-15.9,5.9),rnd(-3.13,-2.85),16.042,rnd(.02,.101),rnd(.015,.06),.029,0,0,0,rnd(0,3));
}
function jetty(p){
 // Low landing and stairs. All the tread edges are separate weathered nosings.
 for(let j=0;j<5;j++){
  let y=D-.18*(j+1),zz=9.79-.414*j;
  box(p,wall(0xbfc6bc),1.352,(y-2.2)*.5,zz,2.29,y+2.2,.414);
  round(p,stone(0xe0dfcf),1.352,y-.051,zz,2.31,.104,.437,.015);
  for(let i=0;i<2;i++)box(p,0x939e97,1.35,y+.002,zz-.135+i*.034,2.17,.006,.012);
 }
 const w=3.53,x=4.256,z=8.94;
 box(p,wall(C.stone),x,-1.3,z,w,3.36,2.118);
 pavement(p,2.5,7.88,w,2.135,2,1,.51);
 for(let x of [2.7,5.71])mooring(p,x,8.29,false,.69).position.y=.51;
 for(let t of [3.13,4.89]){
   tire(p,t,.16,7.738,.282,PI);
   path(p,rope(C.rope),[[t-.29,.53,7.99],[t-.16,.445,7.77],[t,.34,7.71],[t+.22,.52,8.033]],.023,6,15);
 }
 // Stainless rail follows the pitch of the steps.
 for(let j=0;j<3;j++){
   let zz=10.12-j*1.026,y=D-j*.427;
   rod(p,metal(C.steel),[.29,y-.15,zz],[.29,y+.793,zz],.033);
 }
 path(p,metal(C.silver),[[.29,D+.42,10.41],[.29,D+.76,10.338],[.29,D+.81,10.168],[.29,D+.72,9.87],[.29,.72+D-.792,8.105],[.29,.72+D-.832,7.941],[.29,D-.38,7.93]],.043,10,34);
}
export function quays(p){
 bed(p);jetty(p);
 for(let [z,len] of [[9.85,.89],[6.13,2],[2.95,2.15],[-.39,1.8],[-3.14,1.81],[-6.18,1.86]])curb(p,-6.198,z,H,len);
 for(let [x,len] of [[-.34,1.69],[-3.39,2.12],[5.81,2.62]])curb(p,x,10.19,PI,len);
 curb(p,5.8,15.82,H,1.28);curb(p,5.8,12.95,H,1.73);
 curb(p,-5.74,-8.62,0,2.76);curb(p,-1.22,-8.62,0,3.15);
 curb(p,-5.97,-10.805,0,8.64,false);
 // The back of the apron is a protected edge.
 for(let x=-15.76;x<5.4;x+=2.57)curb(p,x,15.8,0,2.537,false);
 for(let i=0;i<4;i++)handrail(p,[-15.71+i*2.46,15.84],[-13.36+i*2.46,15.84],D+.224,.755,.034,0x809b9d);
 for(let z of [6.7,3.51,.16,-2.69,-5.6,-8.14])mooring(p,-6.53,z,true);
 for(let x of [-2.76,.042,2.78,5.47])mooring(p,x,10.56,x!==.042,.94);
 for(let z of [11.07,13.55,14.18])mooring(p,5.53,z,z!==14.18);
 for(let x of [-2.24,2.64])mooring(p,x,-8.96,false,.8);
 bollardRope(p,-6.53,-2.69,.72,.052);
 bollardRope(p,-6.53,3.51,.76,.11);
 bollardRope(p,-2.76,10.56,.112,-.72);
 bollardRope(p,5.53,11.07,.68,-.27);
 for(let z of [5.15,2.31,-.79,-3.66,-7.19])hooks(p,-5.98,.738,z,H);
 for(let x of [-5.21,-2.08,4.44])hooks(p,x,.727,9.986,PI);
 for(let x of [-4.51,-.54,2.31])hooks(p,x,.712,-8.385,0);
 for(let z of [10.86,12.61,14.74])hooks(p,6.018,.86,z,H);
 ladder(p,-6,-.064,H);ladder(p,6,13.91,H);ladder(p,-2.39,-8.4);
 ladder(p,-2.84,10,PI);ladder(p,5.559,7.878,PI,.51);
 for(let z of [-6.04,-4.3,1.06,3.97,5.34]){
  tire(p,-5.831,.414,z,.356,H);
  path(p,rope(0xb48555),[[-6.25,D+.26,z-.195],[-5.88,1.19,z-.12],[-5.79,.657,z],[-5.79,1.07,z+.11],[-6.19,D+.26,z+.196]],.02,7);
 }
 for(let x of [-5.1,-.38,2.91])rustyStain(p,x,.958,-8.38,.18,.42);
 for(let i=0;i<3;i++){
   let x=-4.8+i*3.11;
   box(p,metal(0x748984),x,D+.004,14.952,.35,.009,.58);
   for(let j=-5;j<=5;j++)box(p,C.iron,x,D+.012,14.95+j*.047,.32,.012,.017);
 }
 for(let i=0;i<6;i++){
  let z=-4.69+i*3.19;
  box(p,metal(0x627877),-9.94,D+.006,z,.26,.018,1.376);
  for(let j=-8;j<=8;j++)box(p,0x334e53,-9.94,D+.018,z+j*.074,.184,.014,.028);
 }
 harborLid(p,-8.2,12.85);
 for(let z of [-7.5,-1.49,5.66]){
   disc(p,0x84948d,-8.2,D+.009,z,.317,.015,24);
   ring(p,C.iron,-8.2,D+.018,z,.291,.011,H);
   for(let i=-4;i<=4;i++)box(p,C.iron,-8.2,D+.018,z+i*.047,.425-Math.abs(i)*.028,.013,.014);
 }
 for(let j=0;j<20;j++)box(p,0xf4ecbd,-7.28,D+.004,-7.51+j*.881,.066,.007,.537);
 for(let j=0;j<16;j++)box(p,0xefe4af,-6.29+j*.71,D+.004,13.99,.448,.007,.053);
 for(let [x,z,w,h,yaw] of [[3.79,11.45,1.91,.67,-.11],[.46,12.46,1.89,.55,.34],[-3.64,12.71,1.42,.78,1.18],[-7.92,8.71,.68,2.2,-.12],[-8.18,1.44,.96,1.84,.26],[-9.27,-3.31,.81,1.36,.7],[-8.09,13.82,2.81,.548,.29],[-2.39,-9.65,2.29,.472,0],[3.86,14.79,.81,.416,0]]){
  puddle(p,x,z,w,h,yaw);
  puddle(p,x+.75*w,z-.65*h,w*.23,h*.28,yaw+.4);
 }
}

