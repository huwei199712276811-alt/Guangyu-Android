from pathlib import Path
d=Path('tests/357/parallel');p=Path('tests/353/mux')
s=(p/'Probe.java').read_text().replace('GYmux352','GYfive357')
s=s[:s.index('    AacTiming355.prepareAsync();')]+s[s.index('    if(!eglInitialize'):]
s=s[:s.index('    for(VideoMatrix352.Encoder enc:')]+'''
    VideoMatrix352.Encoder enc=null;
    for(VideoMatrix352.Encoder x:VideoMatrix352.list())
     if(x.mime.endsWith("avc")&&x.instances>=5&&x.accepts(160,120,25)){enc=x;break;}
    if(enc==null)throw new Exception("no AVC x5");
    CountDownLatch done=new CountDownLatch(5);
    SurfaceEncoder352[] e=new SurfaceEncoder352[5];
    MovieFile352[] out=new MovieFile352[5];
    JSONObject[] reports=new JSONObject[5];
    JSONArray lanes=new JSONArray();
    long epoch=System.nanoTime();
    try{
     for(int i=0;i<5;i++){
      final int k=i;
      if(i<4)lanes.put(new JSONObject().put("turn",0).put("preview","160x120"));
      out[i]=new MovieFile352(new java.io.File(getFilesDir(),i==4?"render.mp4":"ABCD".charAt(i)+".mp4"),false,(file,error)->{
       try{reports[k]=file.report();info("track "+k+" issue="+error);}
       catch(Exception ex){Log.e("GYfive357","report",ex);}finally{done.countDown();}
      });
      e[i]=new SurfaceEncoder352(enc,160,120,25,400000,out[i]);
     }
     for(int j=0;j<12;j++)for(int i=0;i<5;i++){
      long t=epoch+40000000L*j;out[i].videoTime((t-epoch)/1000,25);
      final int k=i,frame=j;
      if(!e[i].frame(t,()->{
       GLES20.glEnable(GLES20.GL_SCISSOR_TEST);
       for(int q=0;q<4;q++){
        GLES20.glScissor((q%2)*80,(q/2)*60,80,60);
        int lane=k==4?q:k;
        GLES20.glClearColor(.12f+.7f*(lane%2),.12f+.7f*(lane/2),.06f+.07f*frame,1);
        GLES20.glClear(GLES20.GL_COLOR_BUFFER_BIT);
       }
       GLES20.glDisable(GLES20.GL_SCISSOR_TEST);
      }))throw new Exception("frame rejected "+k+"/"+frame);
      if(!eglGetCurrentSurface(EGL_DRAW).equals(s))throw new Exception("restore");
     }
    }finally{for(SurfaceEncoder352 x:e)if(x!=null){x.releaseWindow();x.finish(null);}}
    if(!done.await(180,TimeUnit.SECONDS))throw new Exception("timeout");
    JSONArray tracks=new JSONArray();for(JSONObject row:reports)tracks.put(row);
    JSONObject spec=new JSONObject().put("lanes",lanes).put("fps",25).put("w",160).put("h",120);
    JSONObject data=new JSONObject().put("id","synthetic-5-encoders").put("tracks",tracks).put("marksUs",new JSONArray())
     .put("firstNs",epoch).put("lastNs",epoch+440000000L).put("request",spec).put("submittedPairs",12);
    java.nio.file.Files.write(new java.io.File(getFilesDir(),"movie.json").toPath(),data.toString().getBytes("UTF-8"));
    info("elapsedMs="+(System.nanoTime()-epoch)/1000000);
'''+s[s.index('    info("DONE")'):]
(d/'Probe.java').write_text(s)
(d/'AndroidManifest.xml').write_text((p/'AndroidManifest.xml').read_text().replace('example.muxtest353','example.gyfive357').replace(' <uses-permission android:name="android.permission.RECORD_AUDIO"/>','').replace(' <uses-permission android:name="android.permission.CAMERA"/>',''))
(d/'build.sh').write_text((p/'build.sh').read_text().replace(str(p),str(d)).replace('build/mux353','build/five357'))
