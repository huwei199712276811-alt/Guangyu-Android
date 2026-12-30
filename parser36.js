// Input is UTF-8. Keep source spans separate from the compiled Float32 working buffers.
const decimal36=/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/;
const valid36=v=>decimal36.test(v)&&Number.isFinite(Math.fround(+v));
function parseCube27(text,fileName='Imported.cube',index=null){
 let n1=0,n3=0,title='',count=0,oneD=null,data,lo=[0,0,0],hi=[1,1,1],lo1,hi1;
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity],comments=[],unknown=[],seen=new Set();
 const lines=/[^\r\n]+/g;let m;
 while((m=lines.exec(text))){
  const raw=m[0],cut=raw.match(/^\s*TITLE\s+"[^"]*"/i)?.[0].length||0,pos=raw.indexOf('#',cut);
  if(pos>=0)comments.push(raw.slice(pos));
  const row=(pos<0?raw:raw.slice(0,pos)).trim();if(!row)continue;
  const p=row.split(/\s+/),key=p[0].toUpperCase();
  if(/^[A-Za-z_]/.test(key)&& !/^(NAN|INFINITY)$/.test(key)){
   if(count)throw Error('节点中出现头字段 '+key.slice(0,40));
   if(index)index.fields.push({key,row,start:m.index+raw.indexOf(row)});
   if(!/^(TITLE|DOMAIN_MIN|DOMAIN_MAX|LUT_[13]D_(SIZE|INPUT_RANGE))$/.test(key)){unknown.push(row);continue}
   if(seen.has(key))throw Error('重复头字段 '+key);seen.add(key);
   if(key==='TITLE'){title=row.slice(5).trim().replace(/^"|"$/g,'');continue}
   const a=p.slice(1).map(Number);
   if(!p.slice(1).every(valid36))throw Error(key+' 含非法数值');
   if(key.endsWith('_SIZE')){
    const one=key==='LUT_1D_SIZE',limit=one?65536:129;
    if(a.length!==1||!Number.isInteger(a[0])||a[0]<2||a[0]>limit)throw Error(key+' 必须为 2–'+limit+' 的整数');
    if(one)n1=a[0];else n3=a[0]
   }else if(key.startsWith('DOMAIN')){
    if(a.length!==3)throw Error(key+' 需要 3 个数值');
    if(key==='DOMAIN_MIN')lo=a;else hi=a
   }else{
    if(a.length!==2||a[1]<=a[0])throw Error(key+' 范围无效');
    if(key==='LUT_1D_INPUT_RANGE'){lo1=Array(3).fill(a[0]);hi1=Array(3).fill(a[1])}
    else{lo=Array(3).fill(a[0]);hi=Array(3).fill(a[1])}
   }
   continue
  }
  if(p.length!==3||!p.every(valid36))throw Error('第 '+(count+1)+' 个节点无效，须为三个有限数值');
  if(!count){
   if(!n1&&!n3)throw Error('缺少 LUT_1D_SIZE 或 LUT_3D_SIZE');
   if(lo.some((v,i)=>v>=hi[i]))throw Error('DOMAIN_MIN / MAX 范围无效');
   if((!n1&&lo1)||(!n3&&seen.has('LUT_3D_INPUT_RANGE')))throw Error('INPUT_RANGE 缺少对应的 SIZE');
   if(!n3&&lo1&&(seen.has('DOMAIN_MIN')||seen.has('DOMAIN_MAX')))throw Error('DOMAIN 与 1D INPUT_RANGE 冲突，请只保留一种范围定义');
   if(seen.has('LUT_3D_INPUT_RANGE')&&(seen.has('DOMAIN_MIN')||seen.has('DOMAIN_MAX')))throw Error('DOMAIN 与 3D INPUT_RANGE 冲突，请只保留一种范围定义');
   if(n1)oneD={n:n1,lo:lo1||(n3?[0,0,0]:lo),hi:hi1||(n3?[1,1,1]:hi),data:new Float32Array(n1*3)};
   data=n3?new Float32Array(n3**3*3):identity(33).data;
   if(index)index.offsets=new Uint32Array(n1+n3**3)
  }
  if(count>=n1+n3**3)throw Error('节点数量超过声明值');
  if(index)index.offsets[count]=m.index+raw.indexOf(row);
  const d=count<n1?oneD.data:data,off=3*(count<n1?count:count-n1);
  for(let c=0;c<3;c++){const v=+p[c];d[off+c]=v;min[c]=Math.min(min[c],v);max[c]=Math.max(max[c],v)}
  count++
 }
 if(!count||count!==n1+n3**3)throw Error('节点数量不匹配，需要 '+(n1+n3**3)+' 行，实际 '+count+' 行');
 const sourceType=n1&&n3?'1D + 3D 组合':n1?'1D Shaper':'纯 3D';
 return {n:n3||33,lo:n3?lo:[0,0,0],hi:n3?hi:[1,1,1],name:fileName,data,oneD,sourceType,derived31:comments.some(c=>c.includes('github.com/andreavolpato/spektrafilm')),sourceMeta:{title,fileName,oneDSize:n1,threeDSize:n3,comments,unknown,directiveCount:seen.size,outputMin:min,outputMax:max,sourceNodeCount:count,byteLength:new Blob([text]).size}}
}
window.parseSource36=parseCube27;
window.validSource36=valid36;
const raw36=new WeakMap();
async function readSource36(f){
 if(f.size>128*1024**2)throw Error('单个 CUBE 限制为 128 MiB');
 const a=await f.arrayBuffer(),l=parseCube27(new TextDecoder('utf-8',{ignoreBOM:true}).decode(a),f.name);
 raw36.set(l,new Blob([a],{type:'text/plain'}));return l
}
