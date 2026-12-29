from runtime import scene,browser
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json
project=Path(sys.argv[1] if len(sys.argv)>1 else 'exemplos/trio.toon.json')
p,src=scene(project)
if p.get('adapter')=='aro':raise SystemExit('Execute python teste_aro.py para a cena legada.')
with sync_playwright() as pw:
    page=browser(pw).new_page()
    page.set_content('<canvas id="cv"></canvas>')
    warnings=page.evaluate('()=>{'+src+';return ["fx","camada"].includes(projeto.adapter)?Forge.fx.audit(projeto):projeto.adapter==="anatomia"?Forge.anatomia.audit(projeto):projeto.adapter?Forge.auditNose(projeto):Forge.validate(projeto)}')
    print(json.dumps(warnings,ensure_ascii=False,indent=2))
    sys.exit(int(bool(warnings)))
