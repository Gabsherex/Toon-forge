"""Recompila Toon-Forge.html com os módulos editáveis. Uso: python montar-forge.py"""
from pathlib import Path
import re
pagina=Path('Toon-Forge.html');html=pagina.read_text()
fonte='\n'.join(Path(m).read_text().strip() for m in ['avatar/valentino-atos.js','avatar/showman.js','avatar/buque-dados.js','avatar/buque.js','revisao.js'])
html,n=re.subn(r'/\*MODULOS\*/.*?/\*FIM\*/',lambda _:'/*MODULOS*/\n'+fonte+'\n/*FIM*/',html,flags=re.S)
if n!=1:raise SystemExit('Marcadores dos módulos ausentes')
pagina.write_text(html)
