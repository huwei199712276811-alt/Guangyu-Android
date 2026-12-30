import subprocess,json,sys
for name in sys.argv[1:]:
 stream=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','a','-show_packets','-of','json',name]))
 pts=[float(s['pts_time']) for s in stream['packets']]
 data=subprocess.check_output(['ffmpeg','-v','error','-i',name,'-map','0:a','-f','s16le','-'])
 interval=[b-a for a,b in zip(pts,pts[1:])]
 print(name,'PCM sample count',len(data)//2,'duration s',len(data)/96000,'timeline s',pts[-1]-pts[0]+1024/48000,'max gap ms',round(max(interval)*1000,3),'gaps > 2x AAC frame',sum(q>2048/48000 for q in interval))
