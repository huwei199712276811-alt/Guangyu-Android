'use strict';
// Tests UI conversion logic and actual original command wiring, not camera hardware or screen render.
const assert=require('assert').strict,fs=require('fs');
const src=fs.readFileSync('camera348.js','utf8'),original=fs.readFileSync('camera344.js','utf8');
const cur=()=>({}),cap=()=>({step:1/3});
const document={createElement(tag){assert.equal(tag,"div");return {setAttribute(){}}}}; // Decorative guide, DOM and gestures are covered in check348gestures.
const {formatValue348,groupName348}=eval(src+'\n;({formatValue348,groupName348})');
assert.equal(formatValue348('补偿步数',3,-12,12),'+1.00 EV');
assert.equal(formatValue348('补偿步数',0,-12,12),'0.00 EV');
assert.equal(formatValue348('曝光 ms',7,4,9),'10.00 ms');
assert.equal(formatValue348('色温 K',6000,2000,10000),'6000 K');
assert.equal(formatValue348('色偏',-5,-60,60),'-5');
assert.equal(formatValue348('风格浓度',.75,0,1),'75%');
assert.equal(formatValue348('变焦 ×',3.2,.5,10),'3.20×');
const row=(label,text,choices=[])=>({dataset:{label},textContent:text,querySelectorAll:()=>choices.map(ariaLabel=>({ariaLabel})),classList:{contains:()=>false},tagName:'DIV'});
for(const [tab,r,want] of [
 ['专业',row('补偿步数',''), '曝光与对焦'],
 ['专业',row('色温 K',''), '色温与光学'],
 ['专业',row('','',['直方图来源']), '仪表与辅助'],
 ['镜头',row('','静态尺寸',['JPEG 尺寸']), '格式与分辨率'],
 ['画幅',row('','摄影 4:5 1:1'), '标准画幅'],
 ['画幅',row('','裁满画框'), '构图与位置'],
 ['画幅',row('不透明度',''), '多摄与布局'],
 ['风格',row('','反相负片'),'负片与修复'],
 ['风格',row('','保存配方'),'去灰与配方'],
 ['风格',row('红相',''),'颜色']
])assert.equal(groupName348(r,tab),want);
assert(src.includes("s.dispatchEvent(new Event('change',{bubbles:true}))"));
assert(original.includes('if(!waiting)f(s.value)'));
assert(original.includes('f(+s.value)'));
assert(original.includes('decorate348();movieLock352();tray.scrollTop=scroll;if(live())place();else scheduleStill();'));
assert(original.includes('const b=act(foot,\'\',fire,false,\'fire344\')'));
const html=fs.readFileSync('assets/index.html','utf8');
assert(html.includes(src));assert(html.includes(fs.readFileSync('camera348.css','utf8')));
console.log('PASS 7 unit displays, 10 grouping rules, 7 source/binding checks; no real WebView rendering');
