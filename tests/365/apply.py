from pathlib import Path
def edit(filename,patches):
 p=Path(filename)
 s=(Path('tests/365/before')/p.name).read_text()
 for old,new in patches:
  assert s.count(old)==1,old
  s=s.replace(old,new)
 p.write_text(s)
edit('java/PreviewTiming351.java',[(' synchronized double[] summary(){',''' // Mean cadence over the last 240 strictly increasing sensor intervals.
 synchronized double rate(){
  long sum=0;for(int i=0;i<n;i++)sum+=intervals[i];
  return sum<=0?0:n*1e9/sum;
 }
 synchronized double[] summary(){''')])
edit('java/MovieSession352.java',[
 (' private volatile String currentOptics;', ''' private volatile String currentOptics;
 private final PreviewTiming351[] submitted={new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351(),new PreviewTiming351()};
 private JSONArray submittedRates(){
  JSONArray lanes=new JSONArray();
  for(int i=0;i<count;i++){
   lanes.put(LightCamera.obj("lane",i,"width",widths[i],"height",heights[i],"fps",submitted[i].rate()));
  }
  return lanes;
 }'''),
 ('"targetFps",fps,"freeMb"', '"targetFps",fps,"submittedRates",submittedRates(),"freeMb"'),
 ('   last=t;framesSent++;','''   // Count the lane only after every source and the composition were submitted.
   for(int i=0;i<count;i++)submitted[i].fresh(prev[i]);
   last=t;framesSent++;'''),
 ('"submittedPairs",framesSent,','"submittedPairs",framesSent,"submittedRates",submittedRates(),')])
edit('camera352.js',[
 (" if(route&&d.width>0)route.textContent=",''' if(route&&d.width>0){
  const rates=Array.isArray(d.submittedRates)?d.submittedRates.filter(x=>x&&Number.isInteger(x.lane)&&x.lane>=0&&x.lane<4&&x.width>0&&x.height>0):[];
  const summary=rates.map(x=>'ABCD'[x.lane]+' '+x.width+'×'+x.height+' '+(Number.isFinite(x.fps)&&x.fps>0?x.fps.toFixed(2)+' fps':'等待帧')).join(' · ');
  route.textContent='''),
 ("+(d.longIntervals?' · 长间隔 '+d.longIntervals:'');", """+(d.longIntervals?' · 长间隔 '+d.longIntervals:'')+(summary?' · 已提交 '+summary:'');
 }"""),
 (" el('small',nav,'movieRoute352');"," el('small',nav,'movieRoute352').title='各路已提交帧率按最近最多 240 个传感器间隔统计，文件实际帧率见录像记录';")])
edit('camera348.css',[('#deck344 #movieRoute352{order:3;', '#deck344 #movieRoute352{max-height:4.8em;overflow:auto;overflow-wrap:anywhere;order:3;')])
