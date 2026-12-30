// Worker-local LUT cache. Never reuse external LUTs or residual references.
// Entries are immutable here and are structured-cloned on postMessage.
const stock62=new Map();let bytes62=0;
function cachedGrade62(layer,p,n){
 if(layer.base||layer.ref||n>65)return compile(layer.base,p,layer.ref,n);
 const key=n+'|'+JSON.stringify(p);
 if(key.length>24000)return compile(null,p,null,n);
 if(stock62.has(key)){const table=stock62.get(key);stock62.delete(key);stock62.set(key,table);return table}
 const lut=compile(null,p,null,n);
 stock62.set(key,lut);bytes62+=lut.data.byteLength;
 while(bytes62>10*1024*1024||stock62.size>12){
  const oldest=stock62.keys().next().value;
  bytes62-=stock62.get(oldest).data.byteLength;stock62.delete(oldest)
 }
 return lut
}
