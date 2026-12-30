"""Bridge tests in packaged HTML. No physical calibration or hardware verdict."""
from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0]
# LightCamera.java ready sends only stream properties, never the requested settings.
s=s.replace('...l,turn:i?', 'id:l.id,pid:l.pid,size:l.size,raw:l.raw,turn:i?')
exec(s+"""
 hit('专业')
 assert not p.locator('#tray344').get_by_role('button',name='眼部追踪').count()
 print('PASS unavailable full landmarks do not enable tracking')
 ev("window.prompt=()=> '5000'")
 hit('采集灰卡')
 ev('''()=>{window.fill351=(g)=>photo344.event("status",{session:epoch,lane:0,meta:{wb:1,physical:'4',awbState:2,af:2,gain351:g,effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}}});
 window.steady=[2,1,1,1.6];for(let k=0;k<12;k++)fill351(k%2?steady:[2.5,1,1,1.2])}''')
 assert not ev("Object.keys(localStorage).some(k=>k.includes('card351'))")
 ev("()=>{for(let i=0;i<8;i++)fill351(steady)}")
 assert ev("Object.keys(localStorage).some(k=>k.includes('card351'))")
 pick('传感器白平衡','手动白平衡');hit('使用灰卡参考')
 slide('色偏',12);p.wait_for_timeout(280)
 ev("photo344.event('pause',{});photo344.event('resume',{})")
 ev("d=>photo344.event('matrix',d)",matrix)
 assert ev("!testL[0].settings.gray351&&testL[0].settings.bias===12")
 ev("cmds.length=0")
 ready();p.wait_for_timeout(180)
 assert ev("cmds.length===1 && cmds[0][1].gray351.length===5 && cmds[0][1].gray351.every((x,i)=>Math.abs(x-[5000,2,1,1,1.6][i])<1e-12) && cmds[0][1].bias===12"),ev("cmds")
 ev("photo344.event('pause',{});photo344.event('resume',{})")
 ev("d=>photo344.event('matrix',d)",matrix)
 assert ev("!testL[0].settings.gray351")
 ev("cmds.length=0;photo344.event('ready',{session:++epoch,rotation:0,shared:false,lanes:testL.map(l=>({id:l.id,pid:l.pid,size:l.size,raw:l.raw,turn:90,preview:'1280x720'}))})")
 ev("photo344.event('status',{session:epoch,lane:0,meta:{physical:'5',effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}}})")
 assert ev('cmds.length===1&&!cmds[0][1].gray351&&!cmds[0][1].grayId351')
 assert not errs,errs
 print('PASS unstable card excluded, confirmed same-lens resume restores gain once and retains tint, changed lens never receives anchor')
""")
