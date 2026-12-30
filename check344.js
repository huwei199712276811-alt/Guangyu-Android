const A=require('assert').strict,crypto=require('crypto'),C=require('./color344.js')(),P=require('./looks344.json'),spec=require('./appendix344.js');
A.deepEqual(P,spec.LOOK_PROFILES);A.equal(P.length,50);
const signs=new Set(),test={amount:1,low:.27,high:.68};
let min=1,max=-1,zeros=0,steps=0,colors=0;
for(const p of P){
 const grid=C.grid(33,p,{strength:1},test);for(const v of grid){A(v>=0&&v<=1);min=Math.min(min,v);max=Math.max(max,v)}
 signs.add(crypto.createHash('sha256').update(grid).digest('hex'));colors+=grid.length/3;
 let prev=-1,old=-1;
 for(let i=0;i<=4096;i++){
  const x=i/4096,v=C.neutral([x,x,x],test),r=C.look(v,p,{strength:1}),y=.2126*r[0]+.7152*r[1]+.0722*r[2];
  A(y>prev,p.id+' '+i+' '+y+' '+prev);prev=y;A(v[1]>old);old=v[1];steps++;
  A.deepEqual(v,C.look(v,p,{strength:0}));zeros++
 }
}
A.equal(signs.size,50);
console.log({colors,min,max,steps,zeros,signatures:signs.size});
let tests=0;
for(const mode of ['lr','tb','pip','separate'])for(const swap of [true,false])for(let f of [.05,.25,1/3,.5,2/3,.75,.95])for(let a of [1,3/4,4/3,4/5,5/4,2/3,3/2,9/6,9/16,16/9,21/9,3/9,1/3,12,.07])for(let b of C.boxes({mode,split:f,x:.3,y:.7,scale:.7,ratio:2,swap},3600,3600/a))for(let fit of ['contain','cover'])for(let mirror of [true,false]){
 const {dst:[x,y,w,h],uv:[u,v,s,t]}=C.geo({fit,x:.2,y:.85,mirror},4032,2268,b);
 A(Math.abs(w/h-s*4032/(t*2268))<1e-7);
 A(x>=-1e-7&&y>=-1e-7&&u>=-1e-7&&v>=-1e-7&&u+s<=1.000001&&v+t<=1.000001&&x+w<3600.001&&y+h<3600/a+.001);tests++
}
console.log('geometry',tests,'PASS');
