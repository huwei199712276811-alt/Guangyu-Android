from pathlib import Path
import json,csv,re,hashlib,sys
t=Path("tests");d=t/"366"
def content(p):
 p=Path(p);return p.read_text(errors='replace') if p.is_file() else ''
def checksum(p):return hashlib.sha256(p.read_bytes()).hexdigest()
res=[]
def check(name,state,test,log):
 res.append(dict(范围=name,状态=state,实测和限制=test,证据=log))
def count(pattern,path):
 return len(re.findall(pattern,content(path)))
assert checksum(Path('build/Guangyu-3.4.8-beta.6.apk'))==content(d/'current.sha256').split()[0]
host=content(t/'354/final-regression.log')
assert 'PASS 26 host test groups' in host and '475 device NOT_RUN' in host
assert 'repeat signing produced identical APK bytes' in content(t/'348/reuse.log')
assert 'Verified using v3 scheme (APK Signature Scheme v3): true' in content(d/'verify.log')
assert all(a.endswith('True') for a in content(t/'365/clean-files.log').splitlines()) and len(content(t/'365/clean-files.log').splitlines())==43
check('前批次 AV365 构建','通过','版本码 34806，Beta 6，v3 签名，同一输入重复签名一致。干净重编 43 个非签名文件相同，整包哈希不同。','365/verify.log, reuse.log, clean-files.log, clean-build.log')
assert "PASS 15" in content(d/'host.log')
check('AV366 构建','通过','同版本码测试包，v3 签名，同一输入重复签名一致。SHA-256 '+content(d/'current.sha256').split()[0],'366/build.log, 366/verify.log, 348/reuse.log')
check('AV366 JPEG 迟到','主机通过','15 项，重放 AV365 慢快门记录，晚于超时 1646 毫秒。','366/host.log, 366/before/meta-on-device.json')
r=content(d/'replay/events.log')
check('AV366 保存回调重放','模拟通过' if 'PASS ' in r else '未取得通过记录','使用模拟回调和先前摄像头 JPEG，非实时采集。'+r[-135:],'366/replay/events.log')
check('AV366 历史回归' ,'通过指定范围','26 组主机通过，475 条跟踪记录不代表真机通过。','354/final-regression.log, 348/status')
check('摄像界面','模拟通过','APK 内资源，模拟回调，检查单路、双路、四路，含目标、等待帧、已提交速率和长间隔。','365/ui/rate.log, ui/result.log, rate.log')
check('实况延迟写盘','合成通过','延迟 10 秒仍保留 89 个图像单元，检查时间戳变化与超过 300 ms 的缺口。','364/pin.log')
check('PCM 队列','通过指定范围','31,942 块顺序测试、8,500 块并发测试、4 组错误长度。曾发现满队列释放后无法再次写入，修复后同例通过。','362/initial-failure.log, spool.log')
check('音频预录窗口','数学通过','576,003 个采样位置和 12 个边界。该验证不证明实拍内容同步。','363/window.log')
for f in ['362/markers','362/spill','365/markers']:
 b=t/f;r=content(b/'result.log')
 if 'PASS synthetic PCM' in r and (f!='362/spill' or 'PASS 18 of 20' in r):
  state='合成通过';desc=' / '.join(r.splitlines()[:3])
  if f=='362/spill':desc+='。专用测试将内存限额设为两块，20 块中 18 块写入临时文件。'
 else:
  state='未取得通过记录';desc=content(b/'run.log').strip()[-180:] or '此次尚未执行完'
 check(f+' 编解码脉冲',state,desc,f+'/run.log, events.log, result.log')
for f in ['357/manual','357/sound/manual','360/short-retry/manual','361/short/manual','364/short/manual','365/slow/manual','365/short/manual','366/slow/manual','366/short/manual']:
 b=t/f;folder=next(b.glob('*/movie.json'),None)
 logs=content(b/'events.log')
 if not folder:
  done=[k.split(' DONE ')[-1] for k in logs.splitlines() if ' DONE ' in k]
  why=done[-1] if done else '未生成完整电影元数据，不能验证音画同步'
  check(f,'未通过' if done else '未确认',why,f+'/events.log');continue
 m=json.loads(folder.read_bytes())
 tracks=m['tracks'];n=m.get('submittedPairs');v=tracks[-1]
 jpg=[]
 for x in b.glob('*/meta.json'):
  o=json.loads(x.read_bytes());a=o.get('A',{})
  if o.get('complete') and a.get('jpegNs') and a.get('sensorNs')==a['jpegNs'] and (x.parent/'A.jpg').is_file():jpg.append(str(a['width'])+'×'+str(a['height'])+'，'+str(o.get('elapsedMs'))+' ms')
 desc=f"提交 {n}，落盘 {[i['frames'] for i in tracks]}，成片 {v['fps']:.3f} fps，最长间隔 {v.get('maxFrameIntervalUs',0)/1000:.3f} ms。"
 if m['request'].get('sound'):
  desc+=f"音频包 {v.get('audioPackets')}，首包 {v.get('audioFirstUs')} µs，尾差 {v.get('audioEndDeltaUs')} µs，采集缺口 {v.get('audioCaptureGaps')}，PCM 峰值 {v.get('pcmPeakBlocks')}，写入临时文件 {v.get('pcmSpilledBlocks','未记录')} 块。"
 else:desc+='静音。'
 if val:
  timing=[line for line in val.splitlines() if 'audio start delta' in line]
  if timing:desc+='独立解码 '+timing[0]+'。'
 desc+='独立 JPEG '+('、'.join(jpg) if jpg else '未验证成功')+'。'+str(m.get('issue') or '')
 val=content(b.parent/'validate.log')
 status='部分验证'
 if 'false' in val or m.get('issue') or len(tracks)!=2 or any(u['frames']!=n for u in tracks):status='存在失败或告警'
 check(f,status,desc,str(folder.relative_to(t))+(' / '+str(b.parent.relative_to(t))+'/validate.log' if val else ''))
for f in ['357/live','364/live','365/live']:
 b=t/f;logs=content(b/'events.log')
 outcome=[k.split(' DONE ')[-1] for k in logs.splitlines() if ' DONE ' in k]
 err='12 秒内未取得连续实况。' if '12 秒内未取得' in logs else ''
 check(f,'动态失败' if err or 'motion=false' in logs else '需复核',err+str(outcome or '未取得完整结果')+' '+content(b/'result.log')[:160],f+'/events.log, result.log')
for k in ('364','365','366'):
 p=t/k/'control'
 installed=content(p/'installed.sha256').split()
 same=bool(installed and installed[0]==content(t/k/'current.sha256').split()[0])
 check(k+' 覆盖安装','通过安装核对' if same else '未确认', '已安装文件 SHA-256 与候选一致' if same else '缺相同哈希',k+'/control/installed.sha256, run.log')
 for name in ('minimal','editor'):
  s=content(p/(name+'.log'));x=content(p/(name+'-crash.log'))
  bad='crash detected' in s or 'signal 5' in x
  check(k+' '+name,'失败' if bad else '需检查界面','WebView 渲染进程崩溃 '+str(re.findall(r'pc ([0-9a-f]+)',x)[:1]) if bad else '请查看运行日志及截图',k+'/control/'+name+'.log')
check('片边同步','部分验证','主机回归有记录，真机取景、成片、导出一致性尚未完整核实。','350/frames.log')
check('多路文件','合成通过','分路与合成的五路编码器测试使用合成图案。实际前后镜头并发、热稳定与色差未验收。','357/parallel, 365/multi.log')
check('光谱冲印','部分实现','132 材料、8,820 字段、639 组默认搭配核对。七项参数变化、提交及重新打开测试。独立相纸验收尚未完成。','365/material.log, checkPrint354.log, 356/spectral.log')
check('网页专项','实站测试未通过',str(count('ERR_EMPTY_RESPONSE',d/'sites.log'))+' 站在测试环境返回空响应。模拟上传、下载、回贴和站点状态测试不替代实际网站与账号。','365/sites.log, check71web.log, check73web.log, transfer.log')
check('后续阶段','未进入','第一阶段仍有未完成及失败项目，第二阶段 12 模块与第三阶段 7 部分、9 项算法未实施。','366/ledger.csv')
with (d/'results.csv').open('w',encoding='utf-8-sig',newline='') as out:
 w=csv.DictWriter(out,list(res[0]));w.writeheader();w.writerows(res)
print('rows',len(res))
for r in res:
 if '366/' in r['范围'] or r['范围'].startswith('366 '):print(r['范围'],r['状态'],r['实测和限制'][:170])
