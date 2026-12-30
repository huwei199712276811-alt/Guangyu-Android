exec(compile(open('checkframe.py').read().split(' for i,style')[0]+"""
 ev("$('openLab37').click()");wait("$('lab37').dataset.ready==='1'");click('tab37_7')
 import hashlib
 rows=p.locator('#options37 [data-template]').evaluate_all('bs=>bs.map(b=>b.dataset.template)')
 assert len(rows)==13
 for row in rows:
  ev("id=>document.querySelector('[data-template='+id+']').click()",row)
  ev("document.querySelector('#options37 details').open=true")
  data=ev("$('proofLab37').toDataURL()")
  assert len(data)>1000
  print(row,len(data),hashlib.sha256(data.encode()).hexdigest()[:12])
  if row=='F32':shot('mini')
 click('commit37');wait("!$('lab37').open");ready();shot('wide')
 assert ev("layerState28().layers.at(-1).lab37.frame68.template==='F42'")
 click('quickExport');click('png33')
 with p.expect_download(timeout=80000) as d:click('imageExport')
 out=Image.open(d.value.path()).convert('RGB')
 assert out.size==(4181,3329) or abs(out.width-2400/62*108)<2 and abs(out.height-2400/62*86)<2,out.size
 print('Wide full export',out.size);assert not errors
""",'checkcatalog.py','exec'))
