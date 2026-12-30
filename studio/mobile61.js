// Keep the original tools, mask coordinates, history, and back stack. Only the shell changes.
ico32.person61='M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM3 21c1-8 17-8 18 0';
ico32.rgb61='M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM13 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM21 15a5 5 0 1 1-10 0 5 5 0 1 1 10 0Z';
ico32.fill61='M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M8 8h8v8H8z';
ico32.down61='M5 9l7 7 7-7';
ico32.up61='M5 15l7-7 7 7';
const fitted61=btn32('fit61','fill61','铺满',()=>{if(view25.fitMode)window.cover34();else $('zoomFit25').click();syncFit61()});
const foldBtn61=btn32('fold61','down61','收起面板',()=>fold61(!closed61()),false);
toolbar32.insertBefore(fitted61,$('compare32'));
toolbar32.insertBefore(foldBtn61,$('compare32'));
const clean61=btn32('clean61','left','返回编辑',()=>{$('fullView23').click()});
body32.append(clean61);
const closed61=()=>body32.dataset.drawer61==='closed';
function setDrawer61(closed){
 const val=closed?'closed':'open';
 if(body32.dataset.drawer61===val)return;
 body32.dataset.drawer61=val;
 foldBtn61.innerHTML=icon(closed?'up61':'down61');
 foldBtn61.setAttribute('aria-label',closed?'展开工具':'收起工具');
 foldBtn61.title=closed?'展开工具':'收起工具';
 foldBtn61.setAttribute('aria-expanded',String(!closed));
}
function fold61(closed){
 if(busy||!body32.classList.contains('editing'))return;
 close40();
 if(closed&&maskTarget29)open32('edit');
 if(closed&&pickMode23){setPick23(false);$('pick32').classList.remove('selected')}
 setDrawer61(closed);right32.scrollTop=0;
}
function syncFit61(){
 const label=view25.fitMode?'铺满':'全图';
 if(fitted61.lastChild.textContent!==label){
  fitted61.lastChild.textContent=label;fitted61.title=label;fitted61.setAttribute('aria-label',label)
 }
}
new MutationObserver(syncFit61).observe($('zoomValue25'),{childList:true});
const previousOpen61=open32;
open32=function(place){
 if(busy)return;
 if(['edit','mask','film','layers'].includes(place))setDrawer61(false);
 previousOpen61(place)
};
function enter61(){
 // Called only when a replacement was accepted. Picker cancellation leaves all editor state untouched.
 close40();fp.hidden=true;$('stackBody28').hidden=true;$('toggleStack28').textContent='展开';
 body32.classList.remove('looks35');setDrawer61(true);
 switchTab('edit');dock32.scrollLeft=0;syncFit61();
}
const oldDemo61=$('demo32').onclick;
$('demo32').onclick=()=>{if(preview&&!busy)enter61();else oldDemo61()};
$('homePhoto').innerHTML=icon('add',25)+'选择照片';
$('homePhoto').setAttribute('aria-label','选择照片并开始编辑');
$('batch34').innerHTML=icon('stack',19)+'多选';
const title61=el32('div',{id:'title61'},'<strong>开始修图</strong><span>本机编辑</span>');
$('import32').before(title61);
const note61=el32('details',{id:'note61'},'<summary>'+icon('note',17)+' 调色笔记</summary>');
$('text32').before(note61);note61.append($('text32'));
memoText.addEventListener('focus',()=>note61.open=true);
const name61=(id,key,name)=>{
 const b=$(id);b.innerHTML=icon(key,22)+'<span>'+name+'</span>';b.setAttribute('aria-label',name)
};
name61('direct38','person61','人像');
name61('switch58','rgb61','通道');
$('flag40').insertAdjacentHTML('afterend','<span>曝光提示</span>');
$('scope40').setAttribute('aria-label','曝光和溢色提示');
$('goLooks35').after(direct38);
const tone61=btn32('tone61','curve','曲线',()=>{open32('edit');$('editTabs').querySelector('[data-edit="curves"]')?.click()});
const curves61=Array.from($('editTabs').children).find(a=>a.textContent.trim()==='曲线');
if(curves61)tone61.onclick=()=>{open32('edit');curves61.click()};
$('golayers').after(toggle58,$('scope40'));
if(curves61)$('scope40').after(tone61);
dock32.setAttribute('aria-label','编辑工具，左右滑动查看更多');
const key61=()=>body32.classList.contains('looks35')?'goLooks35':body32.dataset.tool32==='edit'&&body32.dataset.editPane==='curve'?'tone61':('go'+body32.dataset.tool32);
function center61(b){
 const r=dock32.getBoundingClientRect(),q=b.getBoundingClientRect();
 if(q.right>r.right+1||q.left<r.left-1)dock32.scrollTo({left:dock32.scrollLeft+q.left+q.width/2-r.left-r.width/2,behavior:reduce37()?'auto':'smooth'})
}
dock32.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||busy)return;
 if(!body32.classList.contains('editing')){
  if(b.id==='goedit'&&!preview){e.stopImmediatePropagation();$('homePhoto').click()}
  return
 }
 const tab=['goedit','goLooks35','gofilm','gomask','golayers','tone61'].includes(b.id);
 if(tab){
  close40();
  if(!closed61()&&key61()===b.id){
   e.stopImmediatePropagation();fold61(true)
  }else if(closed61()&&key61()===b.id){
   e.stopImmediatePropagation();fold61(false)
  }else{
   setDrawer61(false);
   if(b.id==='goedit'&&body32.dataset.editPane==='curve'){
    e.stopImmediatePropagation();open32('edit');$('editTabs').querySelector('[data-edit="basic"]').click()
   }
  }
 }
 requestAnimationFrame(()=>{if(b.offsetWidth)center61(b)})
},true);
let swipe61=null;
for(const node of [dock32,toolbar32]){
 node.addEventListener('pointerdown',e=>{
  swipe61=e.isPrimary&&!e.target.closest('input,#holdBefore,#action34')?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
 },{passive:true});
 node.addEventListener('pointercancel',()=>swipe61=null);
 node.addEventListener('pointerup',e=>{
  const s=swipe61;swipe61=null;
  if(!s||s.id!==e.pointerId||!body32.classList.contains('editing'))return;
  const dy=e.clientY-s.y;
  if(Math.abs(dy)>32&&Math.abs(dy)>1.6*Math.abs(e.clientX-s.x)){
   fold61(dy>0);
   const block=ev=>{ev.preventDefault();ev.stopImmediatePropagation()};
   node.addEventListener('click',block,{once:true,capture:true});
   setTimeout(()=>node.removeEventListener('click',block,true),180)
  }
 })
}
const originalBack61=window.back31;
let immersive61=false,fade61;
const editing61=()=>body32.classList.contains('editing');
const full61=()=>body32.classList.contains('fullview23');
function syncScreen61(){
 const on=editing61()&&full61();
 if(immersive61===on)return;
 immersive61=on;clearTimeout(fade61);
 if(on){close40();if(pickMode23){setPick23(false);$('pick32').classList.remove('selected')}clean61.classList.remove('fade61');if(!maskTarget29)fade61=setTimeout(()=>clean61.classList.add('fade61'),1600)}
 window.StudioScreen?.immersive?.(on)
}
new MutationObserver(syncScreen61).observe(body32,{attributes:true,attributeFilter:['class']});
let tap61=null,delay61;
$('stage').addEventListener('pointerdown',e=>{
 clearTimeout(delay61);tap61=full61()&&e.isPrimary&&!maskTarget29&&!pickMode23&&!e.target.closest('button,input,#divider')?{x:e.clientX,y:e.clientY}:null
},{passive:true});
$('stage').addEventListener('pointerup',e=>{
 let t=tap61;tap61=null;
 if(t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<6){
  delay61=setTimeout(()=>{if(full61())$('fullView23').click()},330)
 }
},{passive:true});
$('stage').addEventListener('pointercancel',()=>tap61=null);
window.back31=()=>{
 if(ai36.open&&ai36.classList.contains('wide61')&&$('audit48').hidden&&!document.querySelector('dialog[open]:not(#person36)')){
  $('wide61').click();return true
 }
 if(!busy&&!document.querySelector('dialog[open]')&&$('cubeImportModal27').classList.contains('hidden')){
  if(editing61()&&!full61()&&$('panel40').hidden&&$('bar58').hidden&&$('strip47').hidden&&!closed61()){
   fold61(true);return true
  }
  if(body32.dataset.tab23==='export'&&preview){switchTab('edit');return true}
 }
 return originalBack61()
};
setDrawer61(false);
// Small scroll indicator follows the actual rail, including landscape and font-size changes.
const railHint61=el32('div',{id:'railHint61',ariaHidden:'true'},'<i></i>');
body32.append(railHint61);
function scrollHint61(){
 if(!editing61()||full61())return;
 const w=dock32.clientWidth,total=dock32.scrollWidth;
 railHint61.hidden=total<=w+1;
 if(!railHint61.hidden){
  const mark=railHint61.firstChild;
  mark.style.width=100*w/total+'%';mark.style.transform='translateX('+(100*dock32.scrollLeft/w)+'%)'
 }
}
dock32.addEventListener('scroll',scrollHint61,{passive:true});
new ResizeObserver(scrollHint61).observe(dock32);
// Collapse just the portrait controls; retain the original canvas and all draft state.
const wide61=btn32('wide61','expand','大图',()=>{
 const wide=ai36.classList.toggle('wide61');
 wide61.lastChild.textContent=wide?'工具':'大图';
 wide61.setAttribute('aria-pressed',String(wide));wide61.setAttribute('aria-label',wide?'展开人像工具':'收起工具看大图')
});
$('info48').append(wide61);
ai36.addEventListener('close',()=>{if(ai36.classList.contains('wide61'))wide61.click()});
