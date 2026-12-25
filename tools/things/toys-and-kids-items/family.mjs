import {fixture,origin,collection} from '../../../src/things/toys-and-kids-items/index.ts'
import {demand,provider} from '../../../src/things/toys-and-kids-items/household.ts'
import {createInventory,itemId,bin,accepts as inventorySave} from '../../../src/things/inventory-and-ownership/index.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createStore} from '../../../src/things/save-state/store.ts'
import {DamageModel,accepts as damageSave} from '../../../src/things/damage-model/model.ts'
import {createActivity} from '../../../src/things/player-activity-state/index.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {Box3,Vector3,Matrix4,Ray} from 'three'
import {extraction,track} from '../../../src/things/pick-up-and-hold/geometry.ts'
function check(ok,detail){if(!ok)throw Error(JSON.stringify(detail??'check failed'))}
const zero=()=>0
const home={unit:'Kitchener/1',household:'H',city:'Kitchener',occupied:true,tidiness:.5,
 people:[{id:'A',age:32},{id:'P',age:35},{id:'B',age:1},{id:'C',age:6}]}
const layout={stroller:['entry',-2,-1.6,Math.PI/2],scooter:['entry',2,-1.6,-Math.PI/2],pack:['entry',1,-1.6],
 ball:['entry',1,-.6],chair:['dining',-.6,-.725],mat:['lounge',0,0],'common/0':['lounge',-1.6,-1.4],
 case:['bedroom',-1.6,-1.4],patch:['bedroom',0,0]}
const box=(x,y,z,w,h,d)=>new Box3(new Vector3(x-w/2,y-h/2,z-d/2),new Vector3(x+w/2,y+h/2,z+d/2))
const route=box(0,1,0,.9,2,12)
const sight=new Ray(new Vector3(0,1.1,2),new Vector3(0,-.6,-2).normalize())
export function family(service,tidiness=.5,fault='',people=home.people,base=home){
 return service.propose({...base,people,tidiness},{draw:zero,slots:(r,key)=>{
  if(!layout[key])return []
  const [zone,x,z,yaw=0]=layout[key]
  return [{key,zone,x,z,yaw,rank:0,path:1,route:true,rest:true,dry:true,approach:true,wall:key==='stroller'?1:0,
   parent:key==='case'||key==='common/0'?key:undefined,transfer:true,walkable:true,sight:!(fault==='opaque'&&sight.intersectsBox(box(0,1,1,.8,2,.01)))}]
 },room:(r,a)=>{const room=fixture(service.catalogue(r.model)[0])
  if(a.parent)room.support={...room.support,id:'shelf',gap:([,y])=>y-a.y}
  return room},
 available:(r,a,d)=>{
  if(a.zone==='bedroom'&&!a.parent&&(fault==='covered'||fault===r.model))return false
  if(a.zone!=='entry')return true
  const [w,h,l]=d.data.size.map(n=>n/1000)
  const b=box(a.x,h/2,a.z,a.yaw?l:w,h,a.yaw?w:l)
  return b.min.z>=-1.95&&!route.intersectsBox(b)&&!(fault==='door'&&box(-2.489,1,-1.6,.1,2,.1).intersectsBox(b))
 }})
}
export function placements(service,recipes){
 const storage=HomeStorage(furniture(new AbortController().signal),recipes)
 const low=storage.get('low')
 const result=storage.preview({id:'low',context:{room:fixture(low),pose:origin,backing:'rated',rating:30000,continuous:true,reach:()=>true}})
 check(result.ok&&storage.bays('low','P').length===2,result.reason)
 storage.dispose()
 const plans=family(service)
 check(plans.length===17&&plans.every(r=>r.at),plans.filter(r=>!r.at))
 check(plans.filter(r=>r.at.parent==='case').length===7&&plans.filter(r=>r.at.parent==='common/0').length===1)
 check(JSON.stringify(plans)===JSON.stringify(family(service,.5,'',[...home.people].reverse())))
 const variants={}
 for(const [name,t,f,n] of [['messy',0,'',9],['third',1/3,'',3],['tidy',2/3,'',0],['all',1,'',0],['covered',.5,'covered',0],['partial',0,'coach',6]]){
  const v=variants[name]=family(service,t,f)
  check(v.filter(r=>r.at?.zone==='bedroom'&&!r.at.parent).length===n&&v.filter(r=>r.at?.parent==='case').length===10-n,name)
 }
 for(const [f,role] of [['door','stroller'],['opaque','mat'],['glass',undefined]]){
  const v=variants[f]=family(service,.5,f)
  check(v.filter(r=>!r.at).length===Number(!!role)&&v.find(r=>!r.at)?.role===role,f)
 }
 return {plans,variants,layout}
}
export function ages(){
 const at=(age,draw=0,extra={})=>demand({...home,people:[{id:'C',age,...extra}]},()=>draw)
 const outcomes={}
 for(const a of [0,1,2,3,4,7,8,12,13,14,17,18]){
  const rows=outcomes[a]=at(a)
  check(rows.length===(a<3?4:a===3?12:a<=12?14:a<18?3:0),a)
  if(a>=18||a<3)continue
  const has=m=>rows.some(r=>r.model===m)
  check(has(a<8?'scooter-s':'scooter-l'))
  if(a>=4)check(has(a<8?'pack-s':a<=12?'pack-m':'pack-l')&&has(a<8?'ball-3':a<=13?'ball-4':'ball-5'))
  for(const [role,cut] of [['scooter',a<8?.5:a<=12?.35:.1],...a>=4?[['ball',.4]]:[]])
   for(const x of [cut-.001,cut,.999])check(at(a,x).some(r=>r.role===role)===(x<cut),[role,a,x])
 }
 const sport=at(6,.999,{soccer:true,school:false})
 check(sport.some(r=>r.role==='ball')&&!sport.some(r=>r.role==='pack'))
 const twins=[{id:'B',age:1},{id:'C',age:1}]
 for(const people of [twins,twins.concat(twins)])check(demand({...home,people},zero).length===6)
 check(JSON.stringify(demand({...home,people:[{id:'C',age:3}],issued:outcomes[2]},zero))===JSON.stringify(outcomes[2]))
 return outcomes
}
const floor=(x,city='Kitchener')=>({city,level:1,room:'test',anchor:'floor',support:'floor',xyz:[x,0,0],q:[0,0,0,1]})
const rights={owner:'C',grants:['P','Q'].map(actor=>({actor,lender:'C',uses:['use','storage','hold']}))}
const place=(key,x)=>({provider,key,revision:1,place:floor(x),...rights})
const hooks=(def,exit=[])=>({room:()=>fixture(def),ready:()=>true,perform:()=>true,clear:()=>true,
 project:()=>{},dismount:(...args)=>exit.push(args),release(){}})
const proof={minute:720,profile:'adult',level:true,stance:true,clear:true,reach:true,exposed:true,sweep:true,
 distance:.61,gap:.32,dot:1,wrist:0,angle:0,penetration:0,bone:0}
const restore=x=>JSON.parse(JSON.stringify(x))
function disk(id,accepts){
 const data=new Map(),owner={id,version:1,accepts}
 let deny=false
 const backend=()=>({getItem:k=>data.get(k)??null,setItem(k,v){if(deny)throw Error('quota');data.set(k,v)}})
 const db=createStore([owner],backend)
 db.read(id)
 return {save(value,fail=false){
  deny=fail
  db.write(id,{version:1,data:value})
  check(db.status(id)===(deny?'pending':'durable'),db.status(id))
 },load:()=>createStore([owner],backend).read(id).data}
}
function setup(saved={}){
 const ctrl=new AbortController(),inventory=createInventory(saved.inventory),damage=new DamageModel(saved.damage)
 const api=furniture(ctrl.signal,{inventory,damage}),kids=collection(api,inventory,ctrl.signal)
 return {ctrl,inventory,damage,api,kids}
}
function move(i,actor,change){
 const q={actor,producer:provider,serial:i.serial(provider),minute:720,changes:[change],expected:{}}
 const plan=i.preview(q);check(plan.status==='valid',plan)
 const commit=i.commit({...q,expected:plan.expected});check(commit.status==='committed',commit)
 return commit
}
const shelf=itemId(provider,'case'),bag=itemId(provider,'bag')
export async function custody(service,fault=''){
 const {inventory:i,kids}=setup()
 const rows=family(service,1).filter(r=>r.at.parent==='case')
 const target=rows.find(r=>r.role==='block/3'),cube=target.id
 const well={...bin([760,240,360],5000,12),separate:true,rotations:[0]}
 const pack=service.catalogue('pack-s')[0],p=place('bag',1.4)
 i.register(provider,1,{units:[{key:'case',...rights,place:floor(0),def:{kind:'case',size:[800,600,400],mass:18000,bins:{bottom:well,top:well}}},
  kids.registration(pack,p),...rows.map(r=>({...kids.registration(service.catalogue(r.model)[0],place(r.key,0)),
   place:{parent:shelf,slot:r.at.bin,position:r.role}})),
  ...Array.from({length:fault==='full'?6:0},(_,j)=>({...kids.registration(service.catalogue('block')[0],place('extra'+j,0)),
   place:{parent:bag,slot:'main',position:String(j)}}))]})
 check(i.get(shelf).gross===19190&&i.load(shelf).bottom.volume===10632000&&i.load(shelf).top.volume===1296000)
 const handle=await kids.attach(pack,p,Promise.resolve(hooks(pack)))
 const activity=createActivity(),trace=[],snapshots=[]
 let ms=0
 activity.register('pick-up-and-hold',{pickup:1,use:1})
 activity.subscribe(e=>trace.push([ms,e.cause,e.current.action?.phase]))
 const station=kids.transfers(activity)
 const actor=fault==='race'?'Q':'P'
 const source=new Matrix4().makeTranslation(-.335,.35,.09),hand=new Matrix4().makeTranslation(-.335,.99,.43)
 const profile={parts:[{centre:[0,0,0],size:[.06,.06,.06]},{centre:[0,.028,0],size:[.078,.03,.054]}]}
 const front=box(-.335,.35,.09,.06,.06,.06)
 const eye=new Vector3(-.335,1.1,.7),aim=new Vector3(-.335,.38,.12)
 const ray=new Ray(eye,aim.clone().sub(eye).normalize())
 const pane=box(0,.9,.4,2,1.8,.005)
 check(ray.intersectsBox(front)&&ray.intersectsBox(pane))
 check(!extraction(profile,new Matrix4().makeTranslation(-.335,.35,.01),hand,true,b=>b.intersectsBox(front)))
 const sweep=extraction(profile,source,hand,true,b=>b.intersectsBox(box(-.255,.35,.09,.06,.06,.06)))
 check(sweep)
 const path=[.58,.64,.76,.88,1.12].map(t=>track(source,hand,t,true).elements.slice(12,15))
 check(path[0][1]===.35&&path[1][1]===.35&&Math.abs(path[2][1]-.37)<1e-6&&path[3][2]>.2&&path[4][1]>.98)
 const evidence={...proof,sweep,level:fault!=='floor',clear:fault!=='pane'||!ray.intersectsBox(pane)}
 const begin=()=>station.begin(cube,actor,()=>evidence)
 function capture(name,inv=i){
  const units=rows.flatMap(r=>{
   const v=inv.get(r.id)
   if(v.place.parent===shelf)return [{...r,at:{...r.at,x:r.at.x+1.6,z:r.at.z+1.4}}]
   if(v.holder)return [{...r,at:{x:-.335,y:.96,z:.43,yaw:0}}]
   return []
  })
  snapshots.push({name,ms,units,pack:inv.get(bag).gross,source:inv.get(shelf).gross})
 }
 capture('start')
 ms=100
 if(!evidence.clear||!evidence.level){
  check(!begin());capture(fault);ms+=100;evidence.clear=evidence.level=true
 }
 const start=ms,a=begin();check(a,'pickup '+fault)
 ms=start+30;check(!begin())
 if(fault==='race'){
  const loser=createActivity();loser.register('pick-up-and-hold',{pickup:1})
  check(!kids.transfers(loser).begin(cube,'P',()=>proof));loser.dispose()
 }
 ms=start+50;check(trace.length===1)
 if(fault==='walk'){ms=300;a.cancel();ms=350}
 else{
  ms=start+579;check(a.valid()&&i.get(cube).place.parent===shelf)
  ms++
  if(fault==='grant')move(i,'C',{id:cube,kind:'revoke',recipient:'P'})
  if(fault==='wrist')evidence.wrist=.006
  const result=a.contact()
  check(result===(fault==='grant'?'cancel':fault==='wrist'?'miss':'commit'),[fault,result,trace])
  if(result==='miss'){check(activity.read().action.phase==='recovering');ms+=100;a.finish()}
 }
 if(['grant','walk','wrist'].includes(fault)){
  check(!activity.read().hands&&!activity.read().action&&i.get(cube).place.parent===shelf)
 }else{
  check(i.get(cube).holder===actor&&activity.read().hands.id===cube)
  if(fault==='late'){ms=700;a.cancel()}
  else {ms=start+1120;a.finish()}
  check(i.commit(a.receipt()).status==='duplicate')
  capture('held')
  if(!fault||fault==='full'){
   ms=3000
   const movement=[[-.335,.7],[1.4,.7],[1.4,.42]]
   const stance=movement.at(-1)
   check(stance[1]===.14/2+.35&&movement[1][1]===movement[0][1])
   ms=3100
   const b=station.begin(cube,actor,()=>({...proof,distance:stance[1],gap:.33}),bag)
   if(fault==='full'){check(!b&&i.get(bag).gross===950&&i.get(cube).holder==='P')}
   else{
    check(b,'stow');ms=3150;check(b.valid());ms=3550;check(b.contact()==='commit','stow contact')
    capture('stowed');ms=3700;b.finish()
    check(i.commit(b.receipt()).status==='duplicate'&&!activity.read().hands)
    handle.release()
    const store=disk('inventory-and-ownership',inventorySave)
    store.save(i.save())
    const offsite=createInventory(store.load())
    move(offsite,'P',{id:bag,kind:'move',place:floor(1.4,'Waterloo')})
    store.save(offsite.save())
    const restored=setup({inventory:store.load()}),j=restored.inventory
    const dest=await restored.kids.attach(pack,p,Promise.resolve(hooks(pack)))
    check(j.get(bag).gross===450&&j.contents(bag)[0].id===cube&&j.get(cube).root.city==='Waterloo')
    check(j.get(shelf).gross===19090&&j.contents(shelf).length===9&&j.load(bag).main.free===5664000&&j.load(bag).main.slots===5)
    capture('reload',j)
    move(j,'R',{id:bag,kind:'take',holder:null,case:'lost-pack',location:'entry',place:{actor:'R',slot:'right'}})
    check(j.get(bag).grip===2&&[cube,bag].every(id=>j.get(id).owner==='C'&&j.get(id).holder==='R'&&j.get(id).thefts.length===1))
    dest.release()
   }
  }
 }
 capture(fault||'finish')
 handle.release();activity.dispose()
 if(!fault)check(JSON.stringify(trace.map(([t,c])=>[t,c]))===JSON.stringify([[100,'begin'],[680,'commit'],[1220,'finish'],[3100,'begin'],[3550,'commit'],[3700,'finish']]),trace)
 return {fault,trace,snapshots,path}
}
export async function breaking(service){
 const def=service.catalogue('chair')[0],p=place('chair',0)
 const {inventory,damage,api,kids}=setup()
 inventory.register(provider,1,{units:[kids.registration(def,p)]})
 let resolve,released=0
 const pending=kids.attach(def,p,new Promise(r=>resolve=r))
 kids.clear()
 const events=[],exit=[]
 kids.on(e=>events.push(e))
 const handle=await kids.attach(def,p,Promise.resolve(hooks(def,exit)))
 resolve({...hooks(def),release(){released++}})
 await pending.then(()=>check(false),e=>check(e.name==='AbortError'))
 check(released===1&&events.length===1&&kids.audit('Kitchener').installed===1)
 const {id,keys}=handle,read=()=>kids.read(id,'C')
 const e={...proof,profile:'supported-child',actor:'C',target:'seat',confirmed:true}
 const token=api.reserve({id,actor:'C',target:'seat',producer:'activity',operation:'1',expected:read().revision},e).token
 check(token&&api.contact(token,e).reason==='occupied','seat')
 const target=keys['leg-0'],source='furniture-asset-contract'
 const hit={target,actor:'P',producer:source,serial:damage.next(source),event:'leg',incident:'episode',revision:damage.readPart(target).revision,
  point:[.285,0,.31],normal:[1,0,0],zone:'torso',time:0,cause:'explicit',dose:200}
 const store=disk('damage-model',damageSave)
 store.save(damage.save())
 const receipt=damage.applyBatch([hit,{...hit,serial:hit.serial+1,event:'leg2'}])
 check(receipt.status==='accepted'&&receipt.results.at(-1).after===0,receipt)
 check(exit.length===1&&events.filter(e=>e.invalidated?.length).length===1&&read().occupants.length===1,events)
 check(api.release(token,'exit').ok)
 store.save(damage.save(),true)
 check(new DamageModel(store.load()).listChanged(id).length===0&&damage.readPart(target).cp===0)
 store.save(damage.save())
 const durable=store.load()
 handle.release()
 const restored=setup({inventory:restore(inventory.save()),damage:durable})
 const replay=[]
 restored.kids.on(e=>replay.push(e))
 const attached=await restored.kids.attach(def,p,Promise.resolve(hooks(def,exit)))
 const after=restored.kids.read(id,'C')
 check(!after.occupants.length&&!after.available.length&&after.grade===0&&replay.length===1&&exit.length===1,after)
 attached.release()
 return {events,exit,receipt,after}
}

export async function cities(service){
 const {people,households}=await (await fetch('/assets/population.json')).json()
 const residents=Object.groupBy(people,r=>r.household)
 const homes=households.map(h=>({unit:String(h.home??'unlinked'),city:'unresolved',household:h.id,
  occupied:true,tidiness:.5,people:residents[h.id].map(({id,age})=>({id,age}))}))
 const before=service.inventory.byProvider(provider).length
 const roster=homes.sort((a,b)=>a.household.localeCompare(b.household))
 const queries=[0,.999].map((x,j)=>{
  const run=list=>service.reconcile(list,()=>undefined,()=>x)
  const all=run(roster),pieces=all.flatMap(h=>h.pieces)
  check(JSON.stringify(all)===JSON.stringify(run([...roster].reverse())))
  check(pieces.length===[4876,3808][j]&&pieces.every(p=>p.status==='unmet')&&all.every(h=>!h.pieces.length||h.unit==='unlinked'))
  return {unmet:pieces.length,ids:pieces.map(r=>r.id).sort(),byRole:Object.fromEntries(Object.entries(Object.groupBy(pieces,r=>r.role)).map(([k,v])=>[k,v.length]))}
 })
 check(before===0&&service.inventory.byProvider(provider).length===0)
 const cities=['Kitchener','Waterloo']
 const sets=cities.map(city=>{
  const base={...home,unit:city+'/1',household:city+'/H',city}
  const people=home.people.map(r=>({...r,id:city+'/'+r.id}))
  const plans=family(service,.5,'',people,base)
  check(plans.length===17&&plans.every(r=>r.at)&&JSON.stringify(plans)===JSON.stringify(family(service,.5,'',people.reverse(),base)))
  return plans
 })
 const {inventory:i,kids}=setup(),units=[],placements=[]
 const well={...bin([760,240,360],5000,12),separate:true,rotations:[0]}
 for(const [j,plans] of sets.entries()){
  const city=cities[j]
  for(const name of ['case','common/0'])units.push({key:city+name,owner:city+'/H',place:{...floor(-1.6,city),xyz:[-1.6,0,-1.4]},
   def:{kind:'case',size:[800,600,400],mass:18000,bins:{bottom:well,top:well}}})
  for(const r of plans){
   const {x,y,z,zone,parent,yaw}=r.at
   const p={...place(r.key,x),grants:rights.grants.map(g=>({...g,lender:r.owner})),owner:r.owner,place:{...floor(x,city),room:zone,xyz:[x,y,z],q:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]}}
   const def=service.catalogue(r.model)[r.style],unit=kids.registration(def,p)
   if(parent)unit.place={parent:itemId(provider,city+parent),slot:r.at.bin,position:r.role}
   else if(!j)placements.push([def,p])
   units.push(unit)
  }
 }
 i.register(provider,1,{units})
 const ids=sets.flat().map(r=>r.id)
 check(new Set(ids).size===34&&ids.every(id=>i.get(id)))
 for(const ms of [100,400]){
  const active=[]
  for(const [d,p] of placements)active.push(await kids.attach(d,p,Promise.resolve(hooks(d))))
  check(kids.audit('Kitchener').installed===placements.length,ms)
  for(const h of active.reverse())h.release()
  check(!kids.audit('Kitchener').installed)
 }
 const ball=sets[0].find(r=>r.role==='ball')
 move(i,'P',{id:ball.id,kind:'move',place:{...floor(-1,'Waterloo'),room:'entry',xyz:[-1,0,-.6]}})
 const store=disk('inventory-and-ownership',inventorySave)
 store.save(i.save())
 const restored=createInventory(store.load())
 const counts=cities.map(city=>ids.filter(id=>restored.get(id).root.city===city).length)
 check(counts[0]===16&&counts[1]===18&&restored.get(ball.id).owner===ball.owner&&restored.get(ball.id).place.xyz[0]===-1,counts)
 return {roster,queries,sets,counts,ball:ball.id,installed:before}
}
