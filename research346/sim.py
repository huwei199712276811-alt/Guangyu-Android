import numpy as np,json
M=np.array([[1.06,-.025,-.015,.01,-.015,-.015],[-.01,1.04,-.01,-.005,-.01,-.005],[-.015,-.015,1.04,-.005,.005,-.01]])
x=np.indices((33,33,33)).reshape(3,-1).T/32
def F(x,root=True):
 y=x[:,[0,0,1]]*x[:,[1,2,2]]
 return np.c_[x,np.sqrt(y) if root else y]@M.T
def err(flag):return max(abs(F(k*x,flag)-k*F(x,flag)).max() for k in [.25,.5,2,4])
g=np.linspace(0,1,1025)[:,None]*np.ones((1,3))
v=F(x);w=np.array([.2126,.7152,.0722]);Y=np.clip(v@w,0,1)[:,None];d=v-Y
with np.errstate(divide='ignore',invalid='ignore'):
 t=np.min(np.where(d>0,(1-Y)/d,np.where(d<0,-Y/d,1)),axis=1,keepdims=True)
o=Y+d*np.minimum(1,t)
assert np.isfinite(o).all() and o.min()>=-1e-12 and o.max()<=1+1e-12 and err(True)<1e-12
print(json.dumps(dict(test='A04 SIM ONLY',grid=len(x),scales=4*len(x),RPCC=err(True),poly=err(False),grayMax=abs(F(g)-g).max(),gamutCount=int((t<1).sum()),maxY=abs(o@w-Y[:,0]).max())))
