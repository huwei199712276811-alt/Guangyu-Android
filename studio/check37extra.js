const fs=require('fs'),assert=require('assert'),boot=require('./labworker.js'),[films,papers]=require('./darkroom/stocks.json'),keys=[...films,...papers].map(x=>x[0]).sort();
const base=[0,1,1,0,0,0,0,1,0,0,0,0,0];
(async()=>{
 const f=await boot(fs.readFileSync('assets/lab/photo.wasm'),fs.readFileSync('assets/lab/materials.bin'));
 const idx=x=>keys.indexOf(x),sig=a=>require('crypto').createHash('sha256').update(a).digest('hex');
 function render(film,paper,cfg){const a=f(idx(film),idx(paper),cfg,17);assert(a.every(v=>v>=0&&v<=1));return sig(a)}
 const filters=new Set;
 for(let i=0;i<=8;i++){let c=base.slice();c[12]=i;filters.add(render('kodak_portra_400','kodak_portra_endura',c))}
 console.log('filter variants including none',filters.size);assert.equal(filters.size,9);
 let n=0;
 for(const [id,name,pos,bw] of films)if(bw){
  const gset=new Set;
  for(const g of Object.values(require('./darkroom/resources_product/paper_grades.json').grades)){
   const cfg=base.slice();cfg[3]=Math.log2(g.print_exposure);cfg[4]=g.y_filter_neutral-68;cfg[5]=g.m_filter_neutral;
   gset.add(render(id,'ilford_multigrade_iv_rc',cfg));n++
  }
  assert.equal(gset.size,7)
 }
 console.log('BW grades',n);
 const vm=require('vm'),ctx={};vm.runInNewContext(fs.readFileSync('texture37.js','utf8'),ctx);
 const w=1142,h=821,v=[...base.slice(0,12),25,56,35,45,30,24],a={width:w,height:h},t={sx:1,sy:1,tx:0,ty:0},pad=2*ctx.radius37(v,t,a)+1;
 const image=new Uint8ClampedArray(w*h*4);for(let i=0;i<image.length;i++)image[i]=(i%4===3)?255:(i*123%253);
 let full=image.slice();ctx.texture37(full,w,h,v,t,a);
 for(let y=0;y<h;y+=512)for(let x=0;x<w;x+=512){
  const left=Math.max(0,x-pad),top=Math.max(0,y-pad),width=Math.min(w,x+512+pad)-left,height=Math.min(h,y+512+pad)-top;
  const img=new Uint8ClampedArray(width*height*4);
  for(let j=0;j<height;j++)img.set(image.subarray(((top+j)*w+left)*4,((top+j)*w+left+width)*4),j*width*4);
  ctx.texture37(img,width,height,v,{...t,tx:-left,ty:-top},a);
  for(let j=y;j<Math.min(h,y+512);j++){
   const start=((j-top)*width+x-left)*4,n=Math.min(512,w-x)*4;
   assert.deepStrictEqual(img.subarray(start,start+n),full.subarray((j*w+x)*4,(j*w+x)*4+n))
  }
 }
 console.log('6 padded texture tiles identical to full frame. PASS')
})()
