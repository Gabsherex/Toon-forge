"""Grava um projeto do Toon-Forge.html em MP4, sem as guias de revisão.
Uso: python gravar.py "Valentino • Grande número" saida.mp4 [--silhueta] [--voltas 2]
     python gravar.py "Valentino • Grande número" poses.png --folha"""
import argparse, base64, os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
a=argparse.ArgumentParser();a.add_argument('projeto');a.add_argument('saida')
a.add_argument('--silhueta',action='store_true');a.add_argument('--folha',action='store_true');a.add_argument('--voltas',type=int,default=1)
a=a.parse_args()
with sync_playwright() as pw:
    # CHROMIUM aponta para outro navegador, se for preciso
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox']);page=b.new_page()
    page.goto(Path('Toon-Forge.html').resolve().as_uri());page.wait_for_function('window.ToonForge')
    p=page.evaluate('n=>{window.P=structuredClone(examples[n]);window.T=document.createElement("canvas");window.D=Forge.load(T,P);return P}',a.projeto)
    dados=lambda url:base64.b64decode(url.split(',')[1])
    if a.folha:Path(a.saida).write_bytes(dados(page.evaluate('Forge.revisao.folha(P).toDataURL()')))
    else:
        ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate',str(p['fps']),'-c:v','png','-i','-','-c:v','libx264','-crf','15','-preset','fast','-pix_fmt','yuv420p','-movflags','+faststart',a.saida],stdin=subprocess.PIPE)
        quadros=[dados(page.evaluate('([f,s])=>{D(f);if(s)Forge.revisao.silhueta(T,P);return T.toDataURL()}',[f,a.silhueta])) for f in range(p['frames'])]
        for _ in range(a.voltas):
            for q in quadros:ff.stdin.write(q)
        ff.stdin.close()
        if ff.wait():raise SystemExit('Falha no FFmpeg')
    b.close()
