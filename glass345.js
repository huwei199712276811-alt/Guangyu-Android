;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id),clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const load=(k,d)=>{try{return JSON.parse(localStorage['ui345.'+k])||d}catch{return d}},save=(k,v)=>{try{localStorage['ui345.'+k]=JSON.stringify(v)}catch{}};
const pref=load('ui',{base:'time',city:'',season:'auto',weather:false,moves:true,solid:false});
const sky=el32('div',{id:'sky345'});sky.setAttribute('aria-hidden','true');
const env=el32('button',{id:'env345'},icon('sun',17)+'环境');$('title61').append(env);
const dlg=el32('dialog',{id:'settings345'},'<div class="between"><strong>环境与玻璃</strong><button aria-label="关闭">×</button></div>'+
 '<label>界面背景<select name="base"><option value="time">本机时间</option><option value="fixed">固定中性深色</option><option value="off">恢复原版外观</option></select></label>'+
 '<label>季节<select name="season"><option value="auto">根据所选城市</option><option value="neutral">中性</option><option value="spring">春 · 青灰</option><option value="summer">夏 · 清蓝</option><option value="autumn">秋 · 琥珀</option><option value="winter">冬 · 银蓝</option></select></label>'+
 '<label>城市<select name="city"><option value="">未选城市</option>'+'成都 大竹 义乌 杭州 上海 北京 广州 深圳 重庆 武汉 厦门 西安 香港 台北 东京 新加坡 悉尼 奥克兰 伦敦 纽约 巴黎 圣保罗'.split(' ').map((x,i)=>'<option value="'+i+'">'+x+'</option>').join('')+'</select></label>'+
 '<label>天气联动<input type="checkbox" name="weather"></label><div id="weather345" role="status"></div><small>开启后仅发送城市中心坐标，不读取定位或照片。天气与日出日落由 Open-Meteo.com 提供，CC BY 4.0，免费接口仅限非商业用途。</small>'+
 '<label>环境动效<input type="checkbox" name="moves"></label><label>降低透明度<input type="checkbox" name="solid"></label><small>仅改变界面。未选城市时使用本机时钟和中性色。节能或高负载时暂停动效。</small><button id="done345">完成</button>');
B.append(dlg);env.onclick=()=>dlg.showModal();dlg.querySelector('button').onclick=$('done345').onclick=()=>dlg.close();
const fields=[...dlg.querySelectorAll('select,input')];
for(const f of fields){const k=f.name,a=f.type==='checkbox'?'checked':'value';f[a]=pref[k];f.onchange=()=>{pref[k]=f[a];if(!pref.city)pref.weather=false;if(k==='city')retry=0;save('ui',pref);configure()}}
let met=load('weather',null),retry=0,pending=-1,light=false,ambient=.1,tag='',flags=0;
function effects(w,enabled){
 const k=w?.code,mixed=w?.rain>0&&w.snow>0;
 const kind=!w?'':mixed?'雨夹雪':k===0?'晴':k<3?'晴间多云':k===3?'阴天':[45,48].includes(k)?'雾':[71,73,75,77,85,86].includes(k)?k===75||k===86?'大雪':'雪':[51,53,55,56,57,61,66,80].includes(k)?'小雨':[63,67,81].includes(k)?'中雨':[65,82].includes(k)?'大雨':[95,96,99].includes(k)?'雷雨':'';
 const windy=w?.wind>=39,dir=w?.dir>=180?1:-1,signature=[kind,windy,dir,enabled].join();
 if(signature===tag)return kind;tag=signature;sky.replaceChildren();if(!kind||!enabled)return kind;
 function make(n,cls,t,span){
  const rand=Math.random;
  for(let i=0;i<n;i++){
   const el=D.createElement('i'),s=el.style,sec=t+span*rand(),cloud=cls==='cloud',air=cls==='wind',flake=cls==='snow';
   el.className=cls;s.left=(cloud?-30+i*25:rand()*100)+'%';s.setProperty('--period',sec+'s');s.setProperty('--phase',-rand()*sec+'s');
   s.opacity=cloud?.04:air?.1:.15+rand()*.045;s.setProperty('--wind',dir*(air?50:flake?4:1.5)+'vw');
   if(cloud||air)s.top=rand()*85+'%';
   if(!cloud){s.width=air?'28px':flake?'2px':'1px';s.height=air?'1px':flake?'2px':'10px'}
   sky.append(el)
  }
 }
 if(['晴间多云','阴天','雾'].includes(kind))make(kind==='雾'?3:2,'cloud',kind==='阴天'?30:20,kind==='雾'?25:10);
 if(kind==='小雨'||mixed)make(mixed?7:10,'rain',3.5,1.5);
 if(kind==='中雨')make(16,'rain',2.5,1);
 if(kind==='大雨'||kind==='雷雨')make(26,'rain',1.8,.7);
 if(kind.includes('雪'))make(mixed?8:kind==='雪'?14:18,'snow',12,8);
 if(windy&&!kind.includes('雨'))make(3,'wind',6,4);
 return kind
}
window.forecast345=(i,w)=>{if(pending!==i)return;pending=-1;if(pref.weather&&String(i)===pref.city&&w.city===i&&Number.isFinite(w.code)){met={...w,received:Date.now()};save('weather',met)}configure()};
function configure(){
 const q=s=>matchMedia('('+s+')').matches,now=new Date(),time=Date.now(),city=pref.city,active=pref.base==='time',enabled=active&&pref.weather&&city!=='';
 flags=window.Environment345?.flags()||0;
 const slow=low76||!!(flags&2),still=slow||!!(flags&4)||q('prefers-reduced-motion: reduce');
 H.classList.toggle('g345',pref.base!=='off');H.classList.toggle('solid345',slow||!!(flags&8)||pref.solid||q('prefers-reduced-transparency: reduce'));H.classList.toggle('still345',still);
 sky.hidden=!active;
 for(const f of fields){f.disabled=f.name!=='base'&&(pref.base==='off'||f.name!=='solid'&&!active||f.name==='weather'&&!pref.city);if(f.name==='weather')f.checked=pref.weather}
 const age=met&&String(met.city)===city?time-met.received:Infinity;
 const w=enabled&&age>=0&&age<3600000&&Math.abs(time-met.time)<4500000?met:null;
 if(enabled&&!D.hidden&&$('deck344').hidden&&pending<0&&time>=retry&&(!w||age>1800000)){
  retry=time+900000;try{if(window.Environment345?.forecast(+city))pending=+city}catch{}
 }
 const kind=effects(w,pref.moves&&!still);
 $('weather345').textContent=!active?'环境背景已关闭':!enabled?'仅本机时间 · 天气未开启':!w?(pending!==-1?'正在获取城市天气…':Number.isFinite(age)?'天气已过期 · 使用静态背景':'天气不可用 · 使用静态背景'):(kind||'未知天气')+(w.wind>=39?' · 大风':'')+' · '+(age>=1800000?'缓存已过期 · ':'')+new Date(w.time).toLocaleTimeString();
 let h=now.getHours()+now.getMinutes()/60;
 if(w&&w.rise>0&&w.set>w.rise){
  const hh=t=>((t/1000+w.offset)%86400)/3600,a=hh(w.rise),b=hh(w.set);
  if(a>0&&b>a&&b<24&&Math.floor((time/1000+w.offset)/86400)===Math.floor((w.rise/1000+w.offset)/86400)){
   h=hh(time);h=h<a?h*6.5/a:h<b?6.5+(h-a)*12.5/(b-a):19+(h-b)*5/(24-b)
  }
 }
 const nodes=[[0,15,22,30],[5,23,35,44],[6.5,55,65,72],[9,76,91,99],[12,83,95,103],[17,64,74,78],[19,40,46,55],[21,22,31,40],[24,15,22,30]];
 const i=nodes.findIndex(n=>n[0]>h),a=nodes[i-1],b=nodes[i],f=(h-a[0])/(b[0]-a[0]),z=f*f*(3-2*f);
 const season=pref.season==='auto'?(!city||city==='15'?'neutral':['winter','spring','summer','autumn'][Math.floor(((now.getMonth()+1+(['16','17','21'].includes(city)?6:0))%12)/3)]):pref.season;
 const tint=({spring:[-3,6,0],summer:[-3,1,6],autumn:[8,2,-5],winter:[1,3,7]})[season]||[0,0,0],factor=kind==='雷雨'?.68:kind==='大雨'?.78:kind==='阴天'||kind==='雾'?.88:1;
 const rgb=a.slice(1).map((x,j)=>Math.round((x+(b[j+1]-x)*z+tint[j])*factor)),dusk=Math.max(0,1-Math.abs(18-h)/2);
 ambient=active?rgb[1]/255:.08;
 sky.style.backgroundColor='rgb('+rgb.join(',')+')';sky.style.setProperty('--sunX',(15+70*h/24)+'%');sky.style.setProperty('--glow','rgba('+(dusk?'255,195,137':'212,233,249')+','+(ambient*(kind==='晴'?.38:.18)+dusk*.115)+')');
 light=active&&(window.Environment345?!!(flags&1):q('prefers-color-scheme: light'))&&ambient>.16;
 for(const t of D.querySelectorAll('#dock32,#settings345,#env345,#hero32,#deck344,#shot344,#shortcuts32,#formats33,#note61,#batch34,#turn32'))t.classList.toggle('milk345',light);
 queue()
}
// Luma proxy for chrome only. Never request full-frame pixels or touch export buffers.
const c=D.createElement('canvas');c.width=32;c.height=24;
const ctx=c.getContext('2d',{willReadFrequently:true}),tones=new WeakMap();
let timer,last=0,stamp=0,pix,source;
function queue(){if(!timer)timer=setTimeout(measure,Math.max(1,155-(performance.now()-last)))}
function measure(){
 timer=0;last=performance.now();
 if(D.hidden||H.classList.contains('cam344')||!H.classList.contains('g345'))return;
 const edit=B.dataset.tab23==='edit',stage=$('stage'),parent=edit?stage:B,head=D.querySelector('header');
 if(sky.parentNode!==parent){if(edit)parent.prepend(sky);else parent.append(sky)}
 if(!edit){source=pix=null;sky.style.clipPath='';head.classList.toggle('milk345',light);return}
 if(H.classList.contains('busy345'))return;
 const r=stage.getBoundingClientRect(),cv=$('after'),q=cv.getBoundingClientRect();
 if(!r.width||!r.height)return;
 const w=sourceWidth25*view25.scale,h=sourceHeight25*view25.scale,x=(r.width-w)/2+view25.panX,y=(r.height-h)/2+view25.panY;
 const [a,b,e,d]=[clamp(x,0,r.width),clamp(y,0,r.height),clamp(x+w,0,r.width),clamp(y+h,0,r.height)].map(n=>n+'px');
 sky.style.clipPath='polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,'+a+' '+b+','+a+' '+d+','+e+' '+d+','+e+' '+b+','+a+' '+b+')';
 sky.classList.toggle('mat345',w>0&&h>0&&Number.isFinite(x+y));
 if(source!==sourceBitmap25){source=sourceBitmap25;pix=null}
 if(q.width&&q.height&&(!pix||last-stamp>=420)){stamp=last;try{ctx.clearRect(0,0,32,24);ctx.drawImage(cv,0,0,32,24);pix=ctx.getImageData(0,0,32,24).data}catch{pix=null}}
 function lum(u,v){
  if(!pix||u<x||u>=x+w||v<y||v>=y+h||!q.width||!q.height)return ambient;
  const ix=clamp(Math.floor((u+r.left-q.left)/q.width*32),0,31),iy=clamp(Math.floor((v+r.top-q.top)/q.height*24),0,23),i=4*(iy*32+ix);
  return pix[i+3]<128?ambient:(.21*pix[i]+.72*pix[i+1]+.07*pix[i+2])/255
 }
 for(const el of [head,$('top62'),$('layers40'),$('panel40'),$('floater32'),$('rail75')]){
  if(!el||el.hidden)continue;const t=el.getBoundingClientRect();if(!t.width||!t.height)continue;
  let l=0;for(let i=1;i<=5;i++)for(let j=1;j<=3;j++)l+=lum(t.left-r.left+t.width*i/6,t.top-r.top+t.height*j/4)/15;
  if(el.id==='floater32'&&B.dataset.drawer61==='open')l=light?.8:.1;
  const old=tones.get(el),v=old==null?l:old*.4+l*.6;tones.set(el,v);
  el.classList.toggle('milk345',pref.base==='time'&&v>(el.classList.contains('milk345')?.43:.63)-(light?.07:0));
  el.style.setProperty('--trans',(.73+Math.abs(v-.5)*.3).toFixed(2))
 }
}
function remap(){sky.classList.remove('mat345');queue()}
new ResizeObserver(remap).observe($('stage'));
new MutationObserver(remap).observe($('afterLayer'),{attributeFilter:['style']});
new MutationObserver(queue).observe($('after'),{attributeFilter:['width','height']});
const bubble=el32('div',{id:'hint345'});bubble.setAttribute('aria-hidden','true');
let pressed,held,releaseTimer,fade,point,frame;
const ratio=t=>(+t.value-(+t.min||0))/((t.max===''?100:+t.max)-(+t.min||0)||1);
function track(t){
 const v=clamp(ratio(t),0,1),m=+t.min||0,x=t.max===''?100:+t.max,z=m<0&&x>0?-m/(x-m):0;
 const pct=f=>'calc('+f*100+'% + '+(8-16*f)+'px)';
 if(!t.classList.contains('track345'))t.classList.add('track345');
 t.style.setProperty('--lo',pct(Math.min(v,z)));t.style.setProperty('--hi',pct(Math.max(v,z)))
}
function hint(t){
 if(!t||t!==held||!t.isConnected)return;
 const p=t.closest('dialog[open],#deck344')||B;if(p!==bubble.parentNode)p.append(bubble);
 const s=t.nextElementSibling;let v=s?.matches('output')&&s.id!=='float34'?s.textContent.trim():t.value;
 if(t.closest('#tray344')){const unit=({'曝光 ms':' ms','色温 K':' K','变焦 ×':'×'})[t.getAttribute('aria-label')]||'';if(unit&&!v.endsWith(unit.trim()))v+=unit}
 if(+t.min<0&&+t.value>0&&/^\d/.test(v)&&parseFloat(v)===+t.value)v='+'+v;
 bubble.textContent=v;bubble.classList.toggle('milk345',!!t.closest('.milk345'));
 const r=t.getBoundingClientRect(),u=8+(r.width-16)*ratio(t),f=bubble.offsetWidth/2;
 bubble.style.left=clamp(r.left+u-f,4,innerWidth-f*2-4)+'px';bubble.style.top=(r.top<38?r.bottom:r.top-31)+'px';bubble.classList.add('show345')
}
function shine(){frame=0;if(pressed){const r=pressed.getBoundingClientRect();pressed.style.setProperty('--x345',point.clientX-r.left+'px');pressed.style.setProperty('--y345',point.clientY-r.top+'px')}}
const ids=new Set();
function end(){
 if(pressed){pressed.classList.remove('touch345');pressed=null}
 if(held){held=null;clearTimeout(fade);fade=setTimeout(()=>{bubble.classList.remove('show345');fade=setTimeout(()=>bubble.remove(),130)},350)}
 clearTimeout(releaseTimer);releaseTimer=setTimeout(()=>{H.classList.remove('busy345');queue();setTimeout(queue,460)},180)
}
D.addEventListener('pointerdown',e=>{
 if(!H.classList.contains('g345'))return;
 ids.add(e.pointerId);
 if(e.target.matches('input[type=range]')){clearTimeout(fade);held=e.target;track(held);hint(held)}
 if(e.target.closest('#stage,#stage38,#stage344,#warpDialog71,#photo66,input[type=range]')){clearTimeout(releaseTimer);H.classList.add('busy345')}
 pressed?.classList.remove('touch345');pressed=e.target.closest('button:enabled');if(pressed){point=e;shine();pressed.classList.add('touch345')}
},true);
D.addEventListener('pointermove',e=>{if(pressed){point=e;if(!frame)frame=requestAnimationFrame(shine)}},{capture:true,passive:true});
for(const k of ['pointerup','pointercancel'])window.addEventListener(k,e=>{ids.delete(e.pointerId);if(!ids.size)end()},true);
window.addEventListener('blur',()=>{ids.clear();end()});
D.addEventListener('input',e=>{const t=e.target;if(t.matches('input[type=range]')){track(t);queueMicrotask(()=>hint(t))}},true);
const sliders=new Set(),watch=new IntersectionObserver(rows=>{for(const a of rows)if(a.isIntersecting){sliders.add(a.target);track(a.target)}else sliders.delete(a.target)});
function register(t){if(t.matches('input[type=range]'))watch.observe(t);for(const x of t.querySelectorAll('input[type=range]'))watch.observe(x)}
register(B);let scheduled=false;
new MutationObserver(list=>{
 let refresh=false;
 for(const a of list){
  if(a.type==='attributes'||a.target.id==='val34'||a.target.id==='val38'||a.target.tagName==='OUTPUT')refresh=true;
  for(const n of a.addedNodes)if(n.nodeType===1&&n!==bubble)register(n);
  if(['toast','note344','status69','note36','weather345'].includes(a.target.id))a.target.classList.toggle('error345',/失败|出错|不可用|未授权|异常|错误|已过期|超时|无法|未确认/.test(a.target.textContent))
 }
 if(refresh&&!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;for(const t of sliders)if(t.isConnected)track(t);else sliders.delete(t)})}
}).observe(B,{subtree:true,childList:true,attributeFilter:['min','max','step','value','open']});
function pause(){sky.classList.toggle('paused',D.hidden||!$('deck344').hidden)}
const panels=new MutationObserver(rows=>{
 pause();queue();
 for(const a of rows)if(a.attributeName==='hidden'&&a.target.hidden&&!H.classList.contains('still345')){
  const anchor=a.target.id==='panel40'?$('layers40'):D.querySelector('#dock32 .here75');
  anchor?.animate?.([{opacity:.68},{opacity:1}],{duration:a.target.id==='panel40'?160:140,easing:'cubic-bezier(.4,0,1,1)'})
 }
});
for(const t of [B,$('rail75'),$('panel40'),$('deck344')])panels.observe(t,{attributeFilter:['hidden','data-tab23','data-drawer61','class']});
D.addEventListener('visibilitychange',()=>{pause();if(D.hidden){ids.clear();end()}else configure()});
for(const k of ['prefers-reduced-motion: reduce','prefers-color-scheme: light','prefers-reduced-transparency: reduce'])matchMedia('('+k+')').addEventListener?.('change',configure);
window.theme345=configure;setInterval(()=>{if(!D.hidden)configure()},60000);
setInterval(()=>{if(!D.hidden&&window.Environment345&&Environment345.flags()!==flags)configure()},10000);configure()
})();
