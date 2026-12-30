from pathlib import Path
p=Path('tests/353/mux');d=Path('tests/357/stall');a=Path('build/stall357');a.mkdir(exist_ok=True)
s=(p/'Probe.java').read_text().replace('GYmux352','GYstall357')
s=s.replace('if(!enc.accepts(320,240,25))continue;','if(!enc.mime.endsWith("avc")||!enc.accepts(320,240,25))continue; for(int size:new int[]{65536,192000}){ MovieFile352.probeSize=size;')
s=s.replace('boolean audio=enc.mime.endsWith("hevc");','boolean audio=true;').replace('audio?"sound.mp4":"silent.mp4"','size+".mp4"').replace('info("DONE")','}info("DONE")')
(d/'Probe.java').write_text(s)
s=Path('java/MovieFile352.java').read_text().replace(' interface Listener',' static int probeSize;\n interface Listener').replace('AudioClock354.bufferBytes(min)','Math.max(probeSize,min*4)')
s=s.replace('int capacity=recorder.getBufferSizeInFrames();','int phase=0;int capacity=recorder.getBufferSizeInFrames();')
s=s.replace('byte[] bytes=new byte[4096];int n=recorder.read', '''if(micEpoch!=0&&++phase==8){
     long start=System.nanoTime();Thread.sleep(1100);
     android.util.Log.i("GYstall357","size "+probeSize+" capacityFrames "+capacity+" pauseNs "+(System.nanoTime()-start));
    }
    byte[] bytes=new byte[4096];int n=recorder.read''')
assert 'pauseNs' in s and 'static int probeSize' in s
(a/'MovieFile352.java').write_text(s)
(d/'AndroidManifest.xml').write_text((p/'AndroidManifest.xml').read_text().replace('example.muxtest353','example.stall357'))
(d/'build.sh').write_text((p/'build.sh').read_text().replace(str(p),str(d)).replace('build/mux353',str(a)).replace('java/MovieFile352.java',str(a/'MovieFile352.java')))
