from pathlib import Path
source=Path('check348details.py').read_text()
prefix=source[:source.index(' ev("""()=>{window.tick348')]
exec(compile(prefix+"""
 hit('专业');hit('手动曝光');slide('ISO',640);slide('变焦 ×',2)
 p.wait_for_timeout(250)
 original=ev("JSON.parse(localStorage['lg344.session347']).lanes[0]")
 assert original['settings']['iso']==640 and original['settings']['zoom']==2
 hit('镜头 · 多摄');hit('原生焦段')
 assert ev("testL[0].pid==='5'&&testL[0].settings.zoom===1&&testL[0].size==='1000x750'")
 ready();assert ev("$('fire344').disabled")
 assert not p.locator('#zoomRail348 [data-zoom="2"]').count()
 p.locator('#zoomRail348 [data-lens="0_4"]').click()
 assert ev("testL[0].pid==='4'&&testL[0].settings.zoom===1")
 ready()
 ev("photo344.event('pause',{});photo344.event('resume',{})")
 ev("d=>photo344.event('matrix',d)",matrix)
 ready()
 assert ev("testL[0].pid==='4'&&testL[0].settings.zoom===1")
 hit('自动焦段')
 v=ev("testL[0]")
 assert v['settings']['zoom']==2 and v['size']==original['size'] and v['settings']['iso']==640 and v['settings']['pro'] and not v['pid'],v
 assert not errs,errs
 print('PASS synthetic 2x, manual ISO 640, two native lens switches, pause and resume, local 1x, automatic mode restoration')
""",'optical','exec'))
