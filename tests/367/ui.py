from pathlib import Path
import os
assert os.environ['APK']
s=Path('checkMovie352.py').read_text()
i=s.index(" hit('切回拍照')",s.index("1690.3 ms"))
s=s[:i]+''' assert not ev("$('movieList352').textContent.includes('连续零采样')")
 ev("photo344.event('clips352',[{id:'abc',at:13480000,tracks:[{file:'render.mp4',bytes:12345}],measurements:[{file:'render.mp4',frames:54,fps:0.765,maxFrameIntervalUs:3716411,audioPackets:3251,audioEndDeltaUs:-9911,nonzeroInput:true,inputRate:48000,inputPeak16:10,inputZeroFrames:2922614,inputMaxZeroFrames:2878695,audioCaptureGaps:1,audioMissingFrames:480}]}])")
 assert ev("['最长连续零采样 59.973 秒','10/32768','采集缺口 1 处','补位 10.0 ms','不含补位'].every(k=>$('movieList352').textContent.includes(k))")
 p.wait_for_timeout(200)
 p.screenshot(path='tests/367/input.png')
 print('PASS synthetic records, old schema and separate zero run and repair durations')
'''+s[i:]
exec(compile(s,'checkMovie352.py','exec'),{'__name__':'__main__','__file__':str(Path('checkMovie352.py').resolve())})
