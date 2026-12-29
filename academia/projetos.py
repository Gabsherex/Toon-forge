from pathlib import Path
import json
for kind,name in [('perfil','Caminhada • Nina'),('braco','Flexão do braço'),('joelho','Dobra do joelho'),('ombro','Elevação do ombro')]:
 p=dict(adapter='anatomia',kind=kind,name=name,width=960,height=600,fps=24,frames=72,loop=True,background='#faf5e8')
 if kind=='perfil':
  p.update(style='andar',size=1.06,ground=510,period=24,leg=[75,73],arm=[59,52],pace=1,bounce=1,legRadii=[19,13,10],armRadii=[16,12,10],palette=dict(hair='#c84430',shirt='#f69b36',cap='#176b71',shoe='#ec5540',skin='#ffc29c'))
 else:
  leg=kind=='joelho'
  p.update(lengths=[175,155] if leg else [129,111] if kind=='ombro' else [164,142],radii=[40,28,18] if leg else [35,24,17],color='#fffdf6',flex={'braco':145,'joelho':132,'ombro':34}[kind],keys=[])
 Path(__file__).with_name(kind+'.toon.json').write_text(json.dumps(p,indent=2,ensure_ascii=False))
folder=Path(__file__).parent
for kind,name,width,height in [('painel','Dez movimentos',1600,800),('estudos','Articulações',1440,620)]:
 p=json.loads((folder/'perfil.toon.json').read_text())
 p.update(kind=kind,name=name,width=width,height=height,frames=192 if kind=='painel' else 72)
 if kind=='estudos':p['studies']=[json.loads((folder/(k+'.toon.json')).read_text()) for k in ['braco','joelho','ombro']]
 (folder/(kind+'.toon.json')).write_text(json.dumps(p,indent=2,ensure_ascii=False))
