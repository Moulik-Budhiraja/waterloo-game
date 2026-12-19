// Run against a local game build with node tools/things/street-lights/check.mjs http://127.0.0.1:PORT/
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'

export async function check(browser,url,wide,capture){
  const page=await browser.newPage({viewport:{width:960,height:540},timezoneId:'America/Toronto'})
  try{
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.clock.setFixedTime(new Date('2026-10-13T16:00:00Z'))
    await page.addInitScript(()=>{
      let seed=7149
      Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
    })
    await page.route('**/conditions',route=>route.fulfill({json:{}}))
    await page.goto(url+'?qa',{timeout:120000})
    await page.waitForSelector('body.ready',{timeout:120000})
    await page.evaluate(async wide=>{
      const {freeze,waterloo,go,traffic,crowd,chase,site}=walk
      freeze()
      waterloo.set({minute:720,sky:'Clear'})
      traffic.tick=()=>{traffic.visible.length=0}
      crowd.tick=()=>{crowd.selected.length=0}
      crowd.group.visible=false
      await go(-605,-1024,-3.06,-.11)
      const pole=site.group.getObjectByName('HageyStandard')
      if(!pole)throw Error('Missing concrete standard')
      const x=-603.24,z=-1006.28,base=pole.getWorldPosition(pole.position.clone()),y=base.y
      const shaft=pole.getObjectByName('Shaft').geometry
      shaft.computeBoundingBox()
      const {min,max}=shaft.boundingBox
      if(Math.abs(min.y+.2)>.001||Math.abs(max.y-8.1)>.001||Math.abs(max.x-.15438)>.001)
        throw Error('Unexpected shaft dimensions')
      const recorder=chase.camera.clone()
      window.advance=frame=>{
        if(frame===60)chase.rotate(25,0)
        if(frame===120)chase.rotate(-25,0)
        if(frame)walk.update(1/60)
        if(frame===120){
          site.update(x,z)
          site.update(x,z)
        }
        if(frame===0||frame===120||frame===240){
          const parts=['Shaft','Davit','LegacyHead'].map(name=>pole.getObjectsByProperty('name',name).length)
          const barriers=walk.phys.outdoor.grid.at(x,z).filter(b=>b.a[0]===x&&b.a[1]===z)
          const probes=[0,-.6,.6].map(dx=>walk.phys.blocked(x+dx,y+.04,z,.29))
          const sources=walk.gfx.air.sources
          const lens=pole.localToWorld(base.clone().set(-3.073,8.623,0))
          let lights=0
          for(let i=0;i<sources.length;i+=3){
            if(Math.hypot(sources[i]-lens.x,sources[i+2]-lens.z)<.02){
              if(Math.abs(sources[i+1]-lens.y)>.001)throw Error('Detached light')
              lights++
            }
          }
          const result={frame,y,lights,parts,barriers:barriers.length,probes,arm:chase.arm,fov:chase.camera.fov}
          if(lights!==1||site.group.getObjectsByProperty('name','HageyStandard').length!==1||
            Math.abs(y-17.0224)>.01||base.x!==x||base.z!==z||!pole.visible||
            parts.some(n=>n!==1)||barriers.length!==1||probes.join()!=='true,false,false'||
            Math.abs(chase.arm-4.85)>.001||Math.abs(chase.camera.fov-55)>.01)
            throw Error(JSON.stringify(result))
          console.log(JSON.stringify(result))
        }
        if(frame%4)return
        if(wide){
          recorder.position.set(x+Math.min(2,frame/60),y+23,z+35)
          recorder.lookAt(x,y+4,z)
          walk.gfx.sky.position.copy(recorder.position)
          walk.atmosphere.view(walk.renderer,recorder,true)
          walk.lens.draw(walk.renderer,walk.scene,recorder)
        }else walk.render()
      }
    },wide)
    page.on('console',msg=>{if(msg.text().startsWith('{"frame"'))console.log(msg.text())})
    for(let frame=0;frame<=240;frame+=4){
      await page.evaluate(f=>{
        for(let i=Math.max(0,f-3);i<=f;i++)advance(i)
      },frame)
      if(capture)await capture(page,frame)
    }
    if(errors.length)throw Error(errors.join('\n'))
  }finally{await page.close()}
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--mute-audio']})
  try{for(const wide of [false,true])await check(browser,process.argv[2],wide)}
  finally{await browser.close()}
}
