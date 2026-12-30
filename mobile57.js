// Only the local Android host can run the two native tasks. One outstanding
// ticket per photo; closing the editor cancels computation and ignores late data.
let task57=null,serial57=0;
function quality57(){return localStorage.getItem('quality57')==='fast'?'fast':'detail'}
function cancel57(){
 const p=task57;if(!p)return;
 task57=null;clearTimeout(p.timer);
 try{window.LutVision.cancel(p.seq)}catch{}
 p.reject(Error('已停止'))
}
window.lutResult57=(seq,code,ms,payload)=>{
 const p=task57;if(!p||p.seq!==seq)return;
 clearTimeout(p.timer);task57=null;
 if(code)return p.reject(Error(['','设备推理不可用','模型校验失败','可用内存不足'][code]||'推理失败'));
 try{
  const bytes=atob(payload);if(bytes.length!==p.n)throw Error('模型输出尺寸异常');
  const data=new Uint8Array(p.n);
  for(let i=0;i<data.length;i++)data[i]=bytes.charCodeAt(i);
  p.resolve({data,ms});
 }catch(e){p.reject(e)}
};
function native57(id,w,h,input){
 if(!window.LutVision)return Promise.reject(Error('未连接安卓推理引擎'));
 if(task57)return Promise.reject(Error('引擎正在分析'));
 const seq=++serial57,n=id===2?0:id===1?w*h:49152;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{if(task57?.seq===seq)cancel57()},90000);
  task57={seq,n,resolve,reject,timer};
  try{
   const ok=window.LutVision.start(seq,id,w,h,input);
   if(!ok)throw Error('引擎未就绪');
  }catch(e){clearTimeout(timer);task57=null;reject(e)}
 })
}
function rgb57(source,w,h){
 const c=canvas(w,h),g=ctx2(c);
 g.imageSmoothingQuality='high';g.drawImage(source,0,0,w,h);
 const a=g.getImageData(0,0,w,h).data,b=new Uint8Array(w*h*3);
 c.width=1;
 for(let i=0,j=0;i<a.length;i+=4){b[j++]=a[i];b[j++]=a[i+1];b[j++]=a[i+2]}
 const parts=[];for(let j=0;j<b.length;j+=8192)parts.push(String.fromCharCode(...b.subarray(j,j+8192)));
 return btoa(parts.join(''))
}
function resample57(input,sw,sh,w,h){
 const output=new Uint8Array(w*h);
 for(let y=0,i=0;y<h;y++){
  const v=clamp((y+.5)*sh/h-.5,0,sh-1),top=Math.floor(v),b=Math.min(top+1,sh-1)*sw,t=top*sw,dy=v-top;
  for(let x=0;x<w;x++,i++){
   const u=clamp((x+.5)*sw/w-.5,0,sw-1),l=Math.floor(u),r=Math.min(l+1,sw-1),dx=u-l;
   output[i]=Math.round(mix(mix(input[t+l],input[t+r],dx),mix(input[b+l],input[b+r],dx),dy))
  }
 }
 return output
}
// Pseudo-normals derived from relative near scores, not metric 3D normals.
// Do not extrapolate across a large depth discontinuity.
function geometry57(z,w,h){
 const depth=new Uint8ClampedArray(z.length*4),normal=new Uint8ClampedArray(z.length*4);
 const r=Math.max(1,Math.round(Math.max(w,h)/300));
 for(let i=0,j=0;i<z.length;i++,j+=4){
  depth[j]=depth[j+1]=depth[j+2]=z[i];depth[j+3]=255;
  if(i%w<r||i%w>=w-r||i<r*w||i>=w*(h-r))continue;
  const a=z[i+r]-z[i-r],b=z[i+r*w]-z[i-r*w];
  if(Math.max(Math.abs(a),Math.abs(b))>45)continue;
  const scale=127/Math.hypot(a,b,16);
  normal[j]=128-a*scale;normal[j+1]=128-b*scale;normal[j+2]=128+16*scale;normal[j+3]=255
 }
 return {depth,normal}
}
async function compute57(source,W,H,w,h,valid,note,stats){
 const out={fail:[],maps:{},calls:[],w,h};
 const run=async(id,u,v,name)=>{
  note.textContent='本机精细分析 · '+name;await tick38();
  if(!valid())return;
  try{
   const q=await native57(id,u,v,rgb57(source,u,v));
   if(!valid())return;
   stats.calls++;stats.ms+=q.ms;stats.rows[name]=(stats.rows[name]||0)+1;
   out.calls.push({name,u,v,ms:q.ms});
   return q.data;
  }catch(e){if(valid())out.fail.push(name+' · '+e.message)}
 };
 free38();
 const scene=await run(0,512,512,'场景分区');
 if(!valid())return;
 const dw=14*Math.max(4,Math.round(30*W/Math.max(W,H))),dh=14*Math.max(4,Math.round(30*H/Math.max(W,H)));
 const z=await run(1,dw,dh,'相对深度');
 if(!valid())return;
 const n=w*h;
 if(z){out.z=resample57(z,dw,dh,w,h);out.maps=geometry57(out.z,w,h)}
 if(scene){
  const raw=new Uint8Array(n*(z?4:3)),channels=['person','vegetation','object'];
  for(let k=0;k<3;k++)raw.set(resample57(scene.subarray(k*16384,(k+1)*16384),128,128,w,h),k*n);
  if(z){raw.set(out.z,n*3);channels.push('relativeNear')}
  out.evidence={width:w,height:h,channels,raw}
 }
 if(scene&&valid())await tiles58(out,source,W,H,valid,note,stats);
 return out;
}
function showChannel57(info,k,c,label){
 const text=['人物概率','植物概率','物体概率','相对深度 · 近亮远暗','估算法线 · 根据深度变化生成'];
 if(!info|| (k<3?!info.evidence:!info.z)){c.hidden=true;label.textContent='此通道暂不可用';return}
 const {w,h}=info;c.hidden=false;c.width=w;c.height=h;
 const g=ctx2(c),im=g.createImageData(w,h),data=im.data;
 if(k>=3)data.set(k===3?info.maps.depth:info.maps.normal);
 else for(let i=0,j=0;i<w*h;i++,j+=4){const v=info.evidence.raw[w*h*k+i];data[j]=data[j+1]=data[j+2]=v;data[j+3]=255}
 g.putImageData(im,0,0);label.textContent=text[k]+(k<3?' · 越亮概率越高':'')
}
