import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'

export async function fleet({page,shot,advance,tap,reset,mode,out}){
  let audited=false
  const setup=async(name,locks=0,key=true)=>{
    await reset()
    await page.evaluate(async({name,locks,key})=>{
      await walk.vehicleLab.wait('ready')
      const {fleet,crowd,city,motors,p}=walk,c=city.drive.nearby(p)
      fleet.draw=fleet.collide=()=>{}
      const i=motors.group.children.indexOf(fleet.seller.group)
      for(const obj of motors.group.children.slice(i-2,i+1))obj.visible=false
      for(const f of crowd.selected)if(Math.hypot(f.x-c.x,f.z-c.z)<6)f.actor.person.group.visible=false
      crowd.selected=crowd.selected.filter(f=>Math.hypot(f.x-c.x,f.z-c.z)>=6)
      crowd.tick=()=>{}
      if(key&&!city.state.access(c.parking.key,true,[]))throw Error('Grant denied')
      if(name)await walk.passageLab.fit(name,locks)
      walk.update(0,true)
    },{name,locks,key})
    await advance(.1)
    if(!audited){
      const inventory=await page.evaluate(()=>{
        const service=walk.city.passage.service,live=service.inventory()
        return Array.from(live,([id,r])=>{
          const layout=service.layout(r.model)
          return {id,model:r.model,owner:r.provider,controller:r.controller,places:layout?.places.length,
            reason:r.controller==='remote'?'remote':r.driver?'occupied':!layout?'no layout':
              !layout.passages.some(d=>d.key==='front-left')?'other transport':'no parking lease or shared credential'}
        })
      })
      writeFileSync(out+'/providers.json',JSON.stringify(inventory))
      audited=true
    }
  }
  const press=async(duration,touch=false)=>{
    if(touch){
      const cdp=await page.context().newCDPSession(page),box=await page.locator('#act').boundingBox()
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
      await advance(duration)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await cdp.detach()
    }else{
      await page.keyboard.down('e');await advance(duration);await page.keyboard.up('e')
    }
  }
  const stance=()=>page.evaluate(()=>{
    const {city,vehicleLab}=walk
    for(let i=0;i<156&&city.passage.active&&city.passage.readPassage('player').stance===undefined;i++)vehicleLab.advance(1/60)
    return city.passage.readPassage('player')?.time
  })
  const cost=async name=>{
    const result=await page.evaluate(()=>{
      const {city,cabins,vehicleLab,renderer,avatar}=walk
      const d=[...cabins.doors.values()].find(d=>d.root.visible)
      let calls=0,triangles=0
      const textures=new Set()
      const old=new Map()
      d.root.traverse(o=>{
        if(!o.isMesh)return
        old.set(o,o.onBeforeRender)
        o.onBeforeRender=function(r,scene,camera,g,m,group){
          old.get(o).apply(this,arguments)
          if(scene!==walk.scene||camera!==city.passage.ctx.camera||m!==o.material)return
          calls++
          for(const v of Object.values(m))if(v?.isTexture&&v!==walk.motors.sky.renderTarget.texture)textures.add(v)
          triangles+=Math.min(group?.count??Infinity,g.drawRange.count,g.index?.count??g.attributes.position.count)*(o.count??1)/3
        }
      })
      try{
        return ['normal','wide'].map(view=>{
          let stats
          const pairs=walk.passageLab.compare(()=>{
            calls=triangles=0
            vehicleLab.record(view)
            stats={calls,triangles,additionalTextures:textures.size,textures:renderer.info.memory.textures,actor:avatar.group.visible}
          })
          return {view,pairs,...stats}
        })
      }finally{for(const [o,oldFn] of old)o.onBeforeRender=oldFn}
    })
    writeFileSync(out+'/'+name+'-cost.json',JSON.stringify(result))
    console.log('cost',JSON.stringify(result))
    for(const r of result)assert(r.calls>0&&r.calls<=8&&r.triangles<=32000&&!r.additionalTextures&&r.actor&&r.pairs.every(p=>p.max<=1))
  }
  const run=async(name,hold,steps=0,locks=0,touch=false,measure=false)=>{
    const id=(name||'stock')+'-'+hold+'-'+locks
    await setup(name,locks)
    await shot(id+'-ready')
    await press(hold,touch)
    const s=await shot(id+'-selected')
    const rear=hold>=.35
    if(!name&&rear||name==='missing'){
      assert(!s.track&&!s.offer)
      if(name==='missing')assert.equal(s.winner,'Missing step')
      return
    }
    assert.equal(s.track?.place,rear?'rear-left':'driver')
    const start=s.trace.find(e=>e.event==='reserved')
    assert(Math.abs(start.elapsed-.1-Math.min(hold,.35))<1e-8)
    let last=await stance()
    assert(Number.isFinite(last))
    const extra=steps*.24
    for(const t of locks?[.2,.26,.38,.54]:[.2,.3,.4,...Array.from({length:steps},(_,i)=>.52+.24*i),.9+extra,1.2+extra,1.39+extra,1.58+extra]){
      await advance(t-last);last=t
      const a=await shot(id+'-'+t.toFixed(2))
      if(steps&&t>=.52&&t<.52+extra){
        const contact=await page.evaluate(i=>{
          const {avatar,city}=walk,{car,f}=city.passage.fixture
          const V=avatar.group.position.constructor
          const distance=(bone,point,offset)=>avatar.bones[bone].localToWorld(new V(0,offset,0)).distanceTo(new V(...point).applyMatrix4(car.matrix))
          return {sole:distance('FootL',[-1.22+.18*i,f.treads[i],-.22],-.094),brace:distance('HandR',[-.98,1.28+.18*f.treads.length,.10],0)}
        },Math.round((t-.52)/.24))
        console.log('contact',id,t,contact)
        writeFileSync(out+'/'+id+'-'+t+'-contact.json',JSON.stringify(contact))
      }
      if(measure&&(t===.4||t===1.39+extra))await cost(id+'-'+t)
      if(name==='shuttle'&&t===.3){
        assert.equal(a.angle,0)
        assert(Math.abs(await page.evaluate(()=>[...walk.cabins.doors.values()].find(d=>d.root.visible).hinge.position.z)-.68)<1e-5)
      }
      if(locks&&t===.54){assert(!a.track&&!a.driving&&a.trace.filter(e=>e.event==='rattle').length===2);return}
      if(t===1.58+extra){
        assert.equal(a.driving,!rear)
        assert.equal(a.track?.place,rear?'rear-left':'driver')
        assert.equal(a.trace.filter(e=>e.event==='tread').length,steps)
        assert(!a.activity.action)
      }
    }
    await advance(.20)
    await press(.05)
    last=.05
    for(const t of [.34,...Array.from({length:steps},(_,i)=>.92+.24*i),.92+extra,1.30+extra]){
      await advance(t-last);last=t
      const a=await shot(id+'-exit'+t.toFixed(2))
      if(t===1.30+extra){
        assert(!a.track&&!a.driving&&!a.activity.action&&a.bodies===1)
        assert(await page.evaluate(()=>!walk.motors.splits.size&&![...walk.cabins.doors.values()].some(d=>d.root.visible&&d.hinge.children.length)))
      }
    }
  }
  if(mode==='faults'){
    await reset()
    const baseline=await page.evaluate(()=>Array.from({length:15},()=>{
      walk.vehicleLab.advance(1/60)
      return ['normal','wide'].map(v=>{walk.vehicleLab.record(v);return walk.info()})
    }))
    writeFileSync(out+'/baseline.json',JSON.stringify(baseline))
    for(const fault of ['unstore','authorization','last','page']){
      await setup('',0,false)
      await press(.05);await advance(.15);await tap('1')
      const t=await stance()
      assert(Number.isFinite(t))
      await advance(.1-t)
      await shot(fault+'-before')
      await page.evaluate(fault=>{
        const {city}=walk,a=city.passage.attempt,q=a.choice,v=city.passage.service
        if(fault==='last'||fault==='page'){
          const pages=v.leases(q.id)
          for(const k of pages)if(fault==='last'||k==='0_-1')v.detach(v.handle(q.id,k))
          window.old=a
        }else{
          const o=fault==='unstore'?city.drive:city.state,key=fault==='unstore'?'unstore':'access'
          // Suspension also unstores parked cars. Inject only inside
          // this attempt's real contact callback, never a solver refresh.
          const authorize=a.authorize
          a.authorize=()=>{
            const save=o[key]
            o[key]=()=>false
            try{return authorize()}finally{o[key]=save}
          }
        }
      },fault)
      await advance(fault==='last'?.2:1.9)
      if(fault==='last'){
        await page.evaluate(async()=>{
          for(let i=0;i<2;i++){walk.things.stop();await walk.things.restart()}
          old.track.advance(.1,old.authorize)
          walk.update(0,true)
        })
        await reset()
      }
      const s=await shot(fault+'-after')
      if(fault==='page'){
        assert(s.driving&&s.grants===1&&s.cash===33)
        await tap('e');await advance(1.3)
        const receipts=await page.evaluate(async()=>{
          const read=()=>{
            const id=walk.vehicleLab.snapshot().unit.id
            const row=walk.city.passage.service.save().units.find(r=>r.id===id)
            return {id,sequence:row.sequence,pending:row.pending,transport:row.condition.receipts.filter(([k])=>k==='transport')}
          }
          const before=read()
          await walk.things.flush()
          walk.things.stop();await walk.things.restart()
          await walk.vehicleLab.reset('A','Clear',true)
          return [before,read()]
        })
        writeFileSync(out+'/restart-receipts.json',JSON.stringify(receipts))
        assert.deepEqual(receipts[0],receipts[1])
        assert.equal(receipts[0].transport.length,1)
        assert.equal(receipts[0].pending,null)
        const restored=await shot('restartPaid')
        assert(restored.grants===1&&restored.cash===33)
      }else assert(!s.driving&&s.bodies===1&&s.cash===45&&!s.grants&&!s.held.length)
    }
    return
  }
  if(mode==='rearTouch')return run('family',.5,0,0,true)
  if(mode==='fleet'){
    await run('family',.5)
    await run('family',.349)
    await run('family',.350)
    for(const locks of [1,3])await run('family',.5,0,locks)
    await run('',.5)
  }
  if(mode==='climb'||mode==='cost'){
    if(mode==='cost'){
      await setup('')
      const rest=await page.evaluate(()=>Array.from({length:15},()=>{
        walk.vehicleLab.advance(1/60)
        return ['normal','wide'].map(v=>{walk.vehicleLab.record(v);return walk.info()})
      }))
      writeFileSync(out+'/rest.json',JSON.stringify(rest))
      await run('',.05,0,0,false,true)
      await run('family',.5,0,0,false,true)
    }
    for(const [name,steps] of [['hatch',0],['pickup',1],['cube',2],['missing',0],['shuttle',0]])await run(name,name==='shuttle'?.5:.05,steps,0,false,mode==='cost')
  }
}
