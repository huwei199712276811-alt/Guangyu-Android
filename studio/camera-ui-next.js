;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
let origin=null,lastCat='',ghost=null,applying=false;
function motion(){
 return H.classList.contains('uiNext')&&H.classList.contains('uiNext-motion');
}
function setFlag(el,name,on){if(!el)return;on=!!on;if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
function fade(node){
 if(!node||!motion()||!node.animate)return;
 node.animate([{opacity:.35},{opacity:1}],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
}
function clearGhost(){ghost?.remove();ghost=null}
function fly(from,to,thumb){
 if(!motion())return;
 if(!from||!to){fade(to);return}
 const dest=to.getBoundingClientRect();
 if(!dest.width||!dest.height){fade(to);return}
 clearGhost();
 ghost=D.createElement('div');
 ghost.className='uiNextGhost';
 ghost.setAttribute('aria-hidden','true');
 if(thumb){const img=D.createElement('img');img.src=thumb;img.alt='';ghost.append(img)}
 Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 B.append(ghost);
 const dx=dest.left-from.left,dy=dest.top-from.top;
 const sx=dest.width/Math.max(1,from.width),sy=dest.height/Math.max(1,from.height);
 const anim=ghost.animate([
  {opacity:.92,transform:'translate(0,0) scale(1)'},
  {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+')'}
 ],{duration:240,easing:'cubic-bezier(.2,.75,.25,1)'});
 anim.onfinish=clearGhost;
 fade(to);
}
function remember(e){
 const card=e.target.closest?.('#list344 img,#list344 button,.strip345 button,#hero345 img,#shot344,#homePhoto,#batch34,#swatches35 button');
 if(!card)return;
 origin={rect:card.getBoundingClientRect(),thumb:card.currentSrc||card.src||card.querySelector?.('img,canvas')?.src||''};
}
function slideCats(){
 const box=$('categories347');
 if(!box||!H.classList.contains('uiNext'))return;
 const btn=box.querySelector('button.on344');
 if(!btn){box.style.setProperty('--ui-cap-o','0');lastCat='';return}
 const key=(btn.getAttribute('aria-label')||btn.textContent||'').trim();
 const cr=box.getBoundingClientRect(),br=btn.getBoundingClientRect();
 box.style.setProperty('--ui-cap-x',(br.left-cr.left+box.scrollLeft).toFixed(1)+'px');
 box.style.setProperty('--ui-cap-y',(br.top-cr.top+box.scrollTop).toFixed(1)+'px');
 box.style.setProperty('--ui-cap-w',br.width.toFixed(1)+'px');
 box.style.setProperty('--ui-cap-h',br.height.toFixed(1)+'px');
 box.style.setProperty('--ui-cap-o','1');
  if(key===lastCat)setFlag(box,'uiNext-snap',true);
 else{setFlag(box,'uiNext-snap',false);lastCat=key}
}
function haptic(kind){try{window.FeedbackUI?.play?.(kind)}catch{}}
let lastFocus='';
function midSliders(){
 for(const t of D.querySelectorAll('#tray344 input[type=range],#deck344 input[type=range]')){
  const min=+t.min||0,max=t.max===''?100:+t.max,mid=(min+max)/2;
  setFlag(t,'uiNext-mid',Math.abs((+t.value)-mid)<=(max-min)*0.015);
 }
 const mark=$('split348');
 if(mark)setFlag(mark,'uiNext-mid',mark.dataset.split==='50%');
}
function decorate(){
 if(applying)return;
 applying=true;
 try{
  slideCats();
  midSliders();
  const dial=$('dial350');
  if(dial)setFlag(dial,'uiNext-dial',true);
  const more=$('more348');
  if(more)setFlag(more,'uiNext-in',true);
  const pick=D.querySelector('.pickerPanel348');
  if(pick)setFlag(pick,'uiNext-in',true);
  const focus=$('focus344');
  const state=focus&&!focus.hidden?focus.dataset.state||'':'';
  if(state==='ok'&&lastFocus!=='ok')haptic('confirm');
  if(state==='fail'&&lastFocus!=='fail')haptic('warn');
  lastFocus=state;
 }finally{applying=false}
}
function onPage(){
 const deck=$('deck344');
 if(!deck||deck.hidden)return;
 const page=deck.dataset.page348;
 if(page==='review'){
  const dest=$('frame344')||$('stage344');
  fly(origin?.rect,dest,origin?.thumb);
  origin=null;
 }else if(page==='live'||page==='album'){
  fade(deck);
 }
}
D.addEventListener('pointerdown',remember,true);
D.addEventListener('input',e=>{if(e.target.matches?.('#tray344 input[type=range],#deck344 input[type=range]'))midSliders()},true);
const watch=new MutationObserver(rows=>{
 decorate();
 for(const a of rows){
  if(a.target.id==='deck344'&&a.attributeName==='data-page348')onPage();
  if(a.target.id==='focus344')decorate();
  for(const n of a.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.id==='dial350'||n.id==='more348'||n.classList?.contains('pickerPanel348')||n.classList?.contains('group348'))fade(n);
  }
 }
});
watch.observe(B,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','data-page348','data-split']});
decorate();
window.cameraUiNext={apply:decorate};
})();
