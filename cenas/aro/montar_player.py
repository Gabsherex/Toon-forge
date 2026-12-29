from pathlib import Path
import json,base64,subprocess
here=Path(__file__).resolve().parent
def read(name):return (here/name).read_text(encoding='utf8')
project=json.loads(read('projeto.json'))
def code():
    return 'const config='+json.dumps(project)+',p='+read('Corrida.toon.json')+';'+read('cena.js').replace('/*MODELO*/',read('modelo.js'))
if __name__=='__main__':
    tracks=[base64.b64encode(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(here/('faixa-'+name+'.wav')),'-b:a','112k','-f','mp3','-'])).decode() for name in project['tracks']]
    html=read('player.html').replace('SCENE',code()).replace('AUDIO',json.dumps(tracks))
    for k,v in dict(WIDTH=project['width'],HEIGHT=project['height'],LAST=project['frames']-1,FPS=project['fps']).items():html=html.replace(k,str(v))
    (here.parents[1]/'O-Aro.html').write_text(html,encoding='utf8')
