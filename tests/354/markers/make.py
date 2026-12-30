"""Separate test process, no production microphone permission. PCM impulses replace only AudioRecord input."""
from pathlib import Path
p=Path('build/markers354');p.mkdir(exist_ok=True)
def out(name,s): (p/name).write_text(s)
base=Path('tests/353/mux')
s=(base/'Probe.java').read_text().replace('GYmux352','GYmarkers').replace('if(!enc.accepts(320,240,25))','if(!enc.mime.endsWith("hevc")||!enc.accepts(320,240,25))')
s=s.replace('Thread.sleep(165);','').replace('long stamp=System.nanoTime();','long stamp=i==0?System.nanoTime():origin+40000000L*i;')
s=s.replace('GLES20.glClearColor((j%4)/4f,j/20f,.5f,1);','float v=(j==5||j==13||j==19)?1:0;GLES20.glClearColor(v,v,v,1);')
out('Probe.java',s)
out('AndroidManifest.xml',(base/'AndroidManifest.xml').read_text().replace('example.muxtest353','example.markers354').replace(' <uses-permission android:name="android.permission.RECORD_AUDIO"/>',''))
s=Path('java/MovieFile352.java').read_text()
a=s.index('   int min=AudioRecord');b=s.index('   MediaFormat f=',a)
s=s[:a]+s[b:]
a=s.index(' private void capture()');b=s.index(' private void pump()',a)
s=s[:a]+''' private void capture(){
  try{
   recording.countDown();
   while(micEpoch==0&&!stop)Thread.sleep(1);
   for(int base=0;base<38400;base+=1920){
    ByteBuffer bytes=ByteBuffer.allocate(3840).order(ByteOrder.LITTLE_ENDIAN);
    for(int i=0;i<1920;i++){
     int amplitude=(base==9600||base==24960||base==36480)&&i<600?(i%48<24?14000:-14000):0;
     bytes.putShort((short)amplitude);
    }
    signal=true;offer(bytes.array());
   }
   while(!stop)Thread.sleep(5);
  }catch(Exception e){problem=e.toString();}
  finally{inputDone=true;}
 }
''' +s[b:]
out('MovieFile352.java',s)
