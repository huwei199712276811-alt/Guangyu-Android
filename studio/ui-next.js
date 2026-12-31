;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
const KEY='uiNext.prefs';
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const defaults={on:true,opacity:90,blur:10,spec:28,radius:20,pills:true,press:true,divider:true};
function load(){
 try{
  const v=JSON.parse(localStorage[KEY]||'null');
  if(!v||typeof v!=='object')return {...defaults};
  return {
   on:v.on!==false,
   opacity:clamp(+v.opacity||90,90,100),
   blur:clamp(+v.blur||0,0,12),
   spec:clamp(+v.spec||0,0,45),
   radius:clamp(+v.radius||20,14,28),
   pills:v.pills!==false,
   press:v.press!==false,
   divider:v.divider!==false
  };
 }catch{return {...defaults}}
}
function save(p){try{localStorage[KEY]=JSON.stringify(p)}catch{}}
let pref=load(),applying=false;
function setFlag(el,name,on){on=!!on;if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
function reduced(){
 return matchMedia('(prefers-reduced-motion: reduce)').matches||H.classList.contains('still345')||B.classList.contains('still37');
}
function heavy(){
 const flags=window.Environment345?.flags?.()||0;
 return !!(flags&2)||!!(flags&4)||!!(flags&8)||H.classList.contains('busy345')||H.classList.contains('solid345')||H.classList.contains('still345')||H.classList.contains('cam344')||B.classList.contains('working')||reduced();
}
function apply(){
 if(applying)return;
 applying=true;
 try{
  const on=!!pref.on&&H.classList.contains('g345');
  setFlag(H,'uiNext',on);
  setFlag(H,'uiNext-pills',on&&pref.pills&&!reduced());
  setFlag(H,'uiNext-press',on&&pref.press&&!reduced());
  setFlag(H,'uiNext-divider',on&&pref.divider);
  setFlag(H,'uiNext-blur',on&&!heavy()&&pref.blur>0);
  H.style.setProperty('--ui-opacity',(pref.opacity/100).toFixed(2));
  H.style.setProperty('--ui-blur',pref.blur+'px');
  H.style.setProperty('--ui-spec',(pref.spec/100).toFixed(2));
  H.style.setProperty('--ui-radius',pref.radius+'px');
  H.style.setProperty('--ui-capsule',Math.max(pref.radius,28)+'px');
 }finally{applying=false}
}
function bindLab(root){
 const fields={
  on:root.querySelector('[data-next=on]'),
  opacity:root.querySelector('[data-next=opacity]'),
  blur:root.querySelector('[data-next=blur]'),
  spec:root.querySelector('[data-next=spec]'),
  radius:root.querySelector('[data-next=radius]'),
  pills:root.querySelector('[data-next=pills]'),
  press:root.querySelector('[data-next=press]'),
  divider:root.querySelector('[data-next=divider]')
 };
 function paint(){
  fields.on.checked=pref.on;
  fields.opacity.value=pref.opacity;fields.blur.value=pref.blur;fields.spec.value=pref.spec;fields.radius.value=pref.radius;
  fields.pills.checked=pref.pills;fields.press.checked=pref.press;fields.divider.checked=pref.divider;
  root.querySelector('[data-out=opacity]').textContent=pref.opacity+'%';
  root.querySelector('[data-out=blur]').textContent=pref.blur+'px';
  root.querySelector('[data-out=spec]').textContent=pref.spec+'%';
  root.querySelector('[data-out=radius]').textContent=pref.radius+'px';
 }
 function read(){
  pref={
   on:fields.on.checked,
   opacity:clamp(+fields.opacity.value,90,100),
   blur:clamp(+fields.blur.value,0,12),
   spec:clamp(+fields.spec.value,0,45),
   radius:clamp(+fields.radius.value,14,28),
   pills:fields.pills.checked,
   press:fields.press.checked,
   divider:fields.divider.checked
  };
  save(pref);paint();apply();
 }
 for(const el of Object.values(fields))el.addEventListener('input',read);
 paint();
}
function mountLab(){
 const dlg=$('settings345');
 if(!dlg||$('labNext'))return;
 const box=D.createElement('details');
 box.id='labNext';
 box.innerHTML='<summary>体验实验室</summary>'+
  '<small>仅保存在本机界面偏好，不写入工程、配方或 LUT。关闭总开关可对照当前基线外观。</small>'+
  '<label>启用新版 UI 动效与玻璃面板<input data-next="on" type="checkbox"></label>'+
  '<label>表面不透明度<input data-next="opacity" type="range" min="90" max="100" step="1"><output data-out="opacity"></output></label>'+
  '<label>模糊<input data-next="blur" type="range" min="0" max="12" step="1"><output data-out="blur"></output></label>'+
  '<label>高光强度<input data-next="spec" type="range" min="0" max="45" step="1"><output data-out="spec"></output></label>'+
  '<label>圆角<input data-next="radius" type="range" min="14" max="28" step="1"><output data-out="radius"></output></label>'+
  '<label>胶囊过渡<input data-next="pills" type="checkbox"></label>'+
  '<label>按压与滑杆微交互<input data-next="press" type="checkbox"></label>'+
  '<label>分隔线中点提示<input data-next="divider" type="checkbox"></label>';
 const done=$('done345');
 if(done)done.before(box);else dlg.append(box);
 bindLab(box);
}
function cueDivider(){
 const split=$('split'),div=$('divider');
 if(!split||!div)return;
 const mid=Math.abs((+split.value||0)-50)<.51;
 setFlag(div,'uiNext-mid',!!pref.divider&&H.classList.contains('uiNext')&&mid);
}
function tamePress(e){
 if(!H.classList.contains('uiNext-press'))return;
 const b=e.target.closest?.('button');
 if(!b)return;
 requestAnimationFrame(()=>{
  for(const a of b.getAnimations?.()||[]){
   try{
    const frames=a.effect?.getKeyframes?.()||[];
    if(frames.some(f=>String(f.transform||'').includes('scale(1.0')||/scale\(1\.[1-9]/.test(String(f.transform||''))))a.cancel();
   }catch{}
  }
 });
}
try{mountLab();apply();cueDivider()}catch(e){console.warn('uiNext',e)}
$('split')?.addEventListener('input',cueDivider);
D.addEventListener('click',tamePress,true);
new MutationObserver(()=>{apply();cueDivider()}).observe(H,{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{apply();cueDivider()}).observe(B,{attributes:true,attributeFilter:['class','data-tab23']});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',apply);
const prev=window.theme345;
if(typeof prev==='function')window.theme345=function(){const r=prev.apply(this,arguments);apply();return r};
window.uiNext={key:KEY,prefs:()=>({...pref}),apply};
})();
