from pathlib import Path
import json
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text(encoding='utf8')
examples={}
for name in ('painel','perfil','estudos','braco','joelho','ombro','brisa'):
    p=json.loads(read('academia/'+name+'.toon.json'))
    examples[p['name']]=p
for name in ('trio','nariz','passeio'):
    p=json.loads(read('exemplos/'+name+'.toon.json'))
    examples[p['name']]=p
for k in ['agua','fogo']:
    p=json.loads(read('efeitos/'+k+'.toon.json'))
    examples[p['name']]=p
libs='\n'.join(read(k) for k in ['muxer.js','motor.js','anatomia.js','cpp/core.js','efeitos/motor.js','exportar.js','cenas/nariz/adaptador.js'])
(root/'ToonForge.html').write_text(read('estudio.html').replace('/*LIB*/',libs).replace('/*EXAMPLES*/',json.dumps(examples)),encoding='utf8')
