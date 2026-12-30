from pathlib import Path
def modify(name,changes):
 p=Path('java',name+'.java')
 s=Path('tests/358/before',p.name).read_text()
 for a,b in changes:
  assert s.count(a)==1,a
  s=s.replace(a,b)
 p.write_text(s)
modify('MovieFile352',[
 (' private final java.util.concurrent.ArrayBlockingQueue<byte[]> pcm=new java.util.concurrent.ArrayBlockingQueue<>(256);',''' // Up to 32 s of full PCM blocks. At most 3 MiB of sample data per active mic.
 private static final int PCM_LIMIT=(32*48000+2047)/2048;
 private final java.util.concurrent.ArrayBlockingQueue<byte[]> pcm=new java.util.concurrent.ArrayBlockingQueue<>(PCM_LIMIT);
 private int pcmPeak,largestWrite;
 String audioProblem(){return problem;}'''),
 ('  if(!pcm.offer(bytes))throw new IOException("音频队列超限");','''  if(!pcm.offer(bytes))throw new IOException("音频队列超限");
  pcmPeak=Math.max(pcmPeak,pcm.size());'''),
 ('   long samples=0,limit=0,inactive=0;','''   // Favor codec delivery over UI work, below the microphone thread.
   try{android.os.Process.setThreadPriority(android.os.Process.THREAD_PRIORITY_MORE_FAVORABLE);}catch(SecurityException ignored){}
   long samples=0,limit=0,inactive=0;'''),
 ('        if(offset==chunk.length)chunk=null;','''        if(offset==chunk.length)chunk=null;
        // Amortize binder trips under load without waiting for another block.
        int budget=Math.min(16384,b.capacity()&~1);
        if(stop&&lastSourceUs>=0){
         long left=lastSourceUs+1000000L/Math.max(1,frameRate)-pts;
         budget=(int)Math.min(budget,Math.max(0,left*48000/1000000)*2);
        }
        while(size<budget){
         if(chunk==null){chunk=pcm.poll();offset=0;if(chunk==null)break;}
         int take=Math.min(budget-size,chunk.length-offset);
         b.put(chunk,offset,take);size+=take;offset+=take;
         if(offset==chunk.length)chunk=null;
        }
        largestWrite=Math.max(largestWrite,size/2);'''),
 ('  if(problem!=null)throw new IOException(problem);','''  // The session stops at a common frame boundary. Drain already submitted
  // video in both encoders, even if the microphone has just failed.'''),
 ('.put("audioCaptureGaps",captureGaps)','.put("pcmPeakBlocks",pcmPeak).put("pcmLimitBlocks",PCM_LIMIT).put("largestAudioWriteFrames",largestWrite).put("audioCaptureGaps",captureGaps)')])
modify('MovieSession352',[('  long high=0,low=Long.MAX_VALUE;', '''  String audioFailure=files[count].audioProblem();
  if(audioFailure!=null){stop(audioFailure);return;}
  long high=0,low=Long.MAX_VALUE;''')])
