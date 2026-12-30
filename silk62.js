// Local foreground-background projection. Sample only within the halo.
// Edge membership is bounded by semantic support. Never overwrite hard locks.
function weave62(out,prior,img,w,h,pad,opt){
 const stride=w+2*pad,D=Math.min(pad-1,8),hair=opt.kind==='hair',veil=opt.kind==='veil',power=opt.power/100;
 const axes=[1,stride,stride+1,stride-1];
 for(let y=0,k=0;y<h;y++)for(let x=0;x<w;x++,k++){
  const i=(y+pad)*stride+x+pad,a=prior[i],j=4*i;
  if(!img[j+3]||a>=252||(!a&&!out[k]))continue;
  const r=img[j],g=img[j+1],b=img[j+2];let total=0,weight=0;
  for(const step of axes){
   let f=i+step*D,t=i-step*D;
   if(prior[f]<prior[t]){let tmp=f;f=t;t=tmp}
   const span=prior[f]-prior[t];
   if(span<40||!img[4*f+3]||!img[4*t+3])continue;
   const F=f*4,B=t*4,dr=img[F]-img[B],dg=img[F+1]-img[B+1],db=img[F+2]-img[B+2],norm=dr*dr+dg*dg+db*db;
   if(norm<550)continue;
   const u=r-img[B],v=g-img[B+1],s=b-img[B+2],z=Math.max(0,Math.min(1,(u*dr+v*dg+s*db)/norm));
   const error=(u-z*dr)**2+(v-z*dg)**2+(s-z*db)**2;
   let c=span/255*norm/(norm+1200)*600/(600+error);
   if(hair){
    const L=4*(i-step),R=4*(i+step);
    if(Math.abs(2*g-img[L+1]-img[R+1])>15)c*=1.75
   }
   if(veil&&dr+dg+db>50)c*=1.3;
   total+=(prior[t]+span*z)*c;weight+=c
  }
  if(!weight)continue;
  const proj=total/weight,delta=Math.max(-66,Math.min(66,proj-out[k]));
  const limit=(hair||veil) ? .8 : .56;
  out[k]+=power*Math.min(limit,weight/(weight+.35))*delta
 }
}
const run62=el32('small',{id:'run62',hidden:true});$('stage38').append(run62);
function fullPass62(seed,source,W,H,opt,alive,paused,done){
 const job={power:opt.power,seed,proof:null};
 run62.hidden=false;run62.textContent='原片细化 · 准备';
 const ratio=Math.min(1,1776/Math.max(W,H)),pw=Math.max(1,Math.round(W*ratio)),ph=Math.max(1,Math.round(H*ratio));
 const proof=canvas(pw,ph),q=ctx2(proof);q.imageSmoothingQuality='high';
 let x=0,y=0,count=0;
 function tile(){
  if(!alive()){proof.width=1;return}
  if(paused()||document.hidden){setTimeout(tile,155);return}
  try{
   const w=Math.min(384,W-x),h=Math.min(384,H-y);
   const a=native45(seed,source,W,H,w,h,{sx:1,sy:1,tx:-x,ty:-y},opt,true);
   const tmp=plane40(a,w,h),l=Math.round(x*pw/W),t=Math.round(y*ph/H);
   q.drawImage(tmp,l,t,Math.round((x+w)*pw/W)-l,Math.round((y+h)*ph/H)-t);tmp.width=1;
   count+=w*h;x+=w;if(x>=W){x=0;y+=h}
   run62.textContent='原片细化 · '+Math.floor(100*count/(W*H))+'%';
   if(y<H)return setTimeout(tile,0);
   job.proof=proof;run62.textContent='已细化 · '+count.toLocaleString()+' 像素';done()
  }catch(e){proof.width=1;run62.textContent='全图未完成 · 使用视野预览';console.warn(e)}
 }
 setTimeout(tile,180);return job
}
