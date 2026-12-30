from PIL import Image
import numpy as np,sys
names=sys.argv[1:] or ['oldall','newall']
a=np.stack([np.array(Image.open('build/'+n+'.png')) for n in names],-1)
print(' '.join(names))
for name,x,y,w,h in [('tree',419,165,40,47),('treeBase',440,281,15,20),('grass',332,324,76,66),('shrub',420,376,77,43),('flowers',174,234,45,60),('leaf',252,273,21,39),('veil',213,100,28,90),('hand',425,232,37,25),('finger',512,225,7,12),('sleeve',487,264,33,36),('cuff',545,274,32,26),('hat',298,156,16,36),('face1',291,81,28,25),('face2',375,200,27,20),('flowercrown',289,13,45,14)]:
 print(name,x,y,w,h,*np.round(a[y:y+h,x:x+w].mean((0,1)),1))
