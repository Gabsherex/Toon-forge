from runtime import ROOT,browser
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    page=browser(pw).new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((ROOT/'ToonForge.html').read_text())
    page.set_default_timeout(8000)
    page.select_option('#projectList','Três saltos')
    print(page.evaluate("""()=>{
      const p=ToonForge.project
      if(p.actors.length!==3||new Set(p.actors.map(a=>JSON.stringify(a.clips[0]))).size!==1)throw Error('Clipes diferentes')
      for(let i=0;i<p.frames;i++){
        const heights=p.actors.map(a=>Forge.pose(a,i,p).lift)
        if(new Set(heights).size!==1)throw Error('Altura divergente')
        ToonForge.seek(i)
      }
      const expect=(type,edit)=>{
        const q=structuredClone(p),a=q.actors[0];edit(q,a)
        let list
        try{list=Forge.validate(q).map(x=>x.motivo)}catch(e){list=[e.message]}
        if(!list.some(x=>x.includes(type)))throw Error(type)
      }
      expect('Peça ausente',q=>q.characters.Lua.parts.pop())
      expect('Articulação',(q,a)=>a.poses={boca:[{f:0,x:20}]})
      expect('Volume',(q,a)=>a.poses={boca:[{f:0,sy:2}]})
      expect('Tremor',(q,a)=>a.keys=[{f:4,x:0},{f:5,x:80},{f:6,x:0}])
      expect('Emenda',(q,a)=>a.keys=[{f:0,x:0},{f:63,x:190}])
      expect('escorregando',(q,a)=>{a.contacts={botaE:[[0,10]]};q.groundSpeed=70})
      expect('Extremidade',(q,a)=>{a.silhouette=[0];q.characters.Lua.parts.find(k=>k.id==='braçoE').tip=[40,8]})
      const scene=Forge.createScene({duration:2,fps:25,characters:p.characters})
      const lead=scene.character('Lua').play('andar',{distance:100})
      scene.character('Sol').follow(lead,{direction:30,distance:100})
      if(scene.project.frames!==50||Math.abs(Forge.pose(scene.project.actors[1],0,scene.project).y-382)>1e-6)throw Error('Perspectiva')
      return 'Três personagens, 64 alturas idênticas, sete falhas detectadas e perseguição verificada.'
    }"""))
    page.click('#next')
    page.check('#handles')
    page.select_option('#bone','braçoE')
    def drag(i):
        x,y=page.evaluate(f"""()=>{{const r=cv.getBoundingClientRect(),p=pins[{i}];return [r.x+p.x*r.width/cv.width,r.y+p.y*r.height/cv.height]}}""")
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+14,y+5,steps=3);page.mouse.up()
    drag(1)
    assert page.evaluate("selected().poses.braçoE.length===1")
    page.click('#undo')
    assert page.evaluate("!selected().poses")
    page.select_option('#projectList','Nariz')
    before=page.evaluate('project.model.F[0][2]')
    drag(1)
    assert page.evaluate('project.model.F[0][2]')!=before
    page.click('#undo')
    page.select_option('#rate','.5')
    page.click('#play');page.wait_for_function('f>2');page.click('#play')
    page.locator('#refFile').set_input_files(str(ROOT/'exemplos/nariz.mp4'))
    page.wait_for_function("document.querySelector('#ref').readyState>0")
    page.click('#closeRef')
    assert not errors,errors
    print('Edição, desfazer, velocidade e referência verificadas.')
