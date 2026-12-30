 const cloudEntry65=button36('人物抠图 · 可画 / remove.bg',()=>{
  if(!valid()||waiting||tab!==0||panel65.open||job65)return;
  if(selection!==0){selection=0;fine=true;local40=lastEdge=cached40=mat40=null;draw()}
  const selected=gray.slice(),individual=activeOwner(),inputLayer=selected28,inputMask=maskFor29(current28());
  const ok=()=>valid()&&panel65.open&&cloudEntry65.isConnected;
  let roi,dims,output=null,working=false,route='web',editor;
  const status=$('info65'),crop=$('crop65'),ctx=ctx2(crop);
  const modes=['web','api','file'];
  const cropCache=new Map();
  const auto=()=>{
   const p=+$('pad65').value;
   if(!cropCache.has(p))cropCache.set(p,bounds65(selected,w,h,W,H,p));
   return cropCache.get(p)
  };
  function redraw(v){
   roi=v;dims=dimensions65(roi,+$('tier65').value);
   if(!working)status.textContent='';
   $('size65').textContent=(individual?'人物 '+(owner+1):'全部人物')+' · '+roi[2]+' × '+roi[3]+' → '+dims.join(' × ');
  }
  function preview(){
   const k=Math.min(1,720/Math.max(...dims));
   crop.width=Math.max(1,Math.round(dims[0]*k));crop.height=Math.max(1,Math.round(dims[1]*k));
   ctx.drawImage(source,...roi,0,0,crop.width,crop.height)
  }
  function mode(v){
   route=v;$('siteRow68').hidden=v!=='web';
   const provider=$('site68').value==='canva'?'可画中国':'remove.bg';
   $('export66').hidden=v!=='file';
   for(const k of modes)$(k+'66').setAttribute('aria-pressed',String(k===v));
   $('send65').textContent={web:'打开 '+provider+($('auto68').checked?' · 确认后自动填入':' · 手动上传'),api:'继续 · API 上传',file:'选择透明 PNG 或 WebP'}[v];
   $('note66').textContent={web:'仅确认后发送裁片。'+(provider==='可画中国'?'登录后选择 AI 抠图并下载透明 PNG。':'如跳转到可画，可直接在该页上传。')+' 若未自动填入，点网页上传按钮。',api:'仅将框内裁片发送到 remove.bg。请确认有权上传，高清可能消耗 1 个额度。密钥仅本次使用。',file:'仅在本机读取。请选择与当前裁片等比例、未裁去透明边缘的结果。'}[v];
   status.textContent=''
  }
  function block(v){
   working=v;editor.lock(v);fields68.forEach(el=>el.disabled=v);
   for(const k of ['site68','auto68','send65','pad65','tier65','cap65','new65','replace65','png65','again66','export66','web66','api66','file66'])$(k).disabled=v;
   $('pending66').hidden=!v||route!=='web';$('send65').hidden=!$('pending66').hidden
  }
  function resultView(active){
   $('result65').hidden=crop.hidden=!active;$('edit66').hidden=$('inputs65').hidden=$('sendBox65').hidden=active
  }
  resultView(false);
  $('cap65').checked=individual;$('replace65').hidden=!inputLayer||!!current28()?.onlyAsset36&&current28().onlyAsset36!==key;
  $('pad65').value='.08';
  editor=cropper66(source,W,H,auto(),redraw);
  $('pad65').onchange=()=>editor.reset(auto());
  $('tier65').onchange=()=>redraw(roi);
  for(const k of modes)$(k+'66').onclick=()=>mode(k);
  $('close65').onclick=()=>panel65.close();
  $('resume66').onclick=()=>{if(job65?.web)Cutout65.panel(job65.id,'SYNC_INTERNAL_WEBVIEW_PANEL')};
  $('stop66').onclick=()=>{if(job65?.web)stop65()};
  $('again66').onclick=()=>{output=null;resultView(false);mode(route)};
  let update68=0,raw68=null;
  const fields68=['feather68','black68','gamma68'].map(k=>$(k));
  function adjust68(){
   if(!output||!raw68)return;
   const [feather,black,gamma]=fields68.map(el=>+el.value);
   fields68.forEach((el,i)=>el.nextElementSibling.textContent=el.value+[' px','','×'][i]);
   output={...output,effects30:{...defaults30,feather,black,gamma}};
   cancelAnimationFrame(update68);
   update68=requestAnimationFrame(()=>{
    if(!ok()||!output||!raw68)return;
    const w=crop.width,h=crop.height,rx=Math.round(feather*w/roi[2]),ry=Math.round(feather*h/roi[3]);
    let alpha=raw68.a;
    if(rx||ry)for(let k=0;k<3;k++){alpha=boxPass30(alpha,w,h,rx,true);alpha=boxPass30(alpha,w,h,ry,false)}
    const pixels=raw68.d;
    for(let i=0,j=3;i<alpha.length;i++,j+=4)pixels.data[j]=Math.round(255*clamp((alpha[i]-black)/(255-black))**(1/gamma));
    ctx.putImageData(pixels,0,0)
   })
  }
  panel65.onclose=()=>{
   cancelAnimationFrame(update68);raw68=null;
   fields68.forEach(el=>el.oninput=null);$('site68').onchange=$('auto68').onchange=null;
   if(!job65?.live72)stop65();editor.destroy();crop.width=crop.height=1;output=null;
   for(const k of ['send65','new65','replace65','png65','close65','resume66','stop66','again66','export66','web66','api66','file66'])$(k).onclick=null;
   $('pad65').onchange=$('tier65').onchange=$('import66').onchange=panel65.onclose=null
  };
  $('export66').onclick=async()=>{
   if(!ok()||working||route!=='file')return;
   block(true);const c=canvas(...dims);
   try{
    ctx2(c).drawImage(source,...roi,0,0,...dims);
    const jpg=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',.96));
    if(!ok())return;
    if(!jpg||await download(jpg,'LUT-Crop-'+roi.join('-')+'.jpg')===false)throw Error('无法导出裁片');
    status.textContent='已生成裁片。请保留当前裁切位置，处理后从下方选择透明图。'
   }catch(e){if(ok())status.textContent=e.message}finally{c.width=1;if(ok())block(false)}
  };
  $('launch69').onclick=()=>{if(!working&&ok()){const original=roi.slice();editor.destroy();openNode69(original,true,()=>{editor=cropper66(source,W,H,original,redraw)})}};
  $('send65').onclick=()=>{
   if(!ok()||!roi||working)return;
   if(route==='file'){$('import66').value='';$('import66').click();return}
   if(route==='web')window.Cutout65?.webOptions68?.($('site68').value==='canva',$('auto68').checked);
   run66(null)
  };
  $('import66').onchange=()=>{const f=$('import66').files[0];if(f&&ok()&&!working)run66(f)};
  async function run66(file){
   block(true);status.textContent='正在本机生成裁片…';
   const tile=canvas(1,1);let result;
   try{
    const c=ctx2(tile);let data=file;
    if(!file){
     tile.width=dims[0];tile.height=dims[1];c.drawImage(source,...roi,0,0,...dims);
     const blob=await new Promise(resolve=>tile.toBlob(resolve,'image/jpeg',.96));
     tile.width=1;
     if(!ok())return;
     if(!blob||blob.type!=='image/jpeg')throw Error('裁片编码失败，请调低最长边');
     status.textContent=route==='web'?'浏览器标签已保留，展开后可读取透明结果。':'请在系统弹窗中确认。提交后等待云端处理，请勿重复提交。';
     data=await request65(blob,ok,route==='web');if(!ok())return;
    }else if(file.size>33554432||!['image/webp','image/png'].includes(file.type))throw Error('请选择 32 MiB 内的透明 PNG 或 WebP');
    preview();
    status.textContent='正在检查透明度和回贴坐标…';
    result=await createImageBitmap(data);if(!ok())return;
    const rw=result.width,rh=result.height;
    if(!rw||!rh||Math.max(rw,rh)>4096||Math.abs(rw*dims[1]-rh*dims[0])>2*Math.max(...dims))throw Error('返回尺寸与上传范围不符，已阻止错位回贴');
    const a=new Uint8Array(rw*rh);tile.width=rw;tile.height=128;
    let sum=0;
    for(let y=0;y<rh;y+=128){
     const n=Math.min(128,rh-y);c.clearRect(0,0,rw,n);c.drawImage(result,0,y,rw,n,0,0,rw,n);
     const d=c.getImageData(0,0,rw,n).data;
     for(let j=0,p=rw*y;j<rw*n;j++,p++){a[p]=d[4*j+3];sum+=a[p]}
     if(y%512===0){await tick38();if(!ok())return}
    }
    if(!sum||sum===a.length*255)throw Error('没有可用的透明边界，未改动原工程');
    if($('cap65').checked){
     sum=0;
     for(let j=0,i=0;j<rh;j++){
      const row=Math.min(h-1,Math.floor((roi[1]+(j+.5)*roi[3]/rh)*h/H))*w;
      for(let x=0;x<rw;x++,i++){
       const v=selected[row+Math.min(w-1,Math.floor((roi[0]+(x+.5)*roi[2]/rw)*w/W))];
       a[i]=Math.round(a[i]*Math.min(1,v/128));sum+=a[i]
      }
     }
     if(!sum)throw Error('结果与本机蒙版没有交集')
    }
    const packed=pack65(a);
    const img={rle65:1,w:rw,h:rh,roi41:roi.slice(),gray:packed};
    output={...newMask29(0),import30:img};
    // Use the source photo for color. Preview the returned matte on a checkerboard.
    const d=ctx.getImageData(0,0,crop.width,crop.height);
    for(let y=0,i=3;y<crop.height;y++)for(let x=0;x<crop.width;x++,i+=4)d.data[i]=a[Math.floor(y*rh/crop.height)*rw+Math.floor(x*rw/crop.width)];
    const small=new Uint8Array(d.width*d.height);
    for(let i=0;i<small.length;i++)small[i]=d.data[i*4+3];
    raw68={a:small,d};
    fields68.forEach((el,i)=>{el.value=[0,0,1][i];el.oninput=adjust68});
    ctx.putImageData(d,0,0);resultView(true);adjust68();panel65.scrollTop=0;
    status.textContent='返回 '+rw+' × '+rh+' · 按原片位置回贴。新建后可重新绘制、反相、羽化或继续选区。'
   }catch(e){if(ok()){if(e.message==="导入透明结果")mode("file");status.textContent=e.message||"云抠图未完成"}}
   finally{tile.width=1;result?.close?.();if(ok())block(false)}
  };
  function applyCloud(replace){
   if(!ok()||!output||busy||working)return;
   if(!replace&&stack28?.length>=128){status.textContent='图层已满';return}
   if(replace&&(inputLayer!==selected28||maskFor29(current28())!==inputMask)){status.textContent='图层已改变，请重新打开';return}
   let size=output.import30.gray.length;
   for(const l of stack28||[])for(const m of Object.values(l.masks29||{}))if(!replace||m!==inputMask)size+=(m.import30?.gray?.length||0)+(m.import30?.detail45?.lock50?.gray?.length||0);
   if(size>15728640){status.textContent='超过工程蒙版预算，请先导出透明 PNG，或使用较低分辨率。';return}
   if(replace&&inputMask&&!confirm('替换已有蒙版及笔迹？可撤销。'))return;
   const m=output;panel65.close();ai36.close();cancel31();
   if(replace)maskChange29(()=>m);
   else{
    if(maskTarget29)leaveMask29();
    mutate28(()=>{const l=blank28('adjustment');l.name='云抠图 · '+(individual?'人物 '+(owner+1):'全部人物');l.onlyAsset36=key;l.masks29={[key]:m};stack28.push(l);load28(l)})
   }
   begin43();toast('已按原图位置创建可编辑蒙版')
  }
  $('new65').onclick=()=>applyCloud(false);$('replace65').onclick=()=>applyCloud(true);
  $('png65').onclick=async()=>{
   if(!ok()||!output||working)return;
   block(true);
   try{if(await cutout46(output,source,ok,status)&&ok())status.textContent='已导出原图尺寸透明 PNG'}
   catch(e){if(ok())status.textContent=e.message}finally{if(ok())block(false)}
  };
  try{$('site68').value=localStorage.getItem('site68')==='canva'?'canva':'remove'}catch{}
  $('site68').onchange=()=>{try{localStorage.setItem('site68',$('site68').value)}catch{}mode('web')};
  $('auto68').onchange=()=>mode('web');
  block(false);mode('web');panel65.showModal();panel65.scrollTop=0;if(!auto())status.textContent='未找到可靠范围，已选全图，请手动调整。'
 });
 $('cloudEntry65')?.remove();cloudEntry65.id='cloudEntry65';$('groups38').append(cloudEntry65);
