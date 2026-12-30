from pathlib import Path
t=Path('tests/362')
def source(name):return (t/'before'/name).read_text()
p=Path('java/MovieFile352.java')
s=source(p.name)
a=s.index(' // Up to 32');b=s.index(' private int pcmPeak',a)
s=s[:a]+''' // 750 full blocks stay in RAM. Slow codecs may spill up to 8192 more.
 private static final int MEMORY_BLOCKS=(32*48000+2047)/2048;
 private static final int SPILL_BLOCKS=8192,PCM_LIMIT=MEMORY_BLOCKS+SPILL_BLOCKS;
 private final PcmSpool362 pcm;
 boolean backlogged(){return sound&&pcm.size()>=48;}
''' +s[b:]
s=s.replace('  if(temp.exists()', '  pcm=new PcmSpool362(path.getParentFile(),MEMORY_BLOCKS,SPILL_BLOCKS);\n  if(temp.exists()')
s=s.replace('pcm.poll(5,java.util.concurrent.TimeUnit.MILLISECONDS)','pcm.poll(5)')
s=s.replace('  releaseMic();if(error==null)error=problem;', '''  try{pcm.close();}catch(IOException ex){if(error==null)error="释放录音缓存失败";}
  releaseMic();if(error==null)error=problem;''')
s=s.replace('.put("pcmLimitBlocks",PCM_LIMIT)', '.put("pcmLimitBlocks",PCM_LIMIT).put("pcmRamBlocks",MEMORY_BLOCKS).put("pcmSpilledBlocks",pcm.spillCount())')
s=s.replace('limit=now+120000000000L;', 'limit=now+Math.min(600L,120L+pcm.size()/3L)*1000000000L;')
s=s.replace('reader.join(122000);','reader.join(602000);')
p.write_text(s+(t/'PcmSpool362.inc').read_text())
p=Path('java/MovieSession352.java')
s=source(p.name).replace(' private boolean finished,initialized;', ' private boolean finished,initialized;\n private volatile boolean pausedToDrain;')
s=s.replace('  notifyState("saving","正在封装视频");drain();','''  boolean backlog=files[count]!=null&&files[count].backlogged();
  notifyState("saving",backlog?"正在处理积压录音，暂缓取景":"正在封装视频");
  if(backlog)owner.bg.postAtFrontOfQueue(()->{
   if(view.movie352!=this||view.released||!lane.r.active()||!owner.foreground)return;
   for(LightCamera.Lane part:lane.r.lanes)if((!lane.r.shared||part.index==0)&&part.session!=null){
    try{
     // Leave submitted JPEG requests intact. updateAll() resumes the same rig after finish().
     part.session.stopRepeating();pausedToDrain=true;
    }catch(Exception e){owner.note(epoch,"warn","取景仍在运行，录音收尾可能较慢");}
   }
  });
  drain();''').replace('"inputLongIntervals",longIntervals','"pausedToDrain",pausedToDrain,"inputLongIntervals",longIntervals')
p.write_text(s)
