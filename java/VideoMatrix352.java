package studio.lut.printlab;
import android.media.*;
import android.hardware.camera2.*;
import android.hardware.camera2.params.*;
import android.graphics.SurfaceTexture;
import android.os.Build;
import android.util.*;
import java.util.*;
import org.json.*;

/** The capability table is a set of candidates, never a claim of simultaneous support. */
final class VideoMatrix352 {
 static final class Encoder {
  final MediaCodecInfo info;
  final String mime;
  final MediaCodecInfo.VideoCapabilities video;
  final int instances;
  Encoder(MediaCodecInfo i,String type,MediaCodecInfo.CodecCapabilities c){
   info=i;mime=type;video=c.getVideoCapabilities();instances=c.getMaxSupportedInstances();
  }
  boolean accepts(int w,int h,int fps){
   try{return fps>0&&video.areSizeAndRateSupported(w,h,fps);}catch(IllegalArgumentException bad){return false;}
  }
 }
 static List<Encoder> list(){
  ArrayList<Encoder> a=new ArrayList<>();
  for(MediaCodecInfo i:new MediaCodecList(MediaCodecList.REGULAR_CODECS).getCodecInfos()){
   if(!i.isEncoder()||Build.VERSION.SDK_INT>=29&&i.isAlias())continue;
   for(String type:i.getSupportedTypes())if(type.equals("video/avc")||type.equals("video/hevc")){
    try{
     MediaCodecInfo.CodecCapabilities c=i.getCapabilitiesForType(type);
     for(int f:c.colorFormats)if(f==MediaCodecInfo.CodecCapabilities.COLOR_FormatSurface){a.add(new Encoder(i,type,c));break;}
    }catch(RuntimeException ignored){}
   }
  }
  return a;
 }
 static JSONArray rates(Range<Integer>[] ranges)throws JSONException{
  JSONArray a=new JSONArray();
  if(ranges!=null)for(Range<Integer> r:ranges)a.put(new JSONArray().put(r.getLower()).put(r.getUpper()));
  return a;
 }
 static JSONObject read(CameraCharacteristics c,Size current)throws JSONException{
  StreamConfigurationMap map=c.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP);
  Range<Integer>[] ranges=c.get(CameraCharacteristics.CONTROL_AE_AVAILABLE_TARGET_FPS_RANGES);
  JSONArray codecs=new JSONArray(),standard=new JSONArray(),fast=new JSONArray(),warnings=new JSONArray();
  List<Encoder> es=list();
  for(Encoder e:es)codecs.put(new JSONObject().put("name",e.info.getName()).put("mime",e.mime).put("instances",e.instances)
    .put("minBps",e.video.getBitrateRange().getLower()).put("maxBps",e.video.getBitrateRange().getUpper())
    .put("hardware",Build.VERSION.SDK_INT>=29?e.info.isHardwareAccelerated():JSONObject.NULL));
  Size[] sizes=map.getOutputSizes(SurfaceTexture.class);
  if(sizes!=null)for(Size s:sizes){
   long ns=0;
   try{ns=map.getOutputMinFrameDuration(SurfaceTexture.class,s);}catch(RuntimeException ex){warnings.put(s+" 未报告最小帧间隔");}
   JSONArray matches=new JSONArray();
   if(ranges!=null)for(int i=0;i<ranges.length;i++){
    int fps=ranges[i].getUpper();
    if(ns>0&&fps*ns>1001000000L)continue;
    for(int j=0;j<es.size();j++){
     Encoder e=es.get(j);
     boolean a=e.accepts(s.getWidth(),s.getHeight(),fps),b=e.accepts(s.getHeight(),s.getWidth(),fps);
     if(a||b)matches.put(new JSONArray().put(i).put(j).put(a).put(b));
    }
   }
   standard.put(new JSONObject().put("size",s.toString()).put("minFrameNs",ns).put("matches",matches));
  }
  try{Size[] fastSizes=map.getHighSpeedVideoSizes();
   if(fastSizes!=null)for(Size s:fastSizes)fast.put(new JSONObject().put("size",s.toString()).put("rates",rates(map.getHighSpeedVideoFpsRangesFor(s))));
  }catch(RuntimeException x){warnings.put("高速会话未报告");}
  return new JSONObject().put("active",current.toString()).put("codecs",codecs).put("rates",rates(ranges)).put("standard",standard).put("highSpeed",fast).put("warnings",warnings);
 }
}
