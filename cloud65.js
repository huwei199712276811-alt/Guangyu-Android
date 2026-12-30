// Image-space feather. The existing padded three-box convolution is also
// used during tiled export. Changing radius never flattens the mask.
const soft65=button36('羽化',()=>{
 const m=maskFor29(current28());if(!m||busy||stroke29)return;
 $('radius65').value=m.effectsOff30?.feather?0:m.effects30?.feather||0;
 $('radius65').oninput();blurBox65.showModal()
});
soft65.id='soft65';$('neg62').before(soft65);
const blurBox65=el32('dialog',{id:'blurBox65',className:'sheet43'},`
<div class="bar43"><strong>蒙版羽化</strong><button id="blurClose65">取消</button></div>
<p>柔化选区边缘，保留照片细节。数值按原图像素计算。</p>
<label class="slider43">半径<input type="range" id="radius65" min="0" max="100"><output id="unit65"></output></label>
<div class="choices65"><button>0</button><button>4</button><button>12</button><button>30</button><button>60</button></div>
<button class="primary" id="applyBlur65">应用羽化</button>`);
body32.append(blurBox65);
$('radius65').oninput=()=>{$('unit65').textContent=$('radius65').value+' px';$('radius65').style.setProperty('--pct',$('radius65').value+'%')};
for(const b of blurBox65.querySelectorAll('.choices65 button'))b.onclick=()=>{$('radius65').value=b.textContent;$('radius65').oninput()};
$('blurClose65').onclick=()=>blurBox65.close();
$('applyBlur65').onclick=()=>{
 const radius=+$('radius65').value;
 blurBox65.close();
 maskChange29(m=>{const off={...m.effectsOff30};delete off.feather;return {...m,effectsOff30:off,effects30:{...defaults30,...m.effects30,feather:radius}}});
 sync43()
};
// Variable length packets, 1..128 literals or 1..128 identical bytes.
function pack65(raw){
 const a=new Uint8Array(raw.length*2+16);let i=0,j=0;
 while(i<raw.length){
  let r=1;while(i+r<raw.length&&r<128&&raw[i+r]===raw[i])r++;
  if(r>=3){a[j++]=127+r;a[j++]=raw[i];i+=r}
  else{
   const start=i++;
   while(i<raw.length&&i-start<128&&!(raw[i]===raw[i+1]&&raw[i]===raw[i+2]))i++;
   a[j++]=i-start-1;a.set(raw.subarray(start,i),j);j+=i-start
  }
 }
 const pieces=[];for(let k=0;k<j;k+=8192)pieces.push(String.fromCharCode(...a.subarray(k,Math.min(j,k+8192))));
 return btoa(pieces.join(''))
}
function unpack65(a,verify=false){
 const {w,h,gray}=a;
 if(a.rle65!==1||!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||Math.max(w,h)>4096||typeof gray!=='string'||gray.length>15728640)throw Error('云蒙版尺寸或长度异常');
 const src=atob(gray),limit=w*h,out=verify?null:new Uint8Array(limit);
 let i=0,j=0;
 while(i<src.length){
  const ctrl=src.charCodeAt(i++),n=(ctrl&127)+1,size=ctrl>127?1:n;
  if(j+n>limit||i+size>src.length)throw Error('蒙版数据越界');
  if(out){
   if(ctrl>127)out.fill(src.charCodeAt(i),j,j+n);
   else for(let k=0;k<n;k++)out[j+k]=src.charCodeAt(i+k)
  }
  j+=n;i+=size
 }
 if(j!==limit)throw Error('蒙版数据不完整');
 return out
}
// Discard isolated low confidence specks. Retain disconnected subjects.
function bounds65(a,w,h,W,H,margin){
 const seen=new Uint8Array(a.length),q=new Int32Array(a.length);
 let l=w,r=-1,t=h,b=-1;
 for(let i=0;i<a.length;i++){
  if(seen[i]||a[i]<48)continue;
  let k=0,n=1,peak=0;q[0]=i;seen[i]=1;
  while(k<n){
   const z=q[k++],x=z%w;
   peak=Math.max(peak,a[z]);
   function add(j){if(!seen[j]&&a[j]>=48){q[n++]=j;seen[j]=1}}
   if(x)add(z-1);if(x+1<w)add(z+1);if(z>=w)add(z-w);if(z+w<a.length)add(z+w)
  }
  if(peak<105||n<Math.max(6,w*h*.00005))continue;
  for(let j=0;j<n;j++){const x=q[j]%w,y=(q[j]/w)|0;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
 }
 if(r<l)return null;
 const pad=Math.max((r-l+1)*W/w,(b-t+1)*H/h)*margin;
 const x=Math.max(0,Math.floor(l*W/w-pad)),y=Math.max(0,Math.floor(t*H/h-pad));
 return [x,y,Math.min(W,Math.ceil((r+1)*W/w+pad))-x,Math.min(H,Math.ceil((b+1)*H/h+pad))-y]
}
function dimensions65(roi,request){
 const [,,w,h]=roi,long=Math.max(w,h),tier=request||[1024,2048,4096].find(k=>k>=long)||4096,s=Math.min(1,tier/long);
 return [Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s))]
}
const panel65=el32('dialog',{id:'cloud65',className:'sheet43'},`
<div class="bar43"><strong>人物抠图</strong><button id="close65">关闭</button></div>
<div id="edit66">
<div id="area66"><canvas id="photo66"></canvas><div id="frame66"><b></b><b></b><b></b><b></b><i></i><i></i><i></i><i></i></div></div>
<div id="tip66"></div>
<div id="modes66"><button id="lock66">等比</button><button id="free66">自由</button><button id="square66">1:1</button><button id="full66">全图</button><button id="reset66">重置</button></div>
<label id="factor66">缩放<input type="range" id="scale66" min="1" max="1000"><output id="percent66"></output></label>
</div>
<canvas id="crop65" hidden></canvas><p id="size65"></p>
<div id="inputs65">
<div id="routes66"><button id="web66">内置浏览器</button><button id="api66">API</button><button id="file66">导入结果</button></div>
<button id="launch69">网页编辑　·　以图找图　↗</button><div class="pairs66" id="siteRow68"><label>网站<select id="site68"><option value="remove">remove.bg</option><option value="canva">可画中国</option></select></label><label><input type="checkbox" checked id="auto68">自动填入</label></div>
<div class="pairs66">
<label>长边<select id="tier65"><option value="0">自动</option><option>1024</option><option>2048</option><option>4096</option></select></label>
<label>起始留白<select id="pad65"><option value=".08">8%</option><option value=".18">18%</option><option value="0">0%</option></select></label></div>
<label><input type="checkbox" id="cap65">限制在本机人物选区内</label>
</div>
<div id="info65" role="status"></div>
<div id="sendBox65"><button id="export66" hidden>保存当前裁片 JPG</button><p id="note66"></p><button id="send65" class="primary"></button>
<div id="pending66" hidden><button id="stop66">结束网页</button><button id="resume66">展开网页</button></div>
<input id="import66" type="file" accept="image/png,image/webp" hidden></div>
<div id="result65" hidden>
<div id="tune68"><label>羽化<input id="feather68" type="range" min="0" max="100" value="0"><output></output></label>
<label>去灰边<input id="black68" type="range" min="0" max="120" value="0"><output></output></label>
<label>半透明<input id="gamma68" type="range" min="0.4" max="2.5" step=".05" value="1"><output></output></label></div>
<button class="primary" id="new65">新建人物蒙版图层</button>
<button id="replace65">替换当前蒙版</button><button id="png65">导出透明 PNG</button><button id="again66">返回裁切</button></div>
`);
body32.append(panel65);
let job65=null,seq65=0;
function stop65(){
 const j=job65;job65=null;
 if(j){try{window.Cutout65?.cancel(j.id)}catch{}j.reject(Error('已取消'))}
}
window.return65=(id,code,count)=>{
 const j=job65;if(!j||j.id!==id)return;
 job65=null;
 if(code!==200){
  j.reject(Error(({401:'API Key 无效',402:'可用额度不足',403:'服务拒绝访问',429:'请求过多，请稍后再试',400:'未识别到人物或图片不符合要求',413:'裁片过大，请降低分辨率','-1':j.web?'网页已结束':'已取消，未上传','-4':'导入透明结果','-3':'浏览器未能启动，请导入透明结果','-2':'网络失败或超时，请先核对额度再决定是否重试'})[code]||('服务返回异常 '+code)));return
 }
 try{
  const pieces=[];
  if(count<1||count>33554432)throw Error('结果大小异常');
  for(let k=0;k<count;k+=98304){
   const s=atob(Cutout65.take(id,k));if(!s.length)throw Error('结果读取中断');
   const bytes=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i);
   pieces.push(bytes)
  }
  const type=pieces[0][0]===137?'image/png':pieces[0][0]===255?'image/jpeg':'image/webp';
  const blob=new Blob(pieces,{type});if(blob.size!==count)throw Error('结果不完整');
  if(j.web){
    const url=URL.createObjectURL(blob);
    try{
     const item=aiCanvas66.normalizeWebContentDragPayload({kind:'image',url,dragId:'cutout-'+id,mimeType:type,transferSource:'download'});
     if(!item||!aiCanvas66.claimWebContentDrop(item))throw Error('忽略重复网页结果')
    }finally{URL.revokeObjectURL(url)}
  }
   j.resolve(blob)
 }catch(e){j.reject(e)}finally{Cutout65.cancel(id)}
};
async function request65(photo,valid,web=false){
 if(!window.Cutout65)throw Error('本机未连接安卓抠图服务');
 if(photo.size>22000000)throw Error('裁片过大，请降低分辨率');
 if(job65)throw Error('上次任务尚未结束');
 const id=++seq65;
 if(!Cutout65.begin(id,photo.size))throw Error('上次任务正在结束，稍后再试');
 try{
  for(let k=0;k<photo.size;k+=98304){
   const u=new Uint8Array(await photo.slice(k,k+98304).arrayBuffer());
   if(!valid())throw Error('已切换照片');
   let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));
   if(!Cutout65.part(id,btoa(s)))throw Error('裁片读取失败')
  }
  if(!valid())throw Error('照片已改变');
  return await new Promise((resolve,reject)=>{
   job65={id,resolve,reject,web};
   if(!(web?Cutout65.panel(id,"OPEN_INTERNAL_WEBVIEW_PANEL"):Cutout65.ask(id)))reject(Error('无法启动确认窗口'))
  })
 }catch(e){if(job65?.id===id)job65=null;Cutout65.cancel(id);throw e}
}
const back65=window.back31;
window.back31=()=>{if(panel65.open){panel65.close();return true}if(blurBox65.open){blurBox65.close();return true}return back65()};
window.mode66=v=>aiCanvas66.setWebPreviewDisplayMode(v);
