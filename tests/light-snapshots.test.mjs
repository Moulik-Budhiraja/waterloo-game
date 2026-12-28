import test from 'node:test'
import assert from 'node:assert/strict'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {resolve,source} from '../src/things/night-light-rendering/photometry.ts'

const fixture=(id,x=0,extra={})=>({id,key:id,world:'waterloo',level:0,kind:'point',position:{x,y:3,z:0},
  gate:'automatic',candela:80,rangeM:9,kelvin:3000,evidence:{type:'fixture'},...extra})
const mobile=(owner,id,x=0,extra={})=>source(owner,fixture(id,x,{key:'moving/'+id,inferred:true,...extra}),1)
const point=(x,y=0,z=0)=>({x,y,z})
const area={min:point(-20,-1,-20),max:point(20,10,20)}
const keys=lights=>lights.map(s=>s.key)

test('the clock reuses a committed list and a moving head reuses the fixed light records',()=>{
  const host=registry(),{service}=host
  service.register('air').replace(0,[fixture('lamp')])
  service.register('window').replace(0,[fixture('pane',0,{gate:'owner'})])
  host.project({instant:1,twilight:.375})
  const car=mobile('motion','car')
  host.motion([car])
  const first=service.current()
  assert.equal(service.current(),first)
  assert.deepEqual(keys(first.sources),['lamp','moving/car','pane'])
  assert.deepEqual(first.sources.map(s=>s.effectiveCandela),[30,30,80])
  assert(Object.isFrozen(first)&&Object.isFrozen(first.sources)&&first.sources.every(Object.isFrozen))
  assert.throws(()=>{first.sources[0].effectiveCandela=1},TypeError)
  assert.throws(()=>first.sources.reverse(),TypeError)
  host.motion([car])
  assert.equal(service.current(),first)
  host.project({instant:2,twilight:.375})
  const next=service.current()
  assert.equal(next.revision,first.revision+1)
  assert.equal(next.instant,2)
  assert.equal(next.sources,first.sources)
  host.motion([mobile('motion','car',12)])
  const moved=service.current()
  assert.equal(moved.sources[0],next.sources[0])
  assert.equal(moved.sources[2],next.sources[2])
  assert.equal(first.sources[1].position.x,0)
  assert.equal(moved.sources[1].position.x,12)
  assert.equal(host.face('lamp').effectiveCandela,30)
  host.project({instant:3,twilight:0})
  assert.deepEqual(service.current().sources.map(s=>s.effectiveCandela),[0,0,80])
  assert.equal(host.face('lamp').effectiveCandela,0)
  host.project({instant:4,twilight:-0})
  assert(Object.is(service.current().sources[0].effectiveCandela,-0))
  assert.deepEqual(first.sources.map(s=>s.effectiveCandela),[30,30,80])
})

test('unread snapshots survive interleaved owners, equal IDs, later replacements and stop',()=>{
  const host=registry(),{service}=host
  const handle=service.register('middle')
  handle.replace(1,[fixture('m'),fixture('b')])
  const deferred=[]
  service.subscribe('observer',()=>deferred.push(service.current()))
  host.project({instant:1,twilight:.25})
  host.motion([mobile('z','last')])
  host.motion([mobile('a','first')])
  host.motion([mobile('middle','n'),mobile('middle','m'),mobile('middle','a')])
  handle.patch(2,[fixture('z')],['b'])
  host.project({instant:2,twilight:1})
  handle.dispose()
  host.motion([])
  host.stop()
  const expected=[
    ['b','m'],['b','m','moving/last'],['moving/first','b','m'],
    ['moving/a','b','m','moving/m','moving/n'],
    ['moving/a','m','moving/m','moving/n','z'],
    ['moving/a','m','moving/m','moving/n','z'],['moving/a','moving/m','moving/n'],[]
  ]
  for(const i of [2,0,1,3,5,7,4,6]){
    const snapshot=deferred[i]
    assert.equal(snapshot.revision,i+2)
    assert.deepEqual(keys(snapshot.sources),expected[i])
    assert(snapshot.sources.every(s=>s.effectiveCandela===(i<5?20:80)))
    assert.deepEqual(structuredClone(snapshot),JSON.parse(JSON.stringify(snapshot)))
  }
})

test('cached box and face reads follow suppression, release, motion and failed stages',()=>{
  let fail=false
  const host=registry({stageMotion:()=>()=>{if(fail)throw Error('rejected')}}),{service}=host
  const control=service.register('switch')
  host.project({instant:1,twilight:.5})
  host.motion([mobile('moving','bike')])
  const before=service.current()
  assert.equal(service.query(area,'waterloo')[0],before.sources[0])
  fail=true
  assert.throws(()=>host.motion([mobile('moving','bike',80)]),/rejected/)
  assert.throws(()=>control.replace(0,[fixture('off',0,{key:'moving/bike',enabled:false})]),/rejected/)
  assert.equal(service.current(),before)
  assert.equal(service.query(area,'waterloo')[0],before.sources[0])
  fail=false
  control.replace(0,[fixture('off',0,{key:'moving/bike',enabled:false})])
  assert.deepEqual(service.query(area,'waterloo'),[])
  assert.equal(host.face('moving/bike').enabled,false)
  control.replace(1,[])
  assert.equal(host.face('moving/bike'),undefined)
  control.dispose()
  assert.deepEqual(keys(service.query(area,'waterloo')),['moving/bike'])
  host.motion([mobile('moving','bike',80)])
  assert.deepEqual(service.query(area,'waterloo'),[])
  assert.equal(before.sources[0].position.x,0)
})

test('repeated page and point reads retain closed edges and reevaluate visibility on every ray',()=>{
  let opaque=false
  const host=registry({trace:()=>opaque?[{id:'glass',kind:'wall'}]:[]}),{service}=host
  service.register('fixed').replace(0,[
    fixture('near'),fixture('far',80),fixture('owner',0,{gate:'owner'}),fixture('elsewhere',0,{world:'other'}),
    fixture('panel',6,{kind:'rectangle',axis:point(0,-1),up:point(0,0,1),width:4,height:4})])
  const p=point(0),normal=point(0,1),edge=point(9,3),box={min:edge,max:edge}
  for(const [instant,twilight] of [0,.4,1,.4,0].entries()){
    host.project({instant,twilight})
    host.motion([mobile('mobile','beam',instant)])
    const result=service.query(box,'waterloo')
    assert(Object.isFrozen(result))
    assert.deepEqual(keys(result),twilight?['near','owner','panel','moving/beam']:['owner'])
    assert.deepEqual(keys(service.query(box,'other')),twilight?['elsewhere']:[])
    edge.x=79
    assert.deepEqual(keys(service.query(box,'waterloo')),twilight?['far']:[])
    edge.x=9
    for(let i=0;i<40;i++)service.query({min:point(-i),max:point(i)},'waterloo')
    assert.deepEqual(service.query(box,'waterloo'),result)
    for(const source of service.query(area,'waterloo'))assert(service.current().sources.includes(source))
    const sources=service.current().sources
    assert.deepEqual(service.at(p,normal),resolve(sources,p,normal))
    assert.deepEqual(service.at(point(1),normal),resolve(sources,point(1),normal))
    opaque=true
    assert.equal(service.at(p,normal).lux,0)
    opaque=false
    assert.deepEqual(service.at(p,normal),resolve(sources,p,normal))
  }
})

test('moving fixtures keep submission order in notices and stable ties in the draw list',()=>{
  const notices=[],staged=[]
  let refuse=false
  const host=registry({stageMotion:list=>()=>{
    if(refuse)throw Error('rejected pose')
    staged.push(keys(list))
  }})
  host.service.subscribe('test',c=>notices.push(c))
  const light=(id,key)=>mobile('bus',id,0,{key})
  host.motion([light('b','left'),light('a','right')])
  const first=host.service.current()
  host.motion([light('b','left'),light('a','right')])
  assert.deepEqual(notices.at(-1).changed,['bus/b','bus/a'])
  assert.deepEqual(staged.at(-1),['right','left'])
  assert.equal(host.face('left').id,'b')
  assert.equal(host.face('right').id,'a')
  const before=host.service.current()
  refuse=true
  assert.throws(()=>host.motion([light('a','right'),light('b','left')]),/rejected pose/)
  assert.equal(host.service.current(),before)
  assert.equal(notices.length,2)
  refuse=false
  host.motion([light('a','left'),light('b','right')])
  assert.deepEqual(staged.at(-1),['left','right'])
  host.motion([light('tie','right'),light('tie','left')])
  assert.deepEqual(staged.at(-1),['right','left'])
  host.motion([light('tie','left'),light('tie','right')])
  assert.deepEqual(staged.at(-1),['left','right'])
  host.motion([light('c','rear'),light('b','right')])
  const {added,changed,removed}=notices.at(-1)
  assert.deepEqual([added,changed,removed],[['bus/c'],['bus/b'],['bus/tie']])
  assert.deepEqual(keys(first.sources),['right','left'])
})

test('survey changes report ordered additions, edits and removals before changing moving overrides',()=>{
  const host=registry(),notices=[]
  const owner=host.service.register('survey')
  host.service.subscribe('test',c=>notices.push(c))
  const car=mobile('bus','socket')
  host.motion([car])
  owner.replace(0,['g','a','e','c'].map(id=>fixture(id)))
  owner.replace(1,[fixture('e',1),fixture('f'),fixture('d',0,{key:car.key}),fixture('b')])
  const {added,changed,removed}=notices.at(-1)
  assert.deepEqual(added,['survey/b','survey/d','survey/f'])
  assert.deepEqual(changed,['survey/e'])
  assert.deepEqual(removed,['survey/a','survey/c','survey/g','bus/socket'])
  host.motion([car])
  assert.equal(host.face(car.key).owner,'survey')
  owner.dispose()
  assert.deepEqual(notices.at(-1).added,['bus/socket'])
  assert.deepEqual(notices.at(-1).removed,['survey/b','survey/d','survey/e','survey/f'])
  assert.equal(host.face(car.key).owner,'bus')
})

test('repeated poses commit atomically and still stage unchanged lamps for moving blockers',()=>{
  let fail=false,nested=false
  const stages=[],notices=[],rows=x=>['z','a','m'].map(id=>mobile('bus',id,x))
  const host=registry({stageMotion:list=>{
    stages.push(list)
    return ()=>{
      if(nested){nested=false;host.motion(rows(9))}
      if(fail)throw Error('upload failed')
    }
  }})
  host.service.subscribe('poses',change=>notices.push(change))
  host.project({instant:1,twilight:1})
  const lamps=rows(1)
  host.motion(rows(0))
  host.motion(lamps)
  const prior=host.service.current(),count=notices.length
  host.motion(lamps)
  assert.equal(stages.length,3)
  assert.equal(notices.length,count)
  fail=true
  assert.throws(()=>host.motion(rows(2)),/upload failed/)
  assert.equal(host.service.current(),prior)
  assert.equal(host.face('moving/a').position.x,1)
  fail=false
  nested=true
  host.motion(rows(3))
  assert.equal(notices.length,count+2)
  assert.deepEqual(notices.at(-1).changed,['bus/z','bus/a','bus/m'])
  assert.deepEqual(stages.map(list=>list[0].position.x),[0,1,1,2,3,9])
  assert.equal(prior.sources[0].position.x,1)
  assert.equal(host.face('moving/a').position.x,3)
  host.project({instant:2,twilight:.5})
  assert.deepEqual(notices.at(-1).changed,['bus/z','bus/a','bus/m'])
  host.stop()
})

test('new lamps tied with survivors follow submission order even as other keys disappear',()=>{
  const host=registry(),lamp=key=>mobile('bus','tie',0,{key})
  const a=lamp('a'),b=lamp('b'),c=mobile('bus','z')
  host.motion([a,c])
  host.motion([a,c])
  host.motion([b,a])
  assert.deepEqual(keys(host.service.current().sources),['b','a'])
  host.motion([b,c,a])
  assert.deepEqual(keys(host.service.current().sources),['b','a','moving/z'])
  host.motion([c,b])
  assert.deepEqual(keys(host.service.current().sources),['b','moving/z'])
  host.stop()
})

test('turn signals edit the sorted pose while face lookup and notices keep submission order',()=>{
  const notices=[],stages=[]
  let reject=false
  const host=registry({stageMotion:list=>()=>{
    if(reject)throw Error('upload failed')
    stages.push(keys(list))
  }})
  host.service.subscribe('order',change=>notices.push(change))
  const make=(id,x=0)=>mobile('car',id,x)
  const first=[make('z'),make('a'),make('r'),make('d')]
  host.motion(first)
  host.motion(first)
  const [z,a,r,d]=first
  const left=make('b'),right=make('m')
  const next=[z,left,make('a',2),right,d]
  host.motion(next)
  const assertNotice=(added,changed,removed)=>{
    const n=notices.at(-1)
    assert.deepEqual([n.added,n.changed,n.removed],[added,changed,removed])
  }
  assertNotice(['car/b','car/m'],['car/a'],['car/r'])
  assert.deepEqual(stages.at(-1),['moving/a','moving/b','moving/d','moving/m','moving/z'])
  assert.equal(host.face(r.key),undefined)
  assert.equal(host.face(a.key).position.x,2)
  host.project({instant:1,twilight:.5})
  assertNotice([],['car/z','car/b','car/a','car/m','car/d'],[])
  const prior=host.service.current()
  reject=true
  assert.throws(()=>host.motion([left,right]),/upload failed/)
  reject=false
  assert.throws(()=>host.motion([left,right,right]),RangeError)
  const g=make('g'),h=mobile('car','h',0,{key:g.key})
  assert.throws(()=>host.motion([left,g,h,right]),RangeError)
  assert.equal(host.service.current(),prior)
  host.motion([left,right])
  assertNotice([],[],['car/z','car/a','car/d'])
  assert.equal(host.face(z.key),undefined)
  const owner=host.service.register('switch')
  owner.replace(1,[fixture('off',0,{key:right.key,enabled:false})])
  assert.equal(host.face(right.key).enabled,false)
  owner.dispose()
  assert.equal(host.face(right.key).enabled,true)
  assert.deepEqual(keys(prior.sources),['moving/a','moving/b','moving/d','moving/m','moving/z'])
  host.stop()
})

test('an edited pose respects hidden keys and preserves a nested commit on upload failure',()=>{
  let nested
  const host=registry({stageMotion:()=>()=>{
    if(!nested)return
    const rows=nested
    nested=undefined
    host.motion(rows)
    throw Error('outer upload')
  }})
  const a=mobile('car','a'),b=mobile('car','b'),c=mobile('car','c'),d=mobile('car','d')
  const owner=host.service.register('switch')
  owner.replace(0,[fixture('off',0,{key:b.key,enabled:false})])
  host.motion([c,a])
  host.motion([c,a])
  host.motion([c,a])
  host.motion([c,b,a])
  assert.equal(host.face(b.key).enabled,false)
  owner.dispose()
  assert.equal(host.face(b.key).enabled,true)
  host.motion([c,b,a])
  host.motion([c,b,a])
  nested=[c,d,a]
  assert.throws(()=>host.motion([b,a]),/outer upload/)
  assert.deepEqual(keys(host.service.current().sources),[a.key,c.key,d.key])
  assert.equal(host.face(b.key),undefined)
  host.stop()
})
