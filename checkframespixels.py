exec(compile(open('checkframe.py').read().split(' for i,style')[0].replace('.resize((1080,2400))','.resize((432,960))')+"""
 import hashlib
 def save():
  click('quickExport');click('png33')
  with p.expect_download(timeout=70000) as x:click('imageExport')
  out=Image.open(x.value.path()).convert('RGBA')
  ev("switchTab('edit')");p.wait_for_timeout(280)
  return out
 def begin():
  ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'");click('tab37_7')
 def commit():
  click('commit37');wait("!$('lab37').open");ready()
 begin()
 rows=p.locator('#options37 [data-template]').evaluate_all('bs=>bs.map(b=>b.dataset.template)')
 commit()
 original=save();assert original.size==(432,960)
 for row in rows:
  begin()
  ev("id=>document.querySelector('[data-template='+id+']').click()",row)
  commit()
  dims=ev("$('edge349').dataset.shape")
  out=save()
  assert dims=='×'.join(map(str,out.size)),(row,dims,out.size)
  assert out.width>432 and out.height>960
  assert out.getpixel((0,0))[3]==255
  print('PNG',row,dims,hashlib.sha256(out.tobytes()).hexdigest()[:14])
 begin()
 ev("document.querySelectorAll('#options37 .proofKeys68 button')[1].click()")
 ev('''()=>{for(const [k,v] of Object.entries({grain:70,warm:-20,gloss:25,turn:0})){const s=document.querySelector('#options37 [data-key='+k+']');if(s){s.value=v;s.dispatchEvent(new Event('input'))}}}''')
 commit()
 first=save();second=save()
 assert first.tobytes()==second.tobytes()
 assert first.crop((17,17,449,977)).tobytes()==original.tobytes()
 print('PASS deterministic texture and unaltered interior pixels')
 begin();ev('''()=>{const e=document.querySelector('#options37 [data-key=strength]');e.value=0;e.dispatchEvent(new Event('input'))}''');commit()
 none=save();assert none.size==original.size and none.tobytes()==original.tobytes()
 print('PASS zero bypass pixel parity');assert not errors
""",'checkframespixels.py','exec'))
