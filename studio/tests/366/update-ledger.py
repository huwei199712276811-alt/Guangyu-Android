from pathlib import Path
import csv,collections,json
d=Path('tests/366')
def read(path):
 with open(path,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
rows=read('tests/360/ledger.csv');raw=read('tests/354/directives.csv')
assert len(rows)==len(raw)==8587
assert all(all(a[k]==v for k,v in b.items()) for a,b in zip(rows,raw))
def save(name,data):
 with (d/name).open('w',newline='',encoding='utf-8-sig') as f:
  w=csv.DictWriter(f,fieldnames=list(data[0]));w.writeheader();w.writerows(data)
 print(name,len(data),collections.Counter(r['本次结论'] for r in data))
def links(*paths):
 return '，'.join(p for p in paths if (Path('tests')/p).exists() and (Path('tests')/p).stat().st_size>0)
cam=links('366/host.log','366/replay/events.log','366/slow/validate.log','366/short/validate.log','366/slow/manual/events.log','366/short/manual/events.log','365/slow/validate.log','365/slow/manual/events.log','364/short/validate.log','364/short/manual/events.log','365/short/validate.log','365/short/manual/events.log','365/ui/rate.log','365/rate.log')
live=links('364/pin.log','357/motion','357/live/result.log','364/live/events.log','365/live/events.log','354/checkLive354.log')
mic=links('360/short-retry/validate.log','361/short/validate.log','362/spool.log','362/spill/result.log','363/window.log','365/markers/result.log','365/short/queue.log')
ui=links('365/ui/result.log','365/ui/rate.log','365/ui','365/control/editor.log')
web=links('365/sites.log','365/check71web.log','365/check73web.log','365/transfer.log','365/control/editor.log')
items=[]
for x in rows:
 i=int(x['行']);s=x['文件'];info=None
 if '最终标准化' in s:
  if i in (1484,1486,1494,1503,1506,1514):
   info=('部分实现','camera352.js setupLive354 / resetLive354，LightCamera.movieCommand',ui,'模拟桥接验证，需实拍切换、回看和完整交互')
  elif i in (1485,1487,1491,1492,1493,1499,1504,1516,1564):
   info=('部分实现，存在失败','LightCamera.Lane.take，Live354.freeze，MotionRing354.Pin，MotionPhoto354.write',live,'延迟写盘的合成窗口通过，动态实况未完成全链验收')
  elif i in (1488,):
   info=('部分实现','LiveSound354.slice / encode，Live354.freeze',links('356/live-audio/result.log','357/motion','364/pin.log'),'实际麦克风与实况音频联合验证未完成')
  elif i in (1495,1496,1505,1515,1517,1518,1548,1549,1550,1565):
   info=('部分实现','Live354.Track，MovieSession352.feed，LightPreview.draw，SurfaceEncoder352.pairedFrame',links('357/parallel','364/pin.log','365/ui/rate.log','365/multi.log'),'独立编码流、模拟布局与物理镜头并发分开验收，尚缺物理多摄验证')
  elif i in (1500,1522,1523,1524,1525,1526,1557,1558):
   info=('部分核对','LightPreview.draw，Live354.Track.draw，MovieSession352.feed',links('363/uniforms.log','354/checkLive354.log','354/checkCapture352.log'),'尚缺固定场景、各路成片与色彩差异实测')
  elif i in (1530,1531,1554):
   info=('部分实现','camera352.js recordEvent352 / movieLock352，MovieSession352.submittedRates，PreviewTiming351.rate',ui,'已提交帧率与落盘帧率各自记录。界面图为浏览器模拟回调，不能替代实机截图或录屏')
  elif i in (1535,1536,1537,1538,1539,1540,1543,1544,1545,1562):
   info=('部分实现','VideoMatrix352，EncoderTrial352，LightCamera，PreviewTiming351.period',links('360/period.log','354/checkMatrix352.log','354/checkMovie352.log','365/rate.log'),'厂商公布规格不等于实际开放，需逐镜头会话和帧率测试')
  elif i in (1553,1563):
   info=('部分实现，存在失败','LightCamera.Lane.take，Group.snapshotDeadline / saved，SnapshotWrite366，MovieSession352.stop / feed，MovieFile352.capture / pump，PcmSpool362，AudioClock354.covers',cam+'，'+mic,'帧配对、采集、AAC、独立 JPEG、长间隔及首尾差分别见实测表，未完成整体验收')
  elif i in (1566,1567):
   info=('真机未验收','第一阶段 S5/S6',links('351/真机验收记录.csv'),'待小米 14 Ultra 验证')
 if s=='web-workbench.txt' and i in range(6,25,2):info=('未通过完整验收',x['复核范围'],web,x['未关闭事项'])
 if '第二阶段-Compositor' in s or '第一阶段全部研发与第二阶段' in s and i>=21:info=('未进入第二阶段','','','第一阶段存在未完成事项')
 if info is None:info=('沿用前期记录，未新增逐条结论','','','保留历史状态及限制，未核实的项目不计为通过')
 x.update(dict(zip(['本次结论','本次相关代码或范围','本次相关证据（tests 下）','本次未关闭事项'],info)))
 if info[0]!='沿用前期记录，未新增逐条结论':items.append(x)
save('ledger.csv',rows);save('focus.csv',items)
