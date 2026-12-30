// Only for rendered SDR camera frames. Never apply camera RAW matrices to rendered RGB.
function sensor346(cfg,C){
 "use strict";
 const {lab,rgb,lin,enc,smooth,clamp}=C,rad=Math.PI/180,p=cfg.policy;
 const unit=h=>((h%360)+360)%360,legal=v=>v.every(x=>x>=0&&x<=1);
 const usable=n=>n.enabled&&n.fitted_or_initialized==='fitted'&&n.source_pairs_count>0&&n.confidence>0;
 const fieldOn=cfg.nodes.some(usable);
 function polar(L,h,c){return rgb([L,c*Math.cos(h*rad),c*Math.sin(h*rad)])}
 function boundary(L,h){
  if(L<=0||L>=1)return 0;
  let lo=0,hi=.5;
  for(let j=0;j<18;j++){const t=(lo+hi)/2;if(legal(polar(L,h,t)))lo=t;else hi=t}
  return lo
 }
 function gamut(L,h,c){
  if(L<=0||L>=1)return Array(3).fill(clamp(L));
  const v=polar(L,h,c);return legal(v)?v:polar(L,h,boundary(L,h)*.99999)
 }
 function field(h,L,c){
  const u=unit(h)/30,v=clamp(L)*4,w=clamp(c)*2,i=Math.floor(u),j=Math.min(3,Math.floor(v)),k=Math.min(1,Math.floor(w));
  const x=smooth(u-i),y=smooth(v-j),z=smooth(w-k),lim=cfg.limits;
  let dh=0,dc=0,dl=0;
  for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let d=0;d<2;d++){
   const n=cfg.nodes[(((i+a)%12)*5+j+b)*3+k+d];if(!usable(n))continue;
   const q=(a?x:1-x)*(b?y:1-y)*(d?z:1-z)*clamp(n.confidence);
   dh+=q*clamp(n.delta_h_deg,-lim.delta_h_deg,lim.delta_h_deg);
   dc+=q*(clamp(n.chroma_scale,...lim.chroma_scale)-1);
   dl+=q*clamp(n.delta_L_norm,-lim.delta_L_norm,lim.delta_L_norm)
  }
  const weight=smooth(c/.12)*smooth(L/.09)*smooth((1-L)/.09);
  return [dh*weight,dc*weight,dl*weight]
 }
 function empty(id,why='awaiting_meter'){
  return {algorithmVersion:cfg.version,cameraCalibrationId:id+'/identity',calibration:'NOT_RUN',exposureCurveId:'guard346',colorNodeGrid:cfg.version,objectWeights:'soft color risk only; semantic masks off',gamutPolicy:'OKLCh/D65-sRGB',confidence:0,wbResidual:[1,1,1],hazeGate:0,fallbackReason:why}
 }
 function analyze(d,m,ctx,prior){
  const s=empty(ctx.key);s.cameraColorContext=ctx;
  let N=0,count=0,warm=0,neon=0,colors=0,clipped=0;
  const sum=[0,0,0],sq=[0,0,0],zones=[0,0,0,0],balance=[0,0,0,0];
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;N++;
   const r=d[i]/255,g=d[i+1]/255,b=d[i+2]/255;
   const v=Math.max(r,g,b),u=Math.min(r,g,b),sat=(v-u)/(v||1);
   if(v>.985)clipped++;
   if(r>g&&r-b>.16&&g>b)warm++;
   if(sat>.78&&v>.6)neon++;
   if(sat>.15&&v>.15)colors++;
   if(v>.84||u<.18||sat>p.neutralSpread)continue;
   const a=[lin(r),lin(g),lin(b)],y=.2126*a[0]+.7152*a[1]+.0722*a[2];
   count++;
   for(let j=0;j<3;j++){const x=a[j]/y-1;sum[j]+=x;sq[j]+=x*x}
   const q=(i/4%96>=48?1:0)+(i>=d.length/2?2:0);
   zones[q]++;balance[q]+=(a[0]-a[2])/y
  }
  N=N||1;
  const avg=sum.map(x=>x/(count||1)),sigma=Math.sqrt(Math.max(0,...sq.map((v,i)=>v/(count||1)-avg[i]**2)));
  const tint=zones.map((n,i)=>balance[i]/(n||1)).filter((_,i)=>zones[i]>=16);
  const mixed=sigma>p.maxGraySigma||(tint.length>1&&Math.max(...tint)-Math.min(...tint)>.085);
  const reason=ctx.manual||ctx.awbMode!==1||ctx.awbLock?'manual_or_unknown_AWB':ctx.unsupported?'non_sdr_preview':m.mid<p.lowMid||ctx.iso>3200?'low_light':m.mid>p.highMid||clipped/N>.18?'high_key':warm/N>p.maxWarmFraction?'warm_dominant':neon/N>p.maxNeonFraction?'colored_light':mixed?'mixed_neutrals':colors/N<p.minDiversity?'monochrome':count/N<p.minCoverage||tint.length<2?'insufficient_neutrals':'';
  const conf=reason?0:smooth(count/N/p.neutralFraction)*smooth(1-sigma/p.maxGraySigma)*smooth((m.high-m.low)/.35)*smooth((m.mid-p.lowMid)/.12)*smooth((p.highMid-m.mid)/.12);
  s.confidence=conf>=p.minConfidence?conf:0;
  s.fallbackReason=reason||(s.confidence?'':'low_confidence');
  s.scene=reason||(avg[0]-avg[2]>.045?'warm_cast':avg[0]-avg[2]<-.045?'cool_cast':'balanced');
  s.measurement={mid:m.mid,grayCount:count,sigma,avg,clip:clipped/N};
  s.sceneCut=!prior?.measurement||prior.cameraCalibrationId!==s.cameraCalibrationId||Math.abs(m.mid-prior.measurement.mid)>p.sceneCut||avg.some((x,i)=>Math.abs(x-prior.measurement.avg[i])>.07);
  if(s.confidence){
   const t=s.sceneCut||!prior?.confidence?1:p.temporal;
   s.wbResidual=avg.map((x,i)=>t*(1-s.confidence*clamp(x*.26,-p.maxGainDeviation,p.maxGainDeviation))+(1-t)*(prior?.wbResidual[i]??1));
   s.hazeGate=p.autoHazeMax*s.confidence*smooth((.98-m.high)/.15)*smooth((m.low-.045)/.09)
  }
  return s
 }
 function pixel(v,s,m,a){
  const manual=a.haze==='manual',amount=(m?.amount||0)*(manual?1:s.hazeGate);
  if(!s.confidence&&!amount)return v;
  const [L,A,B]=lab(v),ch=Math.hypot(A,B),h=unit(Math.atan2(B,A)/rad);
  const hue=(x,width)=>1-smooth(Math.abs(unit(h-x+180)-180)/width);
  const color=smooth(ch/.035),warm=Math.max(hue(44,43),hue(20,27)),cool=Math.max(hue(235,62),hue(145,45));
  const guard=1-color*Math.max(.68*warm,.36*cool,.85*smooth((ch-.15)/.13));
  const safe=smooth(L/.23)*smooth((1-L)/.22)*guard*smooth((1-Math.max(...v))/.1)*smooth(Math.min(...v)/.04);
  const w=ch<1e-6?0:safe*smooth(ch/.018);
  let out=v;
  if(w>0&&s.confidence){
   out=v.map((x,i)=>x*(1+w*(s.wbResidual[i]-1)));
   if(fieldOn||!legal(out)){
    const [l,u,b]=lab(out),c=Math.hypot(u,b),angle=unit(Math.atan2(b,u)/rad);
    const normalized=clamp(c/Math.max(1e-7,boundary(l,angle))),q=w*s.confidence;
    const [dh,dc,dl]=field(angle,l,normalized);
    out=gamut(l+q*dl,angle+q*dh,c*(1+q*dc))
   }
  }
  return amount?C.neutral(out,{...m,amount:amount*(manual?1:safe)}):out
 }
 function grid(n,p,a,m,s){
  if(!cfg.enabled||!s||s.algorithmVersion!==cfg.version||a.profile)return C.grid(n,p,a,m);
  if(!s.confidence)return C.grid(n,p,a,a.haze==='manual'?m:null);
  const d=new Float32Array(n**3*3),t=Array.from({length:n},(_,i)=>lin(i/(n-1)));
  for(let b=0,k=0;b<n;b++)for(let g=0;g<n;g++)for(let r=0;r<n;r++){
   const v=C.look(pixel([t[r],t[g],t[b]],s,m,a),p,a);
   for(let i=0;i<3;i++)d[k++]=enc(v[i])
  }
  return d
 }
 return {field,empty,analyze,grid,pixel,boundary,gamut}
}
if(typeof module!=='undefined')module.exports=sensor346;
