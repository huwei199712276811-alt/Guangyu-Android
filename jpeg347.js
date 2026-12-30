// Join independent baseline JPEG MCU strips without re-quantizing any DCT coefficient.
// Browser encoders optimize Huffman tables per strip. Recode the symbols to common
// canonical tables, retain amplitudes, reset DC predictors at each restart marker.
function writer347(width,height){
 const parts=[],seq=[0,1,2,3,17,4,5,18,33,49,65,6,19,81,97,7,34,113,20,50,129,145,161,8,240];
 for(let r=0;r<16;r++)for(let k=1;k<=10;k++)if(!seq.includes(16*r+k))seq.push(16*r+k);
 const counts=[0,2,1,1,2,4,6,9,0,0,137,0,0,0,0,0],dc=Array.from({length:12},(_,j)=>j);
 const dcCounts=counts.map((_,i)=>i===3?12:0);
 function table(lengths,values){
  const read=[],write=[];let ix=0,c=0;
  for(let n=1;n<=16;n++){
   read[n]=[];
   for(let j=0;j<lengths[n-1];j++){let sym=values[ix++];read[n][c]=sym;write[sym]=[c++,n]}
   c*=2
  }
  return {read,write}
 }
 const map=[table(dcCounts,dc).write,table(counts,seq).write];
 function dht(id,c,v){let n=19+v.length;return new Uint8Array([255,196,n>>8,n&255,id,...c,...v])}
 let stripes=0,rows=0,interval=0,signature='';
 function add(data){
  const word=i=>data[i]*256+data[i+1],headers=[],tables={},sampling={},scan=[],quant=[];
  let pos=2,mw=0,mh=0,h=0;
  if(word(0)!==65496)throw Error('编码器没有返回 JPEG');
  while(pos+4<data.length){
   const kind=data[pos+1],end=pos+2+word(pos+2);
   if(data[pos]!==255||end<=pos+3||end>data.length)throw Error('JPEG 标记异常');
   if(kind===192){
    h=word(pos+5);if(word(pos+7)!==width||data[pos+4]!==8)throw Error('条带宽度不一致');
    data[pos+5]=height>>8;data[pos+6]=height&255;
    for(let j=pos+10;j<end;j+=3){
     const s=data[j+1],x=s>>4,y=s&15;sampling[data[j]]=x*y;mw=Math.max(mw,8*x);mh=Math.max(mh,8*y)
    }
    quant.push(...data.subarray(pos,end))
   }
   if(kind===219)quant.push(...data.subarray(pos,end));
   if(kind===196){
    for(let j=pos+4;j<end;){
     const id=data[j++],lens=data.subarray(j,j+16),n=lens.reduce((a,b)=>a+b,0);j+=16;
     tables[id]=table(lens,data.subarray(j,j+n)).read;j+=n
    }
   }else if(kind===218){
    if(!h||!mw||!mh)throw Error('仅支持基线 JPEG，已保留原片');
    for(let j=pos+5;j<end-3;j+=2){
     const id=data[j+1];for(let n=0;n<sampling[data[j]];n++)scan.push([tables[id>>4],tables[16+(id&15)]]);
     data[j+1]=0
    }
    headers.push(data.slice(pos,end));pos=end;break
   }else if(kind===221||kind===194)throw Error('编码器类型不兼容，已保留原片');
   else headers.push(data.slice(pos,end));
   pos=end
  }
  const mcus=Math.ceil(width/mw)*Math.ceil(h/mh),key=quant.join('/');
  if(!scan.length||mcus>65535||rows+h>height||rows+h<height&&h%mh)throw Error('无效 MCU 边界');
  if(!stripes){
   signature=key;interval=mcus;const start=headers.pop();
   parts.push(new Uint8Array([255,216]),...headers,dht(0,dcCounts,dc),dht(16,counts,seq),new Uint8Array([255,221,0,4,mcus>>8,mcus&255]),start)
  }else{
   if(signature!==key||mcus!==interval&&rows+h!==height)throw Error('条带量化不一致');
   parts.push(new Uint8Array([255,208+(stripes-1)%8]))
  }
  let input=0,left=0,buf=new Uint8Array(data.length*5+65536),ix=0,out=0,nout=0;
  function take(n){
   while(left<n){
    let b=data[pos++];if(b==null||b===255&&data[pos++]!==0)throw Error('条带编码不完整');
    input=input<<8|b;left+=8
   }
   left-=n;return input>>>left&((1<<n)-1)
  }
  function put(code,bits){
   out=out<<bits|code;nout+=bits;
   while(nout>=8){
    nout-=8;const b=out>>>nout&255;buf[ix++]=b;if(b===255)buf[ix++]=0
   }
  }
  function symbol(tab,ac){
   let x=0;
   for(let j=1;j<=16;j++){
    x=x*2+take(1);const v=tab[j][x];if(v===undefined)continue;
    const pair=map[ac][v];if(!pair)throw Error('JPEG 系数超限');
    put(pair[0],pair[1]);const n=v&15;if(n)put(take(n),n);return v
   }
   throw Error('JPEG 表不兼容')
  }
  for(let m=0;m<mcus;m++)for(let j=0;j<scan.length;j++){
   const tbl=scan[j];symbol(tbl[0],0);
   for(let k=1;k<64;){let v=symbol(tbl[1],1);if(!v)break;k+=1+(v>>4)}
  }
  if(nout)put((1<<(8-nout))-1,8-nout);
  if(ix>buf.length||word(pos)!==0xffd9)throw Error('JPEG 尾部校验失败');
  parts.push(buf.slice(0,ix));stripes++;rows+=h
 }
 return {add,drain(){return new Blob(parts.splice(0),{type:"image/jpeg"})},finish(){if(rows!==height)throw Error('条带缺失');return new Blob([...parts,new Uint8Array([255,217])],{type:'image/jpeg'})}}
}
