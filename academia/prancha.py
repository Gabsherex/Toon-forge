from pathlib import Path
import sys,base64
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime import browser, ROOT,scene
from playwright.sync_api import sync_playwright
folder=ROOT/'academia'
p,src=scene(folder/'perfil.toon.json')
with sync_playwright() as pw:
 page=browser(pw).new_page()
 page.set_content('<canvas id="cv"></canvas>')
 data=page.evaluate('()=>{'+src+"""
 cv.width=1600;cv.height=920
 const c=cv.getContext('2d')
 c.lineJoin=c.lineCap='round'
 c.fillStyle=projeto.background;c.fillRect(0,0,1600,920)
 function label(t,x,y,size,color='#12696a'){
 c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.fillText(t,x,y)}
 label('NINA    /    Estudo de caminhada',54,65,34)
 label('TOON FORGE     04',1320,62,19)
 c.fillStyle='#ded6c3';for(let y of [99,240,538,610])c.fillRect(45,y,1510,2)
 for(let i=0;i<5;i++){
 const x=211+i*300
 c.save();c.translate(x,538);c.scale(1.1,1.1);Forge.anatomia.figure(c,projeto,i*6);c.restore()
 label(['01    Contato','07    Passagem','13    Contato','19    Passagem','25    Reinício'][i],x-84,580,21)
 }
 for(let i=0;i<4;i++){
 c.save();c.translate(219+385*i,764);c.scale(1.13,1.13)
 Forge.anatomia.face(c,projeto,0,['frente','tres','perfil','costas'][i]);c.restore()
 label(['Frente','Três quartos','Perfil','Costas'][i],164+i*385,880,20)
 }
 return cv.toDataURL().split(',')[1]}""")
 (folder/'Nina.png').write_bytes(base64.b64decode(data))
