// Preload before tools/world/views.mjs to add frozen, paired indoor measurements.
import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
const launch=chromium.launch.bind(chromium)
chromium.launch=async options=>{
  const browser=await launch(options)
  const open=browser.newPage.bind(browser)
  browser.newPage=async options=>{
    const page=await open(options)
    const now=Date.parse('2026-10-06T17:00:00Z')
    await page.clock.setFixedTime(now)
    await page.route('**/conditions',r=>r.fulfill({json:{clock:now,report:null,stale:false}}))
    await page.addInitScript(()=>{let s=37;Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)})
    const shoot=page.screenshot.bind(page)
    let index=0
    page.screenshot=async options=>{
      index++
      const {wide,...sample}=await page.evaluate(async()=>{
        const w=walk,r=w.rooms.active,c=w.chase.camera
        if(!r)throw Error('No active room')
        await r.ready
        await document.fonts.ready
        while(w.terrain.pending.size)await Promise.all(w.terrain.pending.values())
        w.clockQA.pin(Date.parse('2026-10-06T17:00:00Z'),'Clear')
        w.update(0,true)
        const boards=r.group.children.filter(m=>m.name==='SLC notices')
        const saved=c.clone()
        function shot(){
          w.render()
          const {x,y,z,inside,blocked,wet,calls,triangles}=w.info()
          return {x,y,z,inside,blocked,wet,calls,triangles,eye:c.position.toArray(),fov:c.fov}
        }
        const follow=shot(),slc=r.l.b.ref==='SLC'
        const aim=(x,y,z)=>{const [a,b]=r.world(x,z);return [a,r.y+y,b]}
        c.position.set(...(slc?aim(-53.738,2.22,-7.4):aim(16,2.22,-6.63)))
        c.lookAt(...(slc?aim(-53.738,1.613,-14.781):aim(9.305,1.516,-6.63)))
        c.fov=56;c.updateProjectionMatrix()
        const context=shot()
        const wide=w.renderer.domElement.toDataURL('image/jpeg',.95)
        for(const m of boards)m.visible=false
        const empty=shot()
        for(const m of boards)m.visible=true
        c.copy(saved)
        const restored=shot()
        const {sky,minute,year,month,day}=w.waterloo.value
        return {ref:r.l.b.ref,level:r.level,sky,minute,year,month,day,boards:boards.map(m=>[...m.position.toArray(),m.geometry.index.count/3]),follow,context,empty,restored,wide}
      })
      const path=join(process.argv[2],String(index))
      writeFileSync(path+'-wide.jpg',Buffer.from(wide.split(',')[1],'base64'))
      writeFileSync(path+'.json',JSON.stringify(sample,null,2)+'\n')
      console.log(sample)
      return shoot(options)
    }
    return page
  }
  return browser
}
