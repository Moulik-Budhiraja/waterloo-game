// Run check.mjs OUTPUT E pedestrians. Keep the same QA game, chase,
// recorder and film fixture for the contact replay and the cost pairs.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {draw} from '../../../src/things/capture-harness/browser.mjs'

export async function pedestrians(page,dir,pose,views){
  const report={}
  await page.evaluate(async pose=>{
    await walk.groundFeel.reset(pose,17)
    await __take.drain()
    window.iceStartHeight=walk.p.y
    walk.crowd.next=Infinity
    window.icePeople=walk.crowd.selected
    walk.crowd.selected=[]
  },pose)
  await page.locator('#audio').click({timeout:3000}).catch(()=>{})
  const save=()=>writeFileSync(join(dir,'pedestrians.json'),JSON.stringify(report,null,2)+'\n')
  async function shot(name,view){
    await page.evaluate(()=>window.gc?.())
    const {png}=await page.evaluate(draw,{view,tick:0})
    const path=join(dir,name+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
  }
  async function reset(ice,pool=false,speed=0){
    return page.evaluate(async({pose,ice,pool,speed})=>{
      const g=walk.groundFeel,q=walk.iceQA
      walk.controls.clear()
      walk.p.teleport(pose[0],iceStartHeight,pose[1],pose[2])
      walk.p.phase=0
      walk.chase.place(pose[2],pose[3])
      walk.update(0,true)
      walk.crowd.next=Infinity
      walk.crowd.selected=[]
      q.reset('E','Clear')
      const [x,z]=pose,r=pool||speed?2:6
      if(ice)q.force({bounds:[x-r,z-r,x+r,z+r],I:pool?1:.25,...(pool?{pool:'Engineering',depth:1}:{})})
      await q.ready()
      q.placeActor('player',speed)
      __take.seed=17
      return {motion:q.motion(),feel:g.at({x,y:walk.p.y,z})}
    },{pose,ice,pool,speed})
  }
  report.start=await reset(true,true)
  report.first=await page.evaluate(()=>{
    const g=walk.groundFeel,q=walk.iceQA
    g.script([{t:0,forward:1,run:true},{t:.6,forward:0,run:false}])
    for(let i=0;i<36&&!g.trace().steps.length;i++)g.advance(1/60)
    return {ground:g.trace(),motion:q.motion(),stats:q.stats()}
  })
  save()
  console.log('First plant',report.first.motion,report.first.ground.steps[0]?.time)
  await shot('plant-wide',views[1])
  await shot('plant',views[0])
  const point=report.first.motion.events.find(e=>e.type==='crack')?.hit
  if(point){
    const {x,y,z}=point
    await shot('sole',{id:'sole',at:[x,y+.74,z+.4],angles:[0,.98]})
  }
  report.replay=await page.evaluate(()=>{
    const g=walk.groundFeel,q=walk.iceQA
    g.advance(2-g.trace().time)
    const first=q.motion().events.find(e=>e.type==='crack')
    if(!first)return {ground:g.trace(),motion:q.motion()}
    const h=walk.plan.terrain.surfaces.groundAt(first.hit.x,first.hit.z)
    const before=q.probe(h)
    q.mute()
    const retry={actor:'player',foot:first.foot,step:90001,point:first.hit,speed:0,yaw:1.4}
    q.strike([retry,retry])
    const saved=q.saveReload(),after=q.probe(h)
    q.force({contactC:4});q.advanceFilm(3600)
    return {ground:g.trace(),motion:q.motion(),before,after,saved,thaw:q.probe(h)}
  })
  save()
  report.cases=await page.evaluate(()=>{
    const q=walk.iceQA,point=walk.plan.terrain.surfaces.groundAt(164,-371.311)
    return [.24999,.25].map(I=>{
      q.reset('E','Clear');q.force({...point,I,pool:'test',depth:1})
      const row={actor:'player',point,step:1,foot:'left',speed:0,yaw:1.4}
      q.strike([{...row,miss:true}]);q.interrupt('jump')
      const miss=q.probe(point)
      q.strike([{...row,foot:'right'},row])
      return {I,miss:miss.crack,events:q.motion().events}
    })
  })
  for(const ice of [false,true]){
    const name=ice?'ice':'dry'
    await reset(ice)
    report[name]=await page.evaluate(()=>{
      const g=walk.groundFeel,q=walk.iceQA
      g.script([{t:0,forward:1,run:true},{t:.6,forward:0,run:false}])
      g.advance(.6);const release=g.trace()
      g.advance(.4);const residual=g.trace()
      g.advance(1)
      return {release,residual,stop:g.trace(),motion:q.motion()}
    })
    console.log(name,report[name].release.speed,report[name].residual.speed)
    save()
    await reset(ice,false,2)
    const series=report[name+'Stop']=[]
    for(const t of [0,.6,1.2]){
      series.push(await page.evaluate(t=>{
        const q=walk.iceQA
        if(!t)q.input(0)
        return q.advanceMotion(t?.6:0)
      },t))
      for(const v of views.slice(0,2))await shot(name+'-'+v.id+'-'+t,v)
    }
    save()
  }
  await reset(true,false,2)
  report.jump=await page.evaluate(()=>{
    const q=walk.iceQA
    q.input(0);q.advanceMotion(.3);q.input(-1)
    const reverse=q.advanceMotion(.1)
    q.input(-1,false,true)
    const takeoff=q.advanceMotion(.1)
    q.input(0)
    return {reverse,takeoff,grounded:walk.p.grounded}
  })
  save()
  await reset(true)
  report.residents=await page.evaluate(()=>{
    const q=walk.iceQA
    return [[2,{}],[1.499,{}],[1.5,{}],[2,{refuse:true}],[2,{wall:.2}],[2,{interrupt:true}]].map(([speed,o])=>{
      q.reset('E','Clear');q.force({bounds:[161,-373,166,-370],I:.25})
      const start=q.placeActor('17',speed,o)
      const first=q.advanceMotion(.3)
      if(o.interrupt)q.interrupt('encounter')
      return {speed,o,start,first,peak:q.advanceMotion(.3),lift:q.advanceMotion(.2),step:q.advanceMotion(.2),end:q.advanceMotion(.2)}
    })
  })
  console.log('residents',report.residents.map(r=>[r.speed,r.peak.x,r.lift.lift,r.step.x,r.end.weight]))
  save()
  await page.evaluate(()=>{
    const q=walk.iceQA
    q.reset('E','Clear')
    q.force({bounds:[161,-373,166,-370],I:.25})
    walk.crowd.selected=icePeople
    q.placeActor('17',2)
  })
  for(const t of [0,.6,1.2]){
    const visible=await page.evaluate(t=>{
      if(t)walk.iceQA.advanceMotion(.6)
      return walk.iceQA.showResident()
    },t)
    if(visible)for(const v of views.slice(0,2))await shot('resident-'+v.id+'-'+t,v)
  }
  await reset(true,true)
  await page.evaluate(()=>{
    const g=walk.groundFeel
    g.script([{t:0,forward:1,run:true}]);g.advance(.30)
    walk.iceQA.input(0)
    walk.crowd.selected=icePeople
  })
}

// Repeat the sound and travel checks without carrying the interrupted
// jump into the static resident camera.
export async function recovery(page,dir,pose,views){
  const out={}
  const save=()=>writeFileSync(join(dir,'recovery.json'),JSON.stringify(out,null,2)+'\n')
  const shot=async(name,view)=>{
    await page.evaluate(()=>window.gc?.())
    const {png}=await page.evaluate(draw,{view,tick:0})
    const path=join(dir,name+'.png')
    if(png)writeFileSync(path,Buffer.from(png,'base64'))
    else await page.screenshot({path})
  }
  if(!await page.evaluate(()=>walk.sound.enabled))await page.click('#audio')
  await page.waitForFunction(()=>walk.sound.engine?.active&&walk.sound.engine.ctx.state==='running',null,{timeout:8000}).catch(()=>{})
  out.actor=await page.evaluate(()=>{
    const q=walk.iceQA
    q.reset('E','Clear');q.force({bounds:[161,-373,166,-370],I:.25})
    q.placeActor('17',2)
    const first=q.showResident()
    const peak=q.advanceMotion(.6)
    return {first,peak,shown:q.showResident(),player:walk.info().y}
  })
  save()
  for(const v of [...views.slice(0,2),{id:'side',at:[163.4,7.25,-368.6],angles:[0,.15]}])await shot('brace-'+v.id,v)
  out.sound=await page.evaluate(async pose=>{
    const q=walk.iceQA,g=walk.groundFeel
    q.reset('E','Clear')
    await g.reset(pose,17)
    await __take.drain()
    walk.crowd.next=Infinity
    window.priorSelection=walk.crowd.selected
    walk.crowd.selected=[]
    q.force({bounds:[163,-373.25,167,-369.25],pool:'Engineering',depth:1,I:1})
    await q.ready()
    const events=[]
    const off=walk.sound.service.observe(e=>{if(e.kind==='foot'||e.kind==='ice-crack')events.push(e)})
    g.script([{t:0,forward:1,run:true},{t:.6,forward:0,run:false}])
    g.advance(.3)
    off()
    return {active:walk.sound.engine?.active,state:walk.sound.engine?.ctx.state,events,first:q.motion()}
  },pose)
  save()
  console.log('Sound',out.sound.active,out.sound.events.map(e=>e.kind))
  await page.evaluate(()=>walk.groundFeel.advance(.35))
  await shot('after-plant',{id:'heel',at:[164.45194,6.42,-371.35],angles:[0,1.17]})
  out.travel=await page.evaluate(async pose=>{
    const q=walk.iceQA
    walk.crowd.selected=priorSelection
    const go=async p=>{
      const ok=await walk.go(...p)
      await __take.drain()
      walk.update(0,true)
      return {ok,pose:q.motion(),grounded:walk.p.grounded}
    }
    const away=await go([30.577515,-50.409903,-.08,.27]),back=await go(pose)
    q.input(1,true)
    const resumed=q.advanceMotion(.2)
    q.input(0)
    return {away,back,resumed}
  },pose)
  save()
  console.log('Travel',out.travel.away.ok,out.travel.back.ok,out.travel.resumed.speed)
}
