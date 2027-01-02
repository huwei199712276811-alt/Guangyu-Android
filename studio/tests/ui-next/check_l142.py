"""L14.2: app-wide disclosures, scrolling, album presentation and responsive layouts."""
from pathlib import Path
import os,sys,json,traceback,tempfile
ROOT=Path(__file__).resolve().parents[3]
STUDIO=ROOT/'studio'
sys.path[:0]=[str(ROOT/'studio'),str(ROOT/'studio/tests/ui-next')]
from check_l92 import asset
from check_l112 import click,curve,camera,recordings,LARGE
from ui_pack import bundle_size, pack, extract, pack_dictionary, extract_dictionary

CSS=(STUDIO/'ui-next.css').read_text(encoding='utf-8')
HTML=(STUDIO/'assets/index.html').read_text(encoding='utf-8')
assert '/* L14.2:' in CSS, 'FAIL L14.2 missing styles'
SECTION=CSS.split('/* L14.2:',1)[1]
for unsupported in [':has(','container-type','@container','color-mix(','inset:']:
 assert unsupported not in SECTION, 'FAIL L14.2 unsupported CSS '+unsupported
assert bundle_size(STUDIO)<100000, 'FAIL L14.2 generated UI size'
actual=extract(HTML)
assert actual['css']==CSS
assert actual['js']==(STUDIO/'ui-next.js').read_text(encoding='utf-8')+'\n'+(STUDIO/'camera-ui-next.js').read_text(encoding='utf-8')+'\n'
sample=("/* <tag> & 中文 */ "+".photo-card{color:#fff;padding:8px;}"*100,
        "window.probe142='markup <tag> 中文 emoji';", "window.camera142=true;")
packed=pack(*sample)
decoded=extract(''.join(packed))
assert decoded['css']==sample[0] and decoded['js']==sample[1]+'\n'+sample[2]+'\n'
assert pack(*sample)==packed
legacy=extract_dictionary(''.join(pack_dictionary(*sample)))
assert legacy['css']==decoded['css'] and legacy['js']==decoded['js']
for forbidden in ['eval(','new Function','DecompressionStream']:
 assert forbidden not in packed[0], 'FAIL L14.2 decoder '+forbidden

try:
 from playwright.sync_api import sync_playwright
except ImportError:
 print('SKIP L14.2 runtime: playwright unavailable')
 raise SystemExit(0)

shots=os.getenv('L142_SHOTS')
temp=tempfile.TemporaryDirectory(prefix='l142-')
OUT=Path(shots or temp.name)
OUT.mkdir(parents=True,exist_ok=True)
cases=[(390,844,'dark'),(390,844,'light'),(360,800,'dark'),(360,800,'light'),
       (844,390,'dark'),(844,390,'light'),(800,360,'dark'),(800,360,'light'),
       (360,800,'large-light'),(800,360,'large-dark')]
selected=sys.argv[1] if len(sys.argv)>1 else os.getenv('L142_CASES','')
if selected:
 cases=[c for c in cases if f'{c[0]}x{c[1]}-{c[2]}' in selected.split(',')]
 assert cases,'No matching L14.2 cases'

INFO=r"""()=>{
const vis=e=>!!e&&e.getClientRects().length>0&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]');
const R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom].map(x=>Math.round(x*10)/10)};
const desc=e=>{if(!e)return null;const c=getComputedStyle(e);return {el:e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className?'.'+e.className.trim().replace(/s+/g,'.'):''),
rect:R(e),text:e.textContent.trim().replace(/s+/g,' ').slice(0,100),display:c.display,pos:c.position,margin:c.margin,padding:c.padding,bg:c.backgroundColor,image:c.backgroundImage==='none'?undefined:c.backgroundImage,color:c.color,overflow:c.overflow,scroll:[e.scrollTop,e.scrollHeight,e.clientHeight,e.scrollWidth,e.clientWidth],mask:c.webkitMaskImage==='none'?undefined:c.webkitMaskImage}};
window.P={vis,R,desc};
}"""

def bottom(p,sel):
 p.evaluate("""s=>{const root=document.querySelector(s);if(!root)return;
 for(const e of [root,...root.querySelectorAll('*'),...(()=>{let a=[];for(let x=root.parentElement;x;x=x.parentElement)a.push(x);return a})()]){
 if(e!==document.body&&e!==document.documentElement&&e.scrollHeight>e.clientHeight+1&&['auto','scroll'].includes(getComputedStyle(e).overflowY))e.scrollTo({top:e.scrollHeight,behavior:'instant'});
 }}""",sel)
 p.wait_for_timeout(150)

failures=[]
def parse(v):
 return float(v.replace('px','')) if v!='auto' else 0
CHECK=r"""s=>{
 const root=document.querySelector(s);
 if(!root||!P.vis(root))return {missing:s};
 const dock=document.querySelector('#dock32');
 const children=[...root.children].filter(e=>P.vis(e)&&e.getBoundingClientRect().height>0&&!['fixed','absolute'].includes(getComputedStyle(e).position));
 const last=children.sort((a,b)=>a.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom).pop();
 const closedContent=e=>{
  for(let d=e.parentElement&&e.parentElement.closest('details');d;d=d.parentElement&&d.parentElement.closest('details')){
   if(!d.open){const summary=d.querySelector(':scope>summary');if(!summary||!summary.contains(e))return true;}
  }
  return false;
 };
 const controls=[...root.querySelectorAll('button,input:not([type=hidden]),select:not(.nativeChoice348),textarea,summary')]
   .filter(e=>P.vis(e)&&!e.disabled&&e.getAttribute('aria-disabled')!=='true'&&e.getBoundingClientRect().width>1&&e.getBoundingClientRect().height>1&&getComputedStyle(e).opacity!=='0'&&!closedContent(e));
 controls.sort((a,b)=>a.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom);
 const control=controls[controls.length-1]||null;
 const hit=e=>{const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   if(x<0||y<0||x>=innerWidth||y>=innerHeight)return false;
   const a=document.elementFromPoint(x,y);return !!a&&(a===e||e.contains(a)||!!a.closest('label')&&a.closest('label').contains(e));};
 const lastRect=P.R(last);
 const before=control?P.R(control):null;
 if(control&&!hit(control))control.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
 // Secondary pages must expose their bottom control without any additional scrolling.
 const secondary=['#home','#records','#filters','#assets','#export'].includes(s);
 return {overflow:document.documentElement.scrollWidth-innerWidth,
   last:last?{id:last.id||last.tagName,text:last.textContent.trim().slice(0,40),rect:lastRect}:null,
   dock:P.R(dock),control:control?{id:control.id||control.tagName,text:control.textContent.trim().slice(0,40),
     rect:P.R(control),hit:hit(control)&&(!secondary||before[3]<=P.R(dock)[1]+1),
     covering:(()=>{const r=control.getBoundingClientRect(),a=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return a?(a.id||a.tagName)+'.'+String(a.className).slice(0,60):null})()}:null,
   fade:getComputedStyle(dock,'::before').backgroundImage,
   pointer:getComputedStyle(dock,'::before').pointerEvents,
   left:getComputedStyle(dock,'::before').left,right:getComputedStyle(dock,'::before').right,
   border:parseFloat(getComputedStyle(dock).borderLeftWidth)||0};
}"""
report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME') or '/usr/bin/google-chrome',args=['--no-sandbox','--disable-gpu'])
 try:
  for w,h,mode in cases:
   key=f'{w}x{h}-{mode}'
   large=mode.startswith('large')
   light='light' in mode
   data=report[key]={}
   dest=OUT/key;dest.mkdir(exist_ok=True)
   errors=[]
   def new():
    ctx=b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,color_scheme='light' if light else 'dark')
    hour=12 if light else 23
    ctx.add_init_script("""(()=>{const O=Date,t=new O(2027,0,2,%d,0,0).getTime(),s=O.now();
    class D extends O{constructor(...a){if(a.length)super(...a);else super(t+O.now()-s)}
    static now(){return t+O.now()-s}}window.Date=D;})()"""%hour)
    p=ctx.new_page();p.set_default_timeout(10000)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.route('https://local.lut.invalid/**',asset)
    p.route('https://local.lut.invalid/capture/**',lambda r:r.fulfill(body=(STUDIO/'sample.jpg').read_bytes(),content_type='image/jpeg'))
    p.goto('https://local.lut.invalid/index.html')
    p.wait_for_function('window.init31&&!busy')
    p.evaluate(INFO)
    return p
   p=new()
   def snap(name,sel):
    if large:p.evaluate(LARGE,'body')
    p.wait_for_timeout(200)
    if shots:p.screenshot(path=str(dest/(name+'.png')))
    data[name]=p.evaluate("""s=>{const e=document.querySelector(s);if(!e)return {missing:s};
      const issues=[];
      for(const x of e.querySelectorAll('button,input,select,summary,p,small,h2,h3')){
       if(!P.vis(x))continue;const r=x.getBoundingClientRect();
       if(r.left< -1||r.right>innerWidth+1||x.scrollWidth>x.clientWidth+2&&x.clientWidth>0)
         issues.push(P.desc(x));
      }
      return {root:P.desc(e),overflow:document.documentElement.scrollWidth-innerWidth,issues:issues.slice(0,15)};
    }""",sel)
   def step(name,fn):
    try:fn()
    except Exception as e:
     data[name+'-error']=str(e)
     failures.append(f'{key}: {name}: {e}')
     print('FAIL',key,name,traceback.format_exc(),flush=True)
   def tab(t):
    p.evaluate("n=>{switchTab(n);document.querySelector('main .right').scrollTop=0;uiNext.apply()}",t)
    p.wait_for_timeout(200)


   def ck(ok,msg,detail=None):
    if not ok:
     failures.append(f'{key}: {msg}' + ('' if detail is None else ' '+repr(detail)))
     print('FAIL',failures[-1],flush=True)

   def secondary():
    files=p.evaluate("""()=>[...document.querySelectorAll('input[type=file]')].map(e=>[e.id,e.type,e.accept,e.multiple,e.getAttribute('capture')])""")
    for name,t in [('home','home'),('records','records'),('filters','filters'),('materials','assets'),('export','export')]:
     tab(t)
     if large:p.evaluate(LARGE,'body')
     if name=='materials':
      summary=p.locator('#help33>summary')
      state="""()=>{const d=document.querySelector('#help33'),s=d.querySelector('summary'),h=document.querySelector('#home details>summary');
       const a=getComputedStyle(s,'::after'),b=getComputedStyle(h,'::after');
       return {open:d.open,text:s.textContent,content:a.content,home:b.content,transform:a.transform,
       list:getComputedStyle(s).listStyleType,marker:getComputedStyle(s,'::-webkit-details-marker').display,
       height:s.getBoundingClientRect().height,display:getComputedStyle(s).display,
       justify:getComputedStyle(s).justifyContent,focused:document.activeElement===s}}"""
      initial=p.evaluate(state)
      ck(not initial['open'] and initial['content']=='"›"' and initial['content']==initial['home']
         and initial['list']=='none' and initial['height']>=43.99
         and initial['display']=='flex' and initial['justify']=='space-between','material disclosure marker',initial)
      summary.focus()
      p.keyboard.press('Enter');p.wait_for_timeout(250)
      opened=p.evaluate(state)
      ck(opened['open'] and opened['transform'] not in ['none','matrix(1, 0, 0, 1, 0, 0)'] and opened['focused'],
         'Enter opens material disclosure',opened)
      if large:p.evaluate(LARGE,'#help33')
      summary.scroll_into_view_if_needed()
      p.screenshot(path=str(dest/'materials-help.png')) if shots else None
      p.keyboard.press('Space');p.wait_for_timeout(250)
      closed=p.evaluate(state)
      ck(not closed['open'] and closed['text']==initial['text'],'Space closes material disclosure',closed)
      summary.focus()
      p.keyboard.press('Space');p.wait_for_timeout(200)
      ck(p.evaluate(state)['open'],'Space opens material disclosure')
      p.keyboard.press('Enter');p.wait_for_timeout(200)
      ck(not p.evaluate(state)['open'],'Enter closes material disclosure')
      p.evaluate("document.querySelector('#help33').open=true;uiNext.apply()")
      if large:p.evaluate(LARGE,'#help33')

     bottom(p,'#'+t)
     snap(name,'#'+t)
     result=p.evaluate(CHECK, '#'+t)
     ck('missing' not in result,name+' visible',result)
     if 'missing' not in result:
      ck(result['overflow']<=1,name+' horizontal overflow',result)
      ck(result['last'] is not None and result['last']['rect'][3]<=result['dock'][1]-8,
         name+' last item clearance above navigation',result)
      ck(result['control'] is None or result['control']['hit'],name+' last control clickable',result)
      ck(result['fade'].startswith('linear-gradient') and result['pointer']=='none',name+' bottom fade',result)
      if name!='home':
       dock_width=result['dock'][2]-result['dock'][0]
       fade_width=dock_width-2*result['border']-parse(result['left'])-parse(result['right'])
       ck(abs(fade_width-w)<=6,name+' bottom fade spans viewport',dict(width=fade_width,viewport=w,result=result))
      data[name]={'last':result['last'],'dock':result['dock'],'control':result['control']}

     if name=='home':
      p.evaluate("document.querySelector('#note61').open=true;uiNext.apply()")
      if large:p.evaluate(LARGE,'#home')
      bottom(p,'#home')
      expanded=p.evaluate(CHECK,'#home')
      ck(expanded['last']['rect'][3]<=expanded['dock'][1]-8,'expanded home last item clearance',expanded)
      ck(expanded['control'] and expanded['control']['hit'],'expanded home last control clickable',expanded)
      p.evaluate("document.querySelector('#note61').open=false;uiNext.apply()")

    tab('assets')
    after=p.evaluate("()=>[...document.querySelectorAll('input[type=file]')].map(e=>[e.id,e.type,e.accept,e.multiple,e.getAttribute('capture')])")
    ck(files==after,'native file input attributes changed',[files,after])
    with p.expect_file_chooser() as fc:
     p.evaluate("""()=>{const e=document.querySelector('#assets input[type=file]');e.click()}""")
    ck(fc.value.is_multiple()==p.evaluate("document.querySelector('#assets input[type=file]').multiple"),
       'native file chooser multiple behavior')
    fc.value.set_files([])

    desc=p.evaluate("""async()=>{
      const fixture=[];
      const samples=[
       ['export','输出是 8-bit sRGB 渲染，不保留 RAW、原 ICC、EXIF 或 16-bit。PNG 和 WebP 保留透明度。',['不保留','原 ICC','透明度']],
       ['assets','AVIF、HEIC 和 HEIF 需要设备解码支持。大图建议逐张导入。',['设备解码支持','逐张导入']],
       ['records','记录保存在 IndexedDB；清除浏览器数据会删除记录。文件直接打开时部分手机浏览器不支持持久存储。',['清除浏览器','手机浏览器','持久存储']]
      ];
      const elements=[];
      for(const [id,text,phrases] of samples){
       const e=document.createElement('p');e.className='note';e.style.width='220px';e.textContent=text;
       switchTab(id);document.getElementById(id).append(e);uiNext.apply();
       await new Promise(r=>setTimeout(r,50));
       const groups=[...e.querySelectorAll('.uiNextToken,.uiNextClause,.uiNextQuote')];
       fixture.push({id,text:e.textContent,original:text,groups:groups.map(g=>g.textContent),
         whole:phrases.map(ph=>groups.some(g=>g.textContent.includes(ph))),
         overflow:e.scrollWidth-e.clientWidth});
       elements.push(e);
      }
      const before=elements.map(e=>e.textContent);
      document.documentElement.classList.remove('g345');uiNext.apply();
      const restored=elements.map((e,i)=>e.children.length===0&&e.textContent===before[i]);
      document.documentElement.classList.add('g345');uiNext.apply();
      const regrouped=elements.every(e=>e.querySelector('.uiNextSecondary'));
      elements.forEach(e=>e.remove());
      return {fixture,restored,regrouped};
    }""")
    for f in desc['fixture']:
     ck(f['text']==f['original'],'description text changed',f)
     ck(f['overflow']<=1,'description overflow',f)
    ck(all(desc['fixture'][0]['whole'][1:]) and all(desc['fixture'][1]['whole']) and desc['fixture'][2]['whole'][1] and desc['fixture'][2]['whole'][2],
       'Chinese phrases split',desc['fixture'])
    ck(all(desc['restored']) and desc['regrouped'],'description restoration',desc)
    data['descriptions']=desc

   step('secondary',secondary)

   def editor():
    tab('home')
    with p.expect_file_chooser() as fc:p.locator('#batch34').click()
    fc.value.set_files(str(STUDIO/'sample.jpg'))
    p.wait_for_function('sourceBitmap25&&!busy')
    p.wait_for_timeout(350)

   step('import',editor)

   def panel(name,sel):
    snap(name,sel)
    result=p.evaluate(CHECK,sel)
    ck('missing' not in result,name+' visible',result)
    if 'missing' not in result:
     ck(result['overflow']<=1,name+' horizontal overflow',result)
     ck(result['control'] is not None and result['control']['hit'],name+' last control clickable',result)
     data[name]={'control':result['control'],'overflow':result['overflow']}

   def album():
    p.evaluate("switchTab('edit')")
    click(p,'#albumBtn34',500)
    p.wait_for_function("document.querySelector('#agrid34 [data-ui-fullphoto] img')&&[...document.querySelectorAll('#agrid34 img')].every(i=>i.complete&&i.naturalWidth>0)")
    snap('album','#album34')
    a=p.evaluate("""async large=>{
     const g=document.querySelector('#agrid34'),b=g.querySelector('.thumb34'),im=b.querySelector('img');
     const one={grid:P.R(g),button:P.R(b),image:P.R(im),src:im.src.startsWith('data:image/'),source:[sourceBitmap25.width,sourceBitmap25.height],
       natural:[im.naturalWidth,im.naturalHeight],title:b.title,label:b.getAttribute('aria-label'),count:g.children.length};
     let original=null;
     if(!large){
       document.documentElement.classList.remove('g345');uiNext.apply();
       original=im.getAttribute('src');
       document.documentElement.classList.add('g345');uiNext.apply();
     }
     const clone=b.cloneNode(true);
     clone.removeAttribute('data-ui-fullphoto');clone.removeAttribute('style');
     g.append(clone);uiNext.apply();
     const sourceOriginal=im.getAttribute('src');
     const fallback={src:!!sourceOriginal,full:false};
     clone.querySelector('img').setAttribute('src',sourceOriginal);
     const multi=[...g.children].map(e=>P.R(e));
     const multiRestored=!b.hasAttribute('data-ui-fullphoto')&&sourceOriginal.startsWith('data:image/jpeg')&&(large||original===sourceOriginal);
     clone.remove();uiNext.apply();
     await new Promise(resolve=>setTimeout(resolve,350));
     fallback.src=!!fallback.src;
     return {one,multi,multiRestored,fallback,restored:P.R(b),overflow:document.documentElement.scrollWidth-innerWidth};}""",large)
    one=a['one'];g=one['grid'];r=one['button']
    ck(one['count']==1,'single album count',a)
    ck(abs((r[0]+r[2])/2-(g[0]+g[2])/2)<=1,'single album centered',a)
    ratio=one['source'][0]/one['source'][1]
    ck(abs((r[2]-r[0])/(r[3]-r[1])-ratio)<.02 and abs(one['natural'][0]/one['natural'][1]-ratio)<.02,
       'single album preserves original photo ratio',a)
    ck(a['multiRestored'] and not a['fallback']['full'],'original album thumbnails restored',a)
    ck(one['image']==r and one['src'],'single album original thumbnail unchanged',a)
    ck(r[1]>=g[1]-1 and r[3]<=g[3]+1,'single album fully visible',a)
    ck(len(a['multi'])==2 and abs(a['multi'][0][1]-a['multi'][1][1])<=1
       and a['multi'][1][0]>a['multi'][0][0],'multiple album retains grid',a)
    ck(a['restored']==r,'album returns to single presentation',a)
    ck(a['overflow']<=1,'album horizontal overflow',a)
    data['album']=a

   step('album',album)
   p.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close()")

   def nodes():
    p.evaluate("switchTab('edit')");p.wait_for_timeout(150)
    click(p,'#goedit');click(p,'#cat75_1');click(p,'#cmd75_1_5',350)
    if not p.evaluate("document.querySelector('main .right').getBoundingClientRect().height>100"):click(p,'#fold61',300)
    if p.evaluate("!document.querySelector('#rail75').hidden"):click(p,'#cat75_1',250)
    ck(p.evaluate("document.body.dataset.editPane")=='node','node panel did not open')
    if w>h:
     if large:p.evaluate(LARGE,'body')
     p.wait_for_timeout(200)
     layout=p.evaluate("""()=>({left:P.R(document.querySelector('main>.left')),right:P.R(document.querySelector('main>.right')),
       cube:P.R(document.querySelector('#regionCube24')),dock:P.R(document.querySelector('#dock32'))})""")
     ck(layout['right'][0]>=layout['left'][2]-1 and layout['right'][3]-layout['right'][1]>180,
        'landscape nodes use side-by-side layout',layout)
     ck(layout['cube'][0]>=layout['right'][0] and layout['cube'][2]<=layout['right'][2],
        'landscape node canvas outside panel',layout)
     data['nodes-layout']=layout
    panel('nodes','#node')

   step('nodes',nodes)

   def layers():
    p.evaluate("document.querySelector('main .right').scrollTop=0;uiNext.apply()")
    if p.evaluate("document.querySelector('#panel40').hidden"):click(p,'#layers40',300)
    if large:p.evaluate(LARGE,'#panel40')
    slot=p.evaluate("""()=>{const e=document.querySelector('#panel40 .slot43');if(!e)return null;
      const r=e.getBoundingClientRect();return {width:r.width,font:parseFloat(getComputedStyle(e).fontSize),white:getComputedStyle(e).whiteSpace}}""")
    ck(slot and slot['width']>=min(44,slot['font']*2)-.5 and slot['width']>=slot['font']*2-.5,
       'layer mask button too narrow',slot)
    panel('layers','#panel40')

   step('layers',layers)
   p.evaluate("if(!document.querySelector('#panel40').hidden)document.querySelector('#layers40').click()")

   def masks():
    p.evaluate("document.querySelector('#choose43').showModal();uiNext.apply()")
    p.wait_for_timeout(200)
    texts=p.evaluate("""()=>[...document.querySelectorAll('#choose43 .option43 small')].map(e=>e.textContent)""")
    ck('先隐藏效果，用画笔涂出需要的位置' in texts and '先保留效果，用橡皮擦去多余区域' in texts,
       'mask description text changed',texts)
    groups=p.evaluate("""()=>[...document.querySelectorAll('#choose43 .option43 .uiNextPhrase')].map(e=>e.textContent)""")
    ck(any('用画笔涂出需要的位置' in g for g in groups),'mask phrase grouping',groups)
    panel('masks','#choose43')

   step('masks',masks)
   p.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close()")

   def darkroom():
    click(p,'#openLab37',500)
    p.wait_for_function("document.querySelector('#lab37').dataset.ready==='1'",timeout=15000)
    panel('darkroom','#lab37')

   step('darkroom',darkroom)
   p.evaluate("for(const d of document.querySelectorAll('dialog[open]'))d.close();uiNext.apply()")

   def curves():
    curve(p)
    if large:p.evaluate(LARGE,'main .right')
    hint=p.evaluate("""()=>{const e=document.querySelector('#curveHint24');return {text:e.textContent,
      width:e.clientWidth,scroll:e.scrollWidth,white:getComputedStyle(e).whiteSpace}}""")
    ck(hint['scroll']<=hint['width']+1 and hint['white']=='normal','curve hint overflow',hint)
    panel('curves','#free24')

   step('curves',curves)
   p.context.close()

   p=new()
   def cam():
    camera(p)
    p.evaluate("uiNext.clear()")
    p.wait_for_timeout(100)
    base_dims=p.evaluate("""()=>['#stage344','#fire344'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]})""")
    recordings(p)
    p.evaluate("""()=>{
      photo344.event('clips352',[
       {id:'abc142',at:13480000,tracks:[
        {file:'Guangyu_20270102_LongRecordingFilename_Camera_A_000001.mp4',bytes:12345},
        {file:'render.mp4',bytes:2345678},{file:'metadata.json',bytes:1234}],measurements:[]},
       {id:'def142',at:1798840000000,tracks:[
        {file:'camera-B_original-recording.mp4',bytes:2345678},
        {file:'metadata.json',bytes:1234}],measurements:[]}
      ]);
      for(const d of document.querySelectorAll('#movieList352 details'))d.open=true;
      window.l142feedback=[];window.FeedbackUI={play(){l142feedback.push('haptic')},click(){l142feedback.push('sound')}};
      uiNext.apply();
    }""")
    if large:p.evaluate(LARGE,'body')
    p.wait_for_timeout(300)

    def scroll(pos):
     p.evaluate("""pos=>{const t=document.querySelector('#tray344');
       t.scrollTop=pos==='top'?0:pos==='bottom'?t.scrollHeight:(t.scrollHeight-t.clientHeight)/2;
       t.dispatchEvent(new Event('scroll'));uiNext.apply();}""",pos)
     p.wait_for_timeout(150)
     return p.evaluate("""()=>{const t=document.querySelector('#tray344'),h=t.querySelector('.sheetHead348'),
       n=document.querySelector('#note344'),a=getComputedStyle(h,'::after');
       return {state:t.getAttribute('data-ui-scroll'),mask:getComputedStyle(t).webkitMaskImage,
        top:a.content,pointer:a.pointerEvents,background:a.backgroundImage,
        tray:P.R(t),head:P.R(h),note:P.R(n),noteDisplay:getComputedStyle(n).display,
        scroll:t.scrollTop,max:t.scrollHeight-t.clientHeight}}""")

    top=scroll('top');snap('camera-top','#tray344')
    ck(top['state']=='end' and top['top']=='none' and 'linear-gradient' in top['mask'],'camera top fade state',top)
    if h>w:
     ck(top['tray'][1]-top['note'][3]>=5,'camera status spacing',top)
    middle=scroll('middle');snap('camera-middle','#tray344')
    ck(middle['state']=='both' and middle['top']=='""' and middle['pointer']=='none'
       and 'linear-gradient' in middle['background'] and 'linear-gradient' in middle['mask'],
       'camera middle fade state',middle)
    end=scroll('bottom');snap('camera-bottom','#tray344')
    ck(end['state']=='start' and end['mask']=='none' and end['top']=='""','camera bottom fade state',end)

    count=p.evaluate("document.querySelectorAll('#movieList352 > details').length")
    ck(count==2,'camera recording count',count)
    results=p.evaluate("""async()=>{
      const t=document.querySelector('#tray344'),head=t.querySelector('.sheetHead348'),out=[];
      for(const e of document.querySelectorAll('#movieList352 > details > summary,#movieList352 .row344 > button,#movieList352 .row344 > small:first-child')){
       if(!P.vis(e))continue;
       const tr=t.getBoundingClientRect(),hr=head.getBoundingClientRect(),r=e.getBoundingClientRect();
       t.scrollTop+=(r.top+r.bottom)/2-(hr.bottom+tr.bottom)/2;
       t.dispatchEvent(new Event('scroll'));
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
       const q=e.getBoundingClientRect(),now=t.getBoundingClientRect(),hh=head.getBoundingClientRect();
       const x=q.left+q.width/2,y=q.top+q.height/2,a=document.elementFromPoint(x,y);
       out.push({tag:e.tagName,text:e.textContent.trim().slice(0,50),rect:P.R(e),top:hh.bottom,bottom:now.bottom,
        fully:q.top>=hh.bottom-.5&&q.bottom<=now.bottom+.5&&q.left>=now.left-.5&&q.right<=now.right+.5,
        hit:!!a&&(a===e||e.contains(a))});
      }
      return out;
    }""")
    ck(len(results)>=10,'camera recording controls missing',len(results))
    for item in results:
     ck(item['fully'] and (item['tag']=='SMALL' or item['hit']),'camera record item unreachable',item)
    camdata=p.evaluate("""()=>{const size=s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.width,r.height]};
      const note=getComputedStyle(document.querySelector('#note344'));
      return {stage:size('#stage344'),shutter:size('#fire344'),overflow:document.documentElement.scrollWidth-innerWidth,
        sound:l142feedback.filter(x=>x==='sound').length,head:getComputedStyle(document.querySelector('#tray344 .sheetHead348')).backgroundColor}}""")
    camdata['initial']=base_dims;
    ck((h<w or base_dims[1]==[70,70]) and (w!=390 or base_dims[0]==[390,633]),'camera dimensions',camdata)
    ck(camdata['overflow']<=1 and camdata['sound']==0,'camera overflow or sound',camdata)
    ck(camdata['head']=='rgb(25, 43, 54)','camera remains dark',camdata)
    data['camera']={'top':top,'middle':middle,'end':end,'items':len(results),'dimensions':camdata}

   step('camera',cam)
   ck(not errors,'page errors',errors)
   p.context.close()
   if os.getenv('L142_REPORT'):
    Path(os.environ['L142_REPORT']).write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
   print(('FAIL' if any(f.startswith(key+':') for f in failures) else 'PASS'),'L14.2',key,flush=True)
 finally:b.close()
 if failures:
  raise SystemExit('FAIL L14.2 '+str(len(failures))+' checks')

temp.cleanup()
