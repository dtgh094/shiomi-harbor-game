import {relayPage,routeNote} from './relay.js';
import {life,effects,eat,vessels,fuelRange,fuelLitres,phaseName,clockLabel} from './life.js';
import {log,line,trip,catchList,finishBox,save,spots,names,pictures,bait,packs,buyBait,baitLabel} from './angling.js';

// Values are game points. Supplies never create a fish: only the catch
// handler writes one to a box, and moving it into the bag removes it there.
export const drinks={
 water:['山泉水',55,42,0,'#479bcc'],
 barley:['冰麦茶',75,48,2,'#c18a3c'],
 orange:['橘子汽水',90,32,10,'#ed7825'],
 milk:['牧场牛奶',115,27,17,'#709c87'],
 sports:['海盐柠檬水',135,60,5,'#5abac2']
};
export const ingredients={
 rice:['新米',65],egg:['鸡蛋',40],nori:['海苔',30],miso:['味噌',45],radish:['白萝卜',35],udon:['乌冬面',70]
};
// name, ingredients, water, satiety, health, packable
export const recipes={
 onigiri:['海苔饭团',['rice','nori'],2,35,2,true],
 tamago:['厚蛋烧',['egg','egg'],5,27,4,true],
 soup:['萝卜味噌汤',['radish','miso'],32,25,8,false],
 noodles:['月见乌冬',['udon','egg','miso'],24,58,10,false],
 grilled:['盐烤鲜鱼',['fish'],3,34,5,true],
 bento:['海味便当',['fish','rice','egg'],8,72,12,true],
 chowder:['渔师鲜鱼汤',['fish','radish','miso'],44,54,15,false]
};
const count=k=>life.bag[k]||0;
const nameOf=k=>drinks[k]?.[0]||recipes[k]?.[0]||ingredients[k]?.[0]||'自钓鲜鱼';
const fishName=f=>names[f.id]+' · '+f.kg.toFixed(2)+' kg';
const effectText=([,,w,f,h])=>[w&&'水分 +'+w,f&&'饱食 +'+f,typeof h==='number'&&'生命 +'+h].filter(Boolean).join('　');
const price=38;
const numbers=n=>Math.ceil(n);
const fuelLabel=i=>fuelLitres(i)+' / '+vessels[i][1]+' L';
const logo={
 lock:'M5 10V7C5-1 19-1 19 7V10H22V22H2V10ZM8 10H16V7C16 3 8 3 8 7ZM11 14V18H13V14Z',
 heart:'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z',
 water:'M12 1C10 5 4 11 4 15a8 8 0 0 0 16 0C20 11 14 5 12 1Z',
 food:'M3 10Q1 3 9 4Q12-1 16 5Q21 4 21 10ZM1 11H23Q22 18 16 20V22H8V20Q2 18 1 11Z',
 fuel:'M3 2H15V20H17V22H1V20H3ZM6 5V11H12V5ZM15 12H18V17Q18 21 22 19V8L18 3L16 5L19 9V16H18V11H15Z',
 sun:'M12 0 15 5 21 3 19 9 24 12 19 15 21 21 15 19 12 24 9 19 3 21 5 15 0 12 5 9 3 3 9 5ZM12 7a5 5 0 1 0 .01 0Z',
 moon:'M17 2Q3-1 2 12A10 10 0 0 0 22 14C12 20 6 6 17 2M19 3 20 6 23 7 20 8 19 11 18 8 15 7 18 6Z'
};
const symbol=(id,c)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="'+c+'" d="'+logo[id]+'"/></svg>';
export function vitalPanel(hud){
 const box=document.createElement('div');box.id='vitals';hud.append(box);
 const bars=[['hp','heart','生命','#ff8268'],['water','water','水分','#64d4ef'],['food','food','饱食','#ffd174']];
 box.innerHTML='<header></header><div>'+bars.map(([,icon,name,c])=>
   '<div style="--swatch:'+c+'">'+symbol(icon,c)+'<span>'+name+'</span><i><b></b></i><strong></strong></div>').join('')+
   '</div><footer></footer><aside></aside>';
 const [time,stats,fuel,note]=box.children;
 let stamp='';
 return active=>{
   const i=trip.boat,values=bars.map(([k])=>numbers(life[k]));
   const key=[clockLabel(),life.locked,trip.sailing,i,active,...values,numbers(life.hunger),trip.sailing?fuelLitres(i):0,trip.sailing?fuelRange(i):0,!!effects.flash].join(',');
   if(key===stamp)return;stamp=key;
   box.classList.toggle('afloat',trip.sailing);
   stats.hidden=!active;
   time.innerHTML=symbol(life.minutes>=360&&life.minutes<1080?'sun':'moon','#ffe093')+'<b>'+clockLabel()+'</b> '+phaseName()+(life.locked?symbol('lock','#ffdd98'):'')+'<small>I 背包</small>';
   [...stats.children].forEach((row,j)=>{
     row.querySelector('b').style.width=values[j]+'%';
     row.querySelector('strong').textContent=values[j];
     row.classList.toggle('low',values[j]<=20);
   });
   fuel.hidden=!trip.sailing;
   if(trip.sailing){
     const empty=!life.fuel[i];
     fuel.classList.toggle('low',life.fuel[i]/vessels[i][1]<.16);
     fuel.innerHTML=symbol('fuel','#ffd782')+(empty?'油尽 · 应急划行':fuelLabel(i)+'<b>约 '+fuelRange(i)+' m</b>');
   }
   note.textContent=!active?'':effects.flash?'救援队已送达补给':life.hunger?'饥饿加速　'+numbers(life.hunger)+' 秒':!life.water||!life.food?'正在失去生命 · I 补给':life.water<18?'口渴 · I 补水':life.food<18?'饥饿 · I 进食':'';
 };
}
function baitArt(i){
 if(i===2)return pictures[1];
 return '<svg viewBox="0 0 48 40" aria-hidden="true">'+(i===0?
 '<path fill="#ed8260" d="M4 9Q38-3 41 19C45 32 32 40 21 32L13 37 15 27 25 25Q36 28 32 19L16 20Z"/><path stroke="#ffe2aa" fill="none" stroke-width="2" d="M19 6L17 18M28 6L24 19M36 11L30 19M33 24L41 26M24 30L27 35"/><circle fill="#234154" cx="12" cy="11" r="2"/>':
 '<path stroke="#426976" fill="none" stroke-width="2" d="M31 21L39 29Q43 37 35 35L32 30M34 24Q45 29 44 19"/><ellipse cx="20" cy="16" rx="16" ry="7.6" transform="rotate(37 20 16)" fill="#a0c7cb" stroke="#537985"/><path fill="#e26c48" d="M8 6Q17 3 23 10L14 20Q6 15 8 6"/><circle fill="white" cx="11" cy="9" r="2"/>')+'</svg>';
}
function illustration(key){
 const c=drinks[key]?.[4];
 const images={
   rice:'<path fill="#e5c483" d="M10 9H30L27 14Q40 34 30 35H10Q1 33 13 14Z"/><path fill="#f8f0cd" d="M10 19H30V30H10Z"/><path stroke="#956534" d="M11 14H29M20 20V29M16 21L24 28M24 21L16 28"/>',
   egg:'<path fill="#da9a62" d="M21 6C12 6 3 33 21 33S30 6 21 6Z"/><ellipse fill="#ffe7a9" cx="17" cy="15" rx="2" ry="4"/>',
   nori:'<path fill="#213f43" d="M6 10L29 5 35 30 12 35Z"/><path fill="#40635b" d="M9 6H31V33H9Z"/><path fill="#e6be59" d="M9 20H31V28H9Z"/>',
   miso:'<path fill="#aa5940" d="M6 13H34L30 32H10Z"/><path fill="#fcd08a" d="M4 9H36V15H4Z"/><path fill="#fff0c1" d="M14 16H26V30H14Z"/>',
   radish:'<path fill="#f8f5d5" d="M10 35Q11 32 13 22C18 3 35 17 24 25Z"/><path fill="#6ea366" d="M22 16L17 6 21 3 26 10 31 4 34 7 29 12 36 11 36 15 26 18Z"/>',
   udon:'<path fill="#e5b156" d="M4 10H36V31H4Z"/><path stroke="#fff6cb" stroke-width="2" fill="none" d="M7 14Q23 19 33 14M7 19Q23 24 33 19M7 24Q23 29 33 24"/>',
   onigiri:'<path fill="#fff8da" stroke="#dbcca2" d="M16 8Q20 3 24 8L35 28Q37 33 31 33H8Q2 33 5 27Z"/><path fill="#263e43" d="M14 21H26V34H14Z"/>',
   tamago:'<path fill="#efaa36" d="M3 19L25 9 37 15 36 24 16 34 3 28Z"/><path fill="#ffdc60" d="M3 19L25 9 37 15 16 25Z"/><path fill="#fdf0a6" d="M3 19L16 25V34L3 28Z"/>',
   bento:'<rect x="3" y="7" width="34" height="27" rx="5" fill="#ac4937"/><rect x="6" y="10" width="14" height="20" rx="3" fill="#fff6da"/><circle cx="13" cy="19" r="3" fill="#d34b35"/><path fill="#ffc14a" d="M22 11H34V20H22Z"/><circle cx="28" cy="25" r="5" fill="#73b479"/>',
   grilled:'<ellipse cx="20" cy="21" rx="18" ry="12" fill="#9cd2dc"/><path fill="#c27f3f" d="M5 21Q15 12 27 19L35 16V26L27 23Q15 31 5 21Z"/><path stroke="#77402b" stroke-width="2" d="M16 17L14 24M21 18L19 24"/>'
 };
 const art=c?'<rect x="11" y="5" width="18" height="31" rx="4" fill="'+c+'"/><path d="M12 5H28M12 35H28" stroke="#98b3b3" stroke-width="3"/><path fill="#fff1ce" d="M11 15H29V27H11Z"/><circle cx="20" cy="21" r="4" fill="'+c+'"/><path stroke="#fff" opacity=".45" stroke-width="2" d="M15 9V30"/>':
 images[key]||'<path stroke="#b88c52" stroke-width="2" fill="none" d="M15 14Q9 11 15 5M23 14Q17 11 23 5"/><path fill="#974033" d="M3 18Q5 31 15 32V35H25V32Q35 31 37 18Z"/><ellipse cx="20" cy="18" rx="17" ry="5" fill="#f2ae52"/><path d="M9 18L14 17M19 20L23 19M25 16L29 17" stroke="#518355" stroke-width="3"/>';
 return '<svg aria-hidden="true" viewBox="0 0 40 40">'+art+'</svg>';
}

// Camera-space fish gestures are deliberately ephemeral. Save inventory
// changes immediately so a refresh cannot duplicate a fish or sold lot.
function gesture(f,kind){
 effects.fish={id:f.id,kind,elapsed:0,duration:kind==='show'?4:kind==='eat'?1.1:1.72};
}
export function takeFish(index){
 const box=catchList();
 if(line.loaded||(trip.sailing&&trip.carrying)||log.cargo?.stage==='waiting'||trip.driving||!box[index]||life.fresh.length>=3)return false;
 const [fish]=box.splice(index,1);
 life.fresh.push(fish);gesture(fish,'take');
 if(!box.length&&log.cargo?.stage==='carrying')finishBox();
 // Emptying the last boat box still requires a genuine return to port.
 save();return true;
}
export function eatRaw(index){
 const fish=life.fresh[index];
 if(!fish)return '';
 life.fresh.splice(index,1);
 eat(0,8);gesture(fish,'eat');
 const sick=Math.random()<.35;
 if(sick)life.hunger=7;
 save();
 return '生食'+names[fish.id]+'　饱食 +8'+(sick?'　饥饿加速 7 秒':'');
}
function requirements(k){
 const need={};
 for(const a of recipes[k][1])need[a]=(need[a]||0)+1;
 return Object.entries(need);
}
function canCook(k,index){
 if(!recipes[k]||recipes[k][5]&&count(k)>=99)return false;
 return requirements(k).every(([a,n])=>a==='fish'?!!life.fresh[index]:count(a)>=n);
}
export function cook(k,index){
 if(!canCook(k,index))return '';
 const [name,,w,f,h,pack]=recipes[k];
 for(const [a,n] of requirements(k)){
   if(a==='fish')life.fresh.splice(index,1);
   else life.bag[a]-=n;
 }
 if(pack)life.bag[k]=count(k)+1;
 else eat(w,f,h);
 effects.meal=3.6;
 save();
 return name+(pack?'已装进背包　按 I 食用':'已趁热吃完　'+effectText(recipes[k]));
}
export function refuel(i,amount){
 const spec=vessels[i];
 if(!spec||!(amount>0))return '';
 const qty=Math.min(spec[1]-life.fuel[i],amount);
 const cost=Math.ceil(qty*price);
 if(cost<=0||cost>log.coin)return '';
 life.fuel[i]=Math.min(spec[1],life.fuel[i]+qty);
 log.coin-=cost;save();
 return spec[0]+' 加油 '+qty.toFixed(2)+' L　−¥'+cost+'　续航约 '+fuelRange(i)+' m';
}
function buy(k){
 const spec=drinks[k]||ingredients[k];
 if(!spec||count(k)>=99||log.coin<spec[1])return '';
 life.bag[k]=count(k)+1;log.coin-=spec[1];
 if(drinks[k]){effects.drink=1.65;effects.colour=Object.keys(drinks).indexOf(k)}
 save();
 return spec[0]+'已放入背包　−¥'+spec[1];
}
function consume(k){
 const spec=drinks[k]||recipes[k];
 if(!spec||!count(k)||!drinks[k]&&!spec[5])return '';
 life.bag[k]--;eat(spec[2],spec[3],typeof spec[4]==='number'?spec[4]:0);
 save();return spec[0]+'　'+effectText(spec);
}

export function supplyPanel(onClose){
 const panel=document.createElement('div');
 panel.id='supplies';panel.hidden=true;panel.setAttribute('role','dialog');
 panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby','supplyTitle');
 panel.innerHTML='<article><header><div><small>汐见港　 /　 SHIOMI</small><h2 id="supplyTitle"></h2></div><strong></strong><button aria-label="返回游戏">×</button></header><nav></nav><main></main><footer><span role="status"></span><button>返回游戏</button></footer></article>';
 document.body.append(panel);
 const title=panel.querySelector('h2'),coins=panel.querySelector('strong'),nav=panel.querySelector('nav'),list=panel.querySelector('main'),note=panel.querySelector('footer span');
 panel.querySelectorAll('button').forEach(b=>b.onclick=()=>onClose());
 const menus={bait:['鱼市 · 鱼饵柜'],grill:['月牙沙洲 · 炭炉','野外烧烤'],bag:['随身背包','补给','鲜鱼','鱼箱','鱼饵'],truck:['港后补给车','食材','船用燃油','灯船值班便'],kitchen:['山居厨房','全部食谱','可携带','趁热吃'],drink:['堤岸售货机']};
 let place='',tab=0,selectedFish=0;
 const action=(label,fn,off=false)=>{
   const b=document.createElement('button');b.textContent=label;b.disabled=off;
   b.onclick=fn;return b;
 };
 function item(icon,name,subtitle,...buttons){
   const row=document.createElement('section');
   row.innerHTML='<i>'+icon+'</i><div><b>'+name+'</b><small>'+subtitle+'</small></div>';
   row.append(...buttons);list.append(row);return row;
 }
 function info(text){
   const p=document.createElement('p');p.textContent=text;list.append(p);
 }
 function update(message=''){
   const scroll=message?list.scrollTop:0;
   title.textContent=menus[place][0];coins.textContent='¥ '+log.coin;
   nav.replaceChildren();list.replaceChildren();
   menus[place].slice(1).forEach((n,i)=>{
     const b=action(n,()=>{tab=i;update()});
     b.setAttribute('aria-pressed',i===tab);nav.append(b);
   });
   note.textContent=message||'Esc 返回游戏';
   if(place==='bait'||place==='bag'&&tab===3){
     const shop=place==='bait',free=!log.baits.some(Boolean)&&log.coin<packs[0][1];
     info(shop?'按包购买　·　抛出消耗一份，蓄力时取消不扣饵':'随身钓具　·　Q 可在有余量的鱼饵之间切换');
     const advice=['虾饵　·　沙洲钓竹荚鱼，青羽礁钓黑鲷','带诱饵的亮片钓组　·　沙洲钓青花鱼，白帆洞钓鲣鱼','切段鱼饵　·　沙洲钓真鲷，黑潮灯船钓黄尾鰤'];
     bait.forEach((b,i)=>{
       const [n,cost]=packs[i],gift=free&&!i;
       const button=shop?action(gift?'领应急虾饵':n+' 份　¥'+cost,()=>update(buyBait(i)),!gift&&(log.coin<cost||log.baits[i]+n>99)):
          action(trip.lure===i?'已选用':'选用',()=>{trip.lure=i;save();update('已选 '+b)},!log.baits[i]||trip.lure===i);
       item(baitArt(i),baitLabel(i),advice[i],button);
     });
     note.textContent=message||(shop?'每种最多携带 99 份　·　Tab 海图查看鱼情':'上岸后按 B 去鱼市补饵　·　每次抛出消耗一份');
   }else if(place==='bag'){
     info('生命 '+numbers(life.hp)+'　 水分 '+numbers(life.water)+'　 饱食 '+numbers(life.food)+(life.hunger?'　 饥饿加速 '+numbers(life.hunger)+' 秒':''));
     if(tab===0){
       for(const k of [...Object.keys(drinks),...Object.keys(recipes)])if(count(k)){
         const spec=drinks[k]||recipes[k];
         item(illustration(k),nameOf(k)+' × '+count(k),effectText(spec),action(drinks[k]?'饮用':'食用',()=>update(consume(k))));
       }
       const stock=Object.keys(ingredients).filter(count).map(k=>nameOf(k)+' × '+count(k));
       info('食材　'+(stock.join('　')||'暂无'));
       note.textContent=message||(trip.beach?'伞后的红色炭炉可烤鱼　·　栈桥尽头 H 回船':
           trip.sailing?'5 月牙沙洲可烤鱼　·　4 返港后可购买补给':
           log.cargo?'交完鱼箱后可以购买补给':'6 售货机　U 货车　2 厨房　到达后按 E');
     }else if(tab===1){
       info('保鲜袋　'+life.fresh.length+' / 3　·　生食饱食 +8，35% 概率触发 7 秒饥饿加速');
       life.fresh.forEach((f,i)=>item(pictures[f.id],fishName(f),(spots[f.from]||'汐见港')+'　自钓',
         action('展示',()=>{gesture(f,'show');onClose(fishName(f))},trip.carrying||trip.driving),
         action('生食',()=>onClose(eatRaw(i)),trip.carrying||trip.driving)));
       if(!life.fresh.length)info('在「鱼箱」里挑一尾自己钓的鱼，取出后可以'+(trip.beach?'到伞后的红色炭炉烤鱼。':'在山居厨房做菜，或带到月牙沙洲烧烤。'));
       note.textContent=message||(trip.driving?'停稳后按 E 离舵，再展示或生食鲜鱼':trip.carrying?'先放下鱼箱，再展示或生食鲜鱼':trip.beach?'对准红色炭炉按 E 做盐烤鱼':'鲜鱼可在厨房烹饪，留在鱼箱的鱼可出售');
     }else{
       const fish=catchList();
       const blocked=trip.sailing&&trip.carrying?'请先放回鱼箱':trip.driving?'停稳后按 E 离舵':line.loaded?'已过秤，待出售':log.cargo?.stage==='waiting'?'先到卸货点取箱':life.fresh.length>=3?'保鲜袋已满':'';
       info((log.cargo||trip.sailing?'船上鱼箱':'岸钓鱼箱')+'　'+fish.length+' 尾　·　取出后放入保鲜袋，这尾鱼将无法出售');
       fish.forEach((f,i)=>item(pictures[f.id],fishName(f),spots[f.from]||'汐见港',
         action('取鱼',()=>{if(takeFish(i))onClose(names[f.id]+'放入保鲜袋　I → 鲜鱼')},!!blocked)));
       if(!fish.length)info(log.cargo?'鱼箱已空，仍需驾船回港。靠堤停稳、离舵后按 H 上岸。':'还没有渔获。按 Z 拿竿，面向水面按住 E 蓄力抛投。');
       note.textContent=blocked||'只有亲自钓起的鱼才能取出';
     }
   }else if(place==='kitchen'||place==='grill'){
     if(life.fresh.length){
       const pick=document.createElement('label');pick.textContent='本次用鱼　';
       const select=document.createElement('select');select.setAttribute('aria-label','本次用鱼');
       life.fresh.forEach((f,i)=>select.add(new Option(fishName(f),i)));
       select.value=selectedFish;select.onchange=()=>{selectedFish=+select.value;update()};
       pick.append(select);list.append(pick);
     }else info('鲜鱼取自保鲜袋　·　按 I 打开背包，在鱼箱里点「取鱼」');
     for(const [k,[name,,,,,pack]] of Object.entries(recipes)){
       if(place==='grill'&&k!=='grilled')continue;
       if(tab===1&&!pack||tab===2&&pack)continue;
       const need=requirements(k).map(([a,n])=>{
         const lack=a==='fish'?!life.fresh.length:count(a)<n;
         return '<span'+(lack?' class="lack"':'')+'>'+nameOf(a)+(n>1?' × '+n:'')+'</span>';
       }).join(' ＋ ');
       item(illustration(k),name,need+'<br>'+effectText(recipes[k]),
         action(pack?'做一份带走':'现做现吃',()=>onClose(cook(k,selectedFish)),!canCook(k,selectedFish)));
     }
     note.textContent=place==='grill'?'只能用自己钓到的鲜鱼　·　烤好后按 I 食用':'红字为缺少的食材　·　按 U 到港后货车采购';
   }else if(place==='truck'&&tab===2){
     relayPage(info,item,action,onClose);
     note.textContent=log.relay?routeNote():'领取后可按 Tab 规划航线，前两站顺序不限';
   }else if(place==='truck'&&tab===1){
     info('¥'+price+' / L　·　选择船只，港务员会把油送到船上');
     vessels.forEach(([name,tank,range,boxes,size],i)=>{
       const missing=tank-life.fuel[i],fill=Math.ceil(missing*price),litre=Math.min(1,missing);
       item(symbol('fuel','#207980'),name+'　'+fuelLabel(i),boxes+' 箱 × '+size+' 尾　续航 '+fuelRange(i)+' / '+range+' m',
         action('+1 L',()=>update(refuel(i,litre)),missing<=1||log.coin<price),
         action(fill?'加满 ¥'+fill:'已加满',()=>update(refuel(i,tank)),!fill||log.coin<fill));
     });
     note.textContent=message||'R 加速额外耗油 24%　·　油尽可低速划行';
   }else{
     const vending=place==='drink',goods=vending?drinks:ingredients;
     info(vending?'购买后放入背包　·　按 I 选择饮料，随时补充水分':'购买后在山居厨房烹饪　·　按 2 前往');
     for(const [k,spec] of Object.entries(goods)){
       const usage=vending?effectText(spec):Object.values(recipes).filter(r=>r[1].includes(k)).map(r=>r[0]).join(' · ');
       item(illustration(k),spec[0]+'　<em>持有 '+count(k)+'</em>',usage,action('购买 ¥'+spec[1],()=>{
         const msg=buy(k);if(vending)onClose(msg+'　I 饮用');else update(msg);
       },count(k)>=99||log.coin<spec[1]));
     }
     note.textContent=message||'余额不足时可在鱼市卖鱼';
   }
   list.scrollTop=scroll;
 }
 return {
   get visible(){return !panel.hidden},
   open(key,initial=0){
     place=key;selectedFish=0;tab=initial;panel.hidden=false;update();
     panel.querySelector('header button').focus({preventScroll:true});
   },
   hide(){panel.hidden=true}
 };
}
