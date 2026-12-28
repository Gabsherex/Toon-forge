from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page()
    page.set_content(Path('O-Aro.html').read_text())
    page.evaluate('''()=>{
      for(let f=79;f<164;f++){
        const {cao,menino}=ToonForge.plano.atores(f/25)
        if(!(cao.x<menino.x && cao.s<menino.s && cao.y<menino.y))throw Error('Profundidade '+f)
        if(Math.abs((menino.y-cao.y)/(menino.x-cao.x)-ToonForge.plano.inclinacao)>1e-6)throw Error('Eixo '+f)
      }
      ToonForge.seek(123)
    }''')
    def quadro():
        return page.evaluate('cv.toDataURL()')
    original=quadro()
    page.check('#guide')
    assert original!=quadro()
    page.uncheck('#guide')
    assert original==quadro()
    page.click('#play')
    page.wait_for_function('frame>126',timeout=6000)
    print('85 quadros com eixo e profundidade coerentes. Guia reversível e reprodução verificadas.')
