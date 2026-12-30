from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0].replace("af=[0,1],","af=[0,1,4],faceRead351=True,faceCount351=5,faceModes351=[0,1,2],maxAf=1,maxAe=1,")
exec(s+"""
 hit('专业');hit('眼部追踪')
 assert ev("cmds.at(-1)[1].eye351&&cmds.at(-1)[1].afMode===4")
 ev('''()=>{
  window.i351=0;window.frame351=(faces=[],g=[2.125,1,1,1.75],sn=null,physical='4')=>photo344.event('status',{lane:0,turn351:90,session:epoch,seq351:sn??cmds.at(-1)[1].seq351,meta:{frameNumber:++i351,physical,iso:120,wb:1,awbState:2,af:2,afMode:4,gain351:g,effectiveZoom:1,geometry:{cropWidth:4000,cropHeight:3000}},eyes351:faces})
  window.mine=[{id:4,side:0,score:90,u:.43,v:.52}];frame351(mine)
 }''')
 print('eye hit',ev('cmds.at(-1)'))
 assert ev("!!$('eye351-0')&&cmds.at(-1)[1].fx===.43&&cmds.at(-1)[1].fy===.52")
 assert ev("$('eye351-0').dataset.ok==='false'")
 ev("frame351([],null,0)");assert ev("!!$('eye351-0')")
 ev("frame351(mine)");assert ev('cmds.length===2')
 ev("frame351()");assert ev("!$('eye351-0')&&!('fx' in cmds.at(-1)[1])")
 print('PASS C05 projected eye + AF-C command, jitter, stale and empty face data')

 ev("window.heldNode=$('eyeInfo351');frame351([],null,null,'5')")
 assert ev("heldNode.isConnected && document.querySelectorAll('#gray352').length===1")
 ev("window.heldGroup=document.querySelector('#tray344 h3');heldGroup.click()")
 assert ev("heldGroup.getAttribute('aria-expanded')==='false'")
 hit('收起参数');hit('专业')
 assert ev("document.querySelector('#tray344 h3').getAttribute('aria-expanded')==='false'")
 ev("document.querySelector('#tray344 h3').click()")
 assert ev("document.querySelector('#tray344 h3').getAttribute('aria-expanded')==='true'")
 assert not errs,errs
 print('PASS initial eye point cannot claim AF; refreshed gray card retained sibling; fold persisted within session')
""")
