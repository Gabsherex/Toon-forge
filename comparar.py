"""Compara dois vídeos com o mesmo enquadramento e tempo. 0 = aprovado na métrica, 1 = abaixo do limite."""
from pathlib import Path
import argparse,csv,cv2 as cv,numpy as np
from skimage.metrics import structural_similarity
parser=argparse.ArgumentParser()
parser.add_argument('referencia')
parser.add_argument('resultado')
parser.add_argument('pasta',type=Path)
region=parser.add_mutually_exclusive_group(required=True)
region.add_argument('--fundo',help='Cor de fundo RRGGBB')
region.add_argument('--mascara',help='PNG de inclusão em branco')
region.add_argument('--inteiro',action='store_true')
parser.add_argument('--tolerancia',type=int,default=32)
args=parser.parse_args()
a,b=[cv.VideoCapture(v) for v in (args.referencia,args.resultado)]
if not a.isOpened() or not b.isOpened():raise SystemExit('Erro de leitura')
if abs(a.get(cv.CAP_PROP_FPS)-b.get(cv.CAP_PROP_FPS))>.001:raise SystemExit('FPS incompatíveis')
if args.mascara:
    mask=cv.imread(args.mascara,0)
    if mask is None:raise SystemExit('Máscara inválida')
    mask=mask>127
if args.fundo:color=np.array(list(bytes.fromhex(args.fundo.lstrip('#')))[::-1],dtype=float)
scores=[]; worst=[]
while True:
    ra,x=a.read();rb,y=b.read()
    if ra!=rb:raise SystemExit('Contagem de quadros incompatível')
    if not ra:break
    if x.shape!=y.shape:raise SystemExit('Dimensões incompatíveis')
    if args.inteiro:mask=np.ones(x.shape[:2],bool)
    if args.fundo:mask=np.maximum(abs(x-color),abs(y-color)).max(axis=2)>args.tolerancia
    if mask.shape!=x.shape[:2] or not mask.any():raise SystemExit('Região inválida no quadro '+str(len(scores)))
    _,local=structural_similarity(cv.cvtColor(x,cv.COLOR_BGR2GRAY),cv.cvtColor(y,cv.COLOR_BGR2GRAY),full=True)
    score=float(local[mask].mean())*100
    i=len(scores);scores.append(score)
    if len(worst)<3 or score<worst[-1][0]:
        delta=cv.convertScaleAbs(cv.absdiff(x,y),alpha=4)
        delta[~mask]=0
        worst=sorted(worst+[(score,i,np.hstack([x,y,delta]))],key=lambda item:item[:2])[:3]
if not scores:raise SystemExit('Vídeo vazio')
args.pasta.mkdir(parents=True,exist_ok=True)
with (args.pasta/'ssim.csv').open('w',newline='') as out:
    writer=csv.writer(out);writer.writerow(['frame','ssim_percent','ok'])
    writer.writerows((i,s,s>=90) for i,s in enumerate(scores))
for rank,(score,i,image) in enumerate(worst,1):
    cv.imwrite(str(args.pasta/f'pior-{rank}.png'),image)
print(f'{len(scores)} quadros, mínimo {min(scores):.3f}% no índice {np.argmin(scores)}, média {np.mean(scores):.3f}%')
raise SystemExit(int(min(scores)<90))
