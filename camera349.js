// One mount for the composed still. Do not feed these pixels to the meter or a lane LUT.
const surround349=el('canvas',stage,'surround349');surround349.hidden=true;stage.insertBefore(surround349,level);
let frameTick349=0,paintKey349='';
function showMount349(width,height,left,top){
 const f=layout.frame349;
 if($('dims349'))$('dims349').textContent='无片边 · 原片不变';
 if(!f||f.style==='off'||f.strength===0||dual()&&layout.mode==='separate'||!gallery()&&!live()){
  surround349.hidden=true;return null
 }
 const [W,H]=outputSize(),b=border68(W,H,f);
 if(!b.enabled){surround349.hidden=true;return null}
 const scale=Math.min(width/b.w,height/b.h),w=W*scale,h=H*scale,ew=b.w*scale,eh=b.h*scale;
 const x=(width-ew)/2,y=(height-eh)/2,c=surround349;
 c.hidden=false;Object.assign(c.style,{width:ew+'px',height:eh+'px',left:x+'px',top:y+'px'});
 const d=Math.min(devicePixelRatio||1,Math.sqrt(3000000/(ew*eh)));
 const key=JSON.stringify([W,H,ew,eh,f,d]);
 if(key!==paintKey349){
  c.width=Math.max(1,Math.round(ew*d));c.height=Math.max(1,Math.round(eh*d));
  const g=c.getContext('2d');g.scale(c.width/b.w,c.height/b.h);stamp68(g,b,W,H,f,'');paintKey349=key
 }
 if($('dims349'))$('dims349').textContent='构图 '+W+'×'+H+'  /  成片 '+b.w+'×'+b.h+(b.w*b.h>128000000||Math.max(b.w,b.h)>32768?'  超出成片上限，请缩小边框':'');
 return [left+x+b.x*scale,top+y+b.y*scale,w,h]
}
function tray349(){
 if(dual()&&layout.mode==='separate'){el('small',tray,null,'独立双图仅保留各路原片。切换拼接或画中画后可使用公共片边。');return}
 const f=layout.frame349??=zero349(),box=el('div',tray);box.dataset.section='成片装裱';
 const dims=el('small',box,'dims349','无片边 · 原片不变');
 function update(){
  f.version=1;if(live())dirty347();
  cancelAnimationFrame(frameTick349);frameTick349=requestAnimationFrame(()=>{if(!lanes.length||deck.hidden)return;change()})
 }
 controls349(box,f,update,render,true);
 const end=row(tray);end.dataset.section='成片装裱';
 act(end,'完成并收起',()=>{if(live())remember();tab='';render()},true);
 act(end,'关闭片边',()=>{layout.frame349=zero349();tab='';render()});
}
