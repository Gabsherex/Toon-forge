from pathlib import Path
import json,base64,subprocess,shutil,math
from playwright.sync_api import sync_playwright
d=Path('/tmp/v-modelos')
d.mkdir(exist_ok=True)
def gravar():
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=shutil.which('chromium'))
  page=browser.new_page()
  errors=[]
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.set_content((Path(__file__).resolve().parents[1]/'Toon-Forge.html').read_text(encoding='utf8'))
  page.select_option('#projectList','Valentino • Anatomias')
  assert page.evaluate('ToonForge.project.adapter')=='showman'
  page.evaluate("document.querySelector('#estudo').showModal()")
  page.evaluate("""() => {window.renderAnatomia=(i)=>{
    const p=ValentinoGiro,c=document.querySelector('#detalhe'),png=cv=>cv.toDataURL().split(',')[1];
    if(i<72){
      const suavizar=x=>.5-.5*Math.cos(Math.min(1,Math.max(0,x))*Math.PI);
      const angle=-180*(suavizar((i-3)/23)-suavizar((i-38)/23));
      const flex=suavizar((i-25)/12)-suavizar((i-59)/11);
      p.estudo(angle,flex);return [[],png(c),null]
    }
    const rows=p.comparar(i-72,true);return [rows,png(c),png(p.corpo)]
  }}""")
  report=[]
  for i in range(216):
   values,data,quadrado=page.evaluate('i=>window.renderAnatomia(i)',i)
   report+=values
   (d/f'panel{i:03d}.png').write_bytes(base64.b64decode(data))
   if quadrado:(d/f'ator{i-72:03d}.png').write_bytes(base64.b64decode(quadrado))
   if i%24==0:print(i,flush=True)
  assert not errors,errors
  browser.close()
  assert len(report)==576
  assert sum(r['pinca'] is not None for r in report)==84
  for r in report:
   assert (r['pinca'] or 0)<1e-6 and r['alvo']<1e-6
   assert r['dedos']==(4 if r['id']=='cartoon' else 5)
   assert abs(r['desvio'])<18.00001 and abs(r['apoio'])<25.00001
  Path("medidas.json").write_text(json.dumps(report,indent=2))
def montar():
 for nome,prefixo,fps,n in [('Anatomias','panel',12,216),('Valentino-Quatro','ator',24,144)]:
  subprocess.run(['ffmpeg','-nostdin','-loglevel','error','-y','-framerate',str(fps),'-i',str(d/(prefixo+'%03d.png')),'-frames:v',str(n),'-c:v','libx264','-threads','3','-preset','veryfast','-pix_fmt','yuv420p','-crf','14','-movflags','+faststart',nome+'.mp4'],check=True)
 shutil.copyfile(d/'panel129.png','Comparativo.png')
 shutil.copyfile(d/'panel000.png','Palmas.png')
if __name__=='__main__':
 gravar()
 montar()
