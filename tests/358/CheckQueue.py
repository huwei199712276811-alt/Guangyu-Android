from pathlib import Path
import json,sys,subprocess
p=Path(sys.argv[1]);x,=p.glob('*/movie.json')
m=json.loads(x.read_bytes())
a,v=m['tracks']
print('submitted',m['submittedPairs'],'stored',a['frames'],v['frames'],'clock',m['clock'],'arrival ms',m['arrivalDelayNs']/1e6,'issue',m.get('issue'))
for k in ['audioPackets','audioGaps','audioCaptureGaps','audioFirstUs','audioLastUs','audioEndDeltaUs','nonzeroInput','pcmPeakBlocks','pcmLimitBlocks','largestAudioWriteFrames','aacPrimingFrames','clockMaxLagUs']:
 print(k,v.get(k))
assert a['frames']==v['frames']==m['submittedPairs']
assert m['request']['sound'] and v['audioPackets']>0 and v['pcmPeakBlocks']<=v['pcmLimitBlocks']
assert not m.get('issue') or '音频队列超限' not in m['issue']
print('PASS queue and paired frame accounting only')
