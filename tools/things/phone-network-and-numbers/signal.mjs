import population from '../../../public/assets/population.json' with {type:'json'}
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
export async function signal(page,out,press,pair){
  async function place(level){
    await page.evaluate(async level=>{
      const w=walk,[x,y,z,yaw]=level?[88.590718,2.067,-69.317595,3.604614905]:[91.528847,1.157268,-52.766168,.463022251]
      await w.go(x,z,yaw,.14)
      const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='E2'),level)
      w.rooms.enter(r);w.p.teleport(x,y,z,yaw);w.chase.distance=2.7;w.chase.place(yaw,.14)
      w.update(0,true);w.render()
      if(w.rooms.active!==r||w.info().blocked||w.info().wet||level&&w.rooms.liftAt(w.p)?.name!=='Coutts passage')throw Error(JSON.stringify(w.info()))
    },level)
  }
  async function shot(name,wide=false){
    await page.evaluate(wide=>{
      const w=walk,c=w.chase.camera,old=c.clone()
      if(wide){
        c.position.set(...(w.rooms.active.level?[87.903402,4.217,-71.545149]:[93.026327,3.307268,-51.669558]))
        c.lookAt(w.p.x,w.p.y+1,w.p.z);c.fov=78;c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      w.render();c.copy(old);c.updateMatrixWorld()
    },wide)
    await page.screenshot({path:resolve(out,name+(wide?'-wide':'-close')+'.jpg'),quality:92})
  }
  await place(1)
  await shot('lift');await shot('lift',true)
  await page.evaluate(()=>{
    const q=walk.phoneQA,r=q.route
    window.drops=[]
    r.watch(e=>drops.push(e));r.endpoint(q.first,{open:true})
    window.dial={actor:'player',device:q.phone.status().id,target:q.first,event:'lift',channel:'call'}
    window.call=r.admit(dial)
    if(!r.complete(call)||!r.busy(q.first)||!r.busy('player'))throw Error('dial '+call)
  })
  for(const key of ['e','Escape','e','0']){
    await press(key)
    const a=await page.evaluate(()=>[walk.rooms.active.level,walk.phoneQA.phone.status().bars,drops.length])
    console.log(key,a)
    assert.deepEqual(a,key==='0'?[0,0,1]:[1,3,0])
  }
  await shot('arrival')
  assert(await page.evaluate(()=>{
    const w=walk,q=w.phoneQA,r=q.route
    return Math.hypot(w.p.x-90.957538,w.p.y-.57,w.p.z+64.576544)<.001&&
      !r.busy('player')&&!r.busy(q.first)&&!r.complete(call)&&!r.release(call)&&q.trace().filter(e=>e.reason==='lift'&&e.type==='statusChanged').length===1
  }))
  await place(0);await shot('passage');await shot('passage',true)
  const result=await page.evaluate(async()=>{
    const w=walk,q=w.phoneQA,r=q.route,m={...dial,event:'draft',channel:'sms'}
    let retries=0,delivered=0
    if(q.phone.status().bars||r.admit(m)!=='no service')throw Error('tunnel')
    const t=q.snapshot().cursor
    const off=q.phone.subscribe(e=>{
      if(e.type==='restored')queueMicrotask(()=>{retries++;if(r.complete(r.admit(m)))delivered++})
    })
    await w.go(461.62,-688.55,-.32,.17)
    w.chase.distance=2.7;w.chase.place(-.32,.17);w.update(0,true);r.sample();r.sample()
    await Promise.resolve();off()
    return [q.phone.status().bars,retries,delivered,q.snapshot().cursor-t,r.busy('player'),drops.length]
  })
  assert.deepEqual(result,[4,1,1,0,false,1])
  await pair('restored')
}

export function consumers(q){
  const f=q.fixture(),p=f.phone,r=q.provider(p,q.probe,()=> 'outside')
  function check(v,msg){if(!v)throw Error(msg)}
  const l={place:'test',x:0,y:0,z:0,grade:1,level:1},weak={...l,level:0},deep={...l,level:-1}
  const request=(channel,event=channel,target)=>({channel,actor:'player',device:'original',event,target})
  const ok=c=>r.can(request(c,c,c==='call'?q.first:undefined))==='ok'
  const bars=[]
  for(const loc of [l,weak,deep,{...weak,tunnel:true},{...l,lift:true},'outside']){
    r.location(loc);bars.push(p.status().bars)
    if(loc===weak)check(ok('call')&&!ok('data'),'weak')
    if(loc===deep)check(!ok('call')&&!ok('data')&&ok('local'),'deep')
  }
  check(bars.join()==='3,1,0,0,0,4','bars')
  r.location(weak)
  check(ok('emergency')&&ok('broadcast')&&p.status().bars===1,'stationed')
  p.airplane(true);check(!ok('emergency')&&!ok('broadcast')&&ok('local'),'airplane')
  p.airplane(false);check(ok('broadcast')&&ok('emergency'),'radio')
  const volume={place:'test',level:0,floor:0,ceiling:1,polygon:[[0,0],[1,0],[1,1],[0,1]]}
  check(r.registerCoverage('passage',1,[volume])&&!ok('call'),'shared edge')
  r.location({...weak,y:1});check(ok('call'),'ceiling')
  r.location(weak);check(r.registerCoverage('passage',2,[])&&ok('call'),'withdraw')
  const providers=['messaging-backend','phone-calls','phone-contacts-and-call-screen','maps-app-backend','in-game-web',
    'classifieds-and-marketplace','social-media-feed','rideshare-and-taxi-backend','food-delivery-backend','shared-vehicles-backend',
    'city-service-requests','emergency-alerts','email-and-notices','personal-agenda','phone-shell','phone-settings-and-quick-controls',
    'phone-handset-variety','phone-banking-app','phone-emergency-calls','notification-system']
  let commits=0
  for(const name of providers){
    const channel=name==='messaging-backend'?'sms':name==='phone-calls'||name==='phone-contacts-and-call-screen'||name==='city-service-requests'?'call':
      name==='emergency-alerts'?'broadcast':name==='phone-emergency-calls'?'emergency':name==='phone-banking-app'?'carrier':'data'
    const req=request(channel,name,name==='city-service-requests'?'Kitchener':channel==='call'||channel==='sms'?q.first:undefined)
    r.location('outside')
    const h=r.admit(req)
    check(typeof h==='object'&&r.complete(h)&&!r.complete(h),name)
    commits++;r.release(h)
    check(r.admit(req)==='duplicate',name+' retry')
    r.location(deep)
    check(typeof r.admit({...req,event:name+' offline'})==='string',name+' offline')
  }
  r.location('outside')
  const trip=request('call','trip','p0003')
  check(!ok('unknown')&&r.can(trip)==='unavailable'&&r.callback('booking','p0003','player',true)&&r.can(trip)==='ok','grant')
  const h=r.admit(trip)
  r.callback('booking','p0003','player',false)
  check(!r.complete(h)&&r.can(trip)==='unavailable','expired')
  f.advanceTo(f.clock.now().instant+172800000)
  check(!ok('local')&&!ok('emergency')&&!ok('broadcast')&&p.status().bars===0,'flat')
  r.stop();p.stop()
  return {bars,commits}
}

function scale(town){
  const w=walk,q=w.phoneQA
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  const sources=[{city:'Waterloo',count:121436},{city:'Kitchener',count:256885},{city:'term',count:62179},
    ...['Waterloo','Kitchener'].map(city=>({city,count:10000,branches:true}))]
  const residents=w.residents.isolated(1023),keys=['player']
  for(const s of sources){
    if(!s.branches)residents.range(s.city,s.count)
    for(let i=0;i<s.count;i++){
      const id=JSON.stringify(s.branches?['branches',s.city,i,i]:[s.city,i])
      if(!s.branches)check(residents.resolve(s.city,i)===id,'resident')
      keys.push(id)
    }
  }
  const create=(saved,groups)=>q.isolated(residents,saved,[],()=>{},false,groups)
  let p=create(undefined,sources)
  const counts=[0,0,0],slots=keys.map(id=>p.slot(id))
  check(new Set(slots).size===460501,'unique lines')
  for(const slot of slots)counts[slot%3]++
  check(counts.join()==='153501,153500,153500','area')
  const saved=p.save()
  check(!saved.extra.length&&JSON.stringify(saved).length<1024,'compact')
  p.stop()
  p=create(undefined,[...sources].reverse())
  check(keys.every((id,i)=>p.slot(id)===slots[i]),'reverse')
  p.stop()
  p=create(saved)
  check(keys.every((id,i)=>p.slot(id)===slots[i]),'reload')
  function time(read,ids,expected){
    const times=[]
    for(let j=0;j<6;j++){
      let total=0
      const start=performance.now()
      for(let i=0;i<1000000;i++){
        const k=i%ids.length
        if(read(ids[k])===expected[k])total++
      }
      const dt=performance.now()-start
      check(total===1000000,'matches')
      if(j)times.push(dt)
    }
    const median=times.sort((a,b)=>a-b)[2]
    check(median<=100,'timings '+times)
    return times
  }
  check(town.length===2493&&town.every(id=>q.probe.slot(id)!==undefined),'town')
  const small=time(q.probe.slot,town,town.map(id=>q.probe.slot(id)))
  const large=time(p.slot,keys,slots)
  const id=keys[2],a=keys[440501],b=keys.at(-1),replacement=JSON.stringify(['branches','Kitchener','new',9999])
  const before=p.self(id).number
  residents.unit('Kitchener/1',-45,1,'Kitchener')
  function commit(serial,op){
    check(residents.commit('housing-registry',serial,{[id]:residents.get(id).revision},[{id,...op}]).status==='committed','change')
  }
  commit(1,{kind:'move',household:'Kitchener/1'})
  check(p.self(id).number===before,'move')
  let revision=0
  const change=(...rows)=>check(p.registerBranches({source:'branches',revision:++revision,rows:rows.map(([key,state])=>({key,state,name:'Desk'}))}),'branches')
  const previous=p.business(a).number
  change([a,'closed']);check(!p.open(a)&&p.business(a).number===previous,'closed')
  change([a,'open']);check(p.open(a)&&p.business(a).number===previous,'reopened')
  change([b,'retired'],[replacement,'open'])
  check(!p.business(b)&&p.slot(replacement)===460501&&p.business(replacement),'replacement')
  change([a,'absent']);check(!p.business(a),'removed')
  change([a,'open']);check(p.business(a).number===previous,'return')
  commit(2,{kind:'death'})
  check(!p.self(id)&&p.save().extra.length===1,'death')
  check(keys.every((id,i)=>p.slot(id)===slots[i]),'stable')
  p.stop()
  const live=w.residents.service.walletOwners(),shops=q.probe.businesses()
  const missing=live.filter(k=>q.probe.slot(k)===undefined),unlisted=shops.filter(([k])=>!q.probe.business(k))
  check(!missing.length&&!unlisted.length,'live omissions '+JSON.stringify([missing.slice(0,3),unlisted.slice(0,3)]))
  return {counts,small,large,live:live.length,shops:shops.length}
}
export async function coverage(page,out,pair){
  await pair('coverage')
  console.log('consumer tests',await page.evaluate(fn=>eval('('+fn+')')(walk.phoneQA),String(consumers)))
  console.log('scale',await page.evaluate(scale,population.people.map(v=>v.id)))
  for(const wide of [false,true]){
    const result=await page.evaluate(wide=>{
      const w=walk,q=w.phoneQA,gl=w.renderer.getContext()
      function capture(on){
        q.observe(on);q.renderPair(wide)
        const {calls,triangles,textures}=w.info()
        const pixels=new Uint8Array(4*gl.drawingBufferWidth*gl.drawingBufferHeight)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return {stats:[calls,triangles,textures],pixels}
      }
      const a=capture(true),b=capture(false)
      q.observe(true)
      let max=0
      for(let i=0;i<a.pixels.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]))
      return {on:a.stats,off:b.stats,max,visible:a.pixels.some((v,i)=>i%4!==3&&v>50)}
    },wide)
    console.log('paired rendering',wide,result)
    assert.deepEqual(result.on,result.off);assert(result.visible&&result.max<=1)
  }
  await pair('comparison')
}

export async function station(page,pair){
  await pair('station-start')
  await page.evaluate(()=>{
    const w=walk,q=w.phoneQA,c=w.city
    q.advanceTo(q.snapshot().cursor+172800000)
    if(q.phone.status().charge)throw Error('Still powered')
    c.devices.client='Computer'
    if(!c.remote())throw Error('Terminal lost service')
    c.devices.client='Phone'
    c.state.custody.start({index:0,pose:{x:w.p.x,z:w.p.z},officer:{x:w.p.x,z:w.p.z},trail:[],bag:false})
    c.review()
  })
  await page.getByText('Call legal aid',{exact:true}).click({timeout:4000})
  await page.evaluate(()=>{
    walk.city.reviewTick(3)
    if(walk.city.state.custody.receipt.remaining!==20)throw Error('Advice ran clock')
  })
  await pair('legal')
  await page.getByText('End call',{exact:true}).click()
  await page.evaluate(()=>{
    walk.city.reviewTick(1)
    if(walk.city.state.custody.receipt.remaining!==19)throw Error('Hang up')
  })
  await pair('hangup')
}
