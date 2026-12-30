exec(compile(open('checkframe.py').read().split(' for i,style')[0]+"""
 import hashlib
 ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'");click('tab37_2')
 def digest():
  wait("$('lab37').dataset.ready==='1'")
  return hashlib.sha256(ev("$('proofLab37').toDataURL()").encode()).hexdigest()
 d0=digest()
 ev("document.querySelector('#options37 details').open=true")
 assert ev("$('print354_5').disabled&&$('print354_6').disabled")
 def slide(k,value):
  ev('''([k,x])=>{const v=$(k);v.value=x;v.dispatchEvent(new Event('input',{bubbles:true}))}''',[k,value])
  return digest()
 assert slide('r37_6',.015)!=d0
 assert ev("!$('print354_5').disabled&&!$('print354_6').disabled")
 for i in range(7):
  key='print354_'+str(i);before=digest()
  after=slide(key,1.19 if i<5 else 15);print(i,before[:12],after[:12])
  assert before!=after
 click('commit37');wait("!$('lab37').open");ready()
 ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'");click('tab37_2')
 assert ev("Array.from({length:7},(_,i)=>+$('print354_'+i).value)")==[1.19]*5+[15]*2
 print('PASS signed HTML and WASM / 7 parameter changes / commit and reopen')
 assert not errors,errors
 b.close()
""",'checkPrint354.py','exec'))
