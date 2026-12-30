const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const code=fs.readFileSync('assets/lens74.js','utf8');
function page(path,ids=[]){
 const href='https://www.pinterest.com'+path,location={origin:'https://www.pinterest.com',href,pathname:path,search:''};
 const nodes=ids.map(id=>({complete:true,naturalWidth:90,naturalHeight:90,src:'https://i.pinimg.com/'+id+'.jpg',getClientRects:()=>[{}],getAttribute:()=>null,closest:()=>({pathname:'/pin/'+id+'/'}),disabled:false}));
 const doc={body:{},readyState:'complete',querySelector:()=>null,querySelectorAll:q=>q.includes('a[href')?nodes:[],addEventListener(){},removeEventListener(){}};
 const context={URL,location,document:doc,window:{},getComputedStyle:()=>({visibility:'visible'}),setTimeout:()=>1,clearTimeout(){},Date};context.top=context.window;
 vm.createContext(context);let fn=vm.runInContext(code,context);return {run:(action,...args)=>fn(action,'key',123,1,...args),state:context.window};
}
const p=page('/', ['1234']);assert.equal(p.run('arm'),'armed');const snap=p.run('snapshot');assert.equal(p.run('claim'),'unconfirmed');p.state.key.candidate={type:"file",isConnected:true,hasAttribute:()=>false,getAttribute:k=>k==="aria-label"?"Lens":"",closest:()=>null};p.state.key.path="/";p.state.key.offeredURL="https://www.pinterest.com/";p.state.key.offerAt=Date.now();assert.equal(p.run('claim'),'claimed');assert.equal(p.run('claim'),'unconfirmed');
const q=page('/search/visual/', ['1234','5678']);assert.equal(q.run('watch'),'lost');assert.equal(q.run('resume',snap,true),'armed');assert.equal(q.run('watch'),'results');assert.deepEqual(JSON.parse(q.run('results')),[['https://i.pinimg.com/5678.jpg',90,90]]);
const r=page('/search/visual/', ['1234']);assert.equal(r.run('resume',snap,true),'armed');assert.equal(r.run('watch'),'changed');
const bad=page('/');assert.equal(bad.run('resume',snap),'unconfirmed');assert.equal(bad.run('watch'),'lost');
console.log('PASS 10 assertions: claim once, request snapshots, resume navigation, exclude previous results, fail closed on homepage. Synthetic DOM only.');
