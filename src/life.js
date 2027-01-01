// One game day lasts 1,200 unpaused seconds. Time and physiology have
// separate clocks: freezing the sun never freezes the player or the boat.
export const vessels=[
 // name, tank (L), normal range (m), crates, fish per crate
 ['敞篷船',14,1100,2,4],['0718 号',24,1480,2,6],['0226 号',26,1550,2,6],
 ['0821 号',24,1480,2,6],['朝凪丸',6,760,1,2],['港内钓艇',9,930,1,3]
];
export const life={
 minutes:540,locked:false,light:false,lamps:vessels.map(()=>false),hp:100,water:100,food:100,hunger:0,
 fuel:vessels.map(v=>v[1]),bag:{water:2,rice:1,egg:1},fresh:[]
};
export const effects={fish:null,meal:0,drink:0,colour:0,flash:0};
export const clamp=(n,max=100)=>Math.min(max,Math.max(0,n));
export function restoreLife(s){
 if(!s)return;
 for(const k of ['hp','water','food','hunger','minutes']){
   if(Number.isFinite(s[k]))life[k]=clamp(s[k],k==='minutes'?1439.999:k==='hunger'?10:100);
 }
 life.locked=s.locked===true;life.light=s.light===true;
 life.lamps=vessels.map((_,i)=>s.lamps?.[i]===true);
 vessels.forEach((v,i)=>{if(Number.isFinite(s.fuel?.[i]))life.fuel[i]=clamp(s.fuel[i],v[1])});
 if(s.bag&&typeof s.bag==='object'){
   life.bag={};
   for(const [k,n] of Object.entries(s.bag))if(/^[a-z]{2,12}$/.test(k)&&Number.isInteger(n)&&n>0)life.bag[k]=Math.min(99,n);
 }
 if(Array.isArray(s.fresh))life.fresh=s.fresh.filter(f=>Number.isInteger(f?.id)&&f.id>=0&&f.id<=6&&Number.isFinite(f.kg)&&f.kg>0).slice(0,3);
}
export function advanceClock(seconds){
 if(!life.locked)life.minutes=(life.minutes+seconds*1.2)%1440;
}
export function clockLabel(m=life.minutes){
 return [Math.floor(m/60),Math.floor(m%60)].map(v=>String(v).padStart(2,'0')).join(':');
}
export const phaseName=()=>['深夜','黎明','白昼','黄昏','夜晚'][[300,420,1020,1140,1440].findIndex(t=>life.minutes<t)];
export function eat(water,food,hp=0){
 life.water=clamp(life.water+water);life.food=clamp(life.food+food);life.hp=clamp(life.hp+hp);
}
export function survival(dt,activity){
 const stress=1+activity;
 const sick=Math.min(life.hunger,dt);
 life.hunger=Math.max(0,life.hunger-dt);
 life.food=clamp(life.food-.078*stress*dt-.89*sick);
 life.water=clamp(life.water-.106*stress*dt);
 if(!life.water||!life.food){
   life.hp=clamp(life.hp-dt*((life.water===0 ? .88 : 0)+(life.food===0 ? .56 : 0)));
   if(!life.hp){
     Object.assign(life,{hp:38,water:37,food:32,hunger:0});
     effects.flash=2.4;
     return true;
   }
 }else if(life.water>58&&life.food>58)life.hp=clamp(life.hp+.28*dt);
 return false;
}
// Avoid a display of “0.0” while the engine still runs, or a full
// reading as soon as the missing volume rounds below half a decilitre.
export function fuelLitres(id){
 const n=life.fuel[id],tank=vessels[id][1];
 if(n>0&&n<.1)return '<0.1';
 if(n<tank&&n.toFixed(1)===tank.toFixed(1))return '>'+(tank-.1).toFixed(1);
 return n.toFixed(1);
}
export function fuelRange(id){return Math.floor(life.fuel[id]*vessels[id][2]/vessels[id][1])}
export function burn(id,metres,boost){
 const [,tank,range]=vessels[id];
 life.fuel[id]=Math.max(0,life.fuel[id]-metres*tank/range*(boost?1.24:1));
}
// Diel feeding tendencies, scaled for play. A peak is broad enough to
// plan a voyage. The hour at splashdown sets the odds for that cast.
const peak=(h,centre,width)=>Math.exp(-(((h-centre)/width)**2));
export const bestTimes=['晨昏 · 夜灯','全天','晨昏','全天','全天','早晨 · 傍晚','全天'];
export function feeding(id,port=false){
 const h=life.minutes/60;
 const day=Math.max(0,Math.min(1,(6.8-Math.abs(h-12))/1.6));
 const turn=peak(h,6,1.48)+peak(h,18,1.48);
 if(id===0)return .79+.47*turn+(1-day)*(port?.30:.11);
 if(id===2)return .38+.47*day+.48*turn+.21*peak(h,18,1.24);
 if(id===5)return .09+.72*day+.38*(peak(h,8,2.23)+peak(h,16.6,1.52));
 return 1;
}
