import json,pathlib
photo=json.load(open('tests/346/PHOTO.json'))
assert photo['classification']=='OUTPUT_ONLY' and len(photo['photos'])==35
cfg=dict(version="346.1",enabled=True,fallback="engine344",space="SDR rendered sRGB full range -> display-linear sRGB D65 -> OKLab -> sRGB",normalization="C / sRGB boundary at constant OKLab L,h",evidence=dict(test_id="A01",classification="OUTPUT_ONLY",source=photo['sha256'],sample_count=35,input_output_paired=False,source_licence="personal research only; no image redistribution",verification_scope="summary only; no coefficient fit",output_summary=photo['summary'],unit="CIELAB L*, Y', C*, S per-photo percentiles; endpoint %",known_limit="one series; no paired Xiaomi target, no 5D IV"),deviceCalibration={},sensorMatrix=[[1,0,0],[0,1,0],[0,0,1]],rpcc=False,policySource="engineering limits on SDR residuals, NOT calibrated",policy=dict(maxGainDeviation=.024,neutralFraction=.10,neutralSpread=.09,maxGraySigma=.055,lowMid=.16,highMid=.86,minCoverage=.012,minDiversity=.07,maxWarmFraction=.56,maxNeonFraction=.44,sceneCut=.14,temporal=.22,minConfidence=.12,autoHazeMax=.66),limits=dict(delta_h_deg=3,chroma_scale=[.95,1.1],delta_L_norm=.025),nodes=[])
for i in range(12):
 for j in range(5):
  for k in range(3):
   cfg['nodes'].append(dict(id=(i*5+j)*3+k,h_angle_deg=30*i,L_norm=j/4,C_norm=k/2,delta_h_deg=0,chroma_scale=1,delta_L_norm=0,measured_reference=None,evidence_id="A05-INITIALIZED",source_camera=None,scene=None,lens=None,source_pairs_count=0,confidence=0,fitted_or_initialized="initialized",valid_color_domain="sRGB SDR",gamut_risk="boundary" if k==2 or j in [0,4] else "unknown",revision="346.1",enabled=False))
pathlib.Path('camera346.json').write_text(json.dumps(cfg,ensure_ascii=False,indent=1)+'\n')
