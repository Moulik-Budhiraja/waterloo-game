export async function coverage({consumers,profiles,roles}){
 const {perception:q,residents:api,response,plan,p,crowd,traffic}=walk
 const check=(ok,label)=>{if(!ok)throw Error(label)}
 await walk.streaming?.auditTown()
 const live=q.population(),registry=api.service
 const unknown=profiles.filter(id=>!live.has(id))
 check(unknown.every(id=>!registry.current(id)?.present),'positioned profile omitted')
 check(profiles.length===2493&&profiles.every(id=>registry.get(id)),'profile inventory')
 const current=[...crowd.walks.paths.filter(m=>!m.absent).map(m=>m.tag),...new Set([...crowd.seats.cells.values()].flat().filter(s=>s.terrace===undefined).map(s=>s.id)),
  ...crowd.riders.filter(s=>!s.seat.train.run||s.seat.train.run.active).map(s=>s.id),...traffic.cars.map(d=>800000+d.id),...crowd.selected.map(s=>s.id)]
 const missing=current.filter(n=>!live.has(registry.resolve('city',n)))
 check(!missing.length,'missing poses '+missing)
 const world='waterloo',point=(x,y,z,role)=>({x,y,z,role})
 const pose=id=>{
  const a=response.residents.find(a=>a.id===id)
  return {x:a.x,y:plan.floor(a.x,a.z),z:a.z,yaw:a.heading,world}
 }
 const a=pose('A'),b=pose('B'),owner=pose('owner10'),target=point(p.x,p.y+1.38,p.z,'torso')
 const shove={world,revision:0,time:0,owner:'station',serial:1,actor:'player',action:'shove',
  points:[target,{...target,role:'contact'},point(owner.x,owner.y+1.38,owner.z,'other')],sound:{...target,kind:'impact',subtype:'thump'}}
 for(const [name,id] of q.ids){
  const f=q.installed.probe(id,{...shove,points:[],sound:{...pose(name),kind:'shout'}})
  check(!!f.heard===(name!=='unit'),'station '+name)
 }
 q.reset();q.scene({light:1})
 const lens={...a,camera:true}
 check(q.probe(lens,shove).visible?.action==='shove'&&!q.probe(lens,shove).heard,'active lens')
 check(!Object.keys(q.probe({...lens,yaw:a.yaw+Math.PI},shove)).length,'turned lens')
 const m=api.isolated(780),service=q.service()
 q.memory(m)
 const roleIds=roles.map(k=>m.role('fixture',k))
 for(const id of roleIds){
  const body={},release=m.bind(id,'role',body)
  service.track(id,()=>a)
  check(m.forBody(body)===id&&service.probe(id,shove).visible?.action==='shove','role '+id)
  release()
 }
 check(new Set(consumers).size===50,'consumer inventory')
 const reads=[]
 for(const name of consumers){
  const id=m.role('consumer',name)
  service.track(id,()=>b)
  service.listen(id,undefined,n=>{
   const allowed=service.account(id,n.handle,['heard'])
   const denied=service.account(id,n.handle,['actor','participants','visible','action','point'])
   if(allowed?.heard?.kind==='impact'&&denied&&!denied.visible&&!denied.heard&&!denied.actor&&!denied.action&&!denied.participants&&!denied.point)reads.push(name)
  })
 }
 check(service.emit(shove).status==='committed'&&new Set(reads).size===50,'consumer contracts '+reads.length)
 const replicas=[]
 for(const reverse of [false,true]){
  q.reset();q.scene({light:1})
  const r=api.isolated(780),s=q.service(),events=[],releases=[]
  q.memory(r)
  const cities=['Waterloo','Kitchener']
  if(reverse)cities.reverse()
  for(const city of cities)for(const [key,at] of [['A',a],['B',b]]){
   const id=r.role(city,key),body={},off=r.bind(id,key,body)
   releases.push({id,body,off})
   s.track(id,()=>({...at,world:city}))
   s.listen(id,undefined,n=>events.push({city,key,n}))
  }
  for(const serial of [1,2]){
   if(serial===2)for(const {id,body,off} of releases){
    const old=JSON.stringify(r.recall(id,{}))
    off()
    const other=r.role('reuse',id)
    r.bind(other,'new',body);off()
    check(r.forBody(body)===other&&!r.recall(other,{}).length&&old===JSON.stringify(r.recall(id,{})),'reused body')
   }
   for(const city of cities){
    events.length=0
    check(s.emit({...shove,owner:city,world:city,serial}).status==='committed','partition')
    const A=events.find(e=>e.key==='A')?.n,B=events.find(e=>e.key==='B')?.n
    check(events.length===2&&events.every(e=>e.city===city)&&A?.visible?.action==='shove'&&A.heard?.subtype==='thump'&&B?.heard?.kind==='impact'&&!B.visible&&!B.heard.subtype,'wrong channels')
    replicas.push([city,serial,reverse])
   }
  }
 }
 for(const fail of [false,true]){
  q.reset();q.scene({isolated:true,light:1});q.pin('test',[{...a,time:0}])
  const s=q.service(),event={...shove,revision:1,sound:undefined}
  const wall={hits:()=>[{id:'wall',kind:'wall'}],light:()=>1}
  let release
  const pending=s.delayed(event,new Promise((resolve,reject)=>release=fail?reject:resolve))
  for(const t of [.04,.08,.1])q.advanceTo(t)
  check(s.probe('test',{...event,revision:2}).visible?.action==='shove','new opening')
  for(const t of [.14,.18,.2])q.advanceTo(t)
  release({revision:1,scene:wall})
  check((await pending).status===(fail?'invalid':'committed')&&!q.read().events.length&&q.read().errors.length===+fail,'historical revision')
 }
 return {positioned:live.size,profiles:profiles.length,unknown:unknown.length,audited:current.length,missing,roles,reads,replicas}
}

export function party(){
 const q=walk.perception,w=walk.response.witnesses[0],world='waterloo'
 const source={x:w.x,y:walk.plan.floor(w.x,w.z)+1.58,z:w.z}
 const e={owner:'party',world,revision:0,time:0,serial:1,points:[{...source,role:'movement'}],sound:{...source,kind:'shout'}}
 const results=[]
 for(const mode of ['open','floor','distant']){
  q.reset();q.scene({isolated:true,light:1})
  const s=q.service(),off=[],events=[],registry=walk.residents.isolated(780)
  q.memory(registry)
  if(mode==='floor')s.registerScene(()=>({light:()=>1,hits:()=>[{kind:'floor',id:'slab'}]}))
  for(let x=1;x<=20;x++)for(let z=1;z<=15;z++){
   const id=registry.role('party',x+'/'+z),eye={x:source.x+x,y:source.y,z:source.z+z}
   off.push(s.track(id,()=>({...eye,eye,world,yaw:Math.atan2(x,z)})),s.listen(id,undefined,n=>events.push(n)))
  }
  if(mode==='distant')for(let i=0;i<10000;i++)off.push(s.track(registry.role('distant',i),()=>({...source,x:source.x+514+i,world,yaw:0})))
  const event=mode==='floor'?{...e,sound:undefined}:e
  if(s.emit(event).status!=='committed'||s.emit(event).status!=='duplicate'||s.tests!==300||
    events.length!==(mode==='floor'?0:300)||events.some(n=>!n.visible||!n.heard||n.type!=='instant'))throw Error(mode+' '+events.length+' '+s.tests)
  const witness=registry.resolve('party','20/15')
  if(registry.recall(witness,{kind:'perception'}).length!==(mode==='floor'?0:1))throw Error('farthest memory')
  results.push({mode,events:events.length,tests:s.tests})
  off.forEach(f=>f())
  if(s.emit({...event,serial:2}).status!=='committed'||s.tests!==300)throw Error('stale occupant')
 }
 q.reset()
 if(q.read().events.length||q.service().tests||q.read().active)throw Error('stale party')
 return results
}
