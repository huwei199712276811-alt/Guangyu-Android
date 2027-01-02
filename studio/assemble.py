from pathlib import Path
import json
root=Path(__file__).parent
def read(x):return (root/x).read_text()
import re
VERSION=re.search(r'android:versionName="([^"]+)"',read('AndroidManifest.xml')).group(1)
s=read('base.html')
def patch(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
patch('2.8.3</title>','2.8.4a · 光屿调色</title>')
patch('移动版 2.7.0 · CUBE 导入确认、全节点编辑与独立调色层','移动版 2.8.4a · 胶片冲印与多选区')
patch('</head>','<style>'+read('skin.css')+'</style></head>')
patch('const id28=()=>`layer-${Date.now()}-${++next28}`;', 'const id28=()=>uid31();')
patch('return f?JSON.stringify([f.name,f.size,f.lastModified,src.indexOf(f)]):null','return f?asset31(f):null')
patch('l.id=id28();l.name+=','l.id=id28();copyMasks31(l);l.name+=')
patch('return {width:sourceWidth25,height:sourceHeight25,defaultValue:value','return {mid31:uid31(),width:sourceWidth25,height:sourceHeight25,defaultValue:value')
patch('strokes:[...m.strokes,s.stroke]','base31:true,strokes:[...m.strokes,s.stroke]')
patch('if(s.points.length>=2000)return;', "if(s.points.length>=2000){cancelStroke29();toast('超过 2000 点，本笔取消');return}")
patch('sourceType:r.base.sourceType,sourceMeta:', 'print31:r.base.print31,sourceType:r.base.sourceType,sourceMeta:')
patch('lut:{...l,data:new Float32Array(l.data)}','lut:{...l,print31:l.print31||(!useBase&&stack28?.find(x=>x.base?.print31)?.base.print31)||undefined,data:new Float32Array(l.data)}')
patch('const work=spatialWorking29;a=await decode(p.s);','const work=spatialWorking29.map(q=>({...q,frozen31:maskFor29(stack28.find(l=>l.id===q.id))||null}));a=await decode(p.s);')
patch('m=maskFor29(l);let extra=draft','m=draft?maskFor29(l):q.frozen31;let extra=draft')
patch("layers=stack28.map(copy28),selected=selected28","layers=stack28.map(({masks29,...l})=>copy28(l)),selected=selected28")
patch("function requestCompile(){compileDirty=true;", "function requestCompile(){compileDirty=true;if(!window.init31)return;")
patch("ready:readyRev28});paint28();","ready:readyRev28});paint28();window.init31=true;requestCompile();")
patch("maskChange29(()=>({...newMask29(0),import30:image}))","maskChange29(m=>({...newMask29(0),nodes31:m?.nodes31,import30:image}))")
patch("导入灰度蒙版将替换当前蒙版笔触，继续？","导入灰度图将重置画笔底层和整体效果，保留几何选区。最长边缩至 1024 像素并拉伸匹配。继续？")
patch("return {n,lo,hi,data,name:fileName,oneD,sourceType,sourceMeta:", "return {n,lo,hi,data,name:fileName,oneD,sourceType,derived31:comments.some(c=>c.includes('github.com/andreavolpato/spektrafilm')),sourceMeta:")
patch("print31:r.base.print31,sourceType:", "print31:r.base.print31,derived31:r.base.derived31,sourceType:")
patch("lut:{...l,print31:", "lut:{...l,derived31:l.derived31||(!useBase&&stack28?.some(x=>x.base?.derived31))||undefined,print31:")
js=read('studio.js').replace('__NOTICE__',json.dumps(read('assets/CHANGELOG.txt')+'\n'+read('assets/GPL-3.0.txt')+'\n'+read('assets/SPEKTRAFILM_LICENSE.txt'))).replace('__BANK__',read('bank.json'))
patch("layers=stack28.map(({masks29,...l})=>copy28(l)),selected=selected28","layers=stack28.map(({masks29,...l})=>copy28(l.id===window.peekLayer72?{...l,visible:!l.visible}:l)),selected=selected28")
patch("'调整图层 '+(stack28.length+1)","'调整图层 '+((stack28?.length||0)+1)")
patch('window.layerState28=()',js+'\n'+read('masks.js')+'\nwindow.layerState28=()')

import base64
patch("2.8.4a",VERSION)
patch("mode='ab',preview=null","mode='b',preview=null")
patch('</head>','<style>'+read('canvas32.css')+'</style></head>')
patch('window.layerState28=()',read('canvas32.js').replace('__APP_VERSION__',VERSION).replace('__SAMPLE__',base64.b64encode((root/'sample.jpg').read_bytes()).decode())+'\nwindow.layerState28=()')
a=s.index('load.onclick=()=>{if(busy)return;src=r.src;')
b=s.index(';let dup=',a)
s=s[:a]+"load.onclick=()=>{if(busy)return;try{applyRecord(r)}catch(e){err(e)}}"+s[b:]

patch('</head>','<style>'+read('photos.css')+'</style></head>')
patch('window.layerState28=()',read('raw68.js').replace('__RAW_WORKER68__',json.dumps(read('rawWorker68.js')).replace('</','<\\/'))+read('photos.js')+'\nwindow.layerState28=()')
patch("sourceBitmap25=a;targetBitmap25=", "sourceBitmap25=a;window.loadedPhoto33=pairs[active].s;targetBitmap25=")
patch("sourceBitmap25=targetBitmap25=null;sourceWidth25=", "sourceBitmap25=targetBitmap25=null;window.loadedPhoto33=null;sourceWidth25=")
patch('JPEG 会以白色合成透明区域。','JPG 以所选底色合成透明区域。PNG 和 WebP 保留透明度。')
patch('按解码后原始宽高生成，无预览尺寸缩放。','从原片渲染，可按需缩小。')

patch("mode=preview?'lb':'ab';updateMode()", "mode='b';updateMode()")
patch('</head>','<style>'+read('focus.css')+'</style></head>')
patch('window.layerState28=()',read('focus.js')+'\nwindow.layerState28=()')

patch("$('zoomFit25').onclick=()=>zoomTo25(view25.fit);", """$('zoomFit25').onclick=()=>zoomTo25(view25.fit);
window.cover34=()=>{
 if(!sourceWidth25||!sourceHeight25)return;
 const r=stageRect25();view25.panX=view25.panY=0;
 zoomTo25(Math.max(r.width/sourceWidth25,r.height/sourceHeight25));
};""")


patch("l.name=base.name;l.type='cube'", "delete l.look35;l.name=base.name;l.type='cube'")
patch('</head>','<style>'+read('studio35.css')+'</style></head>')
patch('window.layerState28=()',read('studio35.js')+'\nwindow.layerState28=()')
a=s.index('function parseCube27(')
b=s.index('function evalLutSafe27',a)
s=s[:a]+read('parser36.js')+s[b:]
patch('const text=await f.text(),l=parseCube27(text,f.name);','const l=await readSource36(f);')
patch('const l=pendingCube27,auto=', 'const l=pendingCube27,original36=raw36.get(l),auto=')
patch('if(busy)finishJob();syncLayerUI27();renderExactControls27();updateExactList27();renderShaper27()','if(original36&&base===l)await window.commitCube36(l,original36,ref);if(busy)finishJob();syncLayerUI27();renderExactControls27();updateExactList27();renderShaper27()')
patch("['3D 节点数',(l.n**3).toLocaleString()]", "['3D 节点数',(m.threeDSize**3).toLocaleString()]")
patch("l.lo.map(v=>v.toPrecision(5))", "(l.oneD||l).lo.map(String)")
patch("l.hi.map(v=>v.toPrecision(5))", "(l.oneD||l).hi.map(String)")
patch('文件已读取并完成结构校验；确认后才会替换当前工作 LUT。','确认后自动存入滤镜库。相同文件仅保存一次。')
patch('确认导入并解析','导入并保存')
patch("delete l.look35;l.name=base.name;l.type='cube'", "l.look35=base.sourceMeta?.library36;l.name=base.name;l.type='cube'")
patch("q.name=base.name;q.type='cube'", "q.look35=base.sourceMeta?.library36;q.name=base.name;q.type='cube'")
patch("const spatial29=()=>!!stack28?.some(activeMask29);","const spatial29=()=>!!stack28?.some(l=>l.onlyAsset36||activeMask29(l));")
patch('m=draft?maskFor29(l):q.frozen31;let extra=draft','m=draft?maskFor29(l):q.frozen31;if(l?.onlyAsset36&&(l.onlyAsset36!==(t.asset36||maskKey29())||!m))return {...q,opacity:0,mask:null};let extra=draft')
patch('l.visible&&l.opacity>0&&Object.entries(l.masks29||{}).some','l.visible&&l.opacity>0&&(l.onlyAsset36||Object.entries(l.masks29||{}).some')
patch('m.nodes31?.some(n=>n.on))))||[]','m.nodes31?.some(n=>n.on)))))||[]')
patch('const spatial=work.some(l=>l.frozen31','const spatial=stack28?.some(l=>l.onlyAsset36)||work.some(l=>l.frozen31')
patch('source35:a},false','source35:a,asset36:id},false')
patch("['cube','导入 CUBE',()=>$('homeCube').click()]", "['cube','CUBE 原始参数',()=>inspectCurrent36()],['cube','导入 CUBE',()=>$('homeCube').click()]")
patch('</head>','<style>'+read('upgrade36.css')+'</style></head>')
patch('window.layerState28=()',read('cube36.js')+'\n'+read('recovery38.js')+'\n'+read('detail39.js')+'\n'+read('portrait38.js')+'\n'+read('people36.js').replace(' function add(repair){',read('cloudUI65.js')+'\n function add(repair){')+'\nwindow.layerState28=()')

patch('window.layerState28=()',read('texture37.js')+'\n'+read('lab37.js').replace('__STOCKS__',read('darkroom/stocks.json')).replace('__WORKER37__',json.dumps(read('labworker.js'))).replace('__GRADES__',json.dumps(json.loads(read('darkroom/resources_product/paper_grades.json'))['grades']))+'\n'+read('glass37.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('glass37.css')+'\n'+read('portrait38.css')+'</style></head>')
s=s.replace('空间蒙版无法写入全局 CUBE', '空间蒙版、颗粒、光晕等局部效果无法写入全局 CUBE').replace('工程存在空间蒙版，', '工程存在空间蒙版或暗房质感效果，').replace('空间蒙版不能写入标准 CUBE','空间蒙版或暗房质感不能写入标准 CUBE').replace('空间蒙版预览失败','空间效果预览失败').replace('CPU 空间蒙版','CPU 空间效果').replace('空间蒙版已启用','空间效果已启用')
patch('l=>l.onlyAsset36||activeMask29(l)','l=>l.onlyAsset36||hasFx37(l)||activeMask29(l)')
patch('l.onlyAsset36||Object.entries(l.masks29','l.onlyAsset36||hasFx37(l)||Object.entries(l.masks29')
patch('compositePixels29(d,prepared29(spatialWorking29,data.width,data.height,t))','frame37(d,spatialWorking29,data.width,data.height,t,true)')
patch('const spatial=stack28?.some(l=>l.onlyAsset36)||work.some','const pad=pad37(work,sx,sy,a)+portraitPad38(work,w,h,id);const spatial=!!pad||stack28?.some(l=>l.onlyAsset36)||work.some')
a=s.index('  c=canvas(box.w,box.h);tile=canvas(',s.index('async function outputFrame35'))
b=s.index('  const x=ctx2(c)',a)
s=s[:a]+'  c=canvas(box.w,box.h);tile=canvas(512+2*pad,512+2*pad);\n'+s[b:]
a=s.index('    tx.clearRect(0,0,tw,th);',s.index('async function outputFrame35'))
b=s.index('\n   }',a)
s=s[:a]+'''    const dx=Math.max(0,i-pad),dy=Math.max(0,y-pad),rw=Math.min(w,i+tw+pad)-dx,rh=Math.min(h,y+th+pad)-dy;
    tx.clearRect(0,0,rw,rh);
    if(sx===1&&sy===1)tx.drawImage(a,dx,dy,rw,rh,0,0,rw,rh);
    else tx.drawImage(a,-dx,-dy,w,h);
    const d=tx.getImageData(0,0,rw,rh);
    if(spatial)frame37(d.data,work,rw,rh,{sx,sy,tx:-dx,ty:-dy,source35:a,asset36:id},false);
    else applyPixels(cfg.lut,d.data);
    tx.putImageData(d,0,0);x.drawImage(tile,i-dx,y-dy,tw,th,i,y,tw,th)'''+s[b:]

patch('window.layerState28=()',read('matte40.js')+'\n'+read('desk40.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('desk40.css')+'</style></head>')
patch('Math.max(a.w,a.h)>1024||typeof a.gray','Math.max(a.w,a.h)>2560||a.w*a.h>4000000||typeof a.gray')
patch('d.data.set([v,v,v,255],i*4)','d.data[4*i]=d.data[4*i+1]=d.data[4*i+2]=v;d.data[4*i+3]=255')
patch('function renderViewportHQ25(){','function renderViewportHQ25(live40=false){')
patch('requestAnimationFrame(renderViewportHQ25)','requestAnimationFrame(()=>renderViewportHQ25(false))')
patch('Math.sqrt(3200000/(w*h))','Math.sqrt((live40&&window.maskSpatial29?.()?650000:3200000)/(w*h))')
patch("showPreviewMode25();renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,160);scheduleViewportHQ25(90)","if(pointerMap25.size||!picture25.clientHeight)showPreviewMode25();else{clearTimeout(viewportTimer25);cancelAnimationFrame(viewportRAF25);viewportRAF25=requestAnimationFrame(()=>renderViewportHQ25(dragActive))}renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,190);window.schedule40?.()")
patch('clampView25();scheduleViewportHQ25(70);','clampView25();scheduleViewportHQ25(0);')

patch("$('picture').addEventListener('pointerdown',e=>{if(!pickMode23","$('picture').addEventListener('sample40',e=>{if(!pickMode23")
patch("if(!sourceBitmap25||pickMode23||e.target.closest","if(!sourceBitmap25||e.target.closest")
patch("!g.moved&&!g.suppressTap){const p=","!g.moved&&!g.suppressTap){if(pickMode23){picture25.dispatchEvent(new MouseEvent('sample40',{clientX:ended.x,clientY:ended.y}));scheduleViewportHQ25(0);return}const p=")
patch("anchor:screenToImage25(c.x,c.y)};showPreviewMode25()","anchor:screenToImage25(c.x,c.y)};if(viewportHQ25||window.maskSpatial29?.())showPreviewMode25()")

patch('window.layerState28=()',read('select42.js')+'\n'+read('skin41.js')+'\nwindow.layerState28=()')
patch('x.drawImage(src,t.tx,t.ty,m.width*t.sx,m.height*t.sy)','const [rx,ry,rw,rh]=m.import30.roi41||[0,0,m.width,m.height];x.drawImage(src,t.tx+rx*t.sx,t.ty+ry*t.sy,rw*t.sx,rh*t.sy)')
patch("const a=m.import30;if(!Number.isInteger(a.w)","const a=m.import30;if(a.roi41!==undefined){const z=a.roi41;if(!Array.isArray(z)||z.length!==4||!z.every(Number.isSafeInteger)||z[0]<0||z[1]<0||z[2]<=0||z[3]<=0||z[0]+z[2]>m.width||z[1]+z[3]>m.height)throw Error('无效的人脸区域')}if(!Number.isInteger(a.w)")
patch('window.layerState28=()',read('brush43.js')+'\n'+read('panel43.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('brush43.css')+'</style></head>')
patch("window.maskQuick29=()=>{showPreviewMode25();scheduleViewportHQ25(180)}","window.maskQuick29=()=>{if(window.maskDebug29?.().target&&sourceBitmap25){renderViewportHQ25(true)}else{showPreviewMode25();scheduleViewportHQ25(110)}}")
patch("frame37(d,spatialWorking29,data.width,data.height,t,true);const m=", "if(!maskTarget29||maskView29!=='mask')frame37(d,spatialWorking29,data.width,data.height,t,true);const m=")
patch('window.layerState28=()',read('correct44.js')+'\n'+read('review44.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('review44.css')+'</style></head>')
patch('window.layerState28=()',read('matte45.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('matte45.css')+'</style></head>')
call45='x.drawImage(src,t.tx+rx*t.sx,t.ty+ry*t.sy,rw*t.sx,rh*t.sy)'
patch(call45,'if(m.import30.detail45)drawNative45(x,src,m,w,h,t);else '+call45)
patch("const a=m.import30;if(a.roi41!==undefined)", "const a=m.import30;validate45(a);if(a.roi41!==undefined)")
patch('window.layerState28=()',read('select46.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('select46.css')+'</style></head>')
patch('window.layerState28=()',read('fast46.js')+'\nwindow.layerState28=()')
patch('frame37(d,spatialWorking29,data.width,data.height,t,true);const m=', 'frame37(d,spatialWorking29,data.width,data.height,t,true);if(proof46?.data===data&&!proof46.ordinary)proof46.composite=d.slice();const m=')
patch('live40&&window.maskSpatial29?.()?650000:3200000','live40&&window.maskSpatial29?.()&&!window.previewStats46?.gpuFrames?1150000:3500000')
patch('window.viewportPointerCount30=()', 'window.viewportIsHQ46=()=>viewportHQ25;window.viewportPointerCount30=()')
patch('window.layerState28=()',read('detail47.js')+'\nwindow.layerState28=()')
patch('window.layerState28=()',read('light47.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('light47.css')+'</style></head>')
patch('viewportHQ25=true;', '''viewportHQ25=true;{
 const x=(w/2+view25.panX-sourceWidth25*view25.scale/2)*ratio,y=(h/2+view25.panY-sourceHeight25*view25.scale/2)*ratio;
 window.warnFrame47?.([x,y,x+sourceWidth25*view25.scale*ratio,y+sourceHeight25*view25.scale*ratio])
}''')
patch('function showPreviewMode25(){','function showPreviewMode25(){window.hide47?.();')
patch('function updateSplit25(){','function updateSplit25(){window.syncSplit47?.();')
patch('function copy28(l){return {...l,params:', 'function copy28(l){return {...l,...(l.repair47?{repair47:{...l.repair47}}:{}),params:')
patch('window.layerState28=()',read('precision48.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('precision48.css')+read('center56.css')+'</style></head>')
patch('window.layerState28=()',read('scene56.js')+'\n'+read('occlusion58.js')+'\n'+read('mobile57.js')+'\n'+read('evidence54.js')+'\n'+read('evidence53.js')+'\n'+read('ownership52.js')+'\n'+read('selection50.js')+'\n'+read('learn51.js')+'\n'+read('trainui51.js')+'\n'+read('visibility49.js')+'\n'+read('face49.js')+'\nwindow.layerState28=()')
patch('/*INSPECT48*/',read('inspect48.js'))
patch('window.layerState28=()',read('channels58.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('channels58.css')+'</style></head>')
patch(" applyPreviewTransform25();\n}", " applyPreviewTransform25();window.channelsFrame58?.();\n}")
patch('live40&&window.maskSpatial29?.()&&!window.previewStats46?.gpuFrames?1150000:3500000','live40?(window.maskSpatial29?.()&&!window.previewStats46?.gpuFrames?1150000:2200000):3500000')
patch('}renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,190)', '}if(!dragActive)renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,190)')
patch("anchor:screenToImage25(c.x,c.y)};if(viewportHQ25||window.maskSpatial29?.())showPreviewMode25()", "anchor:screenToImage25(c.x,c.y)};if(viewportHQ25)showPreviewMode25()")
patch('window.layerState28=()',read('mobile61.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('mobile61.css')+'</style></head>')
patch("if(gesture25?.type==='mask')window.maskGesture29?.cancel();lastTap25", "if(gesture25?.type==='mask')window.maskGesture29.pinch62();lastTap25")
patch("viewportHQ25=false;$('zoomQuality25')","window.outline62?.();viewportHQ25=false;$('zoomQuality25')")
patch('window.layerState28=()',read('studio62.js')+'\n'+read('silk62.js')+'\n'+read('resume62.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('studio62.css')+'</style></head>')
patch('checkpoint();fn();paint28();requestCompile()', 'checkpoint();const v=rev28;fn();if(v===rev28){paint28();requestCompile()}')
patch('a=rasterMask29(m,32,32,{sx:32/m.width,sy:32/m.height,tx:0,ty:0})','a=thumbMask62(m)')
patch('replaceMask29(l,{...m,base31:true,strokes:[...m.strokes,s.stroke]});','const next={...m,base31:true,strokes:[...m.strokes,s.stroke]};carry62(m,next,s.stroke);replaceMask29(l,next);')
patch("syncControls();$('fitReport').textContent=report||'尚未拟合。';paint28();requestCompile()", "syncControls();$('fitReport').textContent=report||'尚未拟合。';requestCompile()")
patch("function enable28(){if(stack28)return;", "function enable28(silent62=false){if(stack28)return;")
patch("stack28=[l];selected28=l.id;paint28()","stack28=[l];selected28=l.id;if(!silent62)paint28()")
patch("function mutate28(fn){if(busy)return;enable28();", "function mutate28(fn){if(busy)return;enable28(true);")
patch("const first=!stack28;enable28();stash28();checkpoint();","const first=!stack28;enable28(true);stash28();checkpoint();")
patch("replaceMask29(l,fn(maskFor29(l)));paint28();refreshMask29();","replaceMask29(l,fn(maskFor29(l)));paint28();")
patch("const lut=compile(l.base,p,l.ref,k);","const lut=typeof cachedGrade62==='function'?cachedGrade62(l,p,k):compile(l.base,p,l.ref,k);")
patch("const handler28=onmessage;", "const handler28=onmessage;")
patch("if(workerURL){URL.revokeObjectURL(workerURL);workerURL=null}if(cw){cw.terminate();cw=null}", "$('worker-src').textContent+='\\n'+"+json.dumps(read('worker64.js'))+";if(workerURL){URL.revokeObjectURL(workerURL);workerURL=null}if(cw){cw.terminate();cw=null}")
# Gesture compositor and mask caches use their respective closure scopes.
patch("function showPreviewMode25(){window.hide47?.();",read('motion63.js')+"\nfunction showPreviewMode25(){conceal63();frame63=null;previewSource63=sourceBitmap25;window.hide47?.();")
patch("window.layerState28=()",read('cache63.js')+'\nwindow.layerState28=()')
patch("function stageRect25(){return stage25.getBoundingClientRect()}","function stageRect25(){return rect63||stage25.getBoundingClientRect()}")
patch("moved:false};showPreviewMode25()}","moved:false};beginMotion63()}")
patch("if(viewportHQ25)showPreviewMode25()}", "beginMotion63()}")
patch("clampView25();applyPreviewTransform25();", "clampView25();queueMotion63();")
patch("gesture25=null;\n if(!cancel&&g?.type==='pan'", "gesture25=null;rect63=null;\n if(!cancel&&g?.type==='pan'")
patch("clampView25();scheduleViewportHQ25(0);","clampView25();endMotion63();")
patch("clampView25();showPreviewMode25();scheduleViewportHQ25(110);","clampView25();settle63();")
patch("showPreviewMode25();scheduleViewportHQ25(90);", """if(geometry63?.src===sourceBitmap25&&geometry63.w===r.width&&geometry63.h===r.height)return;
 geometry63={src:sourceBitmap25,w:r.width,h:r.height};settle63();""")
patch("sourceBitmap25?.close?.();targetBitmap25?.close?.();","conceal63();frame63=rect63=geometry63=proxySource63=previewSource63=null;pointerMap25.clear();gesture25=null;sourceBitmap25?.close?.();targetBitmap25?.close?.();")
patch("function renderViewportHQ25(live40=false){","function renderViewportHQ25(live40=false){\n if(pointerMap25.size&&!live40){scheduleViewportHQ25(95);return}")
patch("const afterData=makeViewportData25(sourceBitmap25,w,h,ratio);","const afterData=visiblePixels63(sourceBitmap25,w,h,ratio);")
patch("const bm=mode==='tb'&&targetBitmap25?targetBitmap25:sourceBitmap25,beforeData=makeViewportData25(bm,w,h,ratio);","if(mode!=='b'){const bm=mode==='tb'&&targetBitmap25?targetBitmap25:sourceBitmap25,raw63=visiblePixels63(bm,w,h,ratio),beforeData=mode==='lb'?new ImageData(raw63.data.slice(),raw63.width,raw63.height):raw63;")
patch("drawData($('before'),beforeData);setViewportCanvasLayout25(w,h);","drawData($('before'),beforeData)}setViewportCanvasLayout25(w,h);ready63(w,h);")
patch("if(pointerMap25.size||!picture25.clientHeight)showPreviewMode25();else{","if(pointerMap25.size||!picture25.clientHeight)scheduleViewportHQ25(95);else{")
patch("if(!dragActive)renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,190);","if(!dragActive&&!window.maskDebug29?.().target)renderSwatches();clearTimeout(metricTimer);metricTimer=setTimeout(renderMetrics,430);")
patch("if(!sourceBitmap25)return;showPreviewMode25();if(mode==='a')", "if(!sourceBitmap25)return;beforeClip25.style.display=mode==='b'?'none':'block';window.schedule40?.();if(mode==='a')")
patch("if(preview&&mode!=='b')drawData($('before'),mode==='tb'?target:mode==='lb'?baseImage():preview);","if(preview&&mode!=='b'&&!sourceBitmap25)drawData($('before'),mode==='tb'?target:mode==='lb'?baseImage():preview);")
patch("if(pickMode23)setPick23(false);refreshMask29();paint28();sizePicture();renderImage()", "if(pickMode23)setPick23(false);paint28();sizePicture();renderImage()")
patch("let raw=rasterRaw30(m,W,H,{...t,tx:t.tx+px,ty:t.ty+py},extra);",'''let raw=rasterRaw30(m,W,H,{...t,tx:t.tx+px,ty:t.ty+py},extra);
 if(!rx&&!ry&&!(f.black||f.contrast)&&(f.white??255)===255&&(f.gamma??1)===1&&raw.BYTES_PER_ELEMENT===1){
  if(!extra)processedCache30.set(m,{key,data:raw});return raw
 }
 ''')
patch("if(gesture25?.type==='mask')window.maskGesture29.pinch62();lastTap25", "if(gesture25?.type==='mask'){window.maskGesture29.pinch62();window.stopInk63?.()}lastTap25")
patch("window.layerState28=()", "window.stopInk63=()=>{cancelAnimationFrame(paintFrame29);paintFrame29=0;clear62()};window.layerState28=()")
patch("const oldCompileLatest=compileLatest;",read("layer64.js")+"\nconst oldCompileLatest=compileLatest;")
patch("data=await runWorker(cw,{job:'stack28',layers,selected,n,draft:dragActive})}catch(e){data=compileStack28", "data=await dispatch64(cw,layers,selected,n,dragActive)}catch(e){stats64.fallback++;stats64.error=e.message;data=compileStack28")
patch("function compositePixels29(d,ls){","function compositePixels29(d,ls,seed64=null,save64=null){")
patch("let r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;for(const l of ls){", "let r=seed64?seed64[p*3]:d[i]/255,g=seed64?seed64[p*3+1]:d[i+1]/255,b=seed64?seed64[p*3+2]:d[i+2]/255;for(const l of ls){")
patch("}}d[i]=Math.round(clamp(r)*255);d[i+1]=Math.round(clamp(g)*255);d[i+2]=Math.round(clamp(b)*255)}return d}", "}}if(save64){save64[p*3]=r;save64[p*3+1]=g;save64[p*3+2]=b;continue}d[i]=Math.round(clamp(r)*255);d[i+1]=Math.round(clamp(g)*255);d[i+2]=Math.round(clamp(b)*255)}return d}")
patch("function drawSpatial29(data,t){","function drawSpatial29(data,t,ordinary64=null){")
patch("if(!maskTarget29||maskView29!=='mask')frame37(d,spatialWorking29", "if((!maskTarget29||maskView29!=='mask')&&!(ordinary64&&renderCPU64(d,data,ordinary64)))frame37(d,spatialWorking29")
patch("window.layerState28=()",read('canvas66.js')+'\n'+read('crop66.js')+'\n'+read('cloud65.js')+'\nwindow.layerState28=()')
patch('</head>', '<style>'+read('fix65.css')+'</style></head>')
patch("const raw=atob(a.gray),c2=canvas(a.w,a.h)", "const raw=a.rle65?unpack65(a):atob(a.gray),c2=canvas(a.w,a.h)")
patch("=raw.charCodeAt(i);d.data[4*i]", "=a.rle65?raw[i]:raw.charCodeAt(i);d.data[4*i]")
patch("if(!Number.isInteger(a.w)||!Number.isInteger(a.h)||a.w<1||a.h<1||Math.max(a.w,a.h)>2560", "if(a.rle65){unpack65(a,true)}else if(!Number.isInteger(a.w)||!Number.isInteger(a.h)||a.w<1||a.h<1||Math.max(a.w,a.h)>2560")
patch("function renderViewportHQ25(live40=false){", "function renderViewportHQ25(live40=false){")
patch(" /   离线处理"," /   本机编辑 · 可选云抠图")
patch("if(rx||ry){const tx=t.tx+px","if(rx||ry){raw=raw.slice();const tx=t.tx+px")
patch("if(pointerMap25.size&&!live40){scheduleViewportHQ25(95);return}", "if(pointerMap25.size&&!live40){scheduleViewportHQ25(42);return}")
assert '关于光屿调色 · '+VERSION in s
patch("conceal63();frame63=rect63=", "mip69=null;ticket69++;release68();src68=null;last68='';original68.width=1;conceal63();frame63=rect63=")
patch('proxy63(frame,maskFor29(current28()),w,h,W,H);', 'proxy63(frame,maskFor29(current28()),w,h,W,H);scheduleProxy68(W,H);')
patch("try{let data;try{if(!cw)cw=worker();data=await dispatch64", "try{if(layers.some(q=>q.paste69)){await preparePastes69(layers);if(seq!==rev28)return}let data;try{if(!cw)cw=worker();data=await dispatch64")
patch('window.layerState28=()',read('warp71.js')+'\n'+read('nodes69.js')+'\n'+read('materials71.js')+'\n'+read('transform71.js')+'\n'+read('feature72.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('nodes69.css')+read('materials71.css')+read('feature72.css')+'</style></head>')
patch("const d=new Uint8ClampedArray(data.data);if((!maskTarget29", "const d=new Uint8ClampedArray(data.data);t.view69=data;if((!maskTarget29")
patch("l?.onlyAsset36&&(l.onlyAsset36!==(t.asset36||maskKey29())||!m)","l?.onlyAsset36&&(l.onlyAsset36!==(t.asset36||maskKey29())||(!m&&!l.paste69))")
assert '关于光屿调色 · 2.9.8'  not in s
patch('window.layerState28=()',read('renderer75.js')+'\n'+read('toolbar75.js')+'\nwindow.layerState28=()')
patch('</head>','<style>'+read('toolbar75.css')+'</style></head>')
patch('const spatial29=()=>!!stack28?.some(l=>l.onlyAsset36','const spatial29=()=>!!stack28?.some(l=>l.clip75||l.onlyAsset36')
patch('const spatial=!!pad||stack28?.some(l=>l.onlyAsset36)', 'const spatial=!!pad||stack28?.some(l=>l.clip75||l.onlyAsset36)')
patch('if(!m)return;checkpoint();const next={...m,base31:true,strokes:', 'if(!m)return;checkpoint();if(m.offset75){const [x,y]=m.offset75;s.stroke={...s.stroke,points:s.stroke.points.map(([a,b])=>[a-x,b-y])}}const next={...m,base31:true,strokes:')
patch('carry62(m,next,s.stroke);','if(!m.offset75&&!m.grow75)carry62(m,next,s.stroke);')
patch('const cap=Math.min(4096/Math.max(w,h),Math.sqrt((live40?(window.maskSpatial29?.()&&!window.previewStats46?.gpuFrames?1150000:2200000):3500000)', 'const start75=performance.now(),cap=Math.min(4096/Math.max(w,h),Math.sqrt((live40?(window.liveBudget75?.()||1200000):3500000)')
patch("viewportHQ25=true;{","window.cost75?.(performance.now()-start75,live40);viewportHQ25=true;{")
patch("const old=maskFor29(args[0]);replace62(...args);","const old=maskFor29(args[0]);if(old)outputs75.delete(old);replace62(...args);")
# Local coordinates may fall outside the unshifted canvas after a move.
patch('p[0]>=0&&p[1]>=0&&p[0]<m.width&&p[1]<m.height', '(m.local75===true?p.every(v=>Math.abs(v)<=200000):p[0]>=0&&p[1]>=0&&p[0]<m.width&&p[1]<m.height)')
patch('p[0]>=0&&p[0]<=m.width&&p[1]>=0&&p[1]<=m.height', '(m.local75===true?p.every(v=>Math.abs(v)<=200000):p[0]>=0&&p[0]<=m.width&&p[1]>=0&&p[1]<=m.height)')
# Scope palette conversion to CSS, never LUTs, mask pixels or shader constants.
import re
s=re.sub(r'<style\b[^>]*>.*?</style>',lambda tag:re.sub(r'#(?:b[89a-f]|c[0-9a-f])f[0-9a-f][4567][0-9a-f]', '#9cddea',tag[0],flags=re.I),s,flags=re.S|re.I)
policy346=json.loads(read('camera346.json'))
assert policy346['version']=='346.1' and len(policy346['nodes'])==180
for index,n in enumerate(policy346['nodes']):
 assert n['id']==index and (n['h_angle_deg'],n['L_norm'],n['C_norm'])==(index//15*30,index//3%5/4,index%3/2)
 assert not n['enabled'] or (n['source_pairs_count']>0 and n['measured_reference'] and n['fitted_or_initialized']=='fitted')
camera=read("camera344.js").replace("__CAMERA349__",read("camera349.js")+"\n"+read("camera350.js")+"\n"+read("camera351.js")+"\n"+read("camera352.js")).replace("__UI348__",read("camera348.js")).replace("__MODULE347__",read("jpeg347.js")+"\n"+read("session347.js")+"\n"+read("compose347.js")+"\n"+read("tools347.js")).replace("__SENSOR346__",read("sensor346.js")).replace("__CONFIG346__",json.dumps(policy346,separators=(',',':'))).replace("__PROFILES344__",read("looks344.json")).replace("__ENGINE344__",read("color344.js"))
patch('</head>','<style>'+read('edge349.css')+'</style></head>')
patch('function stageRect25(){','window.resize349=()=>{geometry63=null;view25.fitMode=true;reflowViewport25()};function stageRect25(){')
patch('view25.fit=Math.min(r.width/sourceWidth25,r.height/sourceHeight25);','view25.fit=window.mountApi349?.fit(r)??Math.min(r.width/sourceWidth25,r.height/sourceHeight25);')
patch('function clampView25(){','function clampView25(){if(window.mountApi349?.active()){view25.scale=clamp25(view25.scale,minScale25(),maxScale25());return window.mountApi349.clamp(stageRect25())}')
patch('view25.panX=0;view25.panY=0;', 'view25.panX=0;view25.panY=0;if(window.mountApi349?.active())[view25.panX,view25.panY]=window.mountApi349.center(r);')
patch('function applyPreviewTransform25(){','function applyPreviewTransform25(){window.mountApi349?.paint();')
patch('function transform63(){','function transform63(){window.mountApi349?.paint();')
patch('function updateSplit25(){', 'function updateSplit25(){window.mountApi349?.paint();')
patch('function ready63(w,h){' ,'function ready63(w,h){window.mountApi349?.paint();')
patch('window.layerState28=()',read('mount349.js').replace('__FRAMES349__',read('frames349.json'))+'\n'+read('edge349.js')+'\nwindow.layerState28=()')
patch('window.layerState28=()',camera+'\nwindow.layerState28=()')
patch('</head>', '<style>'+read('camera344.css')+'</style></head>')
# Strictly match the original icon keys, no translation of commands.
import xml.etree.ElementTree as ET
paths345={p.stem:" ".join(x.attrib["d"] for x in ET.parse(p).getroot()) for p in sorted(root.glob("design345/04*/svg/*.svg"))}
assert len(paths345)==136
patch('const ico32={','const vectors345='+json.dumps(paths345,ensure_ascii=False)+';const ico32={')
patch("'+ico32[n]+'","'+(vectors345[n]||ico32[n])+'")
patch('<svg class="v32" width="'+"'+size",'<svg class="v32" data-vector="'+"'+n+'"+'" width="'+"'+size")
patch("groupNames[j].forEach((s,i)=>row.append(button36(s,()=>{tool=i;draw()})));","groupNames[j].forEach((s,i)=>{const b=button36(s,()=>{tool=i;draw()});b.insertAdjacentHTML('afterbegin',icon('face_'+s,23));row.append(b)});")
patch("b.classList.toggle('on344',!!on);","b.classList.toggle('on344',!!on);const glyph345=({'上下':'tb','左右':'lr','画中画':'pip','独立双图':'dual','主副交换':'swap','网格':'grid','仪表':'level','镜头 · 多摄':'camera','画幅':'ratio','专业':'sliders','风格':'aperture','拍摄记录':'history'})[t];if(glyph345)b.insertAdjacentHTML('afterbegin',icon(glyph345,18));")
patch("window.layerState28=()",read("glass345.js")+"\nwindow.layerState28=()")
patch('</head>','<style id="glass345">'+read("glass345.css")+read("camera347.css")+read("camera348.css")+'</style></head>')
# UI-NEXT presentation layer (UI track). Keep last. Do not reorder before glass345.
import sys
sys.path.insert(0,str(root))
from ui_pack import pack as pack_ui_next
ui_next_css=read('ui-next.css')
ui_next_js=read('ui-next.js')
ui_next_camera=read('camera-ui-next.js')
ui_next_header,ui_next_script=pack_ui_next(ui_next_css,ui_next_js,ui_next_camera)
patch('</head>',ui_next_header+'</head>')
# Read-only access to the existing camera preference; camera source files stay unchanged.
patch('window.photo344={open,album,style,event,fx,gradeLayer348};',
      'window.uiNextCameraBuzz=()=>typeof ui350!=="function"||!!ui350().buzz;window.photo344={open,album,style,event,fx,gradeLayer348};')
patch('window.layerState28=()',ui_next_script+'window.layerState28=()')
(root/'assets/index.html').write_text(s)
