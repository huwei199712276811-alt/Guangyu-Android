from pathlib import Path
import csv,json,hashlib,subprocess
d=Path('tests/357')
rows=[]
def digest(p):return hashlib.file_digest(p.open("rb"),'sha256').hexdigest()
for batch in ['356','357']:
 base=Path('tests')/batch
 for line in (base/'mux/events.log').read_text().splitlines():
  if ' issue=' not in line:continue
  meta=json.loads(line[line.index('{"file"'):])
  f=base/'mux'/meta['file']
  assert f.stat().st_size==meta['bytes']
  probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_packets','-of','json',f]))
  tracks={s['codec_type']:s for s in probe['streams']}
  assert int(tracks['video']['nb_frames'])==meta['frames']==20
  assert ('audio' in tracks)==(f.name=='sound.mp4')
  if 'audio' in tracks:
   a=tracks['audio'];assert a['codec_name']=='aac' and int(a['sample_rate'])==48000 and a['channels']==1
   assert sum(p['stream_index']==a['index'] for p in probe['packets'])==meta['audioPackets']
   ms=round((float(a['duration'])+float(a['start_time'])-float(tracks['video']['duration'])-float(tracks['video']['start_time']))*1000,3)
  else:ms=''
  row={'batch':batch,'sha256':digest(f),'tailMs':ms}
  row.update({k:meta.get(k,'') for k in ('file','frames','audioPackets','audioGaps','audioCaptureGaps','audioMissingFrames','aacPrimingFrames','audioClockReads','audioTimestampFallbacks','hardwareAudioAnchor','clockMaxLagUs','maxFrameIntervalUs','intervalsOver1p5','nonzeroInput')})
  rows.append(row)
  print(batch,f.name,'tailMs',ms,'missingMs',round(meta['audioMissingFrames']/48,3),'captureGaps',meta['audioCaptureGaps'],'maxFrameGapMs',meta['maxFrameIntervalUs']/1000)
assert len(rows)==4
with (d/'mux.csv').open('w',encoding='utf-8-sig',newline='') as out:
 w=csv.DictWriter(out,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
