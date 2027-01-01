import {T,V,C,H,PI,TAU,cos,sin,rnd,sat,mod,smooth,pivot,motion,ball,ring,paint,glass} from './model.js';
import {U,glsl} from './light.js';
const clusters=new Map();
export function bead(g,x,y,z,r=.016){
 let c=glass(.55,0xb4edf0);
 ball(g,c,x,y,z,r,r*1.16,r,7);
 ball(g,paint(C.white,25,{layer:2}),x+r*.48,y+.65*r,z+.429*r,r*.464,r*.362,r*.374,6);
 if(r>.01){
  if(!clusters.has(g))clusters.set(g,[]);
  clusters.get(g).push(x+r*.48,y+.65*r,z+.429*r);
 }
}
// Highlights follow the same frames as the lamps, umbrella and rocking boats.
export function finishBeads(){
 const material=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:glsl+`
   uniform vec2 resolution;
   varying float light;
   void main(){
     vec3 w=(modelMatrix*vec4(position,1.)).xyz;
     float n=hash12(position.xy*10.15+position.z*7.64);
     float t=time*(1.3+.996*n)+n*389.;
     float shine=pow(max(0.,cos(t)),66.);
     vec4 p=viewMatrix*vec4(w,1.);
     light=shine*sunlight(w)*(1.-smoothstep(12.,38.,-p.z));
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(resolution.y*(.023+.022*n)/sqrt(max(.25,-p.z)),2.,64.);
   }`,
   fragmentShader:`
   varying float light;
   void main(){
     vec2 r=abs(gl_PointCoord-.5)*2.;
     float flare=exp(-3.6*length(r))*(.52+2.71*exp(-48.*min(r.x,r.y)));
     gl_FragColor=vec4(1.,.825,.33,light*flare);
   }`});
 for(let [parent,positions] of clusters){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   const points=new T.Points(geo,material);points.layers.set(2);points.renderOrder=6;parent.add(points);
 }
 clusters.clear();
}
export function dripping(g,x,y,z,length,period=3.5,offset=0,dir=V(0,-1,0)){
 // Keep the lip as a separate coordinate frame when static geometry is batched.
 const lip=pivot(g,x,y,z),a=pivot(lip),r=.018;
 lip.quaternion.setFromUnitVectors(V(0,-1,0),dir);
 ball(a,glass(.66),0,0,0,r,r*1.48,r,7);
 ball(a,paint(0xfff2ad,25,{layer:2}),.007,.011,.006,.007,.011,.007,7);
 const contact=pivot(lip,0,-length,0);
 for(let j=0;j<4;j++){
   let u=TAU*j/4+offset;
   ball(contact,paint(0xfff5cb,25,{layer:2,alpha:.86}),cos(u)*.056,.065*(1+.29*sin(u*2.339)),sin(u)*.056,.007,.011,.007,6);
 }
 ring(contact,glass(.52,0xf8fff8),0,.002,0,.09,.0045,H,0,0,17,4);
 motion(t=>{
   lip.visible=U.shower.value>.065;
   let s=mod(t+offset,period),dt=Math.max(0,s-period+Math.sqrt(length/4.9));
   a.position.y=-4.9*dt*dt;
   a.scale.setScalar(.1+.97*smooth(0,period*.69,s));
   a.scale.y*=1+dt*1.14;
   contact.visible=s<.332;
   const u=sat(s/.332);
   contact.scale.set(.1+u,sin(u*PI),.1+u);
 });
}
export function moistGunwale(g,type){
 for(let s of [-1,1]){
   for(let j=0;j<14;j++){
     let z=-1.34+j*.254,x=s*(1.254-.062*(z+.21)**2*.37);
     bead(g,x,.984-.014*z,z,rnd(.008,.019));
   }
   for(let j=0;j<2;j++){
     dripping(g,s*(j?1.236:1.285),.901,j?1.355:-.31,.881,3.194+.91*(j+1)+.18*type,.469*type+s*.829+j*1.483);
   }
 }
}

