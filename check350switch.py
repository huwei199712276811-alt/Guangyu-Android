from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0]
exec(s+"""
 def lens(id):
  hit('镜头 · 多摄')
  p.locator('#tray344 .lensCard348[data-lens="'+id+'_"]').click()
  ready();p.wait_for_timeout(400);hit('收起参数')
  p.wait_for_timeout(260)
  assert not ev("$('fire344').disabled")
 def state():
  return ev("JSON.parse(localStorage['lg344.session347'])")
 hit('专业');hit('手动曝光');slide('ISO',632)
 hit('画幅');hit('4:5')
 lens('1')
 a=state();print('FRONT',a['lanes'][0]['id'],a['lanes'][0]['fit'],a['layout']['ratioTitle'])
 hit('画幅');hit('自拍成片镜像');hit('收起参数')
 lens('0')
 b=state();print('REAR',b['lanes'][0]['id'],b['lanes'][0]['fit'],b['lanes'][0]['settings'])
 lens('1')
 c=state();print('FRONT AGAIN',c['lanes'][0]['id'],c['lanes'][0]['mirrorOutput'])
 hit('拍照')
 v=ev('shot');print('FROZEN',v['geometry']['output'],v['geometry']['composition'])
 assert [a['lanes'][0]['id'],b['lanes'][0]['id'],c['lanes'][0]['id']]==['1','0','1']
 assert b['lanes'][0]['settings'].get('iso')==632 and not b['lanes'][0]['mirrorOutput']
 assert c['lanes'][0]['mirrorOutput']
 assert v['geometry']['output']==[800,1000] and v['geometry']['composition'][0]['dst']==[0,0,800,1000]
 assert not errs,errs
 print('PASS single camera switch restores physical settings, 4:5 native crop preserved, host only')
""")
