// Camera UI composition only. All commands still use the existing act/menu/slider callbacks.
let toolsOpen348=false, picker348=null, infoExpanded348=false;
function closePicker348(){picker348?.remove();picker348=null}
function pickerMenu348(s,label){
 const b=el('button',s.parentNode);b.dataset.field=label;b.type='button';b.className='choice348';b.setAttribute('aria-label',label+' · 选择');b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');
 const labelNode=el('span',b,null,label),value=el('strong',b),chev=el('span',b,null,'⌄');chev.className='chev348';
 const sync=()=>{value.textContent=s.selectedOptions[0]?.textContent||'未选择';b.disabled=s.disabled};
 sync();s.classList.add('nativeChoice348');s.tabIndex=-1;s.setAttribute('aria-hidden','true');s.addEventListener('change',sync);
 b.onclick=()=>{if(waiting||s.disabled)return;closePicker348();b.setAttribute('aria-expanded','true');
  const shell=picker348=el('div',deck,'picker348');shell.setAttribute('role','dialog');shell.setAttribute('aria-label',label);shell.setAttribute('aria-modal','true');
  const shade=el('button',shell);shade.className='shade348';shade.ariaLabel='关闭选项';
  const panel=el('div',shell);panel.className='pickerPanel348';
  const head=el('div',panel);head.className='pickerHead348';el('b',head,null,label);
  const x=el('button',head,null,'完成');x.ariaLabel='关闭选项';
  const end=()=>{closePicker348();b.setAttribute('aria-expanded','false');b.focus({preventScroll:true})};x.onclick=shade.onclick=end;shell.dismiss=end;
  const grid=el('div',panel);grid.className='pickerList348';
  for(const opt of s.options){const item=el('button',grid,null,opt.textContent);item.disabled=opt.disabled;item.setAttribute('aria-pressed',String(opt.selected));if(opt.selected)item.className='picked348';item.onclick=()=>{if(waiting||!s.isConnected)return;s.value=opt.value;if(b.closest('#more348')){toolsOpen348=false;$('more348').hidden=true;bar.querySelector('.moreButton348')?.setAttribute('aria-expanded','false')}end();s.dispatchEvent(new Event('change',{bubbles:true}));sync()}}
  panel.querySelector('.picked348')?.scrollIntoView({block:'nearest'});x.focus({preventScroll:true});
  shell.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();end()}}
 };
 return b
}
function formatValue348(title,val,a,b){
 const n=+val;
 if(title==='补偿步数'){const d=cur()&&cap(cur());return (n>0?'+':'')+(n*(d?.step||0)).toFixed(2)+' EV'}
 if(title==='曝光 ms')return (10**n/1e6).toPrecision(4)+' ms';
 if(title==='色温 K')return n+' K';
 if(title==='ISO')return String(Math.round(n));
 if(title==='变焦 ×')return n.toFixed(2)+'×';
 if(title==='焦点 D')return n===0?'∞ · 0 D':n.toFixed(2)+' D';
 if(a===0&&b===1||title==='缩放'||title==='分隔线')return +(n*100).toFixed(1)+'%';
 if(title==='高光恢复'||title==='通道回缩')return n+'%';
 const v=Number(n.toFixed(3));return (a<0?(v>0?'+':v===0?'±':''):'')+v
}
function polishSlider348(r,s,o,title,a,b){
 r.classList.add('ruler348');r.dataset.label=title;
 if(title==='色温 K')r.classList.add('warm348');else if(title==='色偏')r.classList.add('tint348');
 const ticks=el('div',r);ticks.className='ticks348';ticks.setAttribute('aria-hidden','true');
 for(let i=0;i<=20;i++){const t=el('i',ticks);if(i%5===0)t.className='major348'}
 if(a<0&&b>0){r.style.setProperty('--zero348',Math.max(0,Math.min(100,(-a/(b-a))*100))+'%');r.classList.add('bipolar348')}
 const labels=el('div',r);labels.className='rulerLabels348';labels.setAttribute('aria-hidden','true');
 const endpoint=v=>title==='补偿步数'?(v*(cap(cur())?.step||0)).toFixed(2):title==='曝光 ms'?+(10**v/1e6).toPrecision(3):a===0&&b===1||title==='缩放'||title==='分隔线'?+(v*100).toFixed(1)+'%':Number(v.toFixed(2));
 el('span',labels,null,String(endpoint(a)));if(a<0&&b>0)el('span',labels,null,'0');el('span',labels,null,String(endpoint(b)));
 const pos=()=>{r.style.setProperty('--value348',(100*(+s.value-a)/(b-a||1))+'%');o.textContent=formatValue348(title,s.value,a,b);s.setAttribute('aria-valuetext',o.textContent)};
 tune350(r,s,o,title);s.sync348=pos;return pos
}
function groupName348(t,tab){
 if(t.dataset.section)return t.dataset.section;
 const text=t.textContent, lab=t.dataset.label||'', choices=[...t.querySelectorAll('select')].map(s=>s.ariaLabel).join(' ');
 if(tab==='专业'){
  if(/恢复自动|锁 AE|锁 AF|手动对焦|自动曝光/.test(text))return '曝光与对焦';
  if(/^(ISO|曝光 ms|补偿步数|焦点 D)$/.test(lab))return '曝光与对焦';
  if(/^(变焦 ×)$/.test(lab)||t.classList.contains('zoom345')||t.id==='actual345'||/系统变焦可能/.test(text))return '焦段';
  if(/白平衡|镜头光圈|光学防抖/.test(choices)||/色温 K|色偏/.test(lab)||/色温换算/.test(text))return '色温与光学';
  if(/直方图|触边|画面通道/.test(choices)||t.id==='diag347'||/显示预警|估算深度|等待预览采样|当前路 RGB8|高光.*通道.*暗部/.test(text))return '仪表与辅助';
  return '仪表与辅助'
 }
 if(tab==='镜头'){
  if(t.tagName==='DETAILS')return '诊断与恢复';
  if(/JPEG 尺寸/.test(choices)||/静态尺寸|仅 JPEG|系统未提供 RAW|未采集深度图/.test(text))return '格式与分辨率';
  if(/直方图|触边|画面通道/.test(choices)||t.id==='diag347'||/显示预警|估算深度|等待预览采样|当前路 RGB8|高光.*通道.*暗部/.test(text))return '仪表与辅助';
  if(/双摄候选|多摄组合|验证组合|父设备|未公布|未发现双摄组合|仅候选|系统.*mm.*路/.test(text))return '多摄组合';
  return '镜头与焦段'
 }
 if(tab==='画幅'){
  if(/拖动分隔线|画中画|主副交换|独立双图|网格布局|分隔线|置顶/.test(text)||/^(缩放|宽高比|横向|纵向|不透明度|圆角|边线)$/.test(lab))return '多摄与布局';
  if(/完整留边|裁满画框|居中/.test(text)||/水平位置|垂直位置/.test(lab))return '构图与位置';
  return '标准画幅'
 }
 if(tab==='输出'){
  if(t.tagName==='DETAILS')return '捕获信息';
  if(t.tagName==='CANVAS'||/直方图|RAW_SENSOR/.test(text))return '拍后统计';
  if(/独立图层|追加独立画布|中性成片|按构图导出/.test(text))return '构图与成片'
 }
 if(tab==='风格'){
  if(/^(红相|绿相|蓝相|红彩度|绿彩度|蓝彩度|暖色|色偏|饱和度|自然饱和|肤色保护)$/.test(lab))return '颜色';
  if(/^(阴影暖|阴影偏|中调暖|中调偏|高光暖|高光偏)$/.test(lab))return '分区色彩';
  if(/颗粒|晕光|质感|冲洗近似|相纸近似/.test(text))return '冲洗与质感';
  if(t.classList.contains('strip345')||/摄影风格/.test(choices)||/中性|按住原图|色调速览|风格浓度/.test(text))return '实时风格';
  if(/反相负片|自动修复|负片浓度|高光恢复|通道回缩|显示域修复/.test(text))return '负片与修复';
  if(/去灰|保存配方|读取配方|导出 CUBE|附加色表|色表浓度/.test(text+' '+choices))return '去灰与配方';
  return '精细色彩'
 }
 return '输出与原片'
}
const folded352=new Set();
function fold352(g,closed){
 const key=tab+'|'+g.ariaLabel;g.classList.toggle('collapsed350',closed);
 g.querySelector('h3').setAttribute('aria-expanded',String(!closed));
 if(closed)folded352.add(key);else folded352.delete(key)
}
function section348(){
 if(tab==='专业'||tab==='画幅'||tab==='风格')compositionIcons348();
 const existing=[...tray.children].filter(t=>t.childNodes.length);if(!existing.length)return;for(const r of existing){if(r.querySelector('button>i'))r.classList.add('ratios348');}
 const head=el('div',tray);head.className='sheetHead348';const grip=el('i',head);grip.className='grip348';
 const title=el('b',head,null,({镜头:'镜头与拍摄格式',专业:'专业拍摄',画幅:'画幅与自由构图',风格:'摄影风格',输出:'输出与重新构图'})[tab]||tab);
 const close=el('button',head,null,'⌄');close.ariaLabel='收起当前面板';
 close.onclick=()=>{tab='';render()};
 const index=el('div',tray);index.className='sectionIndex348';
 const groups=new Map();
 for(const r of existing){
  const k=groupName348(r,tab);
  if(!groups.has(k)){
   const group=el('section',tray);group.className='group348';group.setAttribute('aria-label',k);
   el('h3',group,null,k);groups.set(k,group);
   const b=el('button',index,null,k);b.onclick=()=>{fold352(group,false);jump348(group)};
   const head=group.querySelector('h3');head.tabIndex=0;head.role='button';head.setAttribute('aria-expanded','true');
   head.onclick=()=>fold352(group,!group.classList.contains('collapsed350'));fold352(group,folded352.has(tab+'|'+k));
   head.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();head.click()}}
  }
  groups.get(k).append(r)
 }
 index.hidden=groups.size<2;
}
function jump348(node){
 if(!node||!node.isConnected)return;
 const head=tray.querySelector('.sheetHead348');
 tray.scrollTop+=node.getBoundingClientRect().top-tray.getBoundingClientRect().top-(head?.offsetHeight||0)-6;
}
function back348(){
 if(recording352){movieAction352("stop");return}
 if(dial350){hideWheel350();return}
 if(picker348){picker348.dismiss();return}
 if($('depth347')){$('depth347').remove();return}
 if(toolsOpen348){$('more348')?.querySelector('.moreHead348 button')?.click();return}
 if(!waiting)show('');else msg('正在处理拍摄，请稍候')
}
function panel348(name,selector){
 toolsOpen348=false;tab=name;render();tray.scrollTop=0;
 const target=tray.querySelector(selector);
 if(target){const g=target.closest('.group348');if(g)fold352(g,false);jump348(target.closest('.row344')||target)};
}
function top348(){
 bar.classList.add('top348');const items=[...bar.children];
 if(!live()){bar.classList.add('reviewTop348');return}
 bar.classList.remove('reviewTop348');
 const primary=el('div',bar);primary.className='primary348';
 const more=el('div',deck,'more348');more.className='more348';more.hidden=!toolsOpen348;
 bar.removeAttribute('aria-label');bar.setAttribute('aria-label','拍摄快捷控制');
 const selected=items.filter((e,i)=>!i||(/恢复|重连|重新连接/.test(e.textContent)&&e.tagName==='BUTTON')||e.classList.contains('choice348')&&e.getAttribute('aria-label')?.startsWith('闪光灯')||e.tagName==='BUTTON'&&(e.classList.contains('size348')||e.classList.contains('meter348')||e.classList.contains('shortcut348')||e.textContent===ratioLabel347()));
 pins350(bar,items,selected);
 for(const it of items){
  if(it.classList.contains('nativeChoice348')){more.append(it);continue}
  if(selected.includes(it))primary.append(it);else more.append(it)
 }
 // Keep the first three essential camera values visible and every other existing tool in one accessible popup.
 const back=primary.firstElementChild;
 if(back){back.ariaLabel=back.textContent;back.innerHTML=icon('left',24);back.title='返回'}
 const t=el('button',bar,null,'•••');t.className='moreButton348';t.ariaLabel='全部拍摄工具';t.setAttribute('aria-expanded',String(toolsOpen348));
 t.onclick=()=>{toolsOpen348=!toolsOpen348;more.hidden=!toolsOpen348;t.setAttribute('aria-expanded',String(toolsOpen348))};
 const head=el('div',more);head.className='moreHead348';el('b',head,null,'拍摄工具');const x=el('button',head,null,'完成');x.onclick=()=>{toolsOpen348=false;more.hidden=true;t.setAttribute('aria-expanded','false')};more.prepend(head);more.addEventListener('click',e=>{const target=e.target.closest('button');if(target&&target!==x&&!target.classList.contains('choice348')){toolsOpen348=false;more.hidden=true;t.setAttribute('aria-expanded','false')}},true);
}
function zoomRail348(){
 const l=cur();if(!live()||!l||dual()||!ready)return;
 const rail=el('div',stage,'zoomRail348');rail.setAttribute('aria-label','镜头快捷倍率');
 for(const e of ['pointerdown','pointermove','pointerup','pointercancel','touchstart'])rail.addEventListener(e,x=>x.stopPropagation(),{passive:true});
 const d=cap(l),fixed=l.focusMode==='native'||l.focusMode==='optical';
 if(fixed){for(const c of available347().filter(c=>c.pid||!c.d.physical?.length)){if(!c.opt&&c.d.facing!==0)continue;const b=act(rail,c.opt?c.opt[1]+'×':title347(c.d),()=>native347(l,c,l.focusMode==='optical'));b.dataset.lens=c.id+'_'+c.pid}
  if(l.focusMode==='optical'&&l.normal){
    const parent=descriptor(l.normal.id,l.normal.pid);
    for(const z of [2,3])if(parent&&!l.normal.pid&&parent.zoom[0]<=z&&parent.zoom[1]>=z)
      act(rail,z+'×',()=>auto347(l,z)).title='系统变焦或裁切'
   }
 }else if(!l.pid&&d.zoom?.length===2){for(const z of [.5,1,2,3,3.2,5]){const b=act(rail,z+'×',()=>request347(l,z));b.dataset.zoom=z;b.disabled=z<d.zoom[0]||z>d.zoom[1];if(d.facing===1&&[.5,1,3.2,5].includes(z)&&available347().some(x=>x.pid&&x.opt?.[1]===z))b.disabled=false;
  b.title=z===2?'2× · 系统变焦或主摄裁切，按回报确认':'请求 '+z+'×';
 }}
 if(!rail.children.length)rail.remove();else{wheel350(rail,l);updateLenses()}
}
function decorate348(){

 deck.classList.add('camera348');deck.dataset.panel348=tab||'closed';deck.dataset.page348=page;
 $('more348')?.remove();$('zoomRail348')?.remove();closePicker348();
 top348();section348();
 nav.classList.add('nav348');foot.classList.add('foot348');
 const ns=[...nav.children], lanesUI=ns.filter(b=>/^[ABCD]$/.test(b.textContent.trim()));
 if(lanesUI.length){const row=el('div',nav);row.className='lane348';row.ariaLabel='当前摄像路';for(const b of lanesUI)row.append(b);nav.prepend(row)}
 
 if(live())zoomRail348();
 for(const n of deck.querySelectorAll('button.on344'))n.setAttribute('aria-pressed','true');
 for(const n of tray.querySelectorAll('.row344'))if(n.querySelector('.choice348'))n.classList.add('selectRow348');
}

// The guide belongs to the UI only. The output uses boxes347 at native dimensions.
const splitMark348=document.createElement('div');
splitMark348.id='split348';splitMark348.hidden=true;splitMark348.setAttribute('aria-hidden','true');
function splitGuide348(x,y,w,h){
 const enabled=dual()&&layout.mode!=='pip'&&tab==='画幅'&&!waiting;
 splitMark348.hidden=!enabled;
 if(!enabled)return;
 if(!splitMark348.isConnected)stage.append(splitMark348);
 const vertical=lanes.length>2||layout.mode==='lr';
 const edge=layout.split*(vertical?w:h);
 splitMark348.classList.toggle('vertical',vertical);
 Object.assign(splitMark348.style,{
  left:(x+(vertical?edge:0))+'px',top:(y+(vertical?0:edge))+'px',
  width:(vertical?1:w)+'px',height:(vertical?(lanes.length===3?h/2:h):1)+'px'
 });
 splitMark348.dataset.split=Math.round(layout.split*100)+'%';
}
// Position is normalized over the available travel, just like the two PiP sliders.
function pipPad348(state){
 const r=row(tray);r.dataset.section='多摄与布局';
 const pad=el('div',r,'pipPad348'),cursor=el('span',pad),label=el('output',r);
 pad.setAttribute('aria-hidden','true');label.setAttribute('aria-label','画中画位置');
 const axes=['横向','纵向'].map(t=>tray.querySelector('input[aria-label="'+t+'"]'));
 const sync=()=>{
  cursor.style.left=state.x*100+'%';cursor.style.top=state.y*100+'%';
  label.textContent='横 '+ +(state.x*100).toFixed(1)+'% · 纵 '+ +(state.y*100).toFixed(1)+'%'
 };
 let id;
 const move=e=>{
  if(waiting||e.pointerId!==id)return;
  const b=pad.getBoundingClientRect(),step=x=>Math.round(clamp(x)*200)/200;
  state.x=step((e.clientX-b.left)/b.width);state.y=step((e.clientY-b.top)/b.height);
  axes.forEach((s,i)=>{s.value=i?state.y:state.x;s.sync348()});sync();change()
 };
 pad.onpointerdown=e=>{if(id!=null||waiting)return;id=e.pointerId;pad.setPointerCapture(id);move(e)};
 pad.onpointermove=move;
 pad.onlostpointercapture=pad.onpointercancel=pad.onpointerup=e=>{if(e.pointerId===id)id=null};
 axes.forEach(s=>s.addEventListener('input',sync));sync()
}
function compositionIcons348(){
 const paths={'联动':'M9 14l6-6 M9 7l2-2a5 5 0 0 1 7 7l-2 2 M15 17l-2 2a5 5 0 0 1-7-7l2-2','导出 CUBE':'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5','恢复自动':'M4 4v6h6 M4 10a8 8 0 1 1 1 7','互换':'M5 7h14l-4-4 M19 17H5l4 4','完整留边':'M2 3h20v18H2z M3 7h18v10H3z','裁满画框':'M2 7h20v10H2z M6 3v18 M18 3v18','镜像':'M12 2v20 M8 6v12H2z M16 6v12h6z','居中':'M12 2v6 M12 16v6 M2 12h6 M16 12h6 M12 5a7 7 0 1 0 .01 0'};
 for(const b of tray.querySelectorAll('button')){
  const path=paths[b.textContent];if(typeof path!=='string')continue;
  b.insertAdjacentHTML('afterbegin','<svg width="17" height="17" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>')
 }
}
