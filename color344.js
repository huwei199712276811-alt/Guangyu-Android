function engine344(){
"use strict";
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const Y=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722;
function lab([r,g,b]){let l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function rgb([L,a,b]){let l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
function stats(d,w){
 let h=new Uint32Array(256),n=0,delta=0,prev=0;
 for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;let x=Math.round(.2126*d[i]+.7152*d[i+1]+.0722*d[i+2]);h[x]++;n++;if(i/4%w)delta+=Math.abs(x-prev);prev=x}
 function q(p){let s=0;for(let i=0;i<256;i++)if((s+=h[i])>=p*n)return i/255;return 1}
 const low=q(.015),mid=q(.5),high=q(.985),edge=delta/(n||1)/255;
 const amount=smooth((low-.035)/.2)*smooth((.95-high+low)/.4)*smooth((mid-.19)/.17)*smooth((.83-mid)/.23)*smooth(edge/.028)*smooth((high-low)/.31);
 return {low,mid,high,amount,edge}
}
const lin=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4,enc=x=>x<=.0031308?x*12.92:1.055*x**(1/2.4)-.055;
function neutral(v,m){
 const y=Y(v);if(!m?.amount||y<=0||y>=1)return v.slice();
 const f=clamp(lin(m.low)*6,0,.43),g=clamp((1-lin(m.high))*.5,0,.32);
 const t=y+clamp(m.amount)*y*(1-y)*(g*y-f*(1-y)),k=Math.min(t/y,(1-t)/Math.max(1e-9,Math.max(...v)-y));return v.map(x=>clamp(t+k*(x-y)))
}
function look(v,p,a={}){
 let strength=clamp(a.strength??1);if(!strength||!p)return v.slice();
 const [L,A,B]=lab(p.mono?Array(3).fill(v.reduce((s,x,i)=>s+x*p.monoWeights[i],0)):v);
 const gain=2**((p.ev+(a.ev||0))/3),l=clamp(L),x=gain*l/(1+(gain-1)*l),power=clamp(p.contrast+(a.contrast||0),.5,1.65),u=x**power;
 let z=.12*x+.88*u/(u+(1-x)**power);
 z+=z*(1-z)*clamp((a.shadow||0)*(1-z)+(a.light||0)*z+(a.curve||0),-.48,.48);
 if(a.develop)z=z*z*(3-2*z)*.38+.62*z;
 const floor=clamp(p.toe+(a.black||0),0,.22),peak=clamp(1-.09*p.shoulder+(a.white||0),.75,1);
 let m=floor+(peak-floor)*z,C=Math.hypot(A,B),h=(Math.atan2(B,A)*180/Math.PI+360)%360;
 function w(k){let d=Math.abs(h-k);return 1-smooth(Math.min(d,360-d)/65)}
 const skin=w(45)*smooth(C/.06)*clamp(a.skin??1),rw=w(25),gw=w(145),bw=w(255);
 const rot=((p.greenHue+(a.green||0))*gw+(p.blueHue+(a.blue||0))*bw+(p.redHue+(a.red||0))*rw)*(1-.55*skin)*Math.PI/180;
 let k=p.sat*(1+(a.sat||0)+(a.vibrance||0)*(1-smooth(C/.3))+(a.rSat||0)*rw+(a.gSat||0)*gw+(a.bSat||0)*bw);
 k=p.mono?0:Math.max(0,k+(1-k)*.35*skin);
 let aa=(A*Math.cos(rot)-B*Math.sin(rot))*k,bb=(A*Math.sin(rot)+B*Math.cos(rot))*k;
 const guard=smooth(m/.14)*smooth((1-m)/.13)*(1-.3*skin),sh=(1-m)**2,hi=m*m,mid=2*m*(1-m);
 aa+=guard*(p.tint+(a.tint||0)+(a.st||0)*sh+(a.mt||0)*mid+(a.ht||0)*hi);
 bb+=guard*(p.warm+(a.warm||0)+(a.sw||0)*sh+(a.mw||0)*mid+(a.hw||0)*hi);
 if(a.paper){aa=aa*.94+guard*.002;bb=bb*.93+guard*.009}
 const legal=c=>c.every(x=>x>=0&&x<=1);
 let out=rgb([m,aa,bb]);
 if(!legal(out)){
  let lo=0,hi=1;for(let i=0;i<14;i++){let x=(lo+hi)/2;if(legal(rgb([m,aa*x,bb*x])))lo=x;else hi=x}
  out=rgb([m,aa*lo,bb*lo])
 }
 return out.map((x,i)=>clamp(v[i]+(clamp(x)-v[i])*strength))
}
function grid(n,p,a,m){
 let d=new Float32Array(n**3*3),t=Array.from({length:n},(_,i)=>lin(i/(n-1)));
 for(let b=0,k=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){
  let v=look(neutral([t[r],t[g],t[b]],m),p,a);for(let i=0;i<3;i++)d[k++]=enc(v[i])
 }
 return d
}
function geo(l,W,H,[x,y,w,h]){
 let s=(l.fit==='cover'?Math.max:Math.min)(w/W,h/H),a=Math.min(W*s,w),b=Math.min(H*s,h),u=a/(W*s),v=b/(H*s);
 return {dst:[x+(w-a)/2,y+(h-b)/2,a,b],uv:[(1-u)*(l.mirror?1-l.x:l.x),(1-v)*l.y,u,v]}
}
function boxes(s,w,h){
 let a=[0,0,w,h],b=a;
 if(s.mode==='lr'){let x=w*s.split;a=[0,0,x,h];b=[x,0,w-x,h]}
 if(['tb','separate'].includes(s.mode)){let y=h*s.split;a=[0,0,w,y];b=[0,y,w,h-y]}
 if(s.mode==='pip'){let u=Math.min(w*s.scale,h*s.ratio*.96),v=u/s.ratio;b=[s.x*(w-u),s.y*(h-v),u,v]}
 return s.swap?[b,a]:[a,b]
}
return {look,grid,geo,boxes,neutral,stats,lab,rgb,lin,enc,smooth,clamp}
}
if(typeof module!=='undefined')module.exports=engine344;
