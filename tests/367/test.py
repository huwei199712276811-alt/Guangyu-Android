from pathlib import Path
import subprocess as sp,numpy as np,struct
d=Path("tests/367");b=Path("build/audio367");b.mkdir(exist_ok=True,parents=True)
s=Path("java/MovieFile352.java").read_text()
p=b/"PcmSignal367.java"
p.write_text(s[s.index("final class PcmSignal367"):] + """
class Test {
 public static void main(String[] args)throws Exception{
  java.io.DataInputStream in=new java.io.DataInputStream(System.in);
  for(int i=0;i<Integer.parseInt(args[0]);i++){
   PcmSignal367 s=new PcmSignal367();
   while(true){
    int n=in.readInt(); if(n<0)break;
    if(n==0){s.breakRun();continue;}
    byte[] a=new byte[n];in.readFully(a);s.push(a);
   }
   System.out.println(s.zeros+" "+s.longest+" "+s.peak);
  }
  try{new PcmSignal367().push(new byte[3]);throw new AssertionError("odd byte count");}catch(IllegalArgumentException ok){}
 }
}
""")
sp.run(["java","-m","jdk.compiler/com.sun.tools.javac.Main","-d",b,p],check=True)
out=bytearray();expected=[]
def block(n):out.extend(struct.pack(">i",n))
def case(parts,step):
 z=m=peak=0
 for a in parts:
  v=np.array(a,dtype="<i2");nonzero=np.flatnonzero(v)
  z+=len(v)-len(nonzero);m=max(m,int(np.diff(np.r_[-1,nonzero,len(v)]).max())-1)
  if len(v):peak=max(peak,int(abs(v.astype(int)).max()))
  for i in range(0,len(v),step):
   a=v[i:i+step].tobytes();block(len(a));out.extend(a)
  block(0)
 block(-1);expected.append((z,m,peak))
rng=np.random.default_rng(365)
case([[-32768,0,0,32767,0]],1);case([[0]*1023,[0]*512],128);case([[]],1)
for step in (1,2,3,1023,1024,2048):
 for i in range(40):
  a=rng.integers(-32768,32768,size=5107);a[rng.random(len(a))<i/39]=0
  case([a[:3100],a[3100:]],step)
path=next(Path("tests/365/slow/manual").glob("*/render.mp4"))
data=sp.check_output(["ffmpeg","-v","error","-i",path,"-map","0:a:0","-f","s16le","-"])
case([np.frombuffer(data,dtype="<i2")],2048)
actual=[tuple(map(int,k.split())) for k in sp.check_output(["java","-cp",b,"Test",str(len(expected))],input=out).decode().splitlines()]
assert actual==expected and actual[-1][1]==2878695
print("PASS",len(expected),"Java vs NumPy; signed PCM16, cross-buffer zeros, gap boundaries, odd length rejected")
print("AV365 slow decoded PCM only, not microphone raw:",len(data)//2,"frames, zeros / longest / peak",actual[-1])
