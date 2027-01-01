import {T,V,C,H,PI,TAU,cos,sin,rnd,pick,color,lerp,group,box,round,cyl,disc,ball,ring,rod,beam,path,prism,surface,quad,rect,paint,lit,glass,metal,wood} from './model.js';
import {U,glsl} from './light.js';

export function roof(g,w,d,eave,rise,c,tile=true){
 const pitch=Math.atan2(rise,w*.5),length=Math.hypot(w*.5,rise);
 const edge=tile?0x664c3f:0x375663;
 for(let s of [-1,1]){
   let wing=group(g,s*w/4,eave+rise*.5,0);wing.rotation.z=-s*pitch;
   box(wing,wood(edge),0,-.062,0,length+.034,.12,d+.017);
   box(wing,paint(c,13),0,.039,0,length+.02,.102,d);
   for(let a of [-1,1]){
     box(wing,metal(color(c,.826)),0,0,a*d/2,length+.103,.207,.118);
     box(wing,tile?wood(0xe9d6ab):metal(C.pale),0,-.12,a*(d/2+.013),length+.077,.047,.096);
   }
   if(tile){
    let count=Math.ceil(d/.222),n=Math.ceil(length/.284);
    for(let j=0;j<n;j++){
      let x=s*(-length/2+(j+.5)*length/n);
      box(wing,paint(color(c,rnd(.912,1.056)),13),x,.094,0,length/n+.013,.056,d,-0,0,.054*s);
      box(wing,paint(color(c,.648),13),x+s*length/(2*n),.115,0,.016,.015,d);
    }
    for(let j=0;j<count;j++){
      let z=-d*.5+(j+.5)*d/count;
      rod(wing,paint(color(c,rnd(.95,1.125)),13),[-length/2,.129,z],[length/2,.129,z],.044,.044,7);
      disc(wing,color(c,.9),s*(length/2+.012),.121,z,.059,.044,9,0,0,H);
    }
   }else{
    for(let j=-d/2+.113;j<d/2;j+=.315){
      box(wing,metal(color(c,1.14)),0,.112,j,length+.049,.066,.031);
    }
    for(let k=0;k<3;k++)box(wing,metal(color(c,.87)),s*(k-1)*length*.313,.095,0,.023,.021,d);
   }
   // Eaves and rafter ends are modelled underneath as well.
   for(let j=-d*.5+.23;j<d*.5;j+=.52){
     box(wing,wood(edge),s*(length*.5-.285),-.162,j,.533,.111,.086);
   }
   rod(wing,metal(0x4b6369),[s*(length*.5+.03),-.067,-d*.5],[s*(length*.5+.03),-.067,d*.5],.074,.074,10);
 }
 rod(g,paint(color(c,.8),13),[0,eave+rise+.111,-d*.5-.113],[0,eave+rise+.111,d*.5+.113],.159,.159,12);
 if(tile)for(let z=-d*.5;z<=d*.5;z+=.263)ring(g,paint(c,13),0,eave+rise+.117,z,.157,.018,0,0,0,11,5);
}
export function gable(p,wide,depth,eave,rise,c){
 for(let s of [-1,1]){
   prism(p,c,[[-wide*.5,0],[wide*.5,0],[0,rise]],.125,0,eave,s*depth/2);
   box(p,wood(0x664e37),0,eave+.034,s*(depth/2+.074),wide+.058,.124,.061);
   box(p,wood(0x71583e),0,eave+rise*.5,s*(depth/2+.056),.093,rise,.073);
 }
}
export function windowFrame(g,w,h,cols=2,rows=1,frame=0x485d68,fill=glass(.12),trim=true){
 if(fill)rect(g,fill,0,0,.022,w-.034,h-.028);
 for(let j=0;j<=cols;j++)box(g,frame,w*(j/cols-.5),0,.055,j===0||j===cols?.064:.034,h,.104);
 for(let i=0;i<=rows;i++)box(g,frame,0,h*(i/rows-.5),.059,w+.054,i===0||i===rows?.062:.033,.104);
 if(trim)box(g,metal(0xd1ddd8),0,-.5*h-.041,.039,w+.117,.066,.212);
}
export function splitWindow(p,x,y,z,w,h,ry,n=2,m=1,c=0x29495b){
 const a=group(p,x,y,z,ry);
 windowFrame(a,w,h,n,m,c,paint(0x5f979f,3));
 for(let j=0;j<n;j++){
  let xx=-w/2+j*w/n,b=w/n;
  rect(a,0x365767,xx+b*.5,.123*h,.029,b-.04,h*.69);
  quad(a,0x75a5aa,[xx+.05,-.438*h,.033],[xx+b*.293,-.438*h,.033],[xx+b*.94,.285*h,.033],[xx+b*.88,.415*h,.033]);
 }
 return a;
}
export function drain(p,x,z,h,c=0x496b70,dx=0){
 let g=group(p,x,0,z);
 path(g,metal(c),[[0,.067,.24],[0,.15,.083],[0,.315,0],[0,h-.412,0],[dx*.944,h-.225,.024],[dx,h,.022]],.065,8,21);
 for(let j=.45;j<h-.235;j+=1.263)ring(g,metal(C.steel),0,j,0,.068,.018,H,0,0,11,6);
}
export function ac(p,x,y,z,a=0){
 let g=group(p,x,y,z,a);
 g.scale.z=.756;
 round(g,metal(0xe9e2ce),0,.356,0,1.102,.672,.418,.041);
 for(let s of [-1,1])box(g,C.iron,.351*s,.061,0,.102,.131,.492);
 disc(g,0x334c55,-.178,.366,.216,.276,.033,24,H);
 for(let i=1;i<7;i++)ring(g,C.steel,-.178,.366,.236,i*.043,.007,0,0,0,22,4);
 for(let j=0;j<6;j++)rod(g,C.steel,[-.178,.366,.247],[-.178+.26*cos(j*PI/3),.366+.26*sin(j*PI/3),.247],.009);
 box(g,0x9fa682,.332,.311,.221,.229,.342,.029);
 for(let j=0;j<6;j++)box(g,C.iron,.331,.18+j*.058,.243,.179,.021,.018);
 box(g,0x336386,.327,.54,.227,.194,.062,.023);
}
export function laminar(p,x,y,z,len=1.3){
 box(p,C.steel,x,y,z,len,.108,.213);
 for(let s of [-1,1])rod(p,C.iron,[x+len*s*.405,y,z],[x+len*s*.405,y+.37,z],.009);
 for(let s of [-1,1])rod(p,lit(0xfffac8),[x-.46*len,y-.086,z+s*.044],[x+.46*len,y-.086,z+s*.044],.029);
}
export function logo(c,x,y,r,col){
 c.save();c.translate(x,y);c.fillStyle=c.strokeStyle=col;c.lineWidth=r*.063;
 c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
 c.beginPath();c.moveTo(-.82*r,.1*r);c.bezierCurveTo(-.47*r,-.38*r,.12*r,-.49*r,.44*r,-.1*r);
 c.lineTo(.74*r,-.39*r);c.lineTo(.7*r,.36*r);c.lineTo(.4*r,.092*r);
 c.quadraticCurveTo(-.16*r,.587*r,-.82*r,.1*r);c.fill();
 c.globalCompositeOperation='destination-out';c.beginPath();c.arc(-.449*r,.002*r,r*.059,0,TAU);c.fill();
 c.restore();
}
export function scuff(c,w,h,intensity=1){
 c.save();
 for(let i=0;i<Math.round(w*h/118*intensity);i++){
   c.fillStyle=pick(['#f2e5ba44','#836e4433','#e2e4cd33','#ffffff33']);
   c.fillRect(rnd(0,w),i%6===0?rnd(h*.88,h):rnd(0,h),rnd(.33,3.141),rnd(.39,2.34));
 }
 c.restore();
}
// Soft volumetric shafts use a radial falloff in the plane normal to the beam.
let rayMat=null;
export function beamLight(p,a,b,r=.34,opacity=.175){
 if(!rayMat)rayMat=new T.ShaderMaterial({
   uniforms:U,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.FrontSide,
   vertexShader:`varying vec3 W,N; varying float y;attribute float power; varying float strength;
   void main(){
    W=(modelMatrix*vec4(position,1.)).xyz;
    N=normalize(mat3(modelMatrix)*normal);y=uv.y;strength=power;
    gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`,
   fragmentShader:glsl+`
    varying vec3 W,N;varying float y,strength;
    void main(){
     vec3 v=normalize(cameraPosition-W);
     float sv=abs(dot(normalize(N),v));
     float edge=smoothstep(0.,.49,sv);
     float weight=sin(clamp(y,.0,1.)*3.14159);
     float alpha=sunlight(W)*(.74+.26*sunPower)*strength*edge*(.3+weight*.7);
     alpha*=1.-smoothstep(10.77,12.34,W.y);
     gl_FragColor=vec4(1.,.795,.38,alpha);
    }`
 });
 let A=V(...a),B=V(...b),d=A.clone().sub(B);
 let geo=new T.CylinderGeometry(r,r*1.23,d.length(),24,1,true);
 let pow=new Float32Array(geo.attributes.position.count);pow.fill(opacity);
 geo.setAttribute('power',new T.BufferAttribute(pow,1));
 let m=new T.Mesh(geo,rayMat);m.layers.set(2);m.renderOrder=5;p.add(m);
 m.position.copy(A).lerp(B,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
 return m;
}
export function planter(g,x,y,z,size=.5,leaf=0x4f934c,flowers=false){
 let a=group(g,x,y,z);a.scale.setScalar(size);
 cyl(a,0xab6043,0,.237,0,.309,.236,.47,15);
 disc(a,0xca7850,0,.46,0,.338,.095,15);
 disc(a,0x594335,0,.519,0,.302,.036,15);
 for(let j=0;j<27;j++){
  let t=rnd(0,TAU),h=rnd(.6,1.36),r=rnd(.14,.652),end=[cos(t)*r,h,sin(t)*r];
  rod(a,0x47803d,[cos(t)*.1,.49,sin(t)*.1],end,.011);
  let l=group(a,...end,t+H);
  l.rotation.x=rnd(-1.23,.75);
  surface(l,paint(color(leaf,rnd(.84,1.31)),7),4,5,(u,v)=>[(u-.5)*.362*sin(PI*v)**.64,-.238*v*v+.088*sin(PI*v)-.027*Math.abs(u-.5),.34*v]);
  if(flowers&&j%3===0)ball(l,paint(pick([0xff8ea1,0xffcc72,0xf55951]),7),0,.03,.041,.081,.102,.082,7);
 }
 return a;
}

