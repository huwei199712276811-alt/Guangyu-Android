from pathlib import Path
import numpy as np,subprocess
d=Path(__file__).parent
def frames(name):
 b=subprocess.check_output(['ffmpeg','-v','error','-xerror','-i',d/(name+'.mp4'),'-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'])
 a=np.frombuffer(b,dtype=np.uint8).reshape(12,120,160,3).astype(float)
 return np.array([a[:,y-10:y+10,x-10:x+10].mean(axis=(1,2)) for y in (90,30) for x in (40,120)])
m=frames('render')
for i,k in enumerate('ABCD'):
 s=frames(k)
 expected=np.array([[.12+.7*(i%2),.12+.7*(i//2),.06+.07*t] for t in range(12)])*255
 diff=abs(s-expected).max()
 mix=abs(m[i]-s[i]).max()
 print(k,'peak RGB code error',diff,'mix vs source',mix,'min blue step',np.diff(s[0,:,2]).min())
 assert diff<35 and mix<9 and np.diff(s[0,:,2]).min()>6
print('PASS 4 generated sources plus 1 quadrant render. No physical camera or real-time assertion.')
