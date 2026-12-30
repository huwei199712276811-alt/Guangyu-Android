from pathlib import Path
s=Path('checkLive354.py').read_text().split('exec(s+')[0]
exec(s)
exec(s+"""
 hit('镜头 · 多摄');hit('0 + 1');ready();p.wait_for_timeout(380)
 hit('画幅');hit('左右');hit('录像');hit('切换到录像');p.wait_for_timeout(250)
 def verify_lane(i):
  hit('读取当前镜头规格')
  assert ev('asked[0]')==i
  ev('''i=>photo344.event('videoMatrix352',{lane:i,session:epoch,id:String(i),pid:'',serial:asked[1],timing:[120,34,51,120,28.5],matrix:{active:'1280x720',codecs:[{name:'fixture',mime:'video/avc',hardware:false,minBps:5000,maxBps:3000000,instances:3}],rates:[[15,30]],standard:[{size:'1280x720',matches:[[0,0,true,true]]}],highSpeed:[]}})''',i)
  p.locator('#stream352 summary').filter(has_text='连续编码检测').click()
  hit('fixture · 30 fps')
  assert ev('tried[0]')==i
  ev('''i=>photo344.event('trial352',{session:epoch,lane:i,serial:tried[1],name:'fixture',requested:30,count:70,keys:2,durationUs:2700000,fps:25.9,bytes:262144})''',i)
 verify_lane(0)
 hit('开始录像');assert ev('!window.command')
 hit('B 路 待检测');verify_lane(1)
 hit('收起参数');p.wait_for_timeout(250);hit('开始录像')
 print(ev('JSON.stringify([command[0],command[1].outputBoxes,command[1].w,command[1].h])'))
 assert ev("command[0]==='start'&&command[1].lanes.length===2&&command[1].outputBoxes.length===2&&command[1].outputBoxes[1][1]>.45&&!command[1].sound")
 ev('''()=>{photo344.event('record352',{session:epoch,state:'recording',id:'active',timeMs:500,freeMb:200,targetFps:30});photo344.event('record352',{session:epoch,state:'idle',id:'old'})}''')
 hit('截帧');assert ev("command[0]==='frame'")
 hit('抓拍 JPEG');assert ev("command[0]==='jpeg'")
 hit('停止并保存');assert ev("command[0]==='stop'")
 assert not errs,errs
 print('PASS lane prerequisites, side-by-side, late id ignored, marks, JPEG, stop. Simulated bridge only.')
 b.close()
""")
