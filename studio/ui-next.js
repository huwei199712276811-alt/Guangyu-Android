;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
const last=new WeakMap();
let applying=false,srcRect=null,pillTimer=0;
function setFlag(el,name,on){if(!el)return;on=!!on;if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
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
  const on=H.classList.contains('g345');
  setFlag(H,'uiNext',on);
  setFlag(H,'uiNext-motion',on&&!reduced());
  setFlag(H,'uiNext-blur',on&&!heavy());
 }finally{applying=false}
}
function slide(box,sel){
 if(!box||!H.classList.contains('uiNext'))return;
 const btn=box.querySelector(sel);
 if(!btn){box.style.setProperty('--ui-cap-o','0');last.delete(box);return}
 const cr=box.getBoundingClientRect(),br=btn.getBoundingClientRect();
 const x=(br.left-cr.left+box.scrollLeft).toFixed(1),y=(br.top-cr.top+box.scrollTop).toFixed(1);
 const w=br.width.toFixed(1),h=br.height.toFixed(1),sig=[x,y,w,h,btn.className,btn.id].join();
 if(last.get(box)===sig)return;
 last.set(box,sig);
 box.style.setProperty('--ui-cap-x',x+'px');
 box.style.setProperty('--ui-cap-y',y+'px');
 box.style.setProperty('--ui-cap-w',w+'px');
 box.style.setProperty('--ui-cap-h',h+'px');
 box.style.setProperty('--ui-cap-o','1');
}
function slides(){
 slide($('dock32'),'button.here75,button[aria-expanded=true],button.on32');
 slide($('editTabs'),'button.selected');
 slide($('tabs37'),'button.on37,button.selected');
}
function cueDivider(){
 const split=$('split'),div=$('divider');
 if(split&&div){
  const mid=Math.abs((+split.value||0)-50)<.51;
  setFlag(div,'uiNext-mid',H.classList.contains('uiNext')&&mid);
 }
 const mark=$('split348');
 if(mark)setFlag(mark,'uiNext-mid',H.classList.contains('uiNext')&&mark.dataset.split==='50%');
}
function ends(t){
 if(!t||t.type!=='range')return;
 const min=+t.min||0,max=t.max===''?100:+t.max,v=+t.value;
 setFlag(t,'uiNext-min',v<=min);
 setFlag(t,'uiNext-max',v>=max);
}
function pulse(el){
 if(!el||!H.classList.contains('uiNext-motion'))return;
 el.classList.remove('uiNext-morph');
 void el.offsetWidth;
 el.classList.add('uiNext-morph');
 clearTimeout(pillTimer);
 pillTimer=setTimeout(()=>el.classList.remove('uiNext-morph'),280);
}
function tamePress(e){
 if(!H.classList.contains('uiNext-motion'))return;
 const b=e.target.closest?.('button');
 if(!b)return;
 requestAnimationFrame(()=>{
  for(const a of b.getAnimations?.()||[]){
   try{
    const frames=a.effect?.getKeyframes?.()||[];
    if(frames.some(f=>/scale\(1\.[0-9]/.test(String(f.transform||''))))a.cancel();
   }catch{}
  }
 });
}
function remember(e){
 const card=e.target.closest?.('#swatches35 button,#list344 img,#list344 button,.strip345 button');
 if(card)srcRect=card.getBoundingClientRect();
}
function shareOpen(node){
 if(!node||!H.classList.contains('uiNext-motion')||!node.animate)return;
 if(node.id==='stage344'||node.id==='deck344'||node.closest?.('#stage344')){
  node.animate([{opacity:.4},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  srcRect=null;return;
 }
 if(!srcRect){
  node.animate([{opacity:.35},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  return;
 }
 const r=node.getBoundingClientRect();
 if(!r.width||!r.height){
  node.animate([{opacity:.35},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
  srcRect=null;return;
 }
 const dx=srcRect.left+srcRect.width/2-(r.left+r.width/2);
 const dy=srcRect.top+srcRect.height/2-(r.top+r.height/2);
 const sx=Math.max(.86,Math.min(1,srcRect.width/r.width));
 const sy=Math.max(.86,Math.min(1,srcRect.height/r.height));
 node.animate([
  {opacity:.35,transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'},
  {opacity:1,transform:'none'}
 ],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
 srcRect=null;
}
function sync(){apply();slides();cueDivider()}
try{sync()}catch(e){console.warn('uiNext',e)}
$('split')?.addEventListener('input',cueDivider);
D.addEventListener('pointerdown',remember,true);
D.addEventListener('click',tamePress,true);
D.addEventListener('input',e=>{if(e.target.matches?.('input[type=range]'))ends(e.target)},true);
D.addEventListener('scroll',()=>{if(H.classList.contains('uiNext'))slides()},true);
new MutationObserver(sync).observe(H,{attributes:true,attributeFilter:['class']});
new MutationObserver(sync).observe(B,{attributes:true,attributeFilter:['class','data-tab23','data-drawer61']});
const watch=new MutationObserver(rows=>{
 sync();
 for(const a of rows){
  if(a.target.id==='toast'||a.target.id==='status'||a.target.id==='job32'||a.target.id==='info344'||a.target.id==='note344')pulse(a.target.id==='job32'?$('job32'):a.target);
  for(const n of a.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.matches?.('dialog[open],#rail75,#panel40,#lab37,#more348,.pickerPanel348,#dial350'))shareOpen(n.matches('dialog')?n:n);
   if(n.id==='dial350'||n.id==='more348'||n.classList?.contains('pickerPanel348'))setFlag(n,'uiNext-in',true);
  }
  if(a.target.id==='panel40'||a.target.id==='rail75'||a.target.id==='lab37'){
   if(!a.target.hidden&&a.target.open!==false)shareOpen(a.target);
  }
 }
});
watch.observe(B,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','class','data-split']});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',sync);
const prev=window.theme345;
if(typeof prev==='function')window.theme345=function(){const r=prev.apply(this,arguments);sync();return r};
window.uiNext={apply:sync};
})();
