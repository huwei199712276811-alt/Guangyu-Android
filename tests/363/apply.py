from pathlib import Path
d=Path('tests/363')
def edit(name,pairs):
 p=Path('java')/(name+'.java')
 s=(d/'before'/p.name).read_text()
 for a,b in pairs:
  assert s.count(a)==1,(name,a)
  s=s.replace(a,b)
 p.write_text(s)
edit('LightPreview',[
 (' int loc(String k){return glGetUniformLocation(program,k);}', ''' // This renderer owns one linked program. No uniform queries during drawing.
 private final java.util.HashMap<String,Integer> uniforms=new java.util.HashMap<>();
 private void resolveUniforms(){
  uniforms.clear();
  for(String k:new String[]{"image","grade","tex","box","crop","mirror","style","size","shape","assist","grain","diag"})
   uniforms.put(k,glGetUniformLocation(program,k));
 }
 int loc(String k){return uniforms.get(k);}'''),
 ('glUseProgram(program);int pos=', 'glUseProgram(program);resolveUniforms();int pos='),
 ('   if(movie!=null&&movie.ready&&!movie.stopping){','''   // Resume metering after the final encoder callbacks detach the movie.
   if(movie!=null&&movie.stopping)return;
   if(movie!=null&&movie.ready&&!movie.stopping){''')])
edit('AudioClock354',[
 (' static long nanos(long f)', ''' // Both observations use System.nanoTime. Allow half a 48 kHz sample of rounding.
 static boolean covers(long oldest,long epoch){
  return oldest>0&&epoch>0&&frames(epoch-oldest)>=0;
 }
 static long nanos(long f)''')])
edit('MovieFile352',[
 (' private volatile long micEpoch;', ''' private volatile long micEpoch,oldestMicNs;
 boolean coversStart(long epoch){return !sound||AudioClock354.covers(oldestMicNs,epoch);}'''),
 ('    hwAnchor=clock.anchors>0;recording.countDown();','    hwAnchor=clock.anchors>0;'),
 ('    long origin=micEpoch;if(origin==0)continue;', '''    oldestMicNs=clock.base+AudioClock354.nanos(recent.getFirst().sample);
    recording.countDown();
    long origin=micEpoch;if(origin==0)continue;''')])
edit('MovieSession352',[
 (' long peakSkewNs,skewSkips;', ' long peakSkewNs,skewSkips,preMicSkips;'),
 ('     if(lag>=0&&lag<=2000000000L)', '''     // Discard only pre-roll outside the retained microphone window.
     if(files[count].sound&&lag>2000000000L){preMicSkips++;return;}
     if(lag>=0&&lag<=2000000000L)'''),
 ('    first=t;files[count].beginAudio(origin);','''    if(!files[count].coversStart(origin)){preMicSkips++;return;}
    first=t;files[count].beginAudio(origin);'''),
 ('  if(stamp==prior){stop("未收到新帧，停止录制");return;}','''  if(stamp==prior){stop(stamp==0&&preMicSkips>0?"首帧与麦克风时间窗口未对齐，停止录制":"未收到新帧，停止录制");return;}'''),
 ('"skewSkips",skewSkips,','"skewSkips",skewSkips,"preMicSkips",preMicSkips,')])
