# Mesa EGLImage source drives the app's two original shaders, with no Camera2 input.
from check344gl import E,G,d,ctx,prog
from ctypes import *
E.eglGetProcAddress.restype=c_void_p
def ext(name,out,*args):
 fn=E.eglGetProcAddress(name.encode())
 assert fn,name
 return CFUNCTYPE(out,*args)(fn)
image=ext('eglCreateImageKHR',c_void_p,c_void_p,c_void_p,c_uint,c_void_p,c_void_p)
attach=ext('glEGLImageTargetTexture2DOES',None,c_uint,c_void_p)
def loc(k):
 n=G.glGetUniformLocation(prog,k.encode());assert n>=0,k
 return n
def floats(k,*values):getattr(G,'glUniform%df'%len(values))(loc(k),*map(c_float,values))
def texture(target):
 tex=c_uint();G.glGenTextures(1,byref(tex));G.glBindTexture(target,tex)
 for k in (0x2800,0x2801):G.glTexParameteri(target,k,0x2600)
 for k in (0x2802,0x2803):G.glTexParameteri(target,k,0x812f)
 return tex.value
def rgb(tex,px):
 G.glBindTexture(3553,tex);G.glTexImage2D(3553,0,6408,8,8,0,6408,5121,(c_ubyte*256)(*(px*8)))
G.glUseProgram(prog);G.glViewport(0,0,8,8)
vertices=(c_float*8)(0,0,1,0,0,1,1,1)
pos=G.glGetAttribLocation(prog,b'p');G.glEnableVertexAttribArray(pos);G.glVertexAttribPointer(pos,2,5126,0,0,vertices)
floats('box',0,0,1,1);floats('crop',0,0,1,1);floats('shape',0,0,1,0);floats('size',8,8)
G.glUniformMatrix4fv(loc('tex'),1,0,(c_float*16)(*[int(j%5==0) for j in range(16)]))
G.glUniform1i(loc('grade'),1);G.glUniform1i(loc('image'),0)
G.glActiveTexture(0x84c1);dummy=texture(3553);rgb(dummy,[0]*32)
G.glActiveTexture(0x84c0)
samples=[(255,255,255),(0,0,0),(255,0,0),(245,245,245),(10,10,10),(128,128,128),(23,46,73),(0,255,255)]
tex=texture(3553);rgb(tex,[v for color in samples for v in (*color,255)])
handle=image(d,ctx,0x30b1,tex,(c_int*3)(0x30d2,1,0x3038));assert handle,E.eglGetError()
texture(0x8d65);attach(0x8d65,handle)
out=texture(3553);rgb(out,[0]*32);fb=c_uint();G.glGenFramebuffers(1,byref(fb));G.glBindFramebuffer(36160,fb);G.glFramebufferTexture2D(36160,36064,3553,out,0)
assert G.glCheckFramebufferStatus(36160)==36053
def draw(kind=0,T=0,flags=0):
 floats('diag',kind,T,flags,0);G.glDrawArrays(5,0,4);p=(c_ubyte*256)()
 G.glReadPixels(0,0,8,8,6408,5121,p);assert not G.glGetError()
 return [tuple(p[j:j+3]) for j in range(0,256,4)]
orig=draw()
assert orig==samples*8,orig[:8]
for k in range(1,5):
 q=draw(k)
 for j,c in enumerate(q):
  s=samples[j%8];v=round(sum(a*b for a,b in zip(s,(.2126,.7152,.0722)))) if k==1 else s[k-2]
  assert c==(v,)*3,(k,j,c,v)
for T in (245,255):
 for flags in range(8):
  data=draw(0,T,flags)
  for j,c in enumerate(data):
   x=j%8;y=j//8;v=samples[x];lo=min(v);hi=max(v)
   flag=1 if lo>=T else 2 if hi<=255-T else 4 if hi>=T or lo<=255-T else 0
   if (x+y+1)%11<5 and flags&flag:v={1:(255,55,87),2:(64,165,255),4:(255,184,18)}[flag]
   assert c==v,(T,flags,x,y,c,v)
assert draw()==orig
print('PASS 8x8 host EGL pixels, actual OES shader, grayscale/R/G/B, all 8 flags x 2 thresholds, exact palette/stripes, restored RGB')
