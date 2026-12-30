const reduce37=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||body32.classList.contains('still37');
const fx37=(el,frames,ms=220)=>{if(el?.animate&&!reduce37())el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.85,.28,1)'})};
const panel37=()=>fx37(right32.querySelector('.panel.active'),[{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}]);
const labHome37=btn32('labHome37','film','光谱暗房',async()=>{
 if(busy)return;
 if(!sourceBitmap25){
  if(src.length||stack28||base||history.length)return toast('请打开一张原片后进入暗房');
  src=[demoSource32()];pairFiles();
  for(let k=0;k<120&&!window.loadedPhoto33;k++)await new Promise(r=>setTimeout(r,40))
 }
 open32('film');openLab37()
});
$('shortcuts32').prepend(labHome37);
$('hero32').querySelector('.line32 span').innerHTML=icon('photo',17)+'源图像';
$('hero32').before($('formats33'));
const motion37=button36('',()=>{body32.classList.toggle('still37');syncMotion37();try{localStorage.motion37=body32.classList.contains('still37')?'0':'1'}catch{}});
motion37.id='motion37';credits.before(motion37);
function syncMotion37(){motion37.textContent=body32.classList.contains('still37')?'动效已关闭 · 开启':'界面动效 · 关闭'}
try{body32.classList.toggle('still37',localStorage.motion37==='0')}catch{}syncMotion37();
const sourceMark37=node36('div','','dots37');body32.prepend(sourceMark37);
const oldMark37=mark32;
mark32=function(p){const old=body32.dataset.tool32;oldMark37(p);if(old!==p)panel37()};
const prevTab37=switchTab;
switchTab=function(t){const prior=body32.dataset.tab23;prevTab37(t);if(t!==prior)panel37()};
const oldShow37=show31;
show31=function(){oldShow37();$('openLab37').textContent=current28()?.lab37?'编辑光谱层':'光谱暗房 ↗'};
const prevPaint37=paint28;
paint28=function(){prevPaint37();$('openLab37').textContent=current28()?.lab37?'编辑光谱层':'光谱暗房 ↗'};
const resetPrint37=$('replace31').onclick;
$('replace31').onclick=()=>{if(!current28()?.lab37)resetPrint37()};
const oldHero37=paintHero32;
paintHero32=async function(){await oldHero37();fx37($('cover32'),[{opacity:.6,transform:'scale(1.025)'},{opacity:1,transform:'scale(1)'}],320)};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.closest('#dock32'))fx37(b,[{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],240);
 if(b.closest('#editTabs,#swatches35,#strip32,.toolbar23')){fx37(b,[{opacity:.68},{opacity:1}],180)}
},true);
const beforeRestore37=applyRecord;
applyRecord=function(r){
 if(r.stack28?.some(l=>l.lab37&&!valid37(l.lab37)))throw Error('无效的光谱层配方');
 beforeRestore37(r)
};
