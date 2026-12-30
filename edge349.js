// The mount lives in output coordinates. Source, masks and color processing stay unframed.
function top349(id){
 return stack28?.findLast?.(l=>(l.lab37||l.photoFrame349)&&l.visible&&l.opacity>0&&(!l.onlyAsset36||l.onlyAsset36===id))||
 [...(stack28||[])].reverse().find(l=>(l.lab37||l.photoFrame349)&&l.visible&&l.opacity>0&&(!l.onlyAsset36||l.onlyAsset36===id))
}
function frame349(l,id){
 if(l?.photoFrame349)return l.photoFrame349;const a=l?.lab37,f=a?.frames349;
 return f&&Object.hasOwn(f,id)?f[id]:f?a.default349:a?.frame68
}
function bind349(l,s,file){
 const a=l.lab37;
 if(!s.frame68&&!a?.frames349&&!a?.frame68)return s;
 const previous=a?.frames349?a.default349:a?.frame68;
 return {...s,default349:previous||null,frames349:{...a?.frames349,[asset31(file)]:s.frame68||null}}
}
const edge349=canvas(1,1);edge349.id='edge349';edge349.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;z-index:18;pointer-events:none;display:none';
$('picture').append(edge349);
const caption349=button36('',()=>{
 const l=top349(asset31(pairs[active].s));if(!l||busy)return;
 if(l.photoFrame349)return editPhotoMount349(l);
 if(current28()!==l){stash28();load28(l);paint28()}
 openLab37();if(lab37.open){tab37=7;drawLab37()}
});
caption349.id='caption349';$('stage').append(caption349);caption349.hidden=true;
caption349.onpointerdown=e=>e.stopPropagation();
let mount349=null,serial349='',last349='';
function sync349(force=false){
 const file=pairs[active]?.s,W=sourceWidth25,H=sourceHeight25;
 const id=file&&asset31(file),l=id&&top349(id),f=frame349(l,id);
 const b=border68(W,H,f),valid=file&&sourceBitmap25&&W&&H&&b.enabled;
 const key=valid?JSON.stringify([id,l.id,l.name,l.lab37?.film,f,W,H,b,'sRGB']):'';
 if(!l?.photoFrame349&&!valid)caption349.hidden=true;
 if((!l?.photoFrame349||valid)&&key===serial349&&(!key||mount349?.source===sourceBitmap25)&&!force)return;
 serial349=key;last349='';
 mount349=valid?{source:sourceBitmap25,b,f,W,H,stock:stocks37.find(x=>x[0]===l.lab37?.film)?.[1]||''}:null;
 caption349.hidden=!(valid||file&&l?.photoFrame349);
 if(!valid&&l?.photoFrame349)caption349.textContent='相机片边 · 已关闭　›';
 if(valid)caption349.textContent='片边 · '+l.name+'  ›\n原图 '+W+'×'+H+'  /  输出 '+b.w+'×'+b.h;
 else{edge349.style.display='none';edge349.width=edge349.height=1}
}
function fit349(r){
 sync349();const b=mount349?.b;
 if(!b)return Math.min(r.width/sourceWidth25,r.height/sourceHeight25);
 const safe=Math.min(86,r.height*.22);
 return Math.min((r.width-4)/b.w,(r.height-safe-39)/b.h)>0?Math.min((r.width-4)/b.w,(r.height-safe-39)/b.h):Math.min(r.width/b.w,r.height/b.h)
}
function center349(r){
 const {b,W,H}=mount349,s=view25.scale;
 return [(b.x+W/2-b.w/2)*s,(b.y+H/2-b.h/2)*s+(Math.min(86,r.height*.22)-39)/2]
}
function clamp349(r){
 const {b}=mount349,[x,y]=center349(r),s=view25.scale;
 const mx=Math.max(0,(b.w*s-r.width+4)/2),my=Math.max(0,(b.h*s-r.height+Math.min(86,r.height*.22)+39)/2);
 view25.panX=clamp(view25.panX,x-mx,x+mx);view25.panY=clamp(view25.panY,y-my,y+my)
}
function paint349(){
 const m=mount349,c=edge349;
 if((!m||mode==='a')&&$('picture').dataset.clip349){$('picture').style.removeProperty('clip-path');delete $('picture').dataset.clip349}
 if(!m||m.source!==sourceBitmap25||mode==='a'){c.style.display='none';return}
 const r=$('stage').getBoundingClientRect(),w=r.width,h=r.height,s=view25.scale;if(!w||!h)return;
 const {b,f,W,H,stock}=m;
 const d=Math.min(devicePixelRatio||1,Math.sqrt(3500000/(w*h)),4096/Math.max(w,h));
 const x=(w-W*s)/2+view25.panX-b.x*s,y=(h-H*s)/2+view25.panY-b.y*s;
 const k=[serial349,w,h,s,x,y,d].join('|');
 const clip=f?.crop&&f?.template?'inset('+[y,w-x-b.w*s,h-y-b.h*s,x].map(v=>Math.max(0,v)+'px').join(' ')+')':'';
 if(clip||$('picture').dataset.clip349){$('picture').style.clipPath=clip;if(clip)$('picture').dataset.clip349='1';else delete $('picture').dataset.clip349}
 c.style.display='block';c.style.clipPath=mode==='b'?'none':'inset(0 0 0 '+Number($('split').value)+'%)';
 if(last349===k)return;
 const cw=Math.round(w*d),ch=Math.round(h*d);
 if(c.width!==cw)c.width=cw;if(c.height!==ch)c.height=ch;
 const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);
 g.setTransform(cw/w*s,0,0,ch/h*s,cw/w*x,ch/h*y);stamp68(g,b,W,H,f,stock);
 c.dataset.fit=view25.fit;c.dataset.shape=b.w+'×'+b.h;last349=k
}
function thumb349(g,l){
 const f=frame349(l,asset31(pairs[active].s)),w=sourceWidth25,h=sourceHeight25,b=border68(w,h,f);
 if(!b.enabled)return false;
 const k=40/Math.max(b.w,b.h);g.save();g.translate((40-k*b.w)/2,(40-k*b.h)/2);g.scale(k,k);
 g.beginPath();g.rect(0,0,b.w,b.h);g.clip();g.drawImage(sourceBitmap25,b.x,b.y,w,h);stamp68(g,b,w,h,f,'');g.restore();return true
}
const prevPaint349=paint28;
paint28=function(){
 prevPaint349();if(!sourceBitmap25)return;
 const old=serial349;sync349();
 if(old!==serial349){
  window.resize349();paint349()
 }
};
$('split').addEventListener('input',paint349);

window.mountApi349={active:()=>!!mount349,center:center349,fit:fit349,paint:paint349,clamp:clamp349};
