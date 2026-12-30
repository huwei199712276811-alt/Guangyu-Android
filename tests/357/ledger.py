import csv,collections
from pathlib import Path
def read(name):
 with open('tests/'+name,encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
src=read('354/directives.csv')
prior=read('353/camera.csv')
old={(x['原文行'],x['分句'],x['原文']):x for x in prior}
assert len(src)==8587
stats=collections.Counter()
web=[
 ('MainActivity / 浏览器引擎与桥接','缺设备内核兼容性验收'),
 ('站点模式与 UA','缺手机和桌面同页对比'),
 ('Pinterest','缺同账号同图结果比对'),
 ('上传与剪贴板','模拟 Lens 和 Photopea，缺真实上传'),
 ('下载队列','传输断点和取消有测试，缺外站验收'),
 ('导航和站点记忆','缺设备状态恢复验收'),
 ('标签资源管理','缺长时间运行数据'),
 ('本地与第三方隔离','缺完整设备级权限测试'),
 ('推荐执行次序','实站连接失败，未通过'),
 ('小米 14 Ultra 验收','未执行')]
with open('tests/357/ledger.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow([*src[0],'原有状态','原有入口','原有测试','原有边界','本轮状态','相关代码或范围','本轮相关证据（tests 下）','仍需核对'])
 for x in src:
  name=x['文件'];n=int(x['行'])
  prev=old.get((x['行'],x['分句'],x['正文']),{}) if '最终标准化' in name else {}
  detail=[prev.get(k,'') for k in ['本次状态（非总验收）','相关实现入口','相关测试','测试边界或门禁']]
  state='未逐项复核';code=proof='';remain='按原文逐项复核，不能由相邻项目推定'
  if prev:stats['准确匹配历史条目']+=1;state='保留原判，未复验'
  if '最终标准化' in name:
   if 1483<=n<=1526:
    state='部分验证';code='Live354 / LiveSound354 / MotionRing354 / MotionPhoto354 / LightCamera'
    proof='357/host.log, 356/live, 356/live-audio, 357/live, 357/motion';remain='实况预缓冲、封面、录音和相册需整链通过。356 回退超时。357 保留静态，动态未就绪'
   elif 1527<=n<=1567:
    state='部分验证';code='MovieSession352 / MovieFile352 / AacTiming355 / AudioClock354 / LightCamera'
    proof='354/markers, 356/audio.log, 356/multi.log, 356/mux, 356/manual, 357/mux.csv, 357/manual, 357/parallel, 357/stall'
    remain='模拟器有采集缺口、长帧。实际并发镜头、声画和长录未验收'
  elif '第二阶段-Compositor' in name:
   state='未进入第二阶段';remain='第一阶段尚未完成'
  elif '光谱冲印' in name:
   if 53<=n<=101:
    state='部分验证';code='darkroom/core / assets/lab';proof='356/parameters.csv, 356/defaults.csv, 356/materials.csv, 356/fields.csv, 356/print-boundaries.csv, 356/spectral.log, 356/checkPrint354.log';remain='尚缺设备端整链及独立物理参考验证'
   elif n>=103:
    state='待逐项核对独立相纸及后续条款';remain='未确认冲印验收通过，不能把胶片相纸组合计为独立相纸'
  elif '片边' in name:
   state='有模块回归，未逐项复核';code='片边';proof='350/frames.log';remain='成片与实机取景仍需核对'
  elif name=='web-workbench.txt' and n in range(6,25,2):
   state='部分验证';code,remain=web[(n-6)//2];proof='357/check71web.log, 357/check73web.log, 357/transfer.log, 357/sites.log, 356/control, 357/control'
  stats[state]+=1;w.writerow([*x.values(),*detail,state,code,proof,remain])
print(len(src),stats)
