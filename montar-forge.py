"""Recompila Toon-Forge.html com os módulos editáveis. Uso: python montar-forge.py"""
from pathlib import Path
import re

raiz = Path(__file__).resolve().parent
def ler(nome):
    return (raiz / nome).read_text(encoding='utf8').strip()

def inserir(html, inicio, fim, trecho):
    padrao = re.escape(inicio) + '.*?' + re.escape(fim)
    novo, n = re.subn(padrao, lambda _: inicio+'\n'+trecho+'\n'+fim, html, flags=re.S)
    if n != 1:
        raise SystemExit('Marcador ausente ou duplicado '+inicio)
    return novo

anatomia = ler('maos/anatomia.js').replace('PERFIS_JSON',ler('maos/perfis.json'))
projecao = ler('maos/projecao.js').replace('/* ANATOMIA */',anatomia)
ato = ler('maos/valentino.js').replace('/*BRACO*/',ler('maos/braco.js'))
lupa = ler('maos/lupa.html').replace('/* PAINEL */',ler('maos/painel.js'))
fonte = '\n'.join([ler('avatar/valentino-atos.js'), ler('avatar/showman.js'),
                   ler('revisao.js'), projecao, ler('maos/limites.js'), ato])
pagina = raiz/'Toon-Forge.html'
html = inserir(pagina.read_text(encoding='utf8'),'/*MODULOS*/','/*FIM*/',fonte)
pagina.write_text(inserir(html,'<!--LUPA-->','<!--FIM_LUPA-->',lupa),encoding='utf8')
