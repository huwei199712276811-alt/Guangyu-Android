from pathlib import Path
import json,base64,zipfile,hashlib
import numpy as np
from io import StringIO
root=Path(__file__).parent
meta=json.loads((root/'bakes.json').read_text())
bank=json.loads((root/'bank.json').read_text())
with zipfile.ZipFile(root/'build/LUT-Studio-24-Prints.zip','w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for k,a in meta.items():
  name=a['film']+'__'+a['print']
  b=base64.b64decode(bank[k])
  assert hashlib.sha256(b).hexdigest()==a['sha256']
  raw=np.frombuffer(b,dtype='<u2').reshape(33**3,3)
  f=StringIO()
  f.write('''# Original profiles (c) 2026 Andrea Volpato, https://github.com/andreavolpato/spektrafilm
# CC BY-SA 4.0 https://github.com/andreavolpato/spektrafilm/blob/main/SPEKTRAFILM_LICENSE.txt
# Via https://github.com/JamesQiu2005/SpektraLab
# Modified by LUT Studio Mobile 2026-12-17: calibrated SDR sRGB print conversion.
''')
  f.write('TITLE "'+name+'"\nLUT_3D_SIZE 33\nDOMAIN_MIN 0 0 0\nDOMAIN_MAX 1 1 1\n')
  np.savetxt(f,raw/65535.,fmt='%.8f')
  v=f.getvalue()
  check=np.loadtxt(StringIO(v),skiprows=8)
  assert np.array_equal(np.rint(check*65535),raw)
  z.writestr(name+'.cube',v)
 for file in ['CHANGELOG.txt','SPEKTRAFILM_LICENSE.txt']:
  z.write(root/'assets'/file,file)
 z.write(root/'bakes.json','bakes.json')
 z.writestr('使用说明.txt','24 个 33³ 标准 .cube，sRGB SDR 输入和输出，红通道最快。每个文件是 100% 冲印映射。已加冲印层时不要再叠加相同文件。建议从 65% 至 85% 混合开始。电影正片 2383 的反差较强。请先将 Log 或 RAW 转换成适合显示的 sRGB。具体方法与授权见 CHANGELOG.txt 和 SPEKTRAFILM_LICENSE.txt。')
print('PASS 24 CUBE files, 35,937 RGB triplets per file. Decimal roundtrip U16 exact.')
