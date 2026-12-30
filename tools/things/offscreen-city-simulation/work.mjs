import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {load} from '../../world/wishlist.mjs'
import {prime,settle} from '../../../src/things/capture-harness/browser.mjs'
import {avenue,reconcile} from './audit.mjs'

const classes={police:'attendance',fire:'isolation',ambulance:'patient-handoff',plow:'salt-loading',
 garbage:'cart-empty',courier:'parcel-delivery',repair:'repair-complete'}
const operators=['Waterloo','Kitchener','Region']
const consumers={
 'emergency-dispatch':['ambulance','patient-handoff',{base:'station',incident:12,crew:'driver',patient:'rider',lights:true,siren:false}],
 'snow-clearing':['plow','salt-loading',{route:'priority',saltKg:90}],
 'garbage-collection':['garbage','cart-empty',{cart:'green',stream:'organics',zone:'east',litres:40,capacity:100}],
 'damage-repair-crews':['repair','secure',{part:'pane',material:'glass',stage:'board'}],
 'power-outages':['repair','restore',{circuit:'C1',isolated:true,safetyGrant:'G'}],
 'construction-projects-and-detours':['repair','reopen',{project:'P1',lane:9,section:'west',end:6000}],
 'road-maintenance':['repair','fill',{defect:'pothole',lane:9,window:[4000,6000]}],
 'store-deliveries-and-restocking':['courier','dock-transfer',{dock:'north',stock:'bread',item:'parcel',custody:'store'}],
 'food-delivery-backend':['courier','handoff',{counter:'desk',vehicle:'van',courier:'driver',walk:'front',item:'parcel'}],
 'mail-and-parcel-delivery':['courier','parcel-delivery',{carrier:'driver',recipient:'Pat',point:'door',item:'parcel',signed:true}],
 'rideshare-and-taxi-backend':['courier','drop-off',{rider:'rider',pickup:'rank',metres:20,eta:4000}],
 'shared-vehicles-backend':['repair','redistribute',{asset:'bike',oldDock:'A',newDock:'B',custody:'dock'}]
}
const near=(a,b)=>assert(Math.abs(a-b)<=.001,a+' expected '+b)
const night='2026-12-18T23:59:58-05:00'
export async function workChecks(browser,url,out,day,corridor){
 const json=(k,v)=>writeFileSync(resolve(out,k+'.json'),JSON.stringify(v))
 const published=load().filter(i=>i.deps.includes('offscreen-city-simulation')).map(i=>i.id).sort()
 assert.deepEqual(Object.keys(consumers).sort(),published)
 for(const dark of [true,false]){
  const config=dark?{...day,when:night}:day,epoch=Date.parse(config.when)
  const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',reducedMotion:'no-preference'})
  const errors=[],frames=[],prefix=dark?'snow':'work'
  page.setDefaultTimeout(90000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
  async function evaluate(fn,arg){
   let timer
   try{return await Promise.race([page.evaluate(fn,arg),new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Work timeout')),90000))])}
   finally{clearTimeout(timer)}
  }
  try{
   await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
   await page.addInitScript(prime,config)
   await page.goto(url+'?qa')
   await page.waitForFunction(()=>window.walk?.cityServices&&walk.things.ready&&walk.navigation.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
   // settle validates whole minutes. Pin the exact second with the clock
   // owner before the first observation, keeping Date.now at Night throughout.
   await evaluate(settle,dark?{...config,when:night.replace(':58-',':00-')}:config)
   if(dark)await evaluate(t=>{walk.clockQA.live();walk.clockQA.pin(t,'Clear')},epoch)
   const setup=await evaluate(async()=>{
    await Promise.all([...walk.rooms.live.values()].map(r=>r.ready));await __take.drain()
    walk.update(0,true);walk.render();await __take.drain()
    window.workImages=[]
    window.workAudio=JSON.stringify(walk.sound.engine?.cars.map(c=>c.driver)??[])
    return {points:[850,860,870].map(s=>walk.traffic.lanes[9].at(s)),pose:walk.info(),eye:walk.chase.camera.position.toArray(),
     local:walk.waterloo.value,production:walk.cityServices.production()}
   })
   json(prefix+'-setup',setup)
   near(setup.local.minute,dark?1439+58/60:600)
   assert(!setup.pose.wet&&!setup.pose.blocked&&!setup.pose.inside);near(setup.pose.y,10.605)
   const production=reconcile(setup.production)
   const lane=avenue(setup.points,false)
   const qa=(name,...args)=>evaluate(([name,args])=>walk.cityServices[name](...args),[name,args])
   let take,order
   async function capture(label){
    const result=await evaluate(async()=>{
     const {cityServices:city,chase,renderer}=walk
     await city.drain()
     const ledger=city.work('target')
     const images=[]
     for(const wide of [false,true]){
      const cam=chase.camera,save=cam.clone(),seed=__take.seed
      try{
       if(wide){cam.position.set(508,22,-265);cam.rotation.set(-.45,2.08,0,'YXZ')}
       cam.updateMatrixWorld();walk.render()
       const {calls,triangles}=renderer.info.render
       const jpg=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
       const i=Number(wide),first=!workImages[i]
       workImages[i]??=jpg
       if(jpg!==workImages[i])throw Error('Isolated work changed surroundings')
       if(JSON.stringify(ledger)!==JSON.stringify(city.work('target')))throw Error('Render changed ledger')
       images.push({calls,triangles,eye:cam.position.toArray(),wide,...first?{jpg}:{}})
      }finally{cam.copy(save);cam.updateMatrixWorld();__take.seed=seed}
     }
     const audio=walk.sound.engine?.cars.map(c=>c.driver)??[]
     if(JSON.stringify(audio)!==workAudio)throw Error('Service changed road sound registrations')
     return {images,ledger,audio,...city.trace('unit')}
    })
    for(const view of result.images){
     view.file=prefix+(view.wide?'-wide':'-close')+'.jpg'
     if(view.jpg)writeFileSync(resolve(out,view.file),Buffer.from(view.jpg,'base64'))
     delete view.jpg
    }
    frames.push({take,label,...result})
    assert.equal(result.stats.reads,0)
    assert.deepEqual(errors,[])
    return result
   }
   const registration=(owner,kind,generation,r=lane,id='unit')=>({generation,source:owner+'.source',coverage:['Kitchener','Waterloo'],
    depots:['station'],units:[{id,vehicle:id+'.van',kind,crew:[id+'.driver'],seats:2,capacity:1,passengers:['rider'],load:['parcel'],
     depot:'station',pose:r.start,profile:{mode:'drive',pace:r.pace,role:kind}}]})
   async function start(name,owner,kind,operation,payload={},r=lane){
    take=name
    const {generation,now,service}=await qa('reset',{epoch,edges:r.edges,observer:r.goal})
    assert.equal(now,0);assert.equal(service.remote,0)
    const [u]=await qa('register',owner,registration(owner,kind,generation,r))
    assert.equal(u.status,'idle');assert.equal(u.kind,kind);assert.deepEqual(u.pose,r.start)
    if(dark)await qa('snow',80)
    const call={id:'stop',pose:r.goal,...r.via?{via:r.via}:{},
     ...operation?{target:'target',operation,payload,revision:1,serviceDate:config.when.slice(0,10),durationMs:dark?0:2000,
      ...dark?{blade:{support:'lane:9',row:9,from:850,to:870,width:3.2,offset:0,treatment:'clear'}}:{},
      ...payload.item?{release:['parcel']}:payload.rider||payload.patient?{release:['rider']}:{} }:{}}
    order={id:'trip',unit:'unit',issued:epoch,earliest:epoch,sequence:1,priority:1,owner,generation,calls:[call]}
    assert.deepEqual((await capture('setup')).ledger.work,[])
    assert.equal(await qa('order',order),'trip')
    const initial=await capture('accepted')
    assert.equal(initial.state.owner,owner)
    return initial
   }
   async function go(ms){
    const answer=await qa('advanceTo',ms)
    assert.equal(answer.reached,epoch+ms)
    return capture(ms)
   }
   const times=(q,name)=>q.events.filter(e=>e.event===name).map(e=>e.instant-epoch)
   if(dark){
    const plow=label=>start(label,'Waterloo','plow','plow')
    const cleared=[0,0,0,0,0,80],other=Array(6).fill(80)
    const first=await plow('incremental')
    assert.deepEqual(first.ledger.depths,[[0,80,80,80,80,80],other])
    assert.deepEqual((await go(2000)).ledger.depths,[[0,0,0,80,80,80],other])
    assert.deepEqual((await go(4000)).ledger.depths,[cleared,other])
    const stepped=await go(36002000)
    const initial=await plow('overnight')
    assert.equal((await qa('advanceTo',36002000,true)).reached,epoch+36002000)
    const preview=await capture('preview')
    assert.deepEqual(preview.state,initial.state);assert.deepEqual(preview.ledger,initial.ledger)
    await qa('advanceTo',36002000)
    await qa('transfer','enter')
    const next=await capture('first-live-read')
    assert.equal(next.state.authority,'live');assert.equal(next.stats.now,36002000)
    assert.deepEqual(next.ledger.depths,[cleared,other])
    assert.equal(next.ledger.durable.length,1)
    assert.deepEqual(next.ledger.work[0].spans,stepped.ledger.work[0].spans)
    assert.deepEqual(times(next,'completed'),[4000])
    await plow('interrupted');await qa('interrupt',2000)
    const cut=await qa('advanceTo',36002000)
    assert.equal(cut.status,'interrupted');assert.equal(cut.reached,epoch+2000)
    const at=await capture('midnight')
    assert(await qa('cancel','Waterloo','trip',at.state.revision))
    await capture('cancelled')
    await go(5000);await qa('snow',10);await capture('fresh-snow')
    await qa('restart',false,true);await qa('transfer','enter')
    const recovery=await capture('reloaded')
    assert.deepEqual(recovery.ledger.depths,[[10,10,10,90,90,90],Array(6).fill(90)])
    assert.deepEqual(times(recovery,'completed'),[])
    assert.equal(recovery.ledger.work[0].delta.metres,10)
    console.log('6 overnight, preview, interruption and accumulation passed')
   }else{
    const records=[]
    async function stop(owner,kind,operation,payload,mode){
     const initial=await start(owner+'-'+kind+'-'+mode,owner,kind,operation,payload)
     if(mode==='cancel')assert(await qa('cancel',owner,order.id,initial.state.revision,6000))
     const arrival=await go(4000)
     assert.deepEqual(times(arrival,'arrived'),[4000]);assert.equal(arrival.state.status,'working')
     if(mode==='change'){
      await go(5000);await qa('target',2);await capture('changed')
     }
     if(mode==='delivery')await qa('storage','write')
     const before=await go(5999)
     assert.equal(before.ledger.work.length,0);assert.equal(before.state.elapsedMs,1999)
     const result=await go(6000)
     if(mode==='change'||mode==='cancel'){
      assert.deepEqual(times(result,mode==='change'?'missed':'cancelled'),[6000])
      assert.equal(result.ledger.work.length,0);assert.equal(result.ledger.writes,0)
      return
     }
     assert.deepEqual(times(result,'completed'),[6000])
     assert.equal(result.ledger.work.length,1)
     assert.deepEqual(result.ledger.work[0].delta,{count:1,payload,metres:0})
     if(mode==='delivery'){
      assert.equal(result.stats.service.pending,1);assert.equal(result.ledger.durable.length,0)
      await qa('storage','ack');await qa('restart',false,true)
      const lost=await capture('lost-ack')
      assert.equal(lost.ledger.durable.length,1);assert.equal(lost.stats.service.pending,1)
      await qa('storage','');await qa('restart',false,true)
      assert.equal(await qa('order',order),'trip')
      const durable=await capture('reconciled')
      assert.equal(durable.stats.service.pending,0);assert.equal(durable.ledger.writes,1)
      assert.deepEqual(durable.state.load,[]);assert.equal(durable.ledger.durable.length,1)
     }else assert.equal(result.ledger.durable.length,1)
     if(mode==='success'){
      const [row]=await qa('inventory')
      assert.equal(row.owner,owner);assert.equal(row.kind,kind);assert.equal(row.source,owner+'.source')
      assert.equal(row.unit,order.unit);assert.equal(row.order,order.id)
      assert.deepEqual(row.stops.map(s=>[s.id,s.support]),[['stop','lane:9']])
      records.push(row)
     }
    }
    for(const owner of operators)for(const [kind,op] of Object.entries(classes)){
     for(const mode of ['success','cancel','change'])await stop(owner,kind,op,{kind},mode)
     console.log('7',owner,kind)
    }
    await stop('Region','courier','parcel-delivery',{item:'parcel'},'delivery')
    for(const [id,[kind,op,payload]] of Object.entries(consumers))await stop('Region',kind,op,payload,id)
    assert.equal(records.length,21)
    const survey=[]
    for(const kind of Object.keys(classes)){
     const dispatch=await start('survey-'+kind,'Region',kind,undefined,{},corridor)
     near(dispatch.state.remaining,3287.538634)
     const [{route}]=await qa('inventory')
     const unique=route.filter((p,i)=>p.id!==route[i-1]?.id)
     assert.deepEqual(unique,corridor.edges.map(({id,row,support,direction})=>({id,row,support,direction})))
     assert.equal(unique.filter((p,i)=>p.row===1576&&unique[i-1]?.row===1575).length,1)
     const ten=await go(10000)
     near(ten.state.metres,100);near(ten.state.pose.x,4675.375170);near(ten.state.pose.z,1955.532157)
     const rows=[]
     for(const [t,row] of [[212000,1575],[213000,1576]]){
      const p=await go(t)
      assert.equal(p.state.row,row);assert.equal(p.state.id,dispatch.state.id);near(p.state.metres,t/100)
      rows.push(row)
     }
     const mid=await go(300000)
     near(mid.state.pose.x,2608.288363);near(mid.state.pose.z,232.505598);near(mid.state.remaining,287.538634)
     assert.deepEqual(times(await go(328753),'arrived'),[])
     const end=await go(328754)
     assert.deepEqual(times(end,'arrived'),[328754])
     near(end.state.metres,3287.538634)
     survey.push({kind,rows,unit:end.state.id,arrival:end.state.instant-epoch})
    }
    const gap=await start('missing','Region','repair',undefined,{},{...corridor,edges:corridor.edges.filter(e=>e.row!==1576)})
    assert.equal(gap.state.reason,'unreachable');assert.deepEqual(times(await go(328754),'arrived'),[])
    await start('restored','Region','repair',undefined,{},corridor)
    assert.deepEqual(times(await go(328754),'arrived'),[328754])
    async function inventory(list){
     const {generation}=await qa('reset',{epoch,edges:lane.edges,observer:lane.goal})
     for(const owner of new Set(list.map(item=>item.owner))){
      const units=list.filter(item=>item.owner===owner).map(({kind})=>{
       const {units:[u]}=registration(owner,kind,generation,lane,owner+'.'+kind)
       return {...u,passengers:[],load:[]}
      })
      await qa('register',owner,{...registration(owner,'police',generation),units})
     }
     const units=await qa('inventory')
     const totals=reconcile({sources:await qa('sources'),units})
     return {totals,units:units.map(({generation,...q})=>q)}
    }
    const forward=await inventory(records)
    assert.deepEqual(forward,await inventory([...records].reverse()))
    assert.equal(forward.totals.physical,records.length)
    json('coverage',{production,records,forward,survey,published,segments:corridor.edges.map(({id,row,direction,city,support,owner})=>({id,row,direction,city,support,owner}))})
    console.log('8 inventory, crossing, missing and restored segment passed')
   }
   await qa('stop')
   console.log(prefix,frames.length,'pairs matched')
   assert.deepEqual(errors,[])
  }finally{json(prefix+'-trace',{frames,errors});await page.close()}
 }
}
