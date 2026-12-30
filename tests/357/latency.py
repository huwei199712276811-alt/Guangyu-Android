import json,subprocess,statistics,sys
from pathlib import Path
for folder in sys.argv[1:]:
 root=Path(folder)
 j,=root.glob('*/movie.json')
 m=json.loads(j.read_bytes())
 photo,=root.glob('*/meta.json')
 a=json.loads(photo.read_bytes())
 print(folder,'clock',m['clock'],'input intervals >1.5x',m['inputLongIntervals'],'rate skips',m['skippedByRate'],'skew skips',m['skewSkips'])
 print('snapshot callback, save, elapsed ms',a.get('captureCallbackMs0'),a.get('saveMs0'),a.get('elapsedMs'))
 for t in m['tracks']:
  fn=j.parent/t['file']
  data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-of','json',fn]))
  stream={s['codec_type']:s for s in data['streams']}
  for key,s in stream.items():
   pk=[p for p in data['packets'] if p['stream_index']==s['index']]
   for k in ['pts','dts']:
    ts=[int(p[k]) for p in pk]
    assert all(y>x for x,y in zip(ts,ts[1:]))
   timing=[float(p['pts_time']) for p in pk]
   gaps=[1000*(y-x) for x,y in zip(timing,timing[1:])]
   print(fn.name,key,len(timing),'packets, median/max ms',round(statistics.median(gaps),3),round(max(gaps),3))
   if key=='video':
    print('measured fps',round(1000/statistics.mean(gaps),3),'target',m['request']['fps'],'same long intervals as input',sum(x>1500/m['request']['fps'] for x in gaps)==m['inputLongIntervals'])
  if 'audio' in stream:
   x=stream['audio'];y=stream['video']
   print('tail ms',round(1000*(float(x['start_time'])+float(x['duration'])-float(y['start_time'])-float(y['duration'])),3))
   print({k:t.get(k) for k in ['aacPrimingFrames','audioCaptureGaps','audioMissingFrames','audioGaps','audioTimestampFallbacks','nonzeroInput','clockMaxLagUs']})
   assert int(x['sample_rate'])==48000 and x['channels']==1
  elif m['request'].get('sound'):assert fn.name!='render.mp4'
