import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {define,layout,room,shares,identity,stock} from '../../../src/things/office-furniture/index.ts'
import {operate} from '../../../src/things/office-furniture/use.ts'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'
const folder='public/assets/things/office-furniture/',index=JSON.parse(readFileSync(folder+'manifest.json'))
const api=()=>furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
test('six finishes and both cuts, GLB integrity and mass conservation',()=>{
 const a=api()
 for(const kind in stock)for(let i=0;i<6;i++){
  const {asset,data}=define(a,index,kind,i)
  assert.equal(data.roles.reduce((n,r)=>n+r.grams,0),stock[kind][3])
  for(const [file,cost] of Object.entries(asset.files))assert.equal(createHash('sha256').update(readFileSync(folder+asset.model+'/'+file)).digest('hex'),cost.sha256)
 }
 assert.equal(a.catalogue().length,60)
 assert.deepEqual(shares([1,1,1],14000),[4667,4667,4666])
 const panels=layout({kind:'cubicle',bays:3}).filter(p=>p.kind==='return')
 assert.deepEqual(panels.map(p=>p.x),[-3390,-1130,1130,3390])
})
const exits=[-1049,1049].map(x=>[x,350,-350,20,20,20])
function trial(plan={},fit=()=>true){
 const a=api(),kind=plan.kind??'chair',def=define(a,index,kind,3),pose={center:[0,0,kind==='chair'?-.34:0],rotation:identity}
 const t={plan,pieces:[],blocks:[],generation:1}
 const binding=a.bind(def,{provider:'office',key:'fixture',revision:1,owner:'venue',permitted:['player','resident'],
 place:{city:'Waterloo',level:0,room:'office',anchor:'floor',support:'floor',xyz:pose.center,q:identity}},
 {room:()=>room(t.blocks),dismount(){},perform:()=>true})
 t.pieces.push({kind,binding,id:'item'})
 return operate({api:a,preview:(_,blocks)=>a.fit(def,pose,room(blocks))},t,fit,()=>{})
}
test('support and side transfer boundaries',()=>{
 const a=api(),chair=define(a,index,'chair',3)
 for(const gap of [-1,0,1,2])assert.equal(a.fit(chair,{center:[0,0,0],rotation:identity},room([],gap)).ok,gap===0||gap===1)
 const u=trial()
 u.obstacle(exits);assert.deepEqual(u.inspect().access,[])
 u.obstacle(exits.slice(0,1));assert.deepEqual(u.inspect().access,[1])
 u.obstacle([[-1050,350,-350,20,20,20]]);assert.deepEqual(u.inspect().access,[-1,1])
})
test('occupied seat held until viable stand, no extra action on repeat',()=>{
 const u=trial()
 u.input();u.input('repeat');u.advanceTo(800);u.input('up')
 assert.equal(u.inspect().occupant,'player',JSON.stringify(u.inspect()))
 u.obstacle(exits);u.input();u.input('up');u.advanceTo(1000)
 assert.equal(u.inspect().occupant,'player')
 u.obstacle([]);u.input();u.advanceTo(1350);assert.equal(u.inspect().occupant,'',JSON.stringify(u.inspect()))
})
test('lift cuts power, resumes and reverses on fresh press',()=>{
 const u=trial({kind:'lift',park:true})
 u.input();u.input('up');u.advanceTo(4700);assert.equal(u.inspect().height,910,JSON.stringify(u.inspect()))
 u.force({power:false});u.force({power:true});u.advanceTo(5500);assert.equal(u.inspect().demand,0)
 u.input();u.input('up');u.advanceTo(10200);assert.equal(u.inspect().height,1080,JSON.stringify(u.inspect()))
 u.input();u.advanceTo(19150);assert.equal(u.inspect().height,740)
})
test('blocked approaches, misses, competing residents and cross-level access',()=>{
 for(const fault of ['glass','move','pelvis','rights','level']){
  let good=true
  const u=trial({},()=>good)
  u.input();u.input('up');u.advanceTo(500)
  if(fault==='glass')u.obstacle([[-345,900,-340,10,1800,800]])
  if(fault==='move')u.input('move')
  if(fault==='pelvis')good=false
  if(fault==='rights')u.grant(false)
  if(fault==='level')u.force({level:false})
  u.advanceTo(900)
  assert.equal(u.inspect().occupant,'')
  assert.equal(u.inspect().events[1].event,fault==='pelvis'?'miss':'cancel')
  good=true;u.obstacle([]);u.grant(true);u.force({level:true});u.pose();u.advanceTo(1000)
  u.input();u.input('E','resident');u.advanceTo(1550)
  assert.equal(u.inspect().occupant,'player')
  assert.equal(u.inspect().events.filter(e=>e.event==='refusal').length,1)
  u.dispose()
 }
})
test('commissioning, load limits, swept obstruction and slack',()=>{
 for(const change of [{slack:339},{display:10001},{park:false}]){
  const u=trial({kind:'lift',park:true,...change})
  u.input();u.advanceTo(450)
  assert.equal(u.inspect().events[0].event,'refusal');assert.equal(u.inspect().demand,0)
 }
 const u=trial({kind:'lift',mobility:true});u.input()
 for(const [ms,height] of [[450,800],[3950,940],[7450,1080]]){
  u.advanceTo(ms);assert.equal(u.inspect().height,height)
 }
 const b=trial({kind:'lift',park:true,display:5000});b.input();b.advanceTo(1000)
 b.obstacle([[-725,925,675,50,50,50]]);b.advanceTo(8950)
 assert.equal(b.inspect().height,762);assert.equal(b.inspect().demand,0)
})
test('opposed benches and commissioned transfer volumes',()=>{
 for(let bays=1;bays<=3;bays++){
  const benches=layout({kind:'bench',bays,opposed:true}).filter(x=>x.kind==='bench')
  assert.equal(benches.length,2*bays)
  assert.equal(benches.at(-1).x-benches[0].x+1600,bays*1600)
  assert.equal(benches[1].z-1500,80)
 }
 const u=trial({kind:'lift',mobility:true})
 u.obstacle([[1660,500,-800,20,20,20]])
 assert.deepEqual(u.inspect().access,[1])
 u.obstacle([[1659,500,-800,20,20,20]])
 assert.deepEqual(u.inspect().access,[])
})

import {filing,meetings} from '../../../src/things/office-furniture/rooms.ts'
function suite(plan){
 const inventory=createInventory(),damage=new DamageModel(),a=furniture(new AbortController().signal,{inventory,damage})
 const t={generation:1,plan,pieces:[],blocks:[],open:()=>false,ready:()=>true,room:()=>room(t.blocks)}
 for(const {kind,x,z,yaw} of layout(plan)){
  const def=define(a,index,kind,3),pose={center:[x/1000,0,z/1000],rotation:[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]}
  const id='stock-'+t.pieces.length,support=kind==='board'?'wall':'floor'
  const binding=a.bind(def,{provider:id,key:id,revision:1,owner:'venue',permitted:['player','resident'],
   place:{city:'Waterloo',level:0,room:'office',anchor:support,support,xyz:pose.center,q:pose.rotation}},
   {room:()=>room(t.blocks,0,true,kind==='board'),open:k=>t.open(k),ready:k=>t.ready(k),dismount(){},perform:()=>true})
  t.pieces.push({id,kind,def,pose,binding})
 }
 return {t,a,inventory,damage}
}
test('group claims exclude the same seat and roll back a partly reserved setting',()=>{
 const {t,a}=suite({kind:'table'}),m=meetings(a,t)
 const s=operate({api:a,preview:id=>{const p=t.pieces.find(p=>p.id===id);return a.fit(p.def,p.pose,room([]))}},t,()=>true,()=>{})
 assert(m.reserve(1));s.input();s.input('up');assert.equal(s.inspect().events.at(-1).event,'refusal')
 assert(m.reserve(0));assert(m.release(1));s.input();s.advanceTo(750);assert.equal(s.inspect().occupant,'player')
 assert(!m.reserve(1));s.dispose();assert(m.reserve(1));m.dispose()
 for(const change of [{width:4199},{depth:4579},{wall:'glass'},{wallGap:2}])assert.throws(()=>layout({kind:'table',...change}))
})
test('file interlock, access, inventory and replay survive interruption',()=>{
 const {t,a,inventory}=suite({kind:'file'}),f=filing(a,t,inventory,()=>{},()=>true)
 const press=(drawer='upper')=>{f.input('E','player',drawer);f.input('up')}
 press();f.advanceTo(650);assert.equal(f.inspect().travel,150)
 const save=f.stop();assert(!f.restore({...save,travel:NaN}));assert(f.restore(save));f.grant(true)
 press('lower');assert.equal(f.inspect().events.at(-1).event,'refusal')
 press();f.advanceTo(1300);assert.equal(f.inspect().travel,300)
 f.advanceTo(1800)
 const p={serial:1,size:[400,250,300],mass:12000}
 assert(f.transfer(p));assert.equal(f.inspect().grams,42000)
 press();f.advanceTo(2650);assert(!f.inspect().accessible);assert(f.transfer(p));assert.equal(f.inspect().count,1)
 assert(!f.transfer({...p,mass:1}));assert.equal(f.inspect().volume,30000000)
})
test('drawer stops on an intruder and stays inaccessible',()=>{
 const {t,a,inventory}=suite({kind:'file'}),f=filing(a,t,inventory,()=>{},()=>true)
 f.input();f.advanceTo(650);f.obstacle([[0,600,-225,20,20,20]])
 f.advanceTo(1150);assert.equal(f.inspect().travel,150);assert.equal(f.inspect().events.at(-1).event,'blocked')
})
test('caster loses support once and seat cannot be claimed after handoff',()=>{
 const {t,a,damage}=suite({kind:'reception'})
 const s=operate({api:a,preview:id=>{const p=t.pieces.find(p=>p.id===id);return a.fit(p.def,p.pose,room([]))}},t,()=>true,()=>{})
 s.input();s.input('up');s.advanceTo(750)
 assert(!s.ride('first',false,true));assert(!s.ride('first',true,false));assert(s.ride('first',true,true))
 assert(!s.ride('second',true,true));assert(s.ride('first',true,true,true))
 const target=t.pieces[1].binding.keys.caster,producer='furniture-asset-contract',serial=damage.next(producer)
 const result=damage.applyBatch([{target,actor:'player',producer,serial,event:'caster-'+serial,incident:'caster-'+serial,revision:damage.readPart(target).revision,
  point:[-.8,.02,-.655],normal:[0,1,0],zone:'torso',time:damage.now,cause:'explicit',dose:100}])
 assert.equal(result.status,'accepted',JSON.stringify(result));assert(damage.readPart(target).broken)
 s.invalidate();s.invalidate();s.input();assert.equal(s.inspect().events.filter(e=>e.event==='invalidated').length,1)
 assert.equal(s.inspect().events.at(-1).event,'refusal')
})
