from pathlib import Path
import sys,json,tempfile,base64,os,subprocess
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from runtime import ROOT,browser
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
 wasm=Path(tmp)/'test.wasm'
 subprocess.run([os.getenv('ZIG','zig'),'c++','-target','wasm32-freestanding','-nostdlib','-O3','-ffp-contract=off','-Wl,--no-entry','-Wl,--export=joint','-Wl,--export-memory',str(ROOT/'cpp/ik.cpp'),'-o',str(wasm)],check=True)
 page=browser(pw).new_page()
 page.set_content((ROOT/'ToonForge.html').read_text())
 result=page.evaluate("""bytes=>{
 const core=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.fromBase64(bytes)),{env:{angle:Math.atan2,length2:Math.hypot,sine:Math.sin,cosine:Math.cos}}).exports
 const out=new Float64Array(core.memory.buffer,core.joint(0,0,1,2,75,73,-1),4)
 const run=[Forge.anatomia.solve,(a,b,l,m,side)=>{
 core.joint(a[0],a[1],b[0],b[1],l,m,side)
 return [a,[out[0],out[1]],[out[2],out[3]]]
 }]
 const inputs=[]
 for(let i=0;i<96;i++)for(const [j,style] of Object.keys(Forge.anatomia.styles).entries()){
 const state=Forge.anatomia.gait({...ToonForge.project,style,period:Forge.anatomia.periods[j]},i)
 for(const leg of state.legs)inputs.push([state.hip,leg.target,75,73,-1])
 }
 const times=[[],[]];let sum=0
 for(const args of inputs)if(JSON.stringify(run[0](...args))!==JSON.stringify(run[1](...args)))throw Error('divergência')
 for(let r=0;r<9;r++)for(const j of r%2?[1,0]:[0,1]){
 const start=performance.now()
 for(let k=0;k<50;k++)for(const args of inputs)sum+=run[j](...args)[1][0]
 if(r>1)times[j].push(performance.now()-start)
 }
 return {sum,js:times[0],cpp:times[1]}
 }""",base64.b64encode(wasm.read_bytes()).decode())
 print(result)
 (ROOT/'cpp/ik.json').write_text(json.dumps(result,indent=2))
