import {ports,nextSite} from './landings.js';
import {sent,signalLabel,routeNote} from './relay.js';
import {sin,cos,PI,TAU} from './model.js';
import {trip,log,spots,names,baitLabel,grades,trade,catchMap,castChance} from './angling.js';
import {nets,winch,recovered,resetHaul,countNets} from './tides.js';
import {chartCoast,chartZ,limit,depthAt,portZ,grounds,port,shoreline,coursePreview,buoyPosition,shrineSite} from './chart.js';
import {vessels,clockLabel,fuelRange,fuelLitres} from './life.js';
import {conditions} from './weather.js';
import {tideRaces,basins} from './sailing.js';
import {subjects} from './journal.js';

// Plot in metres, north up. Reuse the seabed function and footprints, so a
// rerouted channel, reef or new jetty appears on both maps automatically.
const span=480,mid=span/2,s=2;
const point=p=>[mid-p.x,mid+chartZ-p.z];
const ink='#104758',sand='#f7dfaf',chalk='#f7f7d9';
function bathymetry(){
 const atlas=document.createElement('canvas');
 atlas.width=atlas.height=span*s;
 const ctx=atlas.getContext('2d');
 const palette=[[135,218,199],[83,189,182],[52,158,164],[35,130,148],[30,110,136],[24,90,121],[22,77,110],[19,64,94]];
 const contours=[0,4,8,15,25,40,60,75,100];
 const n=span*s,img=ctx.createImageData(n,n);
 const last=new Uint8Array(n);
 for(let y=0;y<n;y++){
   const u=mid+chartZ-y/s-portZ;
   let prev=0;
   for(let x=0;x<n;x++){
     const h=depthAt(u,x/s-mid);
     let k=0;
     while(k<7&&h>contours[k+1])k++;
     const line=prev!==k||last[x]!==k;
     const mix=(h-contours[k])/(contours[k+1]-contours[k]);
     const light=(line?29:0)+2.36*sin(.114*x+.298*y)+1.62*cos(x*.672-y*.191);
     for(let i=0;i<3;i++)img.data[4*(y*n+x)+i]=palette[k][i]*(1-.074*mix)+light;
     img.data[4*(y*n+x)+3]=255;
     last[x]=prev=k;
   }
 }
 ctx.putImageData(img,0,0);
 ctx.scale(s,s);
 const arc=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU)};
 ctx.fillStyle='#0c31417f';ctx.beginPath();ctx.rect(0,0,span,span);ctx.arc(mid,mid,limit,0,TAU,true);ctx.fill('evenodd');
 ctx.strokeStyle='#c8fffa30';ctx.lineWidth=.61;
 for(let i=-200;i<=200;i+=50){
   ctx.beginPath();ctx.moveTo(mid+i,0);ctx.lineTo(mid+i,span);
   ctx.moveTo(0,mid+i);ctx.lineTo(span,mid+i);ctx.stroke();
 }
 ctx.save();arc(mid,mid,limit);ctx.clip();
 ctx.translate(mid,mid+chartZ);
 ctx.beginPath();
 for(let z=-180;z<=180;z++)ctx.lineTo(z,-portZ-shoreline(z));
 ctx.lineTo(180,171);ctx.lineTo(-180,171);ctx.closePath();
 ctx.lineWidth=4;ctx.strokeStyle=sand;ctx.stroke();ctx.fillStyle='#839e66';ctx.fill();
 for(const [a,b,c,d] of basins){
   ctx.fillStyle='#e7bb7f';ctx.fillRect(c,-portZ-b,d-c,b-a);
 }
 for(const h of chartCoast){
   arc(-h.x,-h.z,Math.max(1.48,h.r));ctx.lineWidth=1.23;ctx.strokeStyle=sand;ctx.stroke();
   ctx.fillStyle=h.kind==='dock'?'#b47549':h.kind==='rock'?'#829e72':'#d0b78a';ctx.fill();
 }
 for(const r of tideRaces){
   ctx.save();ctx.translate(-r.x,-r.z);ctx.scale(-Math.sign(r.flow),1);
   ctx.fillStyle='#a6f6f725';ctx.beginPath();ctx.ellipse(0,0,r.rx,r.rz,0,0,TAU);ctx.fill();
   ctx.strokeStyle='#b4f5ee';ctx.lineWidth=1.47;
   for(let x=-10;x<=10;x+=10){
     ctx.beginPath();ctx.moveTo(x-3,-4);ctx.lineTo(x+2,0);ctx.lineTo(x-3,4);ctx.stroke();
   }
   ctx.restore();
 }
 ctx.restore();ctx.textAlign='center';ctx.fillStyle='#b8e5df';ctx.font='bold 10px system-ui';
 for(let i=0;i<72;i++){
   const a=i*PI/36;
   ctx.save();ctx.translate(mid,mid);ctx.rotate(a);
   ctx.fillStyle=i%6?'#ceefe583':sand;
   ctx.fillRect(-.55,-limit,1.1,i%6?3:7);ctx.restore();
 }
 arc(mid,mid,limit);ctx.strokeStyle='#ffe6b6';ctx.lineWidth=.93;ctx.stroke();
 for(const [name,x,y] of [['北',240,13],['东',470,243],['南',240,475],['西',10,243]])ctx.fillText(name,x,y);
 for(const [x,y] of [[131,85],[339,135],[154,232],[283,306],[220,384]]){
   const metres=depthAt(mid+chartZ-y-portZ,x-mid);
   ctx.fillText(Math.round(metres)+' m',x,y);
 }
 // Compass rose and fifty-metre dividers.
 ctx.save();ctx.translate(40,40);
 for(let i=0;i<8;i++){
   const tip=i%2?10:18;
   for(const edge of [-1,1]){
     ctx.fillStyle=!i&&edge===1?'#f78d54':edge===1?chalk:'#8cc5be';
     ctx.beginPath();ctx.moveTo(0,-tip);ctx.lineTo(edge*2.6,-4);ctx.lineTo(0,0);ctx.closePath();ctx.fill();
   }
   ctx.rotate(PI/4);
 }
 ctx.restore();ctx.fillStyle=chalk;ctx.fillText('N',40,18);
 ctx.fillText('50 m',436,451);ctx.fillRect(411,457,50,2);ctx.fillRect(411,454,1,5);ctx.fillRect(460,454,1,5);
 return atlas;
}
const sites=[1,2,3,4,5,6,7].map(i=>({id:i,name:spots[i],p:i===4?port:grounds[i]}));
const piers=ports.map(q=>({id:8+q.id,p:q.p,name:q.name,post:q}));
const flotsam=nets.map(n=>({id:8,p:n,name:n.name}));
const distanceToPort=p=>coursePreview(p,4,port).metres;
export function seaAtlas(close){
 const el=document.createElement('div');
 el.id='atlas';el.hidden=true;el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
 el.setAttribute('aria-label','汐见港航海图');
 el.innerHTML=`<article>
   <figure><canvas width="960" height="960" aria-label="等深线与规划航路"></canvas><div></div></figure>
   <section>
    <header><small>汐见渔协　／　航海图</small><button aria-label="收起海图">×</button></header>
    <h2></h2><output></output>
    <nav><button>钓场与返港</button><button>漂网回收</button><button>值班便</button></nav>
    <main></main>
    <div class="passage"><label>航程估算<select aria-label="查看船只航程"></select></label><p></p></div>
    <footer><button>标记航线</button><small>点选图标更换目的地　Tab 收起</small></footer>
   </section>
 </article>`;
 document.body.append(el);
 const find=q=>el.querySelector(q);
 const canvas=find('canvas'),ctx=canvas.getContext('2d'),pins=find('figure div'),picker=find('select');
 const [fish,clean,duty]=el.querySelectorAll('nav button'),set=find('footer button');
 const all=[...sites,...flotsam,...piers];
 let base,goal=sites[0],next=null,filter=0;
 const markers=all.map(item=>{
   const b=document.createElement('button'),[x,y]=point(item.p);
   b.style.left=(x*100/span)+'%';b.style.top=(y*100/span)+'%';
   b.title=item.name+(item.post?' · 黄梯登临点':'');b.setAttribute('aria-label',b.title);
   b.textContent=item.post?['A','B','C'][item.post.id-1]:item.id===8?item.p.i+1:item.id;
   if(item.id!==8){
     const cap=document.createElement('span');cap.textContent=item.name;b.append(cap);
   }
   b.onclick=()=>{goal=item;draw()};
   pins.append(b);return b;
 });
 function draw(){
   const {id,p,name,post}=goal,net=id===8,isHome=id===4;
   const ship=trip.sailing?trip:grounds[0],pot=buoyPosition();
   const end=pot&&log.pot.spot===id?pot:p;
   const {path,metres}=coursePreview(ship,id,end);
   ctx.setTransform(s,0,0,s,0,0);ctx.drawImage(base??=bathymetry(),0,0,span,span);
   const [x,y]=point(ship);
   ctx.beginPath();
   for(const w of path)ctx.lineTo(...point(w));
   ctx.strokeStyle='#0c354399';ctx.lineWidth=3.5;ctx.stroke();
   ctx.setLineDash([4.4,3]);ctx.lineWidth=2.25;ctx.strokeStyle='#ffdc79';ctx.stroke();ctx.setLineDash([]);
   ctx.save();ctx.translate(x,y);ctx.rotate(trip.sailing?-trip.yaw:0);
   ctx.fillStyle=chalk;ctx.strokeStyle=ink;ctx.lineWidth=1.67;
   ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
   if(pot){ctx.save();ctx.translate(...point(pot));ctx.rotate(PI/4);ctx.fillStyle='#f37243';ctx.strokeStyle=chalk;ctx.lineWidth=1.35;ctx.fillRect(-5,-5,10,10);ctx.strokeRect(-5,-5,10,10);ctx.restore()}
   if(log.shrine){
     ctx.save();ctx.translate(...point(shrineSite));ctx.fillStyle='#ff825c';ctx.fillRect(-8,-6,16,2);ctx.fillRect(-6,-2,12,1);
     for(const a of [-5,3])ctx.fillRect(a,-5,2,11);
     ctx.restore();
   }
   fish.setAttribute('aria-pressed',!filter);clean.setAttribute('aria-pressed',filter===1);duty.setAttribute('aria-pressed',filter===2);
   for(let j=0;j<all.length;j++){
     const item=all[j],b=markers[j];
     b.hidden=(item.post?2:item.id===8?1:0)!==filter;
     b.setAttribute('aria-pressed',item===goal);
     b.disabled=item.id===8&&recovered(item.p);
     if(b.disabled)b.textContent='✓';
   }
   const idName=post?'登临点':isHome?'渔港':net?'清网':grades[id]+' · ×'+trade[id];
   find('h2').innerHTML=name+' <small>'+idName+'</small>';
   find('output').textContent=clockLabel()+'　'+conditions.name+'　／　水深 '+depthAt(p.z-portZ,-p.x).toFixed(1)+' m'+(pot===end?'　蟹笼':'');
   let info='';
   if(post){
     info='<p><b>'+routeNote()+'</b></p>'+piers.map(({post:q,name})=>'<p><b>'+(sent(1<<q.id)?'✓ ':['A ','B ','C '][q.id-1])+name+'</b>　'+(q.id===1&&sent(2)?'已抄灯号 '+signalLabel():q.task)+'</p>').join('')+'<small>驶近黄色登船梯，停稳后按 E 离舵、H 登临。未接单也能上去走走。</small>';
   }else if(net){
     info='<h3>橙色网浮　'+countNets()+' / 8</h3><p>靠近橙色旗标，在 7.6 米内停稳。收竿后按住 L 收绳，松手可以中断。</p><p>回收补贴 <b>¥'+p.reward+'</b>，全部清理另得 ¥600。</p>';
   }else{
     const q=isHome?0:id;
     info='<table><thead><tr><th>目标鱼</th><th>推荐饵 · 余量</th><th>咬钩</th></tr></thead><tbody>'+
       catchMap[q].map((f,i)=>'<tr><td>'+names[f]+'</td><td>'+baitLabel(i)+'</td><td>'+Math.round(100*castChance(f,q,q,true))+'%</td></tr>').join('')+
       '</tbody></table><small>命中金色区的当前估计值　·　回港 B 买饵</small>';
     const subject=subjects[q];
     info+='<p><b>'+subject[1]+'</b>　'+subject[2]+(id===5?' 靠栈桥停稳，离舵后按 H 登岛。':'')+'</p>';
   }
   find('main').innerHTML=info;
   const boat=Number(picker.value),[,tank,max]=vessels[boat];
   const cruise=isHome?metres:metres+distanceToPort(end);
   const range=fuelRange(boat),cost=Math.ceil(cruise*tank*10/max)/10;
   const warn=cruise>range?'余油不足':cruise*1.24>range?'加速需留意油量':'常速可达';
   find('.passage p').innerHTML='到目标 '+Math.ceil(metres)+' m　'+(isHome?'':'含返程 '+Math.ceil(cruise)+' m')+'<br>约需 '+cost.toFixed(1)+' L　余 '+fuelLitres(boat)+' L　<b'+(warn==='常速可达'?'':' class="warn"')+'>'+warn+'</b>';
   set.disabled=net&&recovered(p)||!trip.sailing&&isHome;
   set.textContent=!trip.sailing&&isHome?'已在港内':set.disabled?'已清理':trip.sailing?'标记航线':'设为下次出航目标';
 }
 function apply(){
   resetHaul();trip.landingRoute=goal.post?.id||0;
   if(goal.id===8&&!recovered(goal.p))winch.next=goal.p;
   else if(goal.id<=7)trip.selected=goal.id;
 }
 function depart(){
   trip.landingRoute=log.relay&&!sent(8)?nextSite().id:0;
   if(!next)return;
   goal=next;next=null;apply();
 }
 set.onclick=()=>{
   if(trip.sailing)apply();else next=goal;
   close((trip.sailing?'已标记 ':'下次出航目标　')+goal.name+'　请自行驾驶');
 };
 find('header button').onclick=()=>close();
 fish.onclick=()=>{filter=0;goal=sites[0];draw()};
 clean.onclick=()=>{
   filter=1;
   const p=trip.sailing?trip:grounds[0];
   const d=a=>Math.hypot(a.p.x-p.x,a.p.z-p.z);
   goal=flotsam.filter(a=>!recovered(a.p)).sort((a,b)=>d(a)-d(b))[0]||flotsam[0];draw();
 };
 duty.onclick=()=>{filter=2;goal=piers[nextSite().id-1];draw()};
 picker.onchange=draw;
 function open(){
   el.hidden=false;
   goal=trip.sailing?(winch.next?flotsam[winch.next.i]:piers[trip.landingRoute-1]||sites[trip.selected-1]):next;
   goal??=log.relay&&!sent(8)?piers[nextSite().id-1]:sites[0];filter=goal.post?2:goal.id===8?1:0;
   picker.innerHTML=vessels.map((v,i)=>'<option value="'+i+'">'+v[0]+'</option>').join('');
   picker.value=trip.sailing?trip.boat:5;picker.disabled=trip.sailing;
   draw();
 }
 return {open,depart,hide(){el.hidden=true},get visible(){return !el.hidden}};
}
