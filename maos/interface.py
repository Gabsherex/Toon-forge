from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=shutil.which('chromium'))
 page=b.new_page(viewport={'width':1440,'height':900})
 erros=[]
 page.on('pageerror',lambda e:erros.append(str(e)))
 page.set_content((Path(__file__).resolve().parents[1]/'Toon-Forge.html').read_text(encoding='utf8'))
 assert page.evaluate("ToonForge.project.ato")== 'revisto'
 assert not page.is_visible('#variacoes')
 page.select_option('#projectList','Valentino • Showman')
 assert not page.is_visible('#variacoes')
 page.select_option('#projectList','Valentino • Anatomias')
 assert page.evaluate('Forge.showman.audit(ToonForge.project)')==[]
 page.click('#variacoes')
 page.click('#girar')
 page.click('#dorso')
 page.click('#fechar')
 assert page.input_value('#angulo')=='-180'
 assert page.input_value('#flexao')=='100'
 page.click('#perfil')
 page.click('#abrir')
 page.click('#comparar')
 page.click('#saltos button[value="62"]')
 page.keyboard.press('ArrowRight')
 assert page.input_value('#tempoGiro')=='63'
 page.select_option('#seletor','cartoon')
 page.click('#voltar')
 assert page.input_value('#tipoMao')=='cartoon'
 assert page.input_value('#bar')=='63'
 with page.expect_download() as down: page.click('#save')
 data=json.loads(down.value.path().read_text())
 assert data['modeloMao']=='cartoon'
 page.select_option('#tipoMao','forte')
 page.set_input_files('#file',down.value.path())
 page.wait_for_function("ToonForge.project.modeloMao==='cartoon'")
 for id in ['bebe','forte','idosa','cartoon','original']:
  page.select_option('#tipoMao',id)
  assert page.evaluate('ToonForge.project.modeloMao')==id
 page.check('#handles')
 page.check('#sil')
 page.uncheck('#sil')
 assert page.evaluate('Forge.revisao.folha(ToonForge.project).width')>0
 assert not erros,erros
 print('Controles, teclas, salvamento e reabertura verificados.')
