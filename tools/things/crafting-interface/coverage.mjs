import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {writeFileSync} from 'node:fs'
import {products,materials,fits} from '../../../src/things/crafting-system/catalogue.ts'
import {sites,catalogue} from '../../../src/things/makerspace-equipment/sites.ts'

// Borrow only the solid top of the isolated E5 stand. Separate inventory
// keeps the borrowed electronics guard, reservations and output untouched.
async function position({id,family,tools,product,stock,specialist}){
  const w=workbenchQA,{c,inv,qa}=sedraQA
  w.position=position
  w.reset('empty')
  w.clearStand?.()
  w.releaseKnowledge()
  if(!w.support){
    await sedraQA.mount(true)
    w.support=sedraQA.bench
  }
  const bench=w.support
  w.permission(false)
  const original=c.station(bench.id)
  const size=[2000,1500,1000],main={inside:size,opening:size,grams:100000,count:32,volume:3000000000,separate:true}
  const def={kind:'store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main}}
  const input=JSON.stringify([id,'input',0]),output=JSON.stringify([id,'output',0])
  inv.register(id,1,{units:['input','output'].map(key=>({key,owner:'shop',def,place:{anchor:'stores',offsite:true}}))})
  const stand={id,family,point:original.point,base:original.base,place:original.place,tools,slots:1,
    input:{unit:input,slot:'main'},output:product==='wooden-spoon'?original.output:{unit:output,slot:'main'},
    sample:()=>({open:true,permitted:true,power:true,tip:0})}
  const unmount=c.registerStation(stand)
  w.releaseKnowledge=c.registerKnowledge({read:(_,key)=>key===product?'known':'hidden'})
  const events=[],off=c.subscribe({station:id},event=>events.push(event))
  const ids=stock.map((kind,i)=>w.stock(kind,{parent:input,slot:'main',position:'c'+(i+1)}))
  const frame=bench.scene.matrixWorld.clone()
  frame.setPosition(bench.scene.localToWorld(bench.scene.position.clone().set(0,1.065,.314)))
  let bound=0
  const remove=w.service.registerPresentation(id,1,{
    socket:station=>station===id?{frame,span:.09,clear:()=>!!c.station(id),release(){},
      allowsGrip:(_,to)=>{
        const p=bench.scene.worldToLocal(to.clone())
        return Math.abs(p.x)<=.2&&p.y>=1.045&&p.y<=1.26&&Math.abs(p.z-.314)<.04&&bench.evidence('player').clear
      }}:undefined,
    track:job=>{
      if(specialist&&c.job(job)){bound++;return ()=>{bound--}}
    }
  })
  w.clearStand=()=>{
    off();remove();unmount()
    w.remove(inv.contents(stand.output.unit).filter(v=>v.def.kind===product).map(v=>v.id))
  }
  w.stand=()=>{
    bench.draw()
    return {events,bound,tracks:w.track(),state:w.audit(),stock:inv.contents(stand.output.unit).map(v=>v.def.kind)}
  }
  qa.test.force(99)
  await w.tools()
  walk.things.flush()
  return {ids,point:original.point,live:c.stations()}
}

export async function coverage(page,out,only,{call,images,reset,key,button}){
  const write=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2)+'\n')
  const ready=()=>page.locator('.workbench canvas').waitFor({timeout:10000})
  const close=async()=>{if(await page.locator('.workbench').count())await page.keyboard.press('Escape')}
  const wait=()=>page.waitForFunction(()=>sedraQA.store.snapshot('inventory-and-ownership').status==='durable',null,{timeout:15000})
  const live=await page.evaluate(()=>sedraQA.c.stations())
  const rows=sites.flatMap(catalogue)
  write('positions',{live,unmounted:rows.filter(r=>!live.includes(r.id)).map(r=>r.id)})
  const failures=[]
  if(only.includes('9'))try{
    await reset()
    await key();await ready()
    const sizes=[]
    const touch=await page.context().newCDPSession(page)
    await touch.send('Emulation.setTouchEmulationEnabled',{enabled:true})
    await page.evaluate(()=>{
      for(const side of ['top','bottom','left','right'])document.documentElement.style.setProperty('--'+side,'12px')
    })
    for(const [width,height] of [[320,480],[480,320],[819,540],[820,540]])for(const lang of ['en-CA','fr-CA'])for(const scale of [1,2]){
      await page.setViewportSize({width,height})
      const stats=await page.evaluate(({lang,scale})=>{
        document.documentElement.lang=lang
        const m=document.querySelector('.workbench')
        m.style.setProperty('--ui-text',scale)
        workbenchQA.update()
        const pane=document.querySelector('.workbench')
        const rect=n=>n.getBoundingClientRect()
        const buttons=[...pane.querySelectorAll('button,input')].filter(n=>rect(n).width)
        const view=workbenchQA.service.read()
        return {lang,scale,width:innerWidth,height:innerHeight,pair:pane.classList.contains('pair'),box:rect(pane).toJSON(),
          overflow:[...pane.querySelectorAll('.ui-list')].map(p=>p.scrollWidth-p.clientWidth),
          smallest:Math.min(...buttons.flatMap(n=>[rect(n).width,rect(n).height])),row:view.row,
          label:pane.querySelector('[data-control=result]')?.textContent}
      },{lang,scale})
      sizes.push(stats);write('layout',sizes)
      assert.equal(stats.row,'bike-tail-light')
      assert.equal(stats.pair,width>=820)
      assert(Math.max(...stats.overflow)<=1,JSON.stringify(stats))
      assert(stats.smallest>=43.99,JSON.stringify(stats))
      assert.equal(stats.box.width,width===820?796:Math.min(width-24,390))
      const focus=await page.evaluate(()=>{
        const pane=document.querySelector('.workbench')
        const controls=[...pane.querySelectorAll('button,input,a[href],[tabindex]')].filter(n=>n.tabIndex>=0&&n.getClientRects().length&&!n.disabled)
        controls.at(-1).focus()
        return controls[0].outerHTML.slice(0,60)
      })
      await page.keyboard.press('Tab')
      assert.equal(await page.evaluate(()=>document.activeElement.outerHTML.slice(0,60)),focus)
      assert.equal(await page.locator('.workbench [data-control=notice]').count(),0)
      if(scale===2&&lang==='fr-CA')await page.screenshot({path:resolve(out,'layout-'+width+'.jpg')})
    }
    await touch.send('Emulation.setTouchEmulationEnabled',{enabled:false})
    await page.evaluate(()=>{document.querySelector('.workbench').style.removeProperty('--ui-text')})
    await button('search').fill('feu arrière')
    assert.equal(await page.locator('[data-control^=result-]').count(),1)
    await button('search').fill('')
    await close()
    await page.evaluate(()=>{
      document.documentElement.lang='en-CA'
      for(const side of ['top','bottom','left','right'])document.documentElement.style.removeProperty('--'+side)
    })
    await page.setViewportSize({width:960,height:540})
    console.log('Layout passed',sizes.length)
  }catch(error){
    console.error('Layout',error);failures.push(error);await close()
    await page.setViewportSize({width:960,height:540})
    await page.evaluate(()=>{
      document.documentElement.lang='en-CA'
      for(const side of ['top','bottom','left','right'])document.documentElement.style.removeProperty('--'+side)
    })
  }
  if(only.includes('0'))try{
    await reset()
    const counts={}
    for(const phase of ['empty','open','paused','closed']){
      if(phase==='open'){await key();await ready()}
      if(phase==='paused')await button('play').click()
      if(phase==='closed')await close()
      counts[phase]={}
      for(const view of ['C','W']){
        await call('camera',view)
        counts[phase][view]=await call('camera',view)
      }
      counts[phase].preview=await call('seekPreview',0)
      await images('budget-'+phase)
    }
    write('budget',counts)
    assert(counts.open.preview.calls<=3&&counts.open.preview.triangles===224)
    assert.equal(counts.paused.preview.frames,counts.open.preview.frames)
    for(let i=0;i<10;i++){
      await key();await ready();await close()
      assert.equal((await call('audit')).preview.frames,undefined)
    }
    console.log('Budget',counts)
  }catch(error){console.error('Budget',error);failures.push(error);await close()}
  if(only.includes('8'))try{
    await reset('empty')
    const seed=await page.evaluate(()=>{
      const w=workbenchQA,{c,qa}=sedraQA,b=electronicsQA.stations.get(w.id)
      w.releaseKnowledge()
      if(!b.equip(2))throw Error('Level two tools unavailable')
      qa.test.force(99)
      const offsets={'controller-board':-.22,'radio-module':-.09,'led-strip':.145}
      const ids=c.result('range-beacon').routes[0].slots.map(slot=>{
        const kind=slot.require.form,x=offsets[kind]
        const at=x===undefined?undefined:{...b.base.place,xyz:b.rig.root.localToWorld(b.aim.clone().set(x,.912,-.025)).toArray(),
          q:b.rig.root.getWorldQuaternion(b.rig.root.quaternion.clone()).toArray(),support:'mat'}
        return w.stock(kind,at)
      })
      w.restoreTools=()=>{w.remove(ids);b.equip(1)}
      walk.things.flush()
      return c.list('player',b.id).filter(p=>p.status==='ready').map(p=>p.route)
    })
    await wait()
    const presses=[]
    for(let i=0;i<=seed.length+1;i++){
      const edge=await key(false,'selector')
      presses.push(edge)
      if(edge?.endsWith('/designs'))break
      assert.match(edge,/\/select$/)
    }
    await ready()
    const route=async()=>page.evaluate(()=>sedraQA.c.selection('player',workbenchQA.id))
    const before=await route()
    const entries=page.locator('.workbench [data-control^=result-]')
    assert(await entries.count()>20)
    await entries.last().scrollIntoViewIfNeeded()
    await button('search').fill('tail light')
    assert.equal(await entries.count(),1)
    await button('search').fill('')
    const beacon=button('result-range-beacon')
    await beacon.click()
    await ready()
    const stats=[]
    for(const id of ['geared','servo']){
      await button('method-'+encodeURIComponent(JSON.stringify(['range-beacon',id]))).click()
      await ready()
      await page.locator('.workbench canvas').scrollIntoViewIfNeeded()
      stats.push(await call('seekPreview',0))
      await images('beacon-'+id)
    }
    assert.notEqual(stats[0].triangles,stats[1].triangles)
    assert.equal((await call('record')).events.filter(e=>e.type==='started').length,0)
    await button('back').click()
    assert.equal(await route(),before)
    write('selector',{seed,presses,before,stats})
    console.log('Selector passed',seed,presses)
  }catch(error){console.error('Selector',error);failures.push(error)}
  finally{await close();await page.evaluate(()=>workbenchQA.restoreTools?.())}
  if(!only.includes('7')){
    if(failures.length)throw new AggregateError(failures)
    return
  }
  for(const [name,method,variant] of [['wooden-spoon','rail','wood'],['dish-rack','weld','metal'],['dish-rack','weld','missing'],['dish-rack','weld','owner']]){
    const r=products.find(p=>p.id===name).routes.find(r=>r.id===method)
    const stock=r.slots.map(s=>materials.find(m=>fits(s,m,m.def)).id)
    if(variant==='missing')stock.pop()
    const tools=r.needs.map(n=>({id:n.capability,capability:n.capability,level:n.level,maxLength:2000,materials:['steel','aluminium']}))
    const config={id:'stand-'+variant,family:r.families[0],tools,product:name,stock,specialist:variant==='owner'}
    const start=await page.evaluate(position,config)
    console.log('Stand',variant,start)
    write(variant+'-stand',await page.evaluate(id=>{
      const {c,qa}=sedraQA
      return {available:c.availability('player',id),list:c.list('player',id),view:workbenchQA.service.read(),
        active:document.activeElement?.id,worker:qa.running('player')}
    },config.id))
    await wait()
    const winner=await key()
    assert.match(winner,/stand-.*\/inspect$/)
    await ready()
    await images(variant+'-entry')
    const route=encodeURIComponent(JSON.stringify([name,method]))
    await button('method-'+route).click()
    const bill=await page.locator('.workbench').innerText()
    write(variant+'-selection',{bill,start})
    if(variant==='missing'){
      assert.match(bill,/old oven rack/i)
      assert(await button('start').isDisabled())
      assert.equal((await call('stand')).tracks.length,0)
      await close();continue
    }
    await button('start').click()
    const frames=[]
    let prior=0
    const samples=variant==='wood'?[300,500,1100,1700,2300,2400]:[500,2300,2900,3500,4100,4700,4800]
    for(const t of samples){
      await call('advance',t-prior);prior=t
      const state=await call('stand')
      frames.push({t,...state});write(variant+'-frames',frames)
      if(variant==='metal'&&t===2900){
        const pairs=await page.evaluate(()=>{
          const mount=sedraQA.ctx.scene.getObjectByName('crafting-interface/operation')
          const {renderer}=walk,old=renderer.shadowMap.enabled
          const rows=[]
          try{
            renderer.shadowMap.enabled=true
            for(const view of ['C','W']){
              mount.visible=false;workbenchQA.camera(view)
              const before=workbenchQA.camera(view)
              mount.visible=true
              const after=workbenchQA.camera(view)
              rows.push({view,calls:after.calls-before.calls,triangles:after.triangles-before.triangles})
            }
          }finally{mount.visible=true;renderer.shadowMap.enabled=old;workbenchQA.camera('C')}
          return rows
        })
        write('shadows',pairs)
        for(const p of pairs)assert(p.calls>=0&&p.calls<=6&&p.triangles>=0&&p.triangles<=4000,JSON.stringify(p))
      }
      if(variant==='metal'&&t===4700)assert.equal(state.tracks[0]?.seam,.08)
      if(t<samples.at(-1)){
        assert.equal(state.tracks.length,variant==='owner'?0:1,JSON.stringify(state).slice(0,500))
        assert.equal(state.bound,Number(variant==='owner'))
      }
      if(variant!=='owner'&&[300,500,1700,2300,2900,4700].includes(t))await images(variant+t,['C','W','side'])
    }
    const result=frames.at(-1).events.find(e=>e.type==='result')?.result
    assert.equal(result?.waste,variant==='wood'?200:400)
    assert.deepEqual(frames.at(-1).stock,[name])
    assert.equal(frames.at(-1).state.tracks,0)
    console.log('Stand passed',variant,result.waste)
  }
  await page.evaluate(()=>workbenchQA.clearStand())
  if(failures.length)throw new AggregateError(failures)
}
