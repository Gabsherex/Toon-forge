import sys,json,time
from pathlib import Path
import numpy as np,cv2
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
from metrica import score
rng=np.random.default_rng(4)
cases=[]
for name in ['agua','fogo']:
    video=cv2.VideoCapture(str(root/'efeitos'/(name+'.mp4')))
    for i in range(8):
        ok,frame=video.read()
        assert ok
        a=cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY)
        b=np.roll(a,i,axis=1)
        cases.append((a,b,rng.random(a.shape)>.25))
for shape in [(7,7),(9,15),(240,321)]:
    a=rng.integers(256,size=shape,dtype=np.uint8)
    cases.append((a,255-a,np.ones(shape,bool)))
report={'python':[],'cpp':[]}
for i in range(3):
    for engine in (['cpp','python'] if i%2 else ['python','cpp']):
        start=time.perf_counter()
        vals=[score(*args,engine) for args in cases]
        report[engine].append((time.perf_counter()-start)*1000)
        if engine=='cpp':cpp=np.array(vals)
        else:py=np.array(vals)
    assert np.array_equal(py>=90,cpp>=90)
    assert np.max(abs(py-cpp))<1e-8
report.update(max_error=float(np.max(abs(py-cpp))),cases=len(cases))
print(report)
(root/'cpp/ssim.json').write_text(json.dumps(report,indent=2))
