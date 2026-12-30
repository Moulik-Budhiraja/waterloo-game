import test from 'node:test'
import assert from 'node:assert/strict'
import {Grid} from '../src/geo.ts'
import {Bounds} from '../src/physics.ts'
import {exterior} from '../src/things/audio-system/panes.ts'
import {basementMoves,carPart,faceId,interior as roomParts,vehicle} from '../src/things/damage-model/catalogue.ts'
import {DamageModel,accepts} from '../src/things/damage-model/model.ts'
import {bindMaterials} from '../src/things/damage-model/world.ts'

function fixture(saved){
  const model=new DamageModel(saved)
  model.bindOwner('crew')
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const rooms={live:new Map(),rendered:new Set()},arch={live:new Map()}
  const drive={map:new Grid(52)},life={stood:0,stand(){this.stood++;this.seat=undefined}}
  const calls=[],hidden=new Set(),ready=new Set(),cleanup=[]
  let generation=1
  const stream={current:()=>({generation}),on(event,fn){
    assert.equal(event,'ready')
    ready.add(fn)
    return ()=>ready.delete(fn)
  }}
  const solver={
    overlap:()=>[],
    replaceWorld(id){
      calls.push(['hide',id])
      if(this.fail===id){delete this.fail;throw Error('Retry mask')}
      assert.ok(!hidden.has(id))
      hidden.add(id)
      return ()=>{assert.ok(hidden.delete(id));calls.push(['show',id])}
    }
  }
  const ctx={physics,rooms,sound:{architecture:arch},city:{drive,life,workers:[]},
    player:{x:-100,y:0,z:-100},people:{selected:[]},get:id=>id==='world-streaming'?stream:{},
    onCleanup:fn=>cleanup.push(fn)}
  const surface=(id,p=[0,0,0])=>model.surface({owner:'world',id},'panel',p)
  function hit(id){
    for(let i=0;i<2&&model.readPart(id).cp;i++)model.contact(id,'worker','tool',{dose:200})
    assert.equal(model.readPart(id).cp,0)
  }
  function repair(target){
    const job='fix/'+model.next('crew')
    function step(phase){
      const serial=model.next('crew'),p=model.readPart(target)
      return model.applyBatch([{producer:'crew',actor:'worker',serial,incident:job,target,revision:p.revision,
        authorizedBy:p.owner,receipt:'done/'+serial,cause:'repair',phase,job,
        ...phase==='finished'?{amount:100,replacement:true,clear:true}:{}}])
    }
    for(const phase of ['booked','working'])assert.equal(step(phase).status,'accepted')
    return ()=>step('finished')
  }
  return {model,ctx,physics,rooms,arch,drive,life,solver,calls,hidden,hit,repair,surface,
    start(){return bindMaterials(ctx,model,solver)},
    async move(){generation++;for(const listener of ready)listener();await Promise.resolve()},
    stop(){
      for(const fn of cleanup)fn()
      assert.equal(ready.size,0)
      assert.equal(hidden.size,0)
      assert.equal(model.manifest().length,0)
      assert.equal(life.usable,undefined)
      assert.equal(drive.operable,undefined)
      assert.equal(model.locate,undefined)
    }}
}

test('streamed walls restore damage on the replacement barrier and reject occupied repairs',async()=>{
  const f=fixture(),owner={b:{id:27}}
  const add=x=>f.physics.walls.line([x,2],[x+1,2],.125,0,2,true,owner)
  const first=add(-0)
  f.start()
  const id=faceId('walls',first,first.r),surface=f.surface(id)
  assert.equal(id,'walls/0/2/1/2/0.125/0/2')
  assert.equal(surface.key,'shell:27/0/walls/0')
  assert.equal(f.surface(id),surface)
  f.hit(surface.key)
  assert.equal(first.breached,true)
  assert.equal(f.surface(id),undefined)
  f.physics.walls=new Bounds()
  const second=add(7),next=faceId('walls',second,second.r)
  await f.move()
  assert.equal(first.breached,false)
  assert.equal(second.breached,true)
  assert.deepEqual([...f.hidden],[next])
  const finish=f.repair(surface.key)
  f.ctx.people.selected.push({x:7.5,y:.3,z:2})
  assert.equal(finish().reason,'occupied')
  f.ctx.people.selected.length=0
  f.solver.overlap=()=>[{}]
  assert.equal(finish().reason,'occupied')
  f.solver.overlap=()=>[]
  assert.equal(finish().status,'accepted')
  assert.equal(second.breached,false)
  assert.equal(f.surface(id),undefined)
  assert.deepEqual(surface.local([8,1,4]),[8,1,2])
  assert.deepEqual(f.surface(next).local([8,1,4]),[1,1,2])
  assert.ok(accepts(f.model.save()))
  f.stop()
})

test('overlapping timber, support and placement share a seat and mask without losing layer order',()=>{
  const f=fixture(),points=new Grid(10),seat={x:.5,y:.4,z:0,seat:0}
  points.add(seat,seat.x,seat.z)
  const wall=f.physics.outdoor.line([0,0],[1,0],.08,0,1)
  wall.placement='props:bench'
  const item={id:'a',model:'bench',barriers:[wall,wall],timber:true,present:true}
  f.physics.streetActivity={points,furniture:{items:[item],set(id,values){
    assert.equal(id,item.id)
    Object.assign(item,values)
  }},southTables:{items:[]}}
  const sync=f.start(),face=faceId('outdoor',wall,wall.r)
  const top='props:furniture/a/bench/timber',frame='props:furniture/a/bench/frame'
  assert.equal(f.surface(face).key,top)
  f.life.seat={point:seat}
  f.hit(top)
  assert.equal(item.timber,false)
  assert.equal(f.hidden.size,0)
  assert.equal(f.life.usable(seat),false)
  assert.equal(f.life.stood,1)
  assert.equal(f.surface(face).key,frame)
  f.hit(frame)
  assert.equal(item.present,false)
  assert.equal(f.surface(face).key,wall.placement)
  f.hit(wall.placement)
  assert.equal(f.surface(face),undefined)
  assert.deepEqual(f.calls,[['hide',face]])
  f.life.seat={point:seat}
  sync()
  assert.equal(f.life.stood,2)
  assert.equal(f.repair(frame)().status,'accepted')
  assert.equal(item.present,true)
  assert.equal(f.hidden.has(face),true)
  assert.equal(f.life.usable(seat),false)
  assert.equal(f.repair(wall.placement)().status,'accepted')
  assert.deepEqual(f.calls,[['hide',face],['show',face]])
  assert.equal(f.life.usable(seat),false)
  assert.equal(f.repair(top)().status,'accepted')
  assert.equal(f.surface(face).key,top)
  assert.equal(item.timber,true)
  assert.equal(f.life.usable(seat),true)
  f.stop()
})

test('a split window retries only the missing face and projects its saved state on each new skin',t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const layout={b:{id:113}},key='shell:113/0/pane/7'
  function mount(f,x){
    const group={},panes=[0,2].map(dx=>({a:[x+dx,0],b:[x+dx+1,0],base:1,top:3,of:7}))
    exterior.set(group,panes)
    f.arch.live.set(layout,{group})
    return panes.map(p=>faceId('glass',p,.005))
  }
  const f=fixture(),ids=mount(f,3),events=[]
  f.model.subscribe(batch=>events.push(...batch))
  const sync=f.start()
  assert.equal(f.surface(ids[0]),f.surface(ids[1]))
  f.solver.fail=ids[1]
  f.hit(key)
  assert.equal(warn.mock.callCount(),1)
  assert.deepEqual([...f.hidden],[ids[0]])
  f.model.advance(1/60)
  f.model.advance(1/60)
  assert.deepEqual([...f.hidden],ids)
  assert.deepEqual(f.calls.map(([,id])=>id),[...ids,ids[1]])
  assert.equal(events.filter(e=>e.kind==='partChanged').length,1)
  const next=mount(f,8)
  sync()
  assert.deepEqual([...f.hidden],next)
  f.arch.live.clear()
  sync()
  assert.equal(f.hidden.size,0)
  assert.equal(f.model.manifest().length,0)
  const saved=f.model.save()
  assert.ok(accepts(saved))
  f.stop()
  const restored=fixture(saved),again=mount(restored,18)
  restored.start()
  assert.deepEqual([...restored.hidden],again)
  assert.equal(restored.repair(key)().status,'accepted')
  assert.deepEqual(restored.surface(again[1]).local([20,1,0]),[2,0,0])
  restored.stop()
})

test('room glazing and independent seat damage survive unload without stale cleanup removing new bindings',()=>{
  const f=fixture(),points=new Grid(10),seat={seat:0,x:1,y:2,z:3}
  points.add(seat,seat.x,seat.z)
  const r={l:{b:{id:72}},level:2,cleanup:[],barriers:new Bounds(),activity:{points},y:5,
    world:(x,z)=>[x+10,z+30],panes:[{a:[0,0],b:[1,0],base:0,top:2,of:12}],
    glazing:{index:{array:[0,1,2]},attributes:{position:{array:[0,0,0,1,0,0,0,1,0]}}}}
  r.body={index:{array:[0,1,2,3,4,5]},attributes:{position:{array:[
    0,1,0,1,0,0,1,1,0, 0,1,1,1,0,1,1,1,1
  ]}}}
  f.start()
  const [render]=f.rooms.rendered,face='room/72/2/glassLens/0'
  render(r)
  const old=r.cleanup[0],surface=f.surface(face)
  assert.deepEqual(surface.local([10,5,30]),[0,0,0])
  assert.equal(f.surface('room/72/2/lens/0'),surface)
  assert.equal(f.surface('room/72/2/lens/3'),undefined)
  f.hit(surface.key)
  f.hit('room:72/2/seat/0')
  assert.equal(f.life.usable(seat),false)
  old()
  assert.equal(f.life.usable(seat),true)
  render(r)
  old()
  assert.equal(f.life.usable(seat),false)
  assert.deepEqual([...f.hidden],[face,'room/72/2/lens/0'])
  assert.equal(f.rooms.rendered.size,1)
  f.stop()
  assert.equal(f.rooms.rendered.size,0)
})

test('parked cars keep engine and panel damage separately while drivers leave and return',async()=>{
  const f=fixture(),w=f.physics.outdoor.line([1,2],[3,2],.01,0,2)
  const car={x:2,y:0,z:2,a:0,parking:{key:'lot/1',top:2,walls:[w]}}
  const side=carPart('lot/1','left'),engine=carPart('lot/1','engine')
  const add=()=>f.drive.map.add(car,car.x,car.z)
  add()
  f.start()
  const id=faceId('outdoor',w,w.r)
  assert.equal(f.surface(id,[1.5,1.6,2]).key,side)
  f.hit(side)
  assert.equal(f.drive.operable(car),true)
  f.hit(engine)
  assert.equal(f.drive.operable(car),false)
  f.drive.car=car
  f.drive.map.cells.clear()
  await f.move()
  assert.equal(f.model.manifest().length,6)
  assert.equal(f.surface(id),undefined)
  f.drive.car=undefined
  await f.move()
  assert.equal(f.model.manifest().length,0)
  assert.equal(f.model.readPart(side).cp,0)
  add()
  await f.move()
  assert.equal(f.model.manifest().length,6)
  assert.equal(f.drive.operable(car),false)
  assert.equal(f.model.readPart(carPart('lot/1','right')).cp,100)
  f.stop()
})

test('offscreen inventories validate atomically, release once and leave independent frozen snapshots',()=>{
  const m=new DamageModel(),parts=vehicle('a')
  const places=parts.map(({key})=>({key,offscreen:true}))
  const invalid=parts.slice()
  invalid[5]={...invalid[5],initial:101}
  assert.throws(()=>m.registerManifest(invalid,places))
  assert.throws(()=>m.registerManifest(parts,new Array(parts.length)))
  assert.deepEqual(m.manifest(),[])
  const off=m.registerManifest(parts,places),key=parts[0].key
  const first=m.readPart(key),second=m.readPart(key)
  assert.notEqual(first,second)
  assert.notEqual(first.losses,second.losses)
  assert.ok(Object.isFrozen(first)&&Object.isFrozen(first.losses))
  m.contact(key,'operator','tool',{dose:60})
  const dent=m.readPart(key)
  assert.equal(first.cp,100)
  assert.equal(dent.cp,70)
  assert.equal(dent.losses.tool,30)
  assert.ok(Object.isFrozen(dent)&&Object.isFrozen(dent.last.point))
  assert.deepEqual(first.losses,{})
  off()
  assert.equal(m.readPart(parts[1].key),undefined)
  const again=m.registerManifest(parts,places.toReversed())
  off()
  assert.equal(m.manifest().length,6)
  assert.deepEqual(m.readPart(key),dent)
  again()
  assert.equal(m.manifest().length,0)
})

const bay=n=>'room:43250627/0/bay/'+n
// Both versions wrote legacy/1, with hit points relative to the first face.
// Build records independently of the current room's choice of keys.
function basementSave(...hits){
  const m=new DamageModel()
  for(const [n,profile,point=[0,1,0]] of hits){
    const key=bay(n)
    m.registerPart({key,owner:'room',profile,kind:profile==='wood'?'furniture':'wall',source:'legacy/1',removable:true})
    m.contact(key,'player','fist',{point})
  }
  return JSON.parse(JSON.stringify(m.save()))
}
async function basement(saved,beforeVisit){
  const {where,interior}=await import('./world.mjs')
  const r=interior(where('SLC'),0),f=fixture(saved)
  beforeVisit?.(f.model)
  f.rooms.live.set(r.l,r)
  f.start()
  const parts=roomParts(r)
  const at=(x,z)=>{
    const match=parts.find(({walls:[w]})=>{
      const [a,b]=r.toRoom(w.a)
      return Math.hypot(a-x,b-z)<.001
    })
    assert.ok(match,'Missing wall at '+[x,z])
    return f.model.readPart(match.def.key)
  }
  return {at,model:f.model,read:n=>f.model.readPart(bay(n)),wall:n=>parts.find(p=>p.def.key===bay(n)).walls[0],save(){
    const data=f.model.save()
    assert.ok(accepts(data))
    f.stop()
    return JSON.parse(JSON.stringify(data))
  }}
}

test('version 1 upgrades before a visit and an older game cannot overwrite the migrated basement',async t=>{
  const {createStore}=await import('../src/things/save-state/store.ts')
  const {default:damage}=await import('../src/things/damage-model/thing.ts')
  const data=basementSave([145,'wood'])
  let raw=JSON.stringify({version:1,data})
  const open=owner=>createStore([owner],()=>({getItem:()=>raw,setItem:(_,v)=>{raw=v}}))
  const store=open(damage),id=damage.id
  const upgraded=store.read(id)
  assert.equal(store.status(id),'upgraded')
  assert.equal(upgraded.version,2)
  assert.deepEqual(upgraded.data,data)
  store.write(id,{version:damage.version,data:new DamageModel(upgraded.data).save()})
  const checkpoint=open(damage).read(id)
  assert.equal(checkpoint.version,2)
  assert.deepEqual(checkpoint.data,data)
  const f=await basement(checkpoint.data)
  assert.equal(f.read(144).cp,80)
  store.write(id,{version:damage.version,data:f.save()})
  const migrated=raw
  assert.equal(JSON.parse(raw).data.slcBays,2)
  t.mock.method(console,'warn',()=>{})
  const old=open({id,version:1,accepts})
  assert.equal(old.read(id),undefined)
  assert.equal(old.status(id),'newer')
  const empty=await basement()
  assert.equal(empty.read(144).cp,100)
  old.write(id,{version:1,data:empty.save()})
  assert.equal(raw,migrated)
  assert.equal(old.status(id),'newer')
})

test('SLC keeps the original Bike Centre and pharmacy bays and gives the lowered landing its own key',async()=>{
  const saved=basementSave([91,'drywall'],[144,'wood'])
  const {at,save}=await basement(saved)
  const bike=at(-77.666,-15.31),counter=at(-39.264,6.041)
  assert.equal(bike.key,bay(91))
  assert.equal(bike.cp,60)
  assert.equal(counter.key,bay(144))
  assert.equal(counter.cp,80)
  assert.equal(at(-85.114,-8.828).key,bay(26))
  assert.equal(at(-85.2735,-2.673).key,bay('ring-landing'))
  assert.equal(at(-85.291,-2).key,bay(27))
  assert.equal(at(-56.865,-24.134).key,bay(406))
  const again=await basement(save())
  assert.equal(again.read(91).cp,60)
  assert.equal(again.read(144).cp,80)
  again.save()
})

test('a break on the far end of old bay 26 follows the landing and keeps its world hit point',async()=>{
  // Local contact from a punch before the landing was split from bay 26.
  const point=[6.125546589752332,1.6,1.9261890293462045]
  const m=new DamageModel(basementSave([26,'drywall',point]))
  for(let i=0;i<2;i++)m.contact(bay(26),'player','fist',{point})
  const f=await basement(m.save())
  assert.equal(f.read(26).cp,100)
  assert.equal(f.read('ring-landing').cp,0)
  assert.ok(f.wall('ring-landing').breached)
  assert.ok(!f.wall(26).breached)
  const world=(w,[x,y,z])=>[w.a[0]+x,w.base+y,w.a[1]+z]
  const hit=world(f.wall(26),point),moved=world(f.wall('ring-landing'),f.read('ring-landing').last.point)
  for(const [i,v] of hit.entries())assert.ok(Math.abs(v-moved[i])<1e-8)
  const receipt=f.model.applyBatch(JSON.parse(m.save().receipts[0].terms))
  assert.equal(receipt.changes[0].target,bay('ring-landing'))
  assert.deepEqual(receipt.changes[0].after.last.point,f.read('ring-landing').last.point)
  assert.deepEqual(receipt.results[0].contact.point,f.read('ring-landing').last.point)
  const data=f.save(),again=await basement(data)
  assert.ok(again.wall('ring-landing').breached)
  assert.deepEqual(again.save(),data)
  for(const p of [[1,1,.33],[5.85,1,1.92]]){
    const near=await basement(basementSave([26,'drywall',p]))
    assert.equal(near.read(26).cp,60)
    assert.equal(near.read('ring-landing').cp,100)
    near.save()
  }
})

test('SLC identifies shifted records by material, missing ordinal or an exclusive local hit',async()=>{
  // 91 was the long wall during the shift. Its midpoint is beyond the short original 91.
  const saved=basementSave([27,'drywall',[.5,1,.164]],[91,'drywall',[-5.16,1,-1.546]],
    [144,'drywall'],[145,'wood'],[407,'wood'])
  const before=structuredClone(saved)
  const checkpoint=new DamageModel(saved).save()
  assert.deepEqual(checkpoint,saved)
  const first=await basement(checkpoint)
  assert.deepEqual(saved,before)
  assert.equal(first.at(-85.2735,-2.673).cp,60)
  assert.equal(first.at(-77.666,-2.987).cp,60)
  assert.equal(first.at(-77.666,-15.31).cp,100)
  assert.equal(first.at(-30.802,-2.9475).cp,60)
  assert.equal(first.at(-39.264,6.041).cp,80)
  assert.equal(first.read(406).cp,80)
  const migrated=first.save()
  assert.deepEqual(migrated.parts.map(p=>p.key).sort(),['ring-landing',90,143,144,406].map(bay).sort())
  const again=await basement(migrated)
  assert.deepEqual(again.save(),migrated)
})

test('a long Bike Centre hit forces the neighbouring short breach onto its only free bay',async()=>{
  // Midpoint sweeps against the two faces in the shifted layout. Only the
  // long hit rules out the original number when considered on its own.
  const short=[-1.2143110981,1.808,-.2866963673],long=[-5.1809795431,1.808,-1.4755708128]
  const m=new DamageModel(basementSave([92,'drywall',short],[93,'drywall',long]))
  for(let i=0;i<2;i++)m.contact(bay(92),'player','fist',{point:short})
  const saved=m.save(),retry=JSON.parse(saved.receipts[0].terms)
  saved.exposures=[{target:bay(92),cause:'fire',sources:[['crew',10]],remainder:321}]
  for(const parts of [saved.parts,saved.parts.toReversed()]){
    const f=await basement({...saved,parts})
    assert.equal(f.read(91).cp,0)
    assert.equal(f.read(92).cp,60)
    assert.equal(f.read(93).cp,100)
    assert.ok(f.wall(91).breached)
    assert.ok(!f.wall(92).breached)
    assert.equal(f.model.applyBatch(retry).results[0].target,bay(91))
    const data=f.save()
    assert.equal(data.unmatched,undefined)
    assert.equal(data.exposures[0].target,bay(91))
    const again=await basement(data)
    assert.ok(again.wall(91).breached)
    assert.ok(!again.wall(92).breached)
    assert.deepEqual(again.save(),data)
  }
})

// Give each bay its own producer, pending fire timer and retry cursor.
function contestedBays(hits){
  const m=new DamageModel()
  for(const [n,count,point=[0,1,0],time=0] of hits){
    const target=bay(n),producer='hit/'+n
    m.registerPart({key:target,owner:'room',profile:'drywall',kind:'wall',source:'legacy/1',removable:true})
    m.bindOwner(producer)
    for(let serial=1;serial<=count;serial++){
      const event=producer+'/'+serial
      const r=m.applyBatch([{target,producer,serial,event,actor:'player',incident:event,revision:serial-1,
        cause:'fist',point,normal:[1,0,0],zone:'rightArm',time}])
      assert.equal(r.status,'accepted')
    }
  }
  const data=m.save()
  data.exposures=hits.map(([n])=>({target:bay(n),cause:'fire',remainder:n,sources:[['hit/'+n,10]]}))
  return data
}
function* orders(rows){
  if(!rows.length)yield []
  for(const r of rows)for(const rest of orders(rows.filter(p=>p!==r)))yield [r,...rest]
}
// Enumerate every legal placement, including dropping each record. Rank the
// retained set in damage order, preferring original numbers for the same set.
function bestAssignment(options,priority){
  const chosen=[],used=new Set()
  let best,rank=-1,stayed=-1
  function visit(i,original){
    if(i===options.length){
      const score=priority.reduce((bits,j)=>bits*2+Number(chosen[j]!==undefined),0)
      if(score>rank||score===rank&&original>stayed){
        best=chosen.slice()
        rank=score
        stayed=original
      }
      return
    }
    for(const target of [...options[i],undefined]){
      if(target!==undefined&&used.has(target))continue
      chosen[i]=target
      if(target!==undefined)used.add(target)
      visit(i+1,original+Number(target===i))
      used.delete(target)
    }
  }
  visit(0,0)
  return best.map(i=>i===undefined?undefined:bay(90+i))
}

test('every small run keeps the highest-priority feasible set in every save order',()=>{
  // Alternating axes make a hit select this bay, the preceding bay, or both.
  const axis=i=>i%2?[0,1,1]:[1,1,0]
  const {parts}=contestedBays([[90,3],[91,1,undefined,2],[92,3],[93,3,undefined,1],[94,2],[95,1]])
  const rows=parts.map((def,i)=>({def,walls:[{segment:90+i,a:[0,0],b:i%2?[0,2]:[2,0],r:.07}]}))
  for(let n=1;n<=6;n++){
    const run=parts.slice(0,n),priority=[3,0,2,4,1,5].filter(i=>i<n)
    const inputs=[...orders(run)].map(ps=>new Map(ps.map(p=>[p.key,p])))
    // The first claim can only stay. Try all three choices for each neighbour.
    for(let pattern=0;pattern<3**(n-1);pattern++){
      const options=run.map((p,i)=>{
        const mode=i?Math.floor(pattern/3**(i-1))%3:0
        p.last.point=mode===2?[0,1,0]:axis(i-mode)
        return mode===2?[i,i-1]:[i-mode]
      })
      const expected=bestAssignment(options,priority)
      for(const input of inputs){
        const moves=basementMoves(rows,input,[])
        const actual=run.map(({key})=>moves.has(key)?moves.get(key)?.key:key)
        assert.deepEqual(actual,expected)
      }
    }
  }
})

async function checkConflict(t,hits,loser,moved={}){
  const warn=t.mock.method(console,'warn',()=>{}),saved=contestedBays(hits)
  const lost=saved.parts.find(p=>p.key===bay(loser))
  const targets=new Map(hits.filter(([n])=>n!==loser).map(([n])=>[bay(n),bay(moved[n]??n)]))
  // Vary each collection independently of the other two.
  for(const parts of orders(saved.parts)){
    const byKey=p=>saved.parts.indexOf(p)
    const exposures=parts.map(p=>saved.exposures[byKey(p)]).reverse()
    const receipts=parts.map(p=>saved.receipts[byKey(p)])
    receipts.push(receipts.shift())
    const f=await basement({...saved,parts,exposures,receipts})
    for(const [n,count] of hits){
      const target=moved[n]??n
      if(n===loser)continue
      assert.equal(f.read(target).cp,Math.max(0,100-count*40))
      assert.equal(!!f.wall(target).breached,count===3)
    }
    const data=f.model.save()
    assert.deepEqual(data.unmatched,[lost])
    assert.deepEqual(new Map(data.exposures.map(e=>[e.target,e.remainder])),
      new Map(hits.filter(([n])=>n!==loser).map(([n])=>[bay(moved[n]??n),n])))
    assert.ok(warn.mock.calls.some(c=>c.arguments[0].includes('exposure')&&c.arguments.includes(lost.key)))
    for(const c of receipts){
      f.model.bindOwner(c.producer)
      const batch=JSON.parse(c.terms),key=batch[0].target
      const expected=key===lost.key?[]:[targets.get(key)]
      const retry=f.model.applyBatch(batch)
      assert.equal(retry.status,'accepted')
      assert.deepEqual(retry.changes.map(c=>c.target),expected)
      assert.deepEqual(retry.results.map(r=>r.contact.target),expected)
      assert.equal(f.model.next(c.producer),c.serial+1)
    }
    assert.deepEqual(f.save(),data)
    const again=await basement(data)
    assert.deepEqual(again.save(),data)
    warn.mock.resetCalls()
  }
}

test('a blocked Bike Centre shift keeps the existing breach and contests only the destination',async t=>{
  const short=[-1.214311,1.6,-.286696],near=[-1.311179,1.6,-.315729],long=[-5.180980,1.6,-1.475571]
  await checkConflict(t,[[91,3,short],[92,2,near],[90,1,long],[93,1,long]],93)
})

test('a blocked Bike Centre run retains all three breaches ahead of the weaker middle claim',async t=>{
  const short=[-1.214311,1.6,-.286696],long=[-5.180980,1.6,-1.475571]
  await checkConflict(t,[[90,3,long],[91,1,short],[92,3,short],[93,3,long,1]],91,{92:91,93:92})
})

test('two definite landing claims keep the breach regardless of save order',async t=>{
  await checkConflict(t,[[26,1,[6.125547,1.6,1.926189]],[27,3,[.280845,1.6,.007974]]],26,{27:'ring-landing'})
})

// 27 is fixed. Origin hits on following bays can stay or move one bay
// earlier, but the final midpoint hit fits only the preceding wall.
for(const [length,point] of [[1,[3.82,1,1.175]],[3,[3.28,1,1.085]]]){
  test('a blocked run of '+length+' ambiguous bays keeps the more damaged incoming claim',async t=>{
    const end=27+length
    const hits=[[27,1,[.245,1,-.855]],...Array.from({length},(_,i)=>[28+i,1]),[end+1,3,point]]
    await checkConflict(t,hits,end,{[end+1]:end})
  })
}

test('an adjacent free run can use a bay vacated by a blocked claim',async t=>{
  t.mock.method(console,'warn',()=>{})
  const saved=contestedBays([[27,1,[.245,1,-.855]],[28,3],[29,1,[3.82,1,1.175]],[30,3],[31,2,[3.28,1,1.085]]])
  for(const parts of [saved.parts,saved.parts.toReversed()]){
    const f=await basement({...saved,parts})
    assert.deepEqual([27,28,29,30,31].map(n=>f.read(n).cp),[60,0,0,20,100])
    assert.deepEqual(f.save().unmatched,[saved.parts[2]])
  }
})

test('equal damage on the landing prefers the latest contact and then the lower source key',async t=>{
  t.mock.method(console,'warn',()=>{})
  for(const [time,winner] of [[3,27],[2,26],[1,26]]){
    const saved=contestedBays([[26,1,[6.125547,1.6,1.926189],2],[27,1,[.280845,1.6,.007974],time]])
    for(const parts of [saved.parts,saved.parts.toReversed()]){
      const f=await basement({...saved,parts})
      assert.equal(f.read('ring-landing').last.event,'hit/'+winner+'/1')
      const data=f.save()
      assert.equal(data.unmatched[0].key,bay(winner===26?27:26))
      assert.deepEqual(data.exposures.map(e=>e.remainder),[winner])
    }
  }
})

test('a retry with both claims keeps the winning change and never repeats the losing hit',async t=>{
  t.mock.method(console,'warn',()=>{})
  const m=new DamageModel(basementSave([144,'wood'],[145,'wood']))
  m.bindOwner('crew')
  const batch=[144,145,145].map((n,i)=>({producer:'crew',actor:'player',serial:i+1,incident:'old',
    event:'hit/'+i,cause:'fist',target:bay(n),revision:1,point:[0,1,0],normal:[1,0,0],zone:'torso',time:0}))
  assert.equal(m.applyBatch(batch).status,'accepted')
  const f=await basement(m.save(),model=>model.applyBatch(batch))
  const receipt=f.model.applyBatch(batch)
  assert.deepEqual(receipt.changes.map(c=>c.target),[bay(144)])
  assert.deepEqual(receipt.results.map(r=>r.event),['hit/1','hit/2'])
  assert.deepEqual(receipt.changes[0].after,f.read(144))
  assert.equal(f.read(144).cp,40)
  const data=f.save(),again=await basement(data)
  assert.deepEqual(again.model.applyBatch(batch),receipt)
  assert.deepEqual(again.save(),data)
})

for(const early of [false,true])test('fire progress follows adjacent SLC parts when confirmed '+(early?'before':'after')+' the visit',async()=>{
  const saved=basementSave([144,'drywall'],[145,'wood'])
  saved.exposures=[{target:bay(144),cause:'fire',sources:[['crew',10]],remainder:999},
    {target:bay(145),cause:'fire',sources:[['crew',10]],remainder:320}]
  const confirm=(m,start)=>{for(const n of [start,start+1])m.expose(bay(n),'fire','crew',10)}
  const f=await basement(saved,m=>{if(early)confirm(m,144)})
  if(!early)confirm(f.model,143)
  const timers=new Map(f.model.save().exposures.map(e=>[e.target,e.remainder]))
  assert.deepEqual(timers,new Map([[bay(143),999],[bay(144),320]]))
  f.model.advance(.001)
  assert.equal(f.read(143).cp,40)
  assert.equal(f.read(144).cp,80)
  const again=await basement(f.save())
  confirm(again.model,143)
  again.model.advance(.679)
  assert.equal(again.read(143).cp,40)
  assert.equal(again.read(144).cp,60)
  again.save()
})

test('fire on pristine SLC bays migrates by missing ordinal and neighbouring claims',async()=>{
  const saved=basementSave()
  saved.exposures=[145,144,91].map((n,i)=>({target:bay(n),cause:'fire',sources:[['crew',10]],remainder:999-i}))
  const f=await basement(saved)
  const data=f.save()
  assert.deepEqual(data.parts,[])
  const timers=new Map(data.exposures.map(e=>[e.target,e.remainder]))
  assert.deepEqual(timers,new Map([[bay(144),999],[bay(143),998],[bay(91),997]]))
  const again=await basement(data)
  for(const key of timers.keys())again.model.expose(key,'fire','crew',10)
  again.model.advance(.001)
  assert.equal(again.read(144).cp,80)
  assert.equal(again.read(143).cp,100)
  again.model.advance(.001)
  assert.equal(again.read(143).cp,80)
  assert.equal(again.read(91).cp,100)
  again.save()
})

test('a pending fire survives an early checkpoint but expires on the first unconfirmed tick',async()=>{
  const saved=basementSave([144,'drywall'])
  saved.exposures=[{target:bay(144),cause:'fire',sources:[['crew',10]],remainder:999}]
  const f=await basement(new DamageModel(saved).save())
  assert.deepEqual(f.model.save().exposures,[{...saved.exposures[0],target:bay(143)}])
  f.model.advance(.001)
  assert.deepEqual(f.model.save().exposures,[])
  f.model.expose(bay(143),'fire','crew',10)
  f.model.advance(.001)
  assert.equal(f.read(143).cp,60)
  f.save()
})

test('removing an owner also cancels its unconfirmed fire progress before the first tick',()=>{
  const saved=basementSave([91,'drywall'],[92,'drywall'])
  saved.exposures=[{target:bay(91),cause:'fire',sources:[['crew',10]],remainder:999},
    {target:bay(92),cause:'fire',sources:[['crew',10],['other',10]],remainder:999}]
  const m=new DamageModel(saved)
  const unbind=m.bindOwner('crew')
  unbind()
  assert.deepEqual(m.save().exposures,[{...saved.exposures[1],sources:[['other',10]]}])
  m.bindOwner('crew')
  m.bindOwner('other')
  m.expose(bay(91),'fire','crew',10)
  m.expose(bay(92),'fire','other',10)
  m.advance(.001)
  assert.equal(m.readPart(bay(91)).cp,60)
  assert.equal(m.readPart(bay(92)).cp,40)
})

test('retrying original operations reports moved SLC targets without repeating the damage',async()=>{
  const saved=basementSave([144,'drywall'],[145,'wood'])
  const m=new DamageModel(saved)
  m.bindOwner('crew')
  const actions=saved.parts.map((p,i)=>({producer:'crew',actor:'player',serial:i+1,incident:'old',
    event:'hit/'+i,cause:'fist',target:p.key,revision:p.revision,point:[0,1,0],normal:[1,0,0],zone:'torso',time:0}))
  assert.equal(m.applyBatch(actions).status,'accepted')
  const before=m.save(),cursor=before.receipts.find(c=>c.producer==='crew')
  let original
  const f=await basement(before,model=>{original=model.applyBatch(actions)})
  assert.deepEqual(original.changes.map(c=>c.target),[bay(144),bay(145)])
  const receipt=f.model.applyBatch(actions)
  assert.equal(receipt.status,'accepted')
  for(const [i,target] of [bay(143),bay(144)].entries()){
    const c=receipt.changes[i],r=receipt.results[i]
    assert.equal(c.target,target)
    assert.equal(c.before.key,target)
    assert.equal(c.after.key,target)
    assert.equal(r.target,target)
    assert.equal(r.contact.target,target)
    assert.deepEqual(f.model.readPart(target),c.after)
  }
  assert.equal(f.read(143).cp,20)
  assert.equal(f.read(144).cp,60)
  const data=f.save()
  assert.equal(data.receipts.find(c=>c.producer==='crew').terms,cursor.terms)
  const again=await basement(data)
  assert.deepEqual(again.model.applyBatch(actions),receipt)
  assert.deepEqual(again.save(),data)
})

test('mixed SLC saves keep ambiguous local hits on the original bay and isolate a second claim',async t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const saved=basementSave([91,'drywall'],[144,'wood'],[145,'wood'],[149,'wood'])
  const f=await basement(saved)
  assert.equal(f.read(91).cp,60)
  assert.equal(f.read(90).cp,100)
  assert.equal(f.read(144).cp,80)
  assert.equal(f.read(148).cp,80)
  assert.ok(warn.mock.calls.some(c=>c.arguments.includes(bay(145))))
  const data=f.save()
  assert.deepEqual(data.unmatched,[saved.parts[2]])
  const again=await basement(data)
  assert.deepEqual(again.save(),data)
})

test('an obsolete bay cannot displace a valid shifted counter',async t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const saved=basementSave([144,'wood'],[145,'wood'])
  saved.parts[0].source='retired/1'
  const f=await basement(saved)
  assert.equal(f.read(144).cp,80)
  assert.deepEqual(f.save().unmatched,[saved.parts[0]])
  assert.equal(warn.mock.callCount(),1)
})

test('restored vehicle and prop definitions stay strict for direct, offscreen and mixed registration',()=>{
  const [panel,bumper]=vehicle('parked/1')
  const seat={key:'props:seat',profile:'wood',kind:'furniture',owner:'props',source:'seat/1'}
  for(const a of [panel,seat,{...seat,owner:'room',key:'room:43250627/1/bay/144'}]){
    const m=new DamageModel()
    m.registerPart(a)
    m.contact(a.key,'player','fist')
    const saved=m.save(),changed={...a,profile:a.profile==='wood'?'metal':'wood'}
    const away={key:a.key,offscreen:true},other={key:bumper.key,offscreen:true}
    for(const register of [
      model=>model.registerPart(changed),
      model=>model.registerManifest([changed,bumper],[away,other]),
      model=>model.registerManifest([changed,bumper],[away,{key:bumper.key,binding:{}}])
    ]){
      const model=new DamageModel(saved)
      assert.throws(()=>register(model),/Invalid or ambiguous part/)
      assert.deepEqual(model.manifest(),[])
      assert.deepEqual(model.save(),saved)
      model.registerPart(a)
      assert.equal(model.readPart(a.key).cp,a===panel?90:80)
    }
  }
})

test('a failed manifest cannot set aside a basement record or start projecting earlier bindings',t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const saved=basementSave([144,'wood'])
  const a={...saved.parts[0],profile:'metal'},[b,c]=vehicle('parked/1')
  let projections=0
  const handle={},placed={key:a.key,binding:{handle,part:'panel',project(){projections++}}}
  for(const [inventory,placements] of [
    [[saved.parts[0],b],[placed,{key:b.key,binding:{handle}}]],
    [[a,b],[placed,{key:b.key,binding:{handle}}]],
    [[a,b],[placed,{key:b.key,binding:{handle,part:'panel'}}]],
    [[a,b,{...c,owner:''}],[placed,{key:b.key,offscreen:true},{key:c.key,binding:{}}]]
  ]){
    const model=new DamageModel(saved)
    assert.throws(()=>model.registerManifest(inventory,placements))
    assert.deepEqual(model.save(),saved)
    assert.deepEqual(model.manifest(),[])
    assert.equal(model.surface(handle,'panel',[0,0,0]),undefined)
    model.registerPart(saved.parts[0])
    assert.equal(model.readPart(a.key).cp,80)
  }
  assert.equal(warn.mock.callCount(),0)
  assert.equal(projections,0)
})

test('a manifest that fails during attachment releases its parts and handles before a retry',()=>{
  const [a,b,c]=vehicle('parked/1'),handle={},m=new DamageModel(),failure=Error('binding unavailable')
  for(const def of [a,c]){
    const off=m.registerPart(def)
    m.contact(def.key,'player','fist')
    off()
  }
  let attaching=false
  const placements=[
    {key:a.key,binding:{handle,part:'panel',project(){attaching=true}}},
    {key:b.key,offscreen:true},
    {key:c.key,binding:{handle,part:'glass',get project(){if(attaching)throw failure}}}
  ]
  const register=()=>m.registerManifest([a,b,c],placements)
  assert.throws(register,e=>e===failure)
  assert.deepEqual(m.manifest(),[])
  for(const part of ['panel','glass'])assert.equal(m.surface(handle,part,[0,0,0]),undefined)
  placements[2].binding={handle,part:'glass'}
  const release=register()
  assert.equal(m.surface(handle,'panel',[0,0,0]).key,a.key)
  assert.equal(m.surface(handle,'glass',[0,0,0]).key,c.key)
  release()
  assert.deepEqual(m.manifest(),[])
})

test('an incompatible saved SLC basement part is set aside once without masking live definition errors',t=>{
  const warn=t.mock.method(console,'warn',()=>{})
  const a={key:bay(144),profile:'wood',kind:'furniture',owner:'room',source:'legacy/1'}
  const b={...a,key:bay(148)}
  const m=new DamageModel()
  for(const def of [a,b]){
    m.registerPart(def)
    m.contact(def.key,'player','fist')
  }
  m.contact('player','other','fist')
  const saved=m.save(),loaded=new DamageModel(saved),changed={...a,profile:'metal'}
  const off=loaded.registerPart(changed)
  loaded.registerPart(b)
  assert.equal(warn.mock.callCount(),1)
  assert.ok(warn.mock.calls[0].arguments.includes(a.key))
  assert.equal(loaded.readPart(a.key).cp,100)
  assert.equal(loaded.readPart(b.key).cp,80)
  assert.equal(loaded.hp,m.hp)
  assert.throws(()=>loaded.registerPart(changed),/ambiguous/)
  loaded.contact(a.key,'player','fist')
  off()
  assert.throws(()=>loaded.registerPart(a),/ambiguous/)
  const data=loaded.save()
  assert.ok(accepts(data))
  assert.deepEqual(data.unmatched,[saved.parts[0]])
  const again=new DamageModel(data)
  again.registerPart(changed)
  assert.equal(again.readPart(a.key).cp,90)
  assert.equal(again.readPart(b.key).cp,80)
  assert.equal(warn.mock.callCount(),1)
})

test('alternating basement definitions keep only the latest displaced record for the bay',t=>{
  t.mock.method(console,'warn',()=>{})
  let data=basementSave([144,'wood'])
  for(let i=0;i<20;i++){
    const saved=data.parts[0],model=new DamageModel(data)
    model.registerPart({...saved,profile:i%2?'wood':'metal'})
    model.contact(saved.key,'player','fist')
    data=model.save()
    assert.deepEqual(data.unmatched,[saved])
    assert.ok(accepts(data))
  }
})

test('older unmatched lists compact by key and keep the 256 most recent records',()=>{
  const saved=basementSave([144,'wood'])
  saved.unmatched=Array.from({length:300},(_,i)=>({...saved.parts[0],key:bay(i)}))
  saved.unmatched.push({...saved.unmatched[299],cp:70})
  const data=new DamageModel(saved).save()
  assert.equal(data.unmatched.length,256)
  assert.deepEqual(data.unmatched,[...saved.unmatched.slice(44,299),saved.unmatched.at(-1)])
  assert.deepEqual(data.parts,saved.parts)
  assert.deepEqual(new DamageModel(data).save(),data)
})
