"""Recorta uma faixa por ator de um teste de elenco com câmera fixa."""
from pathlib import Path
import subprocess,json
root=Path(__file__).resolve().parent/'exemplos'
p=json.loads((root/'trio.toon.json').read_text())
for actor in p['actors']:
    x=actor['x']-166
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(root/'trio.mp4'),'-vf',f'crop=332:608:{x}:0:exact=1','-pix_fmt','yuv420p','-crf','13','-movflags','+faststart',str(root/(actor['id']+'.mp4'))],check=True)
