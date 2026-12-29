"""Uso na raiz: python efeitos/extrair.py fogo.mp4 agua.mp4"""
import cv2 as cv,numpy as np,sys,struct,base64,json,csv,subprocess
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import metrica
folder=Path('camadas')
folder.mkdir(exist_ok=True)
def read(path):
 v=cv.VideoCapture(str(path))
 while True:
  ok,x=v.read()
  if not ok:break
  yield x
def encode(img):
 raw=bytearray()
 for y,row in enumerate(img):
  for x,end in np.flatnonzero(np.diff(np.r_[False,row[:,3]>0,False])).reshape(-1,2):
   raw.extend(struct.pack('<HHH',x,y,end-x)+row[x:end].tobytes())
 return base64.b64encode(raw).decode()
def score(a,b,bg):
 mask=np.maximum(abs(a.astype(float)-bg),abs(b.astype(float)-bg)).max(2)>32
 if not mask.any():return None
 value=metrica.score(cv.cvtColor(a,cv.COLOR_BGR2GRAY),cv.cvtColor(b,cv.COLOR_BGR2GRAY),mask)
 return round(value,3)
for kind,path in zip(['fogo','agua'],sys.argv[1:]):
 fire=kind=='fogo'
 bg=94 if fire else 0
 src=list(read(path))
 stamps=np.array([float(x) for x in subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','frame=pts_time','-of','csv=p=0',path],text=True).split()])
 ticks=np.rint(stamps*25).astype(int)
 assert len(src)==len(ticks) and np.all(np.diff(ticks)>0)
 frames=ticks[-1]+1
 layers=[];refs=[]
 for i,x in enumerate(src):
  if fire:
   x=x[:96,32:224].copy()
   x[x[:,:,1]<bg]=bg
   alpha=np.clip((x[:,:,1].astype(float)-bg)*255/(255-bg),0,255).round().astype('uint8')
   rgba=np.full((*alpha.shape,4),255,np.uint8)
   rgba[:,:,3]=np.where(alpha>11,alpha,0)
  else:
   rgba=cv.cvtColor(x,cv.COLOR_BGR2RGBA)
   rgba[:,:,3]=np.where(x.max(2)>6,255,0)
  layers.append(encode(rgba));refs.append(x)
 h,w=refs[0].shape[:2]
 p=dict(name='FX '+kind,adapter='camada',width=w,height=h,background='#5e5e5e' if fire else '#000000',fps=25,frames=int(frames),loop=fire,layers=[layers[i] for i in np.searchsorted(ticks,np.arange(frames),side='right')-1])
 project=folder/(kind+'.toon.json')
 project.write_text(json.dumps(p))
 dest=folder/(kind+'.mp4')
 subprocess.run([sys.executable,'render.py',str(project),str(dest)],check=True)
 new=list(read(dest));old=list(read('efeitos/'+kind+'.mp4'))
 assert len(new)==frames
 rows=[];pairs=[]
 for i,(a,t) in enumerate(zip(refs,ticks)):
  j=round(i*36/len(src)) if fire else min(71,round(stamps[i]*24))
  b=cv.resize(old[j],(w,h),interpolation=cv.INTER_AREA)
  d=new[t]
  rows.append([i,stamps[i],j,t,score(a,b,bg),score(a,d,bg)])
  pairs.append(np.hstack([a,b,d]))
 with open(folder/(kind+'.csv'),'w') as file:
  writer=csv.writer(file);writer.writerow(['referencia','tempo_s','forge','camada','ssim_forge_pct','ssim_camada_pct']);writer.writerows(rows)
 for k in [4,5]:
  values=np.array([r[k] for r in rows if r[k]!=None])
  print(kind,k,len(values),values.mean(),values.min(),values.argmin(),sum(values>=90))
 cv.imwrite(str(folder/(kind+'.png')),np.vstack([pairs[i] for i in ([0,4,8,12] if fire else [0,12,23,41,54])]))
