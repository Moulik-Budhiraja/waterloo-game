import assert from 'node:assert/strict'
import {stepTop} from '../../../src/arts-steps.ts'
const near=(a,b,e=.001)=>assert(Math.abs(a-b)<=e,a+' != '+b)
for(const [i,x] of [-12.2,-11.7,-11.2].entries())near(stepTop(x,105),4.3+(i+1)*.975/9)
export default async replay=>{
 const failures=[]
 const list=process.argv.slice(3)
 for(const name of list.length?list:['grass','steps','bench','below','edge','flood','pane','damage']){
  if(['leaf','walk','glass','touch','restart','retry'].includes(name)){
   await replay.reset(name,{view:name==='leaf'?'leaf':'bench'})
   continue
  }
  const view=['bench','damage'].includes(name)?'bench':['steps','pane'].includes(name)?'steps':'grass'
  try{await replay.reset(name,{view,run:async({at,keyboard,page})=>{
   const press=()=>keyboard.down('KeyE'),up=()=>keyboard.up('KeyE')
   const mark=(r,k,t)=>near(r.events.find(e=>e.event===k)?.time,t,1)
   if(['below','edge','flood'].includes(name))await at(50,()=>page.evaluate(v=>walk.chase.pitch=v,name==='below'?.849:.85),'pitch')
   if(name==='pane')await at(50,()=>page.evaluate(()=>walk.phys.outdoor.line([-12.49,104],[-12.49,106],.005,3.4,5.4)),'pane')
   if(name==='flood')await page.evaluate(()=>{
    advanceSeat(90)
    const phys=walk.phys
    window.dry=phys.wet;phys.wet=()=>true
   })
   let begin=await at(100,press,'down')
   await at(150,up,'up')
   if(['below','pane','flood'].includes(name)){
    assert(!begin.state&&!begin.seat)
    if(name!=='flood')return
    const clear=await at(200,()=>page.evaluate(()=>walk.phys.wet=dry),'dry')
    assert(!clear.state&&!clear.seat)
    begin=await at(300,press,'retry')
    await at(350,up,'release')
   }
   assert(begin.state,name)
   const t=(name==='flood'?300:100)+500*begin.state.length+(view==='bench'?250:500)
   const contact=await at(t,null,'contact')
   mark(contact,'occupied',t)
   const r=await at(t+200,null,'seated')
   mark(r,'finish',t+200)
   if(view==='steps')near(r.state.hip.y,stepTop(r.state.hip.x,r.state.hip.z))
   if(view==='grass'){near(begin.state.length,0);assert.equal(r.state.pose,'lean-back')}
   if(name==='damage'){
    const broken=await at(t+700,()=>page.evaluate(()=>{
     const {life,p,city}=walk
     // B is batched with the planter and has no individual damage key.
     // Project a private wood part through the same availability callback.
     const model=city.damage,target='qa/board',owner='qa-owner'
     const usable=life.usable
     model.bindOwner(owner)
     model.registerPart({key:target,owner,profile:'wood',kind:'furniture',source:'qa/1',initial:1,removable:true},{
      clear:()=>true,project:part=>{
       life.usable=q=>!(q===A&&part.broken)&&usable(q)
       if(part.broken&&life.seat?.point===A)life.stand(p)
      }
     })
     model.contact(target,'player','tool')
     model.refreshMaterials()
     if(life.usable(A)||life.candidates(p,walk.chase,walk.rooms,walk.site,walk.crowd).some(o=>o.point===A))
      throw Error('broken board still usable')
     window.repairSeat=()=>{
      for(const phase of ['booked','covered','working','finished']){
       const serial=model.next(owner)
       const result=model.applyBatch([{producer:owner,actor:owner,incident:'replacement',target,serial,
        revision:model.readPart(target).revision,authorizedBy:owner,receipt:'qa/'+serial,cause:'repair',phase,
        job:'replace',...phase==='finished'?{amount:1,replacement:true,clear:true}:{}}])
       if(result.status!=='accepted')throw Error(result.reason)
      }
      model.refreshMaterials()
      if(!life.usable(A))throw Error('repair did not restore eligibility')
     }
    }),'lost')
    assert(!broken.state&&!broken.seat)
    assert.equal(broken.events.filter(e=>e.event==='detached').length,1)
    const repaired=await at(t+1200,()=>page.evaluate(()=>repairSeat()),'repair')
    assert(!repaired.seat&&!repaired.state)
    return
   }
   const s=t+400
   await at(s,press,'stand')
   await at(s+50,up,'releaseStand')
   const unload=s+(view==='bench'?150:400)
   mark(await at(unload,null,'unload'),'unloaded',unload)
   const end=await at(unload+200+500*begin.state.length,null,'returned')
   assert(!end.state&&!end.seat)
   if(name==='bench'){
    const result=await page.evaluate(()=>{
     const {p,life,chase,rooms,site,crowd}=walk
     p.heading=.884970;chase.yaw=3.137154;chase.pitch=.78;walk.update(0,true);walk.render()
     const bench=life.bench
     function measure(enabled){
      life.bench=enabled?bench:undefined
      const times=[]
      try{
       for(let i=0;i<110;i++){
        const t=elapsedNow()
        for(let j=0;j<100;j++)life.candidates(p,chase,rooms,site,crowd)
        if(i>=10)times.push(elapsedNow()-t)
       }
      }finally{life.bench=bench}
      times.sort((a,b)=>a-b)
      return [times[49],times[94]]
     }
     return [measure(false),measure(true)]
    })
    console.log('legacy, terrain median and p95',result)
    assert(result[1][1]-result[0][1]<=10)
   }
  }})}catch(e){console.error(name,e);failures.push(name)}
 }
 assert.deepEqual(failures,[])
}
