// Pinterest only. Only the requested file is checked locally. Never export bytes or send requests.
(function(action,key,bytes,ratio){
 if(window!==top||!['https://www.pinterest.com','https://pinterest.com'].includes(location.origin))return 'unsafe';
 let state=window[key];
 if(action==='stop'){state?.end?.();return 'stopped'}
 if(!document.body||document.readyState==='loading')return 'loading';
 const scope='[role=search],form[role=search],header,[data-test-id*="search" i],[data-testid*="search" i]';
 const visual='[data-test-id*="lens" i],[data-testid*="lens" i],[data-test-id*="visual-search" i],[data-testid*="visual-search" i],[aria-label*="visual search" i],[data-test-id*="image-search" i]';
 const live=e=>e&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
 const label=e=>e?[e.id,e.name,e.title,...['aria-label','data-test-id','data-testid','data-icon','alt'].map(s=>e.getAttribute(s))].join(' '):'';
 const forbidden=/create.?pin|pin.?creat|pin.?builder|avatar|profile|account|message|board|个人资料|头像|创建图钉|私信/i;
 const lens=/\blens\b|pinterestlens|visual.?search|search.?by.?image|image.?search|search.?with.?an?.?image|以图搜图|按图搜索|通过图片搜索|视觉搜索|图片搜索|画像で検索|画像検索|視覚検索|鏡頭|圖片搜尋|recherche visuelle|búsqueda visual/i;
 const camera=/camera|相机|相機|カメラ|upload image|上传图片|上傳圖片/i;
 const ctx=e=>[e,e.parentElement,e.closest('form'),e.closest('[role=dialog]'),e.closest('label')].map(label).join(' ');
 const previews=()=>Array.from(document.querySelectorAll('img[src],img[srcset]')).slice(0,300).filter(e=>
  !e.closest('a[href*="/pin/"]')&&(e.closest(visual)||e.closest(scope)||lens.test(ctx(e)))&&
  live(e)&&e.complete&&e.naturalWidth>20&&e.naturalHeight>20);
 const src=e=>e.currentSrc||e.src;
 const route=()=>/\/(?:search\/(?:visual|lens|visual[-_]search)|lens|visual-search)(?:\/|$)|[?&](?:image_signature|image_url|image_id|lens_id|visual_search_id)=/i.test(location.pathname+location.search);
 const regionSelector='[data-test-id*="lens-result" i],[data-test-id*="visual-search-result" i],[data-testid*="lens-result" i],[data-testid*="visual-search-result" i]';
 const region=()=>document.querySelector(regionSelector);
 const legacyScan=root=>Array.from(root.querySelectorAll('a[href*="/pin/"] img')).slice(0,250);
 const scan=root=>[...new Set([...legacyScan(root),...Array.from(root.querySelectorAll('[data-pin-id] img')).slice(0,200)])].slice(0,280);
 const pinID=e=>e.closest('a')?.pathname?.match(/^\/pin\/(\d+)(?:\/|$)/)?.[1]||e.closest('[data-pin-id]')?.getAttribute?.('data-pin-id');
 const allowedInput=e=>{
  if(!e||e.disabled||e.type!=='file'||e.hasAttribute('capture')||forbidden.test(ctx(e))||e.closest('[data-test-id*="avatar" i],[data-test-id*="create-pin" i],[data-test-id*="message" i],[data-test-id*="profile" i]'))return false;
  const info=ctx(e);
  if(e.accept&&!/(?:image\/(?:jpeg|jpg|\*)|\.jpe?g|\*\/\*)/i.test(e.accept))return false;
  return !!(lens.test(info)||e.closest(visual)||e.getRootNode?.().host?.closest(visual)||e.closest(scope)&&camera.test(info)&&state.trigger||
   state.trigger&&e.closest('[role=dialog]')&&lens.test(e.closest('[role=dialog]').innerText.slice(0,160)));
 };
 if(action==='counts')return [state?.inputs||0,state?.buttons||0,state?.tries||0].join('/');
 if(action==='claim'){
  const e=state?.candidate;
  if(state?.offerAt&&Date.now()-state.offerAt<6000&&!state.claimed&&e?.isConnected&&state.path===location.pathname&&allowedInput(e)&&!document.querySelector('input[type=password]')){
   state.claimed=true;state.offerAt=0;return 'claimed'
  }
  return 'unconfirmed'
 }
 if(action==='digest')return state?.proof||'unknown';
 if(action==='blocked')return state?.blocked?'blocked':'unknown';
 if(action==='seen')return String(state?.seen||0);
 const candidates=e=>{
  const urls=(e.srcset||'').split(',').map(x=>x.trim().split(/\s+/));
  const eligible=u=>{try{let a=new URL(u);return a.protocol==='https:'&&!a.port&&!a.username&&!a.password&&/^([a-z0-9-]+\.)+pinimg\.com$/i.test(a.hostname)}catch{return false}};
  const width=Math.max(1,e.clientWidth||e.naturalWidth);
  let imgs=urls.filter(([u])=>eligible(u)).map(([u,d='1x'])=>[u,parseFloat(d)*(d.endsWith('w')?1:width)]).filter(x=>x[1]>0);
  if(eligible(src(e))&&!imgs.some(([u])=>u===src(e)))imgs.push([src(e),e.naturalWidth]);
  imgs.sort((a,b)=>a[1]-b[1]);return imgs
 };

 if(!state){
  if(action==='watch'||action==='results'||action==='rows'||action==='claim')return 'lost';
  state=window[key]={before:new Set(scan(document).map(pinID).filter(Boolean)),old:new Set(previews().map(src)),url:location.href,trigger:false,offered:false,matched:false,preview:false};
  const offered=e=>{
   const input=e.composedPath?.()[0]||e.target;
   if(input?.type!=='file')return;
   state.offerAt=0;state.candidate=null;state.blocked=forbidden.test(ctx(input));
   if(!allowedInput(input)||state.blocked)return;
   state.candidate=input;state.path=location.pathname;state.offerAt=Date.now();state.claimed=false;
  };
  document.addEventListener('click',offered,true);
  const picked=e=>{
   if(!state.armed||!e.isTrusted||state.proof==='match')return;
   const input=e.composedPath?.()[0]||e.target,f=input?.files?.[0];
   if(!f||f===state.checked||state.claimed&&input!==state.candidate)return;
   if(f.size!==state.bytes||!/^image\/(jpeg|jpg|webp|png)$/i.test(f.type))return;
   state.checked=f;
   if(!state.hash){state.proof='unavailable';return}
   state.proof='checking';
   (async()=>{try{
     const buf=await f.arrayBuffer();
     const result=await crypto.subtle.digest('SHA-256',buf);
     if(state.checked!==f)return;
     state.matched=Array.from(new Uint8Array(result),b=>b.toString(16).padStart(2,'0')).join('')===state.hash;
     state.proof=state.matched?'match':'mismatch';
   }catch{state.proof='unavailable'}})()
  };
  const timer=setTimeout(()=>state.end(),90000);
  state.end=()=>{clearTimeout(timer);document.removeEventListener('click',offered,true);for(const k of ['input','change'])document.removeEventListener(k,picked,true);delete window[key]};
  for(const k of ['input','change'])document.addEventListener(k,picked,true);
 }
 if(action==='arm'){
  scan(document).forEach(e=>{const id=pinID(e);if(id)state.before.add(id)});
  state.armed=true;state.proof="pending";state.bytes=bytes;state.hash=arguments[4]||'';state.checked=null;state.oldRegion=region();
  state.oldRows=new WeakSet(scan(document));state.old=new Set(previews().map(src));
  state.url=location.href;state.matched=false;state.preview=false;return 'armed'
 }
 if(action==='snapshot')return JSON.stringify({pins:[...state.before],url:state.url});
 if(action==='resume'){
  try{
   const snapshot=JSON.parse(arguments[4]||'{}');
   if(!Array.isArray(snapshot.pins))return 'unconfirmed';
   const moved=route()&&location.href!==snapshot.url;
   state.before=new Set(snapshot.pins);state.url=snapshot.url;
   state.matched=!!arguments[5];state.preview=!!arguments[6];state.advanced=!!arguments[7];
   state.rebound=true;state.resumed=state.matched&&(moved||state.preview);state.oldRows=new WeakSet();
   if(!state.resumed){state.end();return 'unconfirmed'}
   return 'armed'
  }catch(e){return 'unconfirmed'}
 }
 if(action==='results'||action==='rows'){
  const area=region(),root=live(area)?area:route()?document:null;
  if(!root||!state.verified)return '[]';
  const seen=new Set(),out=[];
  for(const e of scan(root)){
   const id=pinID(e);
   if(!id||state.before.has(id)&&!(live(area)&&!state.oldRows?.has(e))||seen.has(id)||!e.complete||e.naturalWidth<60||!live(e)||!src(e).startsWith('https://'))continue;
   seen.add(id);
   if(action==='results'){out.push([src(e),e.naturalWidth,e.naturalHeight]);continue}
   const options=candidates(e);
   const small=options.find(([,w])=>w>=180)||options[options.length-1];
   const preferred=options.filter(([,w])=>w<=4096).pop()||options[0];
   if(preferred)out.push([preferred[0],e.naturalWidth,e.naturalHeight,id,small[0],src(e)]);
   if(out.length>=80)break
  }
  return JSON.stringify(out)
 }
 if(action==='advance'){
  if(state.advanced||!state.matched||!state.preview)return 'unconfirmed';
  const candidates=Array.from(document.querySelectorAll('button,[role=button]')).filter(e=>live(e)&&!forbidden.test(ctx(e))&&(e.closest(visual)||lens.test(ctx(e)))&&/^(search|search image|find similar(?: images)?|see results|search with image|搜索|搜图|搜尋|查找相似图片|查看结果|搜索图片|検索|rechercher|buscar)$/i.test((e.getAttribute('aria-label')||e.innerText||'').trim()));
  if(candidates.length!==1)return 'unconfirmed';
  state.advanced=true;candidates[0].click();return 'submitted';
 }
 if(document.querySelector('input[type=password]')&&Array.from(document.querySelectorAll('input[type=password]')).some(live))return 'login';
 if(window.navigator?.onLine===false)return 'offline';
 if(action==='watch'){
  const error=document.querySelector('[role=alert]');
  if(live(error)&&/failed|couldn.t upload|could not upload|unable to|error|失败|出错|无法上传/i.test(error.innerText))return 'rejected';
  if(!state.preview)state.preview=previews().some(e=>!state.old.has(src(e))&&(Math.abs(Math.log(e.naturalWidth/e.naturalHeight/ratio))<.12||state.matched&&e.closest(visual)&&/^(blob:|data:image)/i.test(src(e))));
  const area=region(),moved=route()&&location.href!==state.url;
  if(state.proof==='mismatch')return 'mismatch';
  const evidence=state.matched&&(state.preview||moved||live(area)&&area!==state.oldRegion&&state.advanced);
  const fresh=e=>pinID(e)&&live(e)&&e.complete&&e.naturalWidth>=60&&
    (!state.before.has(pinID(e))||live(area)&&!state.oldRows?.has(e));
  if((live(area)||moved)&&evidence){
   const root=live(area)?area:document;
   state.seen=scan(root).length;if(scan(root).some(fresh)){state.verified=true;return 'results'}
   const empty=root.querySelector?.('[data-test-id*="no-result" i],[data-testid*="empty-result" i],[role=status]');
   if(live(empty)&&/no (?:matching |similar )?(?:results|pins)|没有找到|未找到相关|暂无结果|没有相关/i.test(empty.innerText))return 'empty'
  }
  return state.preview&&state.matched?'preview':state.matched?'changed':'waiting';
 }
 if(document.querySelector('input[type=password]')&&Array.from(document.querySelectorAll('input[type=password]')).some(live))return 'login';
 const roots=[document];
 for(let i=0;i<roots.length&&i<12;i++)for(const el of Array.from(roots[i].querySelectorAll('header *,[role=search] *,[role=dialog] *,[data-test-id],body>*,input,button')).slice(0,450))if(el.shadowRoot&&roots.length<12)roots.push(el.shadowRoot);
 const all=q=>roots.flatMap(r=>[...r.querySelectorAll(q)]);
 const inputs=all('input[type=file]:not(:disabled)').filter(e=>{
  const info=ctx(e);
  if(forbidden.test(info)||e.accept&&!/(?:image\/(?:jpeg|jpg|\*)|\.jpe?g|\*\/\*)/i.test(e.accept))return false;
  return lens.test(info)||e.closest(visual)||e.closest(scope)&&camera.test(info)||
   state.trigger&&e.closest('[role=dialog]')&&lens.test(e.closest('[role=dialog]').innerText.slice(0,160));
 });
 state.inputs=inputs.length;
 const rank=e=>Number(!!e.closest(visual))*4+Number(lens.test(ctx(e)))*2+Number(live(e));
 inputs.sort((a,b)=>rank(b)-rank(a));
 if(inputs.length>1&&rank(inputs[0])===rank(inputs[1]))return 'ambiguous';
 if(inputs.length){
  const input=inputs[0];
  if((input!==state.offered||Date.now()-state.triedAt>6200)&&(state.tries||0)<3){
   state.triedAt=Date.now();state.offered=input;state.tries=(state.tries||0)+1;
   if(allowedInput(input)){state.candidate=input;state.claimed=false;state.offerAt=Date.now();state.path=location.pathname}
   else{state.offerAt=0;state.candidate=null}
   input.click()
  }
  return 'input';
 }
 if(!state.trigger||!state.trigger.isConnected||Date.now()-state.triggerAt>3500){
  const buttons=all('button,[role=button],label').filter(e=>{
   const info=[label(e),label(e.querySelector('svg,img')),e.innerText?.slice(0,65)].join(' ');
   return live(e)&&!forbidden.test(ctx(e))&&!e.closest('a[href*="/pin/"],[data-test-id="pin"]')&&
     (e.closest(scope)||e.closest(visual)||e.parentElement?.querySelector('input[role=combobox],input[type=search]'))&&
     (lens.test(info)||camera.test(info));
  });
  state.buttons=buttons.length;if(buttons.length>1)return 'ambiguous';
  if(buttons.length&&(state.clicks||0)<3){state.trigger=buttons[0];state.triggerAt=Date.now();state.clicks=(state.clicks||0)+1;buttons[0].click();return 'clicked'}
  const search=all('button,[role=button]').filter(e=>live(e)&&!forbidden.test(ctx(e))&&!e.closest('a[href*="/pin/"]')&&/^(search|搜索|搜尋|検索)$/i.test((e.getAttribute('aria-label')||e.title||'').trim()));
  if(!state.trigger&&!state.opened&&search.length===1){state.opened=true;search[0].click();return 'focus'}
  const s=all('input[role=combobox],input[type=search]').find(live);
  if(s&&!state.focus){state.focus=true;s.focus({preventScroll:true});s.click();return 'focus'}
 }
 return all('button,a[href*="/login/"]').some(e=>live(e)&&/^(log in|sign in|登录|登入|ログイン)$/i.test(e.innerText?.trim()))?'guest':'seeking';
})
