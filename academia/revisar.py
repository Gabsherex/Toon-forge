"""Testes de desenho em pixels e do player local."""
from pathlib import Path
import sys, base64
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime import browser, ROOT
from playwright.sync_api import sync_playwright
import cv2, numpy as np
def inspect(img, joint):
    x,y=map(round,joint)
    mask=(np.max(np.abs(img.astype(int)-[232,245,250]),axis=2)>8).astype('uint8')
    sizes=cv2.connectedComponentsWithStats(mask)[2][1:,4]
    return (sum(sizes>80)!=1, img[y-9:y+10,x-9:x+10].min()<100,
            bool(mask[[0,-1]].any() or mask[:,[0,-1]].any()))
with sync_playwright() as pw:
    page=browser(pw).new_page()
    page.set_content((ROOT/'ToonForge.html').read_text())
    page.set_default_timeout(5000)
    page.select_option('#projectList',index=0)
    assert not page.evaluate('Forge.anatomia.audit(ToonForge.project)')
    page.select_option('#projectList',index=1)
    page.check('#handles')
    for i in range(10):
        page.select_option('#gait',index=i)
        page.evaluate('ToonForge.seek(6)')
    page.uncheck('#handles')
    for index in [3,4,5]:
        page.select_option('#projectList',index=index)
        errors=[]
        for i in range(72):
            joint,data=page.evaluate("""i=>{
            const cv=ToonForge.canvas,s=Forge.anatomia.draw(cv.getContext('2d'),ToonForge.project,i)
            return [s.chains[0][1],cv.toDataURL().split(',')[1]]}""",i)
            img=cv2.imdecode(np.frombuffer(base64.b64decode(data),np.uint8),1)
            flags=inspect(img,joint)
            if any(flags):errors.append((i,flags))
            if index==3 and i==0:
                x,y=map(round,joint)
                img[y,x-20:x+20]=0
                assert inspect(img,joint)[1]
                img[y-4:y+4]=[232,245,250]
                assert inspect(img,joint)[0]
        print(index,len(errors),errors[:3])
        assert not errors
