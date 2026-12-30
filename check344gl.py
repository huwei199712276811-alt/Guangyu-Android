# Compile the actual Java shader strings, unmodified. No emulated camera.
import os,re,json
from pathlib import Path
from ctypes import *
os.environ['EGL_PLATFORM']='surfaceless'
E=CDLL('libEGL.so.1');G=CDLL('libGLESv2.so.2')
for f in [E.eglGetDisplay,E.eglCreatePbufferSurface,E.eglCreateContext]:f.restype=c_void_p
d=c_void_p(E.eglGetDisplay(0))
assert E.eglInitialize(d,None,None)
attr=(c_int*7)(0x3033,1,0x3040,4,0x3024,8,0x3038)
config=c_void_p();n=c_int()
assert E.eglChooseConfig(d,attr,byref(config),1,byref(n)) and n.value
s=c_void_p(E.eglCreatePbufferSurface(d,config,(c_int*5)(0x3057,8,0x3056,8,0x3038)))
ctx=c_void_p(E.eglCreateContext(d,config,None,(c_int*3)(0x3098,2,0x3038)))
assert E.eglMakeCurrent(d,s,s,ctx)
G.glGetString.restype=c_char_p
print(G.glGetString(0x1f01),G.glGetString(0x1f02))
src=Path('java/LightPreview.java').read_text()
prog=G.glCreateProgram()
for kind,key in [(0x8b31,'V'),(0x8b30,'F')]:
 v=src.split('static final String '+key+'=')[1].split('";\n',1)[0]+'"'
 shader=''.join(json.loads(x.strip()) for x in v.split('+\n'))
 b=c_char_p(shader.encode());sh=G.glCreateShader(kind)
 G.glShaderSource(sh,1,byref(b),None);G.glCompileShader(sh)
 st=c_int();G.glGetShaderiv(sh,0x8b81,byref(st))
 log=create_string_buffer(3000);G.glGetShaderInfoLog(sh,len(log),None,log)
 print(key,len(shader),st.value,log.value);assert st.value
 G.glAttachShader(prog,sh)
G.glLinkProgram(prog);G.glGetProgramiv(prog,0x8b82,byref(st))
assert st.value
print('PASS actual GLSL OES shaders compiled and linked on host EGL only')
