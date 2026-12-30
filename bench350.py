from pathlib import Path
s=Path('check348gestures.py').read_text().split(' x,y,w,h=rectangle()')[0]
exec(s+"""
 p.set_default_timeout(3500)
 print('HOST only',os.getenv('APK'))
 print(ev('''async()=>{let a=[],B=()=>[...document.querySelectorAll('#categories347 button')].find(b=>b.textContent==='专业');for(let k=0;k<24;k++){let t=performance.now(); B().click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));a.push(+(performance.now()-t).toFixed(2))}let z=a.slice(2).sort((x,y)=>x-y);return {cold:a[0],p50:z[10],p95:z[20],samples:a}}'''))
 hit('画幅');hit('4:5');p.wait_for_timeout(230)
 print(ev('''()=>({frame:$('frame344').getBoundingClientRect().toJSON(),area:testBoxes[0].slice(1,10)})'''))
 clicker=p.locator('#fire344');clicker.click()
 print(ev('shot.geometry.output'),ev('shot.geometry.composition'))
""")
