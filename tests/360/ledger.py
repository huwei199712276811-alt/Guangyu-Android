from pathlib import Path
import csv,collections
t=Path('tests/360')
web=[
('WebNode.java 281–354, NodeSession.java 48–62','WebView 能力与脚本','WebView 渲染进程、真实站点功能及 AndroidX 能力分支'),
('WebNode.java mode354 201,229','移动和桌面模式','Pinterest 实页布局和网站记忆'),
('LensFlow.java 113,136','搜图入口','同账户同图和同参数对比'),
('WebNode.java 353,393,401','选取、粘贴和复用','跨站点实传和授权'),
('Downloads354.java 60,71, Transfer354.java 21','回贴与转存','并行、重试、真实下载稳定性和异常恢复'),
('WebNode.java 183–207, NodeSession.java 68,77','标签和历史','系统回收、恢复与导航'),
('WebNode.java 181, NodeSession.java 125','后台资源','连续切换的内存、速度和稳定性'),
('BrowseRules.java 63–71, WebNode.java 287','信任边界','实机登录、权限确认、站点隔离与跨站跳转'),
('tests/360/sites.log','实站连接失败','未建立实站基线，未通过实施顺序及整体验收'),
('小米14 Ultra','验收未执行','真实账户与五站、对照机、旧版和 Chrome 各项指标')]
with open('tests/357/ledger.csv',encoding='utf-8-sig') as f:
 rd=csv.DictReader(f);rows=list(rd);cols=rd.fieldnames+['AV360复核','复核范围','新增或交叉引用证据（tests 下）','未关闭事项']
assert len(rows)==8587
for r in rows:
 name=r['文件'];i=int(r['行'])
 info=('沿用旧记录，未新增判断','','','保留前列全部边界')
 if name=='web-workbench.txt' and i in range(6,25,2):
  src,feature,limit=web[(i-6)//2]
  info=('未通过完整验收',src+' · '+feature,'360/sites.log, 360/control, 360/check71web.log, 360/check73web.log, 360/transfer.log（含模拟页面）',limit)
 if '最终标准化' in name:
  if 1483<=i<=1526 or i==1564:
   info=('部分覆盖，动态实况失败','Live354, MotionRing354, LiveSound354','357/motion, 357/live','合成源测试仅验证封装时序。真实预录、动态质量、颜色及跨图库兼容性未通过完整验收')
  if i in (1530,1531,1554):
   info=('部分覆盖','camera352.js, LightCamera','360/route.log, 360/control, 360/short, 360/slow','需完整界面操作、生命周期、授权、各模式验证')
  if 1533<=i<=1540:
   info=('部分覆盖','PreviewTiming351, LightCamera, MovieSession352','360/period.log, 360/slow, 360/short-retry','手动曝光约束为配置计算，实际编码档位、帧率与小米硬件能力仍待验证')
  if i in (1543,1544,1545,1562):
   info=('部分覆盖','Camera2, GLES, MovieSession352','357/manual, 360/short, 360/slow','高速、镜头组合、并行、连续性能未通过完整验收')
  if i in (1548,1549,1550,1565):
   info=('合成输入验证','MovieSession352, MovieFile352','357/parallel','多编码器用生成的图案输入，不能证明物理相机并发')
  if i in (1553,1563):
   info=('存在失败','MovieFile352, MovieSession352','357/sound/manual, 358/markers, 359/sound, 360/short-retry','虚拟麦克风联录需要检查帧对应、录音缺口、长间隔及同步')
  if 1566<=i<=1569:info=('真机未验收','保留原要求','','需要单项实测')
 if '第二阶段-Compositor' in name: info=('按顺序未进入第二阶段','','','等待第一阶段完成')
 r.update(zip(cols[-4:],info))
for filename,data in [('ledger.csv',rows),('web.csv',[r for r in rows if r['文件']=='web-workbench.txt'])]:
 with (t/filename).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=cols);w.writeheader();w.writerows(data)
 print(filename,len(data),collections.Counter(r[cols[-4]] for r in data))
