from pathlib import Path
import json,sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime import ROOT,browser
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=browser(pw)
 page=b.new_page()
 page.on('console',lambda m: print(m.text[:140]) if m.type=='warning' else None)
 page.set_content((ROOT/'ToonForge.html').read_text())
 assert page.evaluate('!!Forge.cpp')
 report={'chromium':b.version}
 for name,kind in [('Água • Impacto','agua'),('Fogo • Feitiço','fogo'),(None,'camada-agua'),(None,'camada-fogo')]:
  if name:page.select_option('#projectList',name)
  else:
   assert page.evaluate('!!Uint8Array.fromBase64')
   page.evaluate('p=>ToonForge.load(p)',json.loads((ROOT/'camadas'/(kind[7:]+'.toon.json')).read_text()))
  page.select_option('#backend','js')
  page.select_option('#backend','cpp')
  assert page.evaluate("ToonForge.project.backend==='cpp'")
  report[kind]=page.evaluate("""()=>{
   const p=ToonForge.project
   const run=['js','cpp'].map(backend=>{
    const cv=document.createElement('canvas')
    const ctx=cv.getContext('2d',{willReadFrequently:true})
    const render=Forge.load(cv,{...p,backend})
    return (i,read=false)=>{render(i);if(read)return ctx.getImageData(0,0,p.width,p.height).data}
   })
   const differences=[]
   for(let i=0;i<p.frames;i++){
    const a=run[0](i,true),b=run[1](i,true)
    let count=0
    for(let j=0;j<a.length;j+=4)if(a[j]!=b[j]||a[j+1]!=b[j+1]||a[j+2]!=b[j+2]||a[j+3]!=b[j+3])count++
    differences.push(count)
   }
   const ms=[[],[]]
   for(let r=0;r<5;r++)for(const id of (r%2?[1,0]:[0,1])){
    const start=performance.now()
    for(let i=0;i<p.frames;i++)run[id](i,i===p.frames-1)
    ms[id].push(performance.now()-start)
   }
   return {differences,js:ms[0],cpp:ms[1]}
  }""")
  assert not any(report[kind]['differences'])
  print(kind,max(report[kind]['differences']),report[kind]['js'],report[kind]['cpp'],flush=True)
 (ROOT/'cpp/results.json').write_text(json.dumps(report,indent=2))
