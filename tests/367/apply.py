from pathlib import Path
d=Path('tests/367/before')
s=(d/'MovieFile352.java').read_text()
s=s.replace(' private boolean hwAnchor,signal;', ''' private boolean hwAnchor,signal;
 private final PcmSignal367 inputSignal=new PcmSignal367();''')
s=s.replace('  captureGaps++;','  inputSignal.breakRun();captureGaps++;')
s=s.replace('     if(!signal)for(byte x:data)if(x!=0){signal=true;break;}\n     offer(data);sourceFrames+=data.length/2;', '''     offer(data);
     // Measure accepted, trimmed microphone samples only, excluding padding and synthetic gaps.
     inputSignal.push(data);signal=inputSignal.peak>0;sourceFrames+=data.length/2;''')
s=s.replace('.put("nonzeroInput",signal)', '''.put("inputZeroFrames",inputSignal.zeros).put("inputMaxZeroFrames",inputSignal.longest)
   .put("inputPeak16",inputSignal.peak).put("inputRate",48000)
   .put("nonzeroInput",signal)''')
s+='''
// Mono PCM16 little-endian. No retained samples and no allocation on the capture thread.
final class PcmSignal367 {
 long zeros,longest;
 int peak;
 private long run;
 void breakRun(){run=0;}
 void push(byte[] b){
  if((b.length&1)!=0)throw new IllegalArgumentException("PCM16");
  long z=zeros,r=run,m=longest;
  int p=peak;
  for(int i=0;i<b.length;i+=2){
   int sample=(b[i]&255)|(b[i+1]<<8);
   if(sample==0){z++;r++;if(r>m)m=r;}
   else{r=0;int a=Math.abs(sample);if(a>p)p=a;}
  }
  zeros=z;run=r;longest=m;peak=p;
 }
}
'''
assert 'inputSignal.push(data)' in s and 'inputSignal.breakRun()' in s
Path('java/MovieFile352.java').write_text(s)
s=(d/'camera352.js').read_text()
i=s.index("\n   }\n   if(t.file.endsWith('.mp4'))")
s=s[:i]+'''
    if(stats.inputRate>0&&Number.isSafeInteger(stats.inputMaxZeroFrames)&&Number.isSafeInteger(stats.inputZeroFrames)&&Number.isInteger(stats.inputPeak16)){
     const seconds=n=>(n/stats.inputRate).toFixed(3);
     el('small',line,null,'麦克风输入 · 峰值 '+stats.inputPeak16+'/32768 · 最长连续零采样 '+seconds(stats.inputMaxZeroFrames)+' 秒 · 累计 '+seconds(stats.inputZeroFrames)+' 秒（不含补位）');
    }'''+s[i:]
Path('camera352.js').write_text(s)
