from pathlib import Path
import json,base64,subprocess
tracks=[base64.b64encode(subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(i)+'.wav','-b:a','112k','-f','mp3','-'])).decode() for i in range(6)]
Path('O-Aro.html').write_text(Path('player').read_text().replace('PROJECT',Path('Corrida.toon.json').read_text()).replace('SCENE',Path('cena.js').read_text().replace('/*MODELO*/',Path('modelo.js').read_text())).replace('AUDIO',json.dumps(tracks)))
