// Store a private copy, never depend on a temporary Android picker URI or CDN URL.
let db71;
function database71(){
 if(!db71)db71=new Promise((ok,no)=>{
  const r=indexedDB.open('studio-materials71',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('items',{keyPath:'id'});
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(Error('无法访问本地素材库'))
 }).catch(e=>{db71=null;throw e});
 return db71
}
async function items71(action,write=false){
 const db=await database71();
 return new Promise((ok,no)=>{
  const tx=db.transaction('items',write?'readwrite':'readonly'),r=action(tx.objectStore('items'));
  tx.oncomplete=()=>ok(r?.result);tx.onabort=()=>no(Error('素材未保存，请检查设备存储空间'))
 })
}
async function store71(input,name,target=null,star=false){
 if(!input?.size||input.size>33554432)throw Error('素材须小于 32 MiB');
 const type=await kind33(input);
 if(!['jpg','png','webp'].includes(type))throw Error('请使用 JPG、PNG 或 WebP');
 const raw=await input.arrayBuffer(),file=new Blob([raw],{type:mime33[type]});
 const b=await createImageBitmap(file);
 try{
  const w=b.width,h=b.height;
  if(Math.max(w,h)>4096)throw Error('素材长边超过 4096');
  const k=Math.min(1,180/Math.max(w,h)),thumb=canvas(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));
  ctx2(thumb).drawImage(b,0,0,thumb.width,thumb.height);
  const preview=thumb.toDataURL('image/webp',.78);thumb.width=1;
  const id=uid31(),item={id,name:String(name||'图片').replace(/[<>\u0000-\u001f]/g,'').slice(0,52),file,w,h,preview,star,tray:!star,target,created:Date.now()};
  await items71(s=>s.put(item),true);return item
 }finally{b.close()}
}
const tray71=el32('dialog',{id:'tray71',className:'material71'},`
 <div class="head71"><strong>素材</strong><span id="count71"></span><button id="dismiss71" aria-label="关闭暂存栏">×</button></div>
 <div class="bar71"><button id="recent71">暂存栏</button><button id="stars71">本地收藏</button><button id="add71">＋ 导入</button></div>
 <input type="file" multiple accept="image/jpeg,image/png,image/webp" id="files71" hidden>
 <div class="bar71"><button id="all71">全选</button><button id="favorite71">加入收藏</button><button id="remove71">移出暂存</button></div>
 <div id="strip71"></div>
 <div id="msg71" role="status"></div>
 <div class="options71"><label>排列<select id="place71"><option value="stack">按框叠放</option><option value="grid">网格平铺</option><option value="full">整图居中</option></select></label><label><input id="warm71" type="checkbox">匹配色温</label></div>
 <div class="bar71"><button id="online71">网页搜素材</button><button class="yes71" id="insert71">创建图层</button></div>`);
body32.append(tray71);
const dock71=btn32('dock71','library70','素材',()=>showTray71());
$('golayers').after(dock71);
const trayEntry71=el32('div',{id:'tools71'},'<button id="showTray71">＋ 素材暂存栏</button><button id="transform71" hidden>变换与校色</button>');
$('list40').before(trayEntry71);
$('showTray71').onclick=()=>showTray71();$('transform71').onclick=()=>openWarp71();
const fromLayers71=button36('素材暂存栏与收藏',()=>showTray71());fromLayers71.id='wideTray71';
const transformWide71=button36('变换与校色',()=>openWarp71());transformWide71.id='wideWarp71';
const quick71=el32('div',{id:'quick71'});quick71.append(fromLayers71,transformWide71);wide69.before(quick71);
function place71(item,i,n,how,W,H,key){
 if(how==='grid'){
  const cols=Math.min(n,Math.max(1,Math.round(Math.sqrt(n*W/H)))),rows=Math.ceil(n/cols),x=i%cols,y=Math.floor(i/cols);
  const a=Math.round(W*x/cols),b=Math.round(H*y/rows);
  return {roi:[a,b,Math.max(1,Math.round(W*(x+1)/cols)-a),Math.max(1,Math.round(H*(y+1)/rows)-b)],fit:'contain'}
 }
 if(how==='stack'&&item.target?.provenance76?.pin){
  const t=item.target,r=t.rect;
  if(t.key!==key||!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite)||r[0]<0||r[1]<0||r[2]<1||r[3]<1||r[0]+r[2]>W+1||r[1]+r[3]>H+1||!['contain','cover','stretch'].includes(t.fit))throw Error('回贴位置与底图不匹配，请切回对应照片或选择其他布局');
 }
 if(how==='stack'&&item.target?.key===key)return {roi:item.target.rect.slice(),fit:item.target.fit};
 if(how==='full')return {roi:[0,0,W,H],fit:'contain'};
 const w=Math.max(1,Math.round(.68*W)),h=Math.max(1,Math.round(.68*H));
 return {roi:[Math.floor((W-w)/2),Math.floor((H-h)/2),w,h],fit:'contain'}
}
async function showTray71(fav=false){
 if(!sourceBitmap25||!maskKey29())return toast('请先导入底图');
 if(tray71.open||busy||(job65&&!job65.live72))return;
 close40();
 const W=sourceWidth25,H=sourceHeight25,key=maskKey29(),source=sourceBitmap25,baseID=selected28;
 const valid=()=>tray71.open&&key===maskKey29()&&source===sourceBitmap25&&baseID===selected28;
 let list=[],marked=new Set(),pending=false;
 const msg=$('msg71'),strip=$('strip71'),input=$('files71');
 function lock(v){
  pending=v;tray71.classList.toggle('work71',v);
  tray71.querySelectorAll('button,select,input').forEach(el=>el.disabled=v);
  if(!v)sync()
 }
 const visible=()=>list.filter(it=>fav?it.star:it.tray);
 function sync(){
  const n=marked.size;
  $('count71').textContent='已选 '+n+' / '+visible().length;
  $('insert71').textContent=n?'创建 '+n+' 个图层':'选择素材';
  for(const id of ['insert71','favorite71','remove71'])$(id).disabled=pending||!n;
  $('all71').textContent=n&&n===visible().length?'全不选':'全选';
  $('favorite71').textContent=fav?'加入暂存':'加入收藏';
  $('remove71').textContent=fav?'取消收藏':'移出暂存';
  $('recent71').classList.toggle('active71',!fav);$('stars71').classList.toggle('active71',fav);
  const seq=Array.from(marked);
  for(const el of strip.children){
   const i=seq.indexOf(el.dataset.id);el.setAttribute('aria-pressed',String(i>=0));
   if(el.firstElementChild)el.firstElementChild.textContent=i<0?'':String(i+1)
  }
 }
 function draw(message=''){
  strip.replaceChildren();
  for(const item of visible()){
   const tile=button36('',()=>{if(marked.has(item.id))marked.delete(item.id);else marked.add(item.id);sync()});
   tile.dataset.id=item.id;tile.title=item.name;
   const image=el32('img',{src:item.preview,alt:'',loading:'lazy'});
   tile.append(el32('span',{}),image,node36('b',(item.star?'★ ':'')+item.name),node36('small',item.w+' × '+item.h));strip.append(tile)
  }
  if(!strip.children.length)strip.append(node36('p',fav?'选中素材后点「加入收藏」，以后可跨工程使用。':'可多选本机图片，也可从网页搜素材。'));
  msg.textContent=message||'按点选顺序从下往上建层。左右滑动浏览。';sync()
 }
 async function task(fn){
  if(pending||!valid())return;
  lock(true);try{await fn()}catch(e){msg.textContent=e.message||'处理失败，请减小图片后重试'}finally{lock(false)}
 }
 $('recent71').onclick=()=>{fav=false;marked.clear();draw()};
 $('stars71').onclick=()=>{fav=true;marked.clear();draw()};
 $('all71').onclick=()=>{const items=visible();marked=marked.size===items.length?new Set():new Set(items.map(a=>a.id));sync()};
 $('dismiss71').onclick=()=>tray71.close();
 $('add71').onclick=()=>{input.value='';input.click()};
 input.onchange=()=>task(async()=>{
  const batch=Array.from(input.files),failed=[];let n=0;
  for(const f of batch){
   msg.textContent='正在导入 '+(++n)+' / '+batch.length;
   try{const item=await store71(f,f.name,null,fav);list.push(item);marked.add(item.id)}catch(e){failed.push(f.name+' · '+e.message)}
  }
  input.value='';draw('已导入 '+(n-failed.length)+' 张'+(failed.length?'，跳过 '+failed.length+' 张。'+failed[0]:''));strip.scrollLeft=strip.scrollWidth
 });
 function setFlag(remove){task(async()=>{
  const picked=list.filter(x=>marked.has(x.id)),field=remove?(fav?'star':'tray'):(fav?'tray':'star');
  if(remove&&picked.some(it=>!(fav?it.tray:it.star))&&!confirm('移出后，未在另一栏保留的素材将从本机素材库删除。已创建的图层不受影响。'))return;
  const changed=picked.map(x=>({...x,[field]:!remove}));
  await items71(s=>{for(const it of changed)if(it.tray||it.star)s.put(it);else s.delete(it.id)},true);
  const map=new Map(changed.map(x=>[x.id,x]));list=list.map(x=>map.get(x.id)||x).filter(x=>x.star||x.tray);
  if(remove)marked.clear();draw(remove?'已移出所选素材':fav?'已加入暂存栏':'已加入本地收藏')
 })}
 $('favorite71').onclick=()=>setFlag(false);$('remove71').onclick=()=>setFlag(true);
 $('online71').onclick=()=>{tray71.close();openNode69(null,false,null,3);$('keep71').checked=true};
 $('insert71').onclick=()=>task(async()=>{
  const picked=[...marked].map(id=>list.find(x=>x.id===id));if(!picked.length)return;
  if((stack28?.length||1)+picked.length>128)throw Error('图层总数超过 128，请减少选择');
  const current=(stack28||[]).reduce((sum,l)=>{const b=l.paste69&&bitmaps69.get(l.paste69.file);return sum+(b?b.width*b.height:0)},0);
  if(picked.reduce((n,x)=>n+x.w*x.h,current)>48000000)throw Error('图片层累计超过 4800 万像素，请减少选择');
  msg.textContent='正在准备 '+picked.length+' 个图层…';
  const plan=picked.map((x,i)=>({onlyAsset36:key,paste69:{file:x.file,item71:x.id,provenance76:x.target?.provenance76,...place71(x,i,picked.length,$('place71').value,W,H,key)}}));
  await preparePastes69([...(stack28||[]),...plan]);if(!valid()||busy)return;
  let skipped=0;
  if($('warm71').checked){
   const ref=readBitmap71(source,480);
   for(const l of plan){
    const p=l.paste69,b=bitmaps69.get(p.file),z=baseGeo71(p,b),gain=match71(readBitmap71(b,200),ref,z,W,H);
    if(gain)p.geo71={...z,gain,amount:70};else skipped++
   }
  }
  if(!valid())return;
  tray71.close();if(maskTarget29)leaveMask29();cancel31();
  mutate28(()=>{
   const ls=plan.map((l,i)=>({...blank28('adjustment'),...l,name:picked[i].name}));
   stack28.splice(stack28.findIndex(l=>l.id===selected28)+1,0,...ls);load28(ls.at(-1))
  });
  mode='b';updateMode();open32('layers');toast('已创建 '+picked.length+' 层'+(skipped?' · '+skipped+' 张缺少中性色，保留原色':''))
 });
 tray71.oncancel=e=>{if(pending)e.preventDefault()};
 tray71.onclose=()=>{
  strip.replaceChildren();input.value='';input.onchange=null;list=[];marked.clear();
  tray71.querySelectorAll('button').forEach(b=>b.onclick=null)
 };
 $('warm71').checked=false;$('place71').value='stack';tray71.showModal();msg.textContent='正在读取本地素材…';
 await task(async()=>{list=(await items71(s=>s.getAll())).sort((a,b)=>a.created-b.created);draw()})
}
