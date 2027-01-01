;(()=>{
const D=document,B=D.body,H=D.documentElement,$=id=>D.getElementById(id);
const EASE='cubic-bezier(.2,.75,.25,1)';
let origin=null,reviewOrigin=null,reviewRect=null,lastPage='',lastCat='',ghost=null,applying=false,lastCatPos=null,splitHeld348=false,lastSplitMid=false,splitBeamTimer=0,wasRec=false,firePulseTimer=0,recEndTimer=0;
function motion(){
 return H.classList.contains('uiNext')&&H.classList.contains('uiNext-motion');
}
function setFlag(el,name,on){if(!el)return;on=!!on;if(el.classList.contains(name)!==on)el.classList.toggle(name,on)}
function fade(node,dur=240){
 if(!node||!motion()||!node.animate)return;
 node.animate([{opacity:.35},{opacity:1}],{duration:dur,easing:EASE});
}
function clearGhost(){ghost?.remove();ghost=null}
function snapThumb(el){
 if(!el)return '';
 const img=el.tagName==='IMG'?el:el.querySelector?.('img');
 if(img&&(img.currentSrc||img.src))return img.currentSrc||img.src;
 const cv=el.tagName==='CANVAS'?el:el.querySelector?.('canvas');
 if(!cv||!cv.width||!cv.height)return '';
 try{return cv.toDataURL('image/png')}catch{return ''}
}
function visibleRect(r){
 return !!r&&r.width>1&&r.height>1&&r.bottom>0&&r.top<window.innerHeight&&r.right>0&&r.left<window.innerWidth;
}
function fly(from,to,thumb,opts){
 if(!motion())return;
 const rev=!!(opts&&opts.reverse),dur=(opts&&opts.duration)||(rev?220:240),peak=(opts&&opts.opacity)||.92;
 const dest=to&&to.getBoundingClientRect?to.getBoundingClientRect():to;
 if(!from||!dest||dest.width<2||dest.height<2||from.width<2||from.height<2){
  if(to&&to.animate)fade(to,dur);
  return;
 }
 clearGhost();
 ghost=D.createElement('div');
 ghost.className='uiNextGhost';
 ghost.setAttribute('aria-hidden','true');
 if(thumb){const img=D.createElement('img');img.src=thumb;img.alt='';ghost.append(img)}
 Object.assign(ghost.style,{left:dest.left+'px',top:dest.top+'px',width:dest.width+'px',height:dest.height+'px',transformOrigin:'center center'});
 B.append(ghost);
 const s=Math.max(from.width/Math.max(1,dest.width),from.height/Math.max(1,dest.height));
 const dx=(from.left+from.width/2)-(dest.left+dest.width/2);
 const dy=(from.top+from.height/2)-(dest.top+dest.height/2);
 const cx=Math.max(0,(dest.width-from.width/s)/2).toFixed(1);
 const cy=Math.max(0,(dest.height-from.height/s)/2).toFixed(1);
 const clipFrom='inset('+cy+'px '+cx+'px round 14px)';
 const clipTo='inset(0px 0px round 14px)';
 const tFrom='translate3d('+dx.toFixed(1)+'px,'+dy.toFixed(1)+'px,0) scale('+s.toFixed(4)+')';
 const tTo='translate3d(0px,0px,0) scale(1)';
 const frames=rev
  ?[{opacity:peak,transform:tTo,clipPath:clipTo},{opacity:0,transform:tFrom,clipPath:clipFrom}]
  :[{opacity:peak,transform:tFrom,clipPath:clipFrom},{opacity:0,transform:tTo,clipPath:clipTo}];
 const anim=ghost.animate(frames,{duration:dur,easing:EASE});
 anim.onfinish=clearGhost;
 if(to&&to.animate&&!rev)fade(to,dur);
}
function remember(e){
 const listItem=e.target.closest?.('#list344 > div');
 if(listItem){
  const thumbEl=listItem.querySelector('img')||listItem;
  const idx=listItem.parentNode?[...listItem.parentNode.children].indexOf(listItem):-1;
  origin={rect:thumbEl.getBoundingClientRect(),thumb:snapThumb(thumbEl),cardIndex:idx};
  return;
 }
 const card=e.target.closest?.('.strip345 button,#hero345 img,#shot344,#homePhoto,#batch34,#swatches35 button');
 if(!card)return;
 origin={rect:card.getBoundingClientRect(),thumb:snapThumb(card),cardIndex:-1};
}
function capT348(p,k){return 'translate3d('+p.x.toFixed(1)+'px,'+p.y.toFixed(1)+'px,0) scale('+(p.w*k/100).toFixed(4)+','+(p.h/100).toFixed(4)+')'}
function slideCats(){
 const box=$('categories347');
 if(!box||!H.classList.contains('uiNext'))return;
 const btn=box.querySelector('button.on344');
 if(!btn){box.style.setProperty('--ui-cap-o','0');lastCat='';lastCatPos=null;return}
 const key=(btn.getAttribute('aria-label')||btn.textContent||'').trim();
 const cr=box.getBoundingClientRect(),br=btn.getBoundingClientRect();
 const pos={x:br.left-cr.left+box.scrollLeft,y:br.top-cr.top+box.scrollTop,w:br.width,h:br.height};
 box.style.setProperty('--ui-cap-x',pos.x.toFixed(1)+'px');
 box.style.setProperty('--ui-cap-y',pos.y.toFixed(1)+'px');
 box.style.setProperty('--ui-cap-sx',(pos.w/100).toFixed(4));
 box.style.setProperty('--ui-cap-sy',(pos.h/100).toFixed(4));
 box.style.setProperty('--ui-cap-o','1');
 const same=key===lastCat;
 if(same)setFlag(box,'uiNext-snap',true);
 else{setFlag(box,'uiNext-snap',false);lastCat=key}
 if(!same&&lastCatPos&&motion()&&box.animate&&Math.abs(pos.x-lastCatPos.x)>=2){
  const a=lastCatPos,dist=Math.abs(pos.x-a.x);
  const k=1.04+Math.min(.02,Math.max(0,dist/Math.max(1,pos.w)-1)*.01);
  try{
   box.animate([
    {transform:capT348(a,1)},
    {transform:capT348({x:(a.x+pos.x)/2,y:(a.y+pos.y)/2,w:(a.w+pos.w)/2,h:pos.h},k),offset:.4},
    {transform:capT348(pos,1)}
   ],{duration:240,easing:EASE,pseudoElement:'::after'});
  }catch{}
 }
 lastCatPos=pos;
}
function haptic(kind){try{window.FeedbackUI?.play?.(kind)}catch{}}
let lastFocus='';
function midSliders(){
 for(const t of D.querySelectorAll('#tray344 input[type=range],#deck344 input[type=range]')){
  const min=+t.min||0,max=t.max===''?100:+t.max,mid=(min+max)/2;
  setFlag(t,'uiNext-mid',Math.abs((+t.value)-mid)<=(max-min)*0.015);
 }
 const mark=$('split348');
 if(mark){
  const mid=mark.dataset.split==='50%';
  setFlag(mark,'uiNext-mid',mid);
  if(mid&&!lastSplitMid&&splitHeld348&&motion()){
   setFlag(mark,'uiNext-beam',false);
   clearTimeout(splitBeamTimer);
   setFlag(mark,'uiNext-beam',true);
   splitBeamTimer=setTimeout(()=>setFlag(mark,'uiNext-beam',false),220);
  }
  lastSplitMid=mid;
 }
}
function syncShutter(){
 const fire=$('fire344');
 const rec=!!(fire&&fire.classList.contains('stop352'));
 if(rec){wasRec=true;return}
 if(wasRec&&fire&&fire.classList.contains('video352')&&motion()){
  wasRec=false;
  setFlag(fire,'uiNext-rec-end',true);
  clearTimeout(recEndTimer);
  recEndTimer=setTimeout(()=>setFlag(fire,'uiNext-rec-end',false),240);
 }else if(!fire){wasRec=false}
}
function decorate(){
 if(applying)return;
 applying=true;
 try{
  slideCats();
  midSliders();
  syncShutter();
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
 const page=deck.dataset.page348||'';
 if(page==='review'){
  const dest=$('frame344')||$('stage344');
  reviewOrigin=origin;
  reviewRect=dest?dest.getBoundingClientRect():null;
  fly(origin?.rect,dest,origin?.thumb);
  origin=null;
 }else if(page==='album'&&lastPage==='review'){
  let target=null;
  const list=$('list344');
  if(reviewOrigin&&reviewOrigin.cardIndex>=0&&list){
   const item=list.children[reviewOrigin.cardIndex];
   const el=item?.querySelector?.('img')||item;
   const r=el?.getBoundingClientRect?.();
   if(visibleRect(r))target=r;
  }
  if(target&&reviewRect&&reviewRect.width>1&&reviewRect.height>1){
   fly(target,reviewRect,reviewOrigin.thumb,{reverse:true,duration:220});
  }
  fade(deck,220);
  reviewOrigin=null;reviewRect=null;
 }else if(page==='live'||page==='album'){
  fade(deck,220);
 }
 lastPage=page;
}
D.addEventListener('pointerdown',remember,true);
D.addEventListener('pointerdown',e=>{if(e.target.closest?.('#stage344,#deck344'))splitHeld348=true},true);
D.addEventListener('pointerup',e=>{
 splitHeld348=false;
 const fire=e.target.closest?.('#fire344');
 if(fire&&!fire.disabled&&motion()){
  setFlag(fire,'uiNext-fire-pulse',false);
  clearTimeout(firePulseTimer);
  requestAnimationFrame(()=>{
   setFlag(fire,'uiNext-fire-pulse',true);
   firePulseTimer=setTimeout(()=>setFlag(fire,'uiNext-fire-pulse',false),250);
  });
 }
},true);
D.addEventListener('pointercancel',()=>{splitHeld348=false},true);
D.addEventListener('input',e=>{if(e.target.matches?.('#tray344 input[type=range],#deck344 input[type=range]'))midSliders()},true);
let pendingRows=[],rowsQueued=false;
function scheduleDecorate(){
 if(rowsQueued)return;
 rowsQueued=true;
 requestAnimationFrame(()=>{
  rowsQueued=false;
  const rows=pendingRows;pendingRows=[];
  decorate();
  handleRows(rows);
 });
}
const watch=new MutationObserver(rows=>{
 for(const a of rows)pendingRows.push(a);
 scheduleDecorate();
});
function handleRows(rows){
 for(const a of rows){
  if(a.target.id==='deck344'&&a.attributeName==='data-page348')onPage();
  if(a.target.id==='focus344')decorate();
  for(const n of a.addedNodes){
   if(n.nodeType!==1)continue;
   if(n.id==='dial350'||n.id==='more348'||n.classList?.contains('pickerPanel348')||n.classList?.contains('group348'))fade(n);
  }
 }
}
watch.observe(B,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','class','data-page348','data-split']});
decorate();
window.cameraUiNext={apply:decorate,fly,snapThumb};
})();
