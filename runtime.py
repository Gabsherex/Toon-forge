import os,shutil,json
from pathlib import Path
ROOT=Path(__file__).resolve().parent
def browser(pw):
    names=['chromium','chromium-browser','google-chrome','chrome','msedge']
    path=os.getenv('TOON_BROWSER') or next((shutil.which(n) for n in names if shutil.which(n)),None)
    return pw.chromium.launch(executable_path=path)
def scene(path):
    p=json.loads(path.read_text(encoding='utf8'))
    src=(ROOT/'motor.js').read_text(encoding='utf8')+'\n'+(ROOT/'anatomia.js').read_text(encoding='utf8')
    src+='\n'+(ROOT/'cpp/core.js').read_text()
    src+='\n'+(ROOT/'efeitos/motor.js').read_text()
    if p.get('adapter')=='aro':
        if path.resolve()!=(ROOT/'cenas/aro/projeto.json').resolve():raise ValueError('Adaptador local reservado ao episódio')
        from cenas.aro.montar_player import code
        src+= '\n'+code()+'\nwindow.renderFrame=draw'
    else:
        if p.get('adapter')=='nariz':src+='\n'+(ROOT/'cenas/nariz/adaptador.js').read_text(encoding='utf8')
        src+='\nconst projeto='+json.dumps(p)+';window.renderFrame=Forge.load(cv,projeto)'
    return p,src
