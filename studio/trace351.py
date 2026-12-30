"""分句保真索引。相关代码定位不能自动证明实际行为、相机支持或视觉通过。"""
from pathlib import Path
import csv,json,re,collections,hashlib
d=Path('tests/351')
lines=(d/'master.txt').read_text(encoding='utf-8-sig').splitlines()
def table(path):
 with open(path,encoding='utf-8-sig',newline='') as f:return list(csv.reader(f))
def write(name,rows):
 with (d/name).open('w',encoding='utf-8-sig',newline='') as f:csv.writer(f).writerows(rows)
a,*items=table(d/'requirements.csv')
summary={r[0]:r for r in table('tests/350/trace.csv')[1:]}
byc={k:next(r for key,r in summary.items() if key.startswith('C%02d-L'%k)) for k in range(1,18)}
locations={}
for path in ['camera344.js','camera348.js','camera349.js','camera350.js','camera351.js','session347.js','compose347.js','tools347.js']:
 for i,l in enumerate(Path(path).read_text().splitlines(),1):
  m=re.match(r'\s*(?:async )?function (\w+)\(',l)
  if m:locations[m[1]]=f'{path}:{i} {m[1]}'
for path,pat in [('java/MainActivity.java','onRenderProcessGone'),('java/LightCamera.java','tracking351 eyes351 previewTiming351'),('java/CameraMath351.java','project gains')]:
 for f in pat.split():
  for i,l in enumerate(Path(path).read_text().splitlines(),1):
   if re.search(r'\s'+f+r'\(',l) and not 'if(' in l:
    locations[f]=f'{path}:{i} {f}';break
tags=['','fire shutterButton350 focus350','mirrors350 mirrorBox350 compose347','section348 top348 rationals350','wheel350 verifyLens347','track351 eyes351 project focusReport350','hardware350 tune350 feedback350','card351 grayReport351 gains','assists350 instrument','fire','restore347 persistNow347','pins350 previewTiming351 post350','outputSize compose347','boxes347 geo configure','onRenderProcessGone stop347','showMount349 commit','', 'crop350 rational350 snapshot347']
changes=['','拦截画中画圆角、边框及多指释放误触','裁切偏移量保存方向标记，复用原有双镜像开关','补充折叠状态，原视觉及布局仍需逐屏核对','沿用拨盘及实际镜头确认，未新增镜头','新增完整硬件眼位回报、连续区域对焦、超时清理与请求序号','回传 AE 锁和区域，过期请求拒收','实测增益单点锚定流程，未取得设备校准样本','沿用取景仪表与叠加，采样需真机对照','只回归已有照片行为，实况及录像未实施','保存裁切坐标标记，继承会话恢复','补充近240次 GL 提交间隔统计，非屏幕帧率','静态尺寸与像素回读回归，未改变原成像链路','修正叠放边框触焦，未对相机并发作保证','渲染进程退出释放主相机并提供手动恢复，低电与热状态观测','保留现有片边并回归；独立相纸无新增','同一证书版本递增，增加同源 x86_64 库用于模拟器','修正自定义比例互换、模板与裁切映射']
panel=[3,4,13,9,12,6,6,5,6,7,8,17,2,13,13,7,7,7,12,12,14]
rmap=[5,6,3,12,8,7,3,3,6,7,8,3,7,7,6,7,6,6,6]
t={int(m[1]):s for s in lines[1585:] if (m:=re.match(r'^(?:验收)?T(\d\d)：',s))}
t[16]='核对签名、独立包名、版本递增、升级前后工程及原图摘要与实际安装。'
t[17]=' '.join(lines[1671:1676])
assert set(t)==set(range(1,18))
out=[a+['分句ID','范围','对照索引','实查函数入口（相关，不等于已满足）','本轮所在模块改动或保留','测试步骤及预期（与本行原文共同核对）','本地记录路径','模块测试边界（不可外推）','条款结论','真机结果','缺口或门禁']]
alltext=collections.defaultdict(str);counts=collections.defaultdict(collections.Counter)
for row in items:
 i,j=int(row[0]),int(row[1]);txt=row[6];key=row[3];c=int(row[4]);alltext[i]+=txt
 g4=i in (51,52) or 1479<=i<=1580 or i==1676 or i==1654
 if 1049<=i<=1177 and key.startswith('D'):c=panel[int(key[1:3])-1];row[5]='render lenses lenses render render hardware hardware hardware hardware hardware instrument layoutTools layoutTools boxes347 pipState347 creative creative creative drawAlbum outputTools diagnose'.split()[int(key[1:3])-1]
 if 889<=i<=1040 and key.startswith('R'):c=rmap[int(key[1:3])-1]
 if 1041<=i<=1048:c=4 if i<=1044 else 13
 if 1178<=i<=1225:
  key=row[3]='参考';c=0
  for x,y in [('D12',17),('E03',12),('E04',12),('E05',13),('D14',13),('E06',17),('E07',4),('E08',8),('E09',8),('D11',8),('E10',12),('E11',12),('D02',4)]:
   if x+'_' in txt or x+'-' in txt:c=y;break
 if 422<=i<=471:c=7
 if 107<=i<=115:c=3
 if 680<=i<=686:c=[16,10,17,12,3,8,16][i-680]
 if 1650<=i<=1656:c=[16,1,3,10,9,15,16][i-1650]
 if i==1654:g4=True
 if g4:c=0;key=row[3]='G4'
 if not c and not g4:
  for rx,n in [('眼部|对焦|焦点',5),('白平衡|色温',7),('镜像',2),('误拍',1),('画幅|比例',17),('焦段|切镜',4),('曝光',6),('相纸|片边',15),('直方图',8),('多摄|双摄',13),('恢复|保留设置',10),('像素|画质',12),('面板|布局|控件',3),('签名|交付|版本',16)]:
   if re.search(rx,txt):c=n;break
 row[4]=str(c)
 r=summary.get(key) if c and key.startswith(('D','CTRL','REQ','M0')) else None
 r=r or byc.get(c)
 fid='L%04d.%02d'%(i,j)
 anchors=[locations[k] for k in (row[5]+' '+tags[c]).split() if k in locations]
 if c==16:anchors.append('build.sh:1 / verify348.sh:1 / pin351.sh:1')
 if key.startswith('LG'):anchors.insert(0,'looks344.json ['+str(i-422)+']')
 if not c:row[5]='';anchors=[]
 status='阶段门禁阻塞' if g4 else '资料或约束待复核' if not c else '部分实现' if c in (5,7,9,14,15) else '关联实现待验'
 group='第二阶段' if g4 else '第一阶段及继承' if c else '资料与约束'
 gap='未进入动态拍摄阶段' if g4 else '无独立验收证据' if not c else '需逐项对照小米原始输出、UI及设备回报'
 if c==5:gap='须设备支持FULL并返回有效眼位，未实测追焦'
 if c==7:gap='无已知照明色卡与实测增益，不能宣称色准'
 if c==9:gap='动态操作未实施，仅既有静态行为'
 if c==15:gap='片边已回归部分链路，未验收独立相纸及同步'
 if key=='D20-04':gap+='。输入审计发现两个版本描述不同，见 input.log'
 counts[group][status]+=1
 out.append(row+[fid,group,r[2] if r else '', ' | '.join(dict.fromkeys(anchors)) or ('无，阶段未进入' if g4 else '资料，见 master.txt 同行'), changes[c],t.get(c,'按第四部分原文动态用例，未放行' if g4 else '核对原文与输入清单'),(r[5]+(' | tests/351/restore-final.log' if c in (5,7,10) else '')) if r else ('无，阶段未进入' if g4 else 'tests/351/inputs.csv'),r[4] if r else '仅索引',status,'未执行',gap])
assert all(alltext.get(i,'')==s.strip() for i,s in enumerate(lines,1))
write('逐条对照.csv',out)
write('真机验收记录.csv',[['用例','原文验收条件或构建核验','固件及镜头','输入','请求','回报','文件或截图SHA256','实际','结论']]+[['T%02d'%n,t[n],'','','','','','','未执行'] for n in sorted(t)])
print(json.dumps(counts,ensure_ascii=False))
print(len(out)-1,'segments;',len(alltext),'nonblank lines; all reconstruct exactly. No device verdict.')
