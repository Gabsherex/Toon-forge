from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime import ROOT,browser
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 page=browser(pw).new_page()
 page.set_content((ROOT/'ToonForge.html').read_text())
 for name in ['Fogo • Feitiço','Água • Impacto']:
  page.select_option('#projectList',name)
  print(name,page.evaluate("""()=>{
   const {canvas,seek,project}=ToonForge
   const frame=f=>{seek(f);return canvas.toDataURL()}
   const first=frame(0)
   for(let i=1;i<30;i++)seek(i)
   const live=frame(30)
   seek(9)
   if(live!==frame(30))throw Error('salto')
   Forge.fx.draw(canvas.getContext('2d'),project,project.frames)
   if(first!==canvas.toDataURL())throw Error('emenda')
   return 'ok'
  }"""))
