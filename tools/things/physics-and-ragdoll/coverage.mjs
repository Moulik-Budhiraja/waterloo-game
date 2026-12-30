import assert from 'node:assert/strict'
import {setTimeout as delay} from 'node:timers/promises'
import {load} from '../../world/wishlist.mjs'
import {equipProduct} from './throws.mjs'

export async function coverage({page,save,snap,reset,advance,near,post}){
  const audit=await page.evaluate(()=>walk.bodyLab.audit())
  save('audit',audit)
  assert.deepEqual(audit.consumers,load().filter(x=>x.deps.includes('physics-and-ragdoll')).map(x=>x.id).sort())
  const replay=async(pose,pause)=>{
    await reset(pose)
    if(pose==='F'){
      await equipProduct(page)
      await page.keyboard.press('t')
    }else await page.evaluate(([x,z])=>{
      const l=walk.bodyLab,dx=(x-l.origin[0])/5,dz=(z-l.origin[2])/5
      l.service.surface('hard','wall',{friction:0,restitution:.2})
      const d=l.place({id:'shot',position:[dx/2,1,dz/2],gravity:false,velocity:[dx*90,0,dz*90],
        parts:[{id:'ball',shape:{kind:'sphere',radius:.04}}]})
      if(!d.ok)throw Error(d.reason)
    },post)
    await advance(.025)
    if(pause){
      const key=await page.evaluate(()=>{
        const l=walk.bodyLab,[x,,z]=l.origin,k=walk.streaming.key(x,z)
        window.resumeRegion=l.service.regions.suspend(k)
        const before=JSON.stringify(l.service.states())
        walk.update(.4)
        if(l.tick!==3||before!==JSON.stringify(l.service.states())||!l.service.regions.missing().includes(k))throw Error('region advanced '+[k,l.tick,l.service.regions.missing(),l.service.states().length])
        return k
      })
      await delay(1000)
      await page.evaluate(()=>{
        window.resumeRegion()
        delete window.resumeRegion
        if(walk.bodyLab.tick!==3)throw Error('wall time leaked')
      })
      save('held-'+pose,{key,tick:3})
    }
    const at=pose==='P'?4.419/90+1/120:.05
    await advance(at-.025)
    if(pause){
      await snap(pose+'-close',pose==='F'?'hand':'contact')
      await snap(pose+'-follow','normal')
      await snap(pose+'-wide','wide')
    }
    await advance((pose==='F'?.2:.1)-at)
    return page.evaluate(()=>{
      const l=walk.bodyLab,{events,states}=l.trace()
      const b=states.find(b=>b.owner==='throws'||b.id==='shot')
      const summary=events.filter(e=>e.kind!=='regionMissing').map(e=>[e.kind,e.time,e.a.owner,e.b?.owner,e.parts,e.impulse])
      return {events:summary,tick:l.tick,p:b.position,q:b.orientation,v:b.velocity,w:b.spin}
    })
  }
  for(const pose of ['F','P']){
    const direct=await replay(pose,false),held=await replay(pose,true)
    save('resumed-'+pose,held)
    assert.deepEqual(held,direct)
    if(pose==='F'){
      assert.equal(held.events.filter(([k])=>k==='release').length,1)
      near(held.v[1],2.46-9.81*.2)
    }else near(held.events.find(([k])=>k==='impact')[5],108,.01)
  }
  for(const type of ['glass','door','floor'])for(const blocked of [true,false]){
    await reset('F')
    if(type!=='floor')await equipProduct(page)
    await page.evaluate(({type,blocked})=>{
      const l=walk.bodyLab,vertical=type==='floor'
      const place=d=>{
        const r=l.place(d)
        if(!r.ok)throw Error(r.reason)
        return r.handle
      }
      if(blocked){
        const panel=place({id:type,mode:'static',material:'wall',accepts:['thrown'],position:vertical?[0,3,-3]:[0,1,-2],
          parts:[{id:type,shape:{kind:'box',half:vertical?[1,.005,1]:[1,1,.005]}}]})
        if(type==='door'){
          const frame=place({id:'frame',mode:'static',accepts:['thrown'],position:[1.05,1,-2],
            parts:[{id:'frame',shape:{kind:'box',half:[.05,1,.01]}}]})
          const lock=l.service.joint({a:panel,b:frame,id:'lock',kind:'hinge',min:0,max:0,anchorA:[1,0,0],anchorB:[-.05,0,0]})
          if(!lock.ok)throw Error(lock.reason)
        }
      }
      if(vertical){
        place({id:'cup',mass:.35,group:'thrown',material:'paper',position:[0,1,-3],velocity:[0,9,0],
          parts:[{id:'coffee',shape:{kind:'capsule',radius:.04,halfLength:.045}}]})
        l.resident(0,-3,3.1)
      }
    },{type,blocked})
    if(type!=='floor'){
      await page.keyboard.press('t')
      await page.evaluate(()=>{
        const l=walk.bodyLab,r=l.service.throws.save().objects[0]
        l.resident(r.position[0]-l.origin[0],-3)
      })
    }
    await advance(type==='floor'?.5:1)
    const result=await page.evaluate(type=>{
      const l=walk.bodyLab,{steps,events}=l.trace(),vertical=type==='floor'
      const hits=events.filter(e=>e.kind==='impact'&&(e.a.owner==='throws'||e.b?.owner==='throws'||e.a.id==='cup'||e.b?.id==='cup'))
      const behind=hits.filter(e=>[e.a.id,e.b.id].includes('321'))
      const contacts=hits.filter(e=>[e.a.id,e.b.id].includes(type))
      const distance=steps.map(f=>f.after.find(b=>b.owner==='throws'||b.id==='cup')).map(b=>
        vertical?b.position[1]-l.origin[1]:l.origin[2]-b.position[2])
      return {first:hits[0]?.time,contacts:contacts.length,behind:behind.length,reach:Math.max(...distance),
        hits:walk.crowd.encounters.active.get(321)?.hits??0}
    },type)
    save(type+(blocked?'-closed':'-open'),result)
    if(blocked){
      assert.equal(result.contacts,1);assert.equal(result.behind,0);assert.equal(result.hits,0)
      assert(result.reach<(type==='floor'?3:2))
    }else{
      assert.equal(result.contacts,0);assert(result.behind>0)
      if(type!=='floor')assert.equal(result.hits,1)
    }
  }
  await reset('F')
  const pair=await page.evaluate(()=>{
    const l=walk.bodyLab,shape={kind:'sphere',radius:.2}
    const d={id:'a',mass:2,gravity:false,position:[-1.4,1,-3],parts:[{id:'sphere',shape}]}
    l.service.surface('hard','hard',{friction:0,restitution:.5})
    if(!l.place({...d,velocity:[4,0,0]}).ok||!l.place({...d,id:'b',position:[0,1,-3]}).ok)throw Error('pair')
    const invalid=l.service.registerBody({...d,owner:'lab',id:'bad',position:[NaN,0,0]})
    const duplicate=l.place(d)
    l.advance(.5)
    const impact=l.trace().events.filter(e=>e.kind==='impact')
    return {invalid:invalid.reason,duplicate:duplicate.reason,impulses:impact.map(e=>e.impulse),speeds:l.service.states().map(b=>b.velocity[0])}
  })
  save('isolation',pair)
  assert(pair.invalid&&pair.duplicate);assert.deepEqual(pair.impulses,[6]);assert.deepEqual(pair.speeds,[1,3])
  await reset('F')
  const restart=await page.evaluate(async()=>{
    const l=walk.bodyLab,s=l.service
    let release,disposals=0,callbacks=0
    const def={position:l.origin.map((x,i)=>i===1?x+2:i===2?x-3:x),parts:[{id:'part',shape:{kind:'sphere',radius:.05}}]}
    const old=s.registerPending('async','owner',()=>new Promise(resolve=>{
      release=()=>resolve({definition:{...def,writePose:()=>callbacks++},dispose:()=>disposals++})
    }))
    walk.things.stop();walk.things.stop()
    await walk.things.restart()
    await walk.bodyLab.reset('F')
    const next=walk.bodyLab.service,body=next.registerBody({...def,owner:'async',id:'owner'})
    if(!body.ok)throw Error(body.reason)
    release()
    const stale=await old
    walk.bodyLab.advance(1/60)
    const states=next.states().length
    body.remove()
    return {cancelled:!stale.ok,callbacks,disposals,states,old:s.states().length,remaining:next.states().length,
      releases:walk.bodyLab.trace().events.filter(e=>e.kind==='release').length}
  })
  save('restart',restart)
  assert.deepEqual(restart,{cancelled:true,callbacks:0,disposals:1,states:1,old:0,remaining:0,releases:0})
  for(const k of ['missing','duplicates','stale'])assert.deepEqual(audit[k],[])
  // Leave the real 2_0 page and come back. A committed ground fallback
  // must not erase the old velocity or simulate against unloaded furniture.
  const trip=await page.evaluate(async()=>{
    const l=walk.bodyLab
    const shot=l.place({id:'offscreen',position:[0,1,-3],velocity:[1,0,0],gravity:false,
      parts:[{id:'ball',shape:{kind:'sphere',radius:.04}}]})
    if(!shot.ok)throw Error(shot.reason)
    l.advance(.025)
    const before=l.service.read(shot.handle)
    if(!await walk.go(-285.43,-180.96,1.28,.09))throw Error('SLC')
    walk.update(0,true)
    const audit=l.audit()
    const {x,y,z}=walk.p
    const floor=l.service.ray([x,y+.1,z],[x,y-.1,z],{owner:'world',level:1})[0]
    l.advance(.4)
    const held=l.service.read(shot.handle),missing=l.service.regions.missing()
    if(!await walk.go(588.2,172.3,0,.18))throw Error('return')
    walk.update(0,true)
    l.advance(.1)
    const after=l.service.read(shot.handle)
    return {levels:audit.levels,pages:audit.pages.length,descriptors:audit.descriptors,errors:[...audit.missing,...audit.duplicates,...audit.stale].slice(0,5),
      floor:floor?.body.id,level:floor?.level,missing,drift:held.position[0]-before.position[0],resumed:after.position[0]-held.position[0]}
  })
  save('travel',trip)
  assert.deepEqual(trip.errors,[]);assert.equal(trip.level,1)
  assert(trip.missing.includes('2_0'));near(trip.drift,0);near(trip.resumed,.1)
}
