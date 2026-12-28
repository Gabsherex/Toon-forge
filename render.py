from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 page=b.new_page();page.set_content('<canvas id=cv width=960 height=640></canvas><script>const p='+Path('Corrida.toon.json').read_text()+';'+Path('cena.js').read_text().replace('/*MODELO*/',Path('modelo.js').read_text())+'</script>')
 Path('frames').mkdir(exist_ok=True)
 for i in (map(int,sys.argv[1:]) if len(sys.argv)>1 else range(325)):
  Path('frames/%03d.png'%i).write_bytes(base64.b64decode(page.evaluate('i=>{draw(i);return cv.toDataURL().split(",")[1]}',i)))
