import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Bounds} from '../src/physics.ts'
import {renderBinding} from '../src/things/night-light-rendering/renderer.ts'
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

test('a nested motion notice cannot leave an older pose in a subscriber snapshot',()=>{
  for(const during of ['stage','commit'])for(const repeat of [1,3]){
    let nested
    function replace(){
      if(!nested)return
      const pose=nested
      nested=undefined
      host.motion(pose)
    }
    const host=registry({stageMotion(){
      if(during==='stage')replace()
      return ()=>{if(during==='commit')replace()}
    }})
    const {service}=host,first=mobile('bus','head',1,{gate:'owner'}),other=mobile('bus','head',40,{gate:'owner'})
    for(let i=0;i<repeat;i++)host.motion([first])
    const before=service.current(),events=[]
    service.subscribe('watch',change=>{
      events.push({change,snapshot:service.current(),visible:keys(service.query(area,'waterloo'))})
    })
    nested=[other]
    host.motion([first])
    assert.equal(host.face(first.key),first)
    assert.equal(service.current().sources[0],first)
    assert.deepEqual(keys(service.query(area,'waterloo')),[first.key])
    assert.equal(events.length,2)
    assert.equal(events[0].snapshot.sources[0],other)
    assert.deepEqual(events[0].visible,[])
    assert.deepEqual(events[1].change,{revision:before.revision+2,added:[],changed:['bus/head'],removed:[]})
    assert.equal(events[1].snapshot,service.current())
    assert.deepEqual(events[1].visible,[first.key])
    host.motion([first])
    assert.equal(events.length,2)
    host.stop()
  }
})

test('insertions and removals compare to the last committed pose, including nested turn signals',()=>{
  const a=mobile('car','a'),b=mobile('car','b'),c=mobile('car','c'),d=mobile('car','d')
  for(const during of ['stage','commit'])for(const same of [true,false]){
    let run
    function apply(){const action=run;run=undefined;action?.()}
    const host=registry({stageMotion(){
      if(during==='stage')apply()
      return ()=>{if(during==='commit')apply()}
    }})
    const events=[],{service}=host
    service.subscribe('test',change=>events.push({change,snapshot:service.current()}))
    for(const insert of [true,false]){
      const before=insert?[c,a]:[c,b,a],after=insert?[c,b,a]:[c,a]
      host.motion(before)
      host.motion(before)
      events.length=0
      run=()=>host.motion(same?after:[c,d])
      host.motion(after)
      assert.equal(events.length,same?1:2)
      const {snapshot,change}=events.at(-1)
      assert.equal(snapshot,service.current())
      assert.deepEqual(keys(snapshot.sources),after.map(s=>s.key).sort())
      assert.deepEqual(change.changed,[])
      assert.deepEqual(change.added,same?(insert?['car/b']:[]):(insert?['car/b','car/a']:['car/a']))
      assert.deepEqual(change.removed,same?(insert?[]:['car/b']):['car/d'])
      assert.equal(host.face(d.key),undefined)
    }
    host.stop()
  }
})

test('a survey published during a pose can hide or release a moving light',()=>{
  for(const during of ['stage','commit'])for(const repeat of [1,3]){
    let run,drawn
    function apply(){const action=run;run=undefined;action?.()}
    const host=registry({stageMotion(list){
      if(during==='stage')apply()
      return ()=>{if(during==='commit')apply();drawn=keys(list)}
    }})
    const first=mobile('bus','head',0,{gate:'owner'}),last=mobile('bus','head',7,{gate:'owner'})
    const {service}=host,owner=service.register('survey'),events=[]
    for(let i=0;i<repeat;i++)host.motion([first])
    service.subscribe('test',change=>events.push({change,snapshot:service.current()}))
    run=()=>owner.replace(0,[fixture('desk',9,{key:first.key,gate:'owner'})])
    host.motion([last])
    assert.equal(host.face(first.key).owner,'survey')
    assert.deepEqual(drawn,[])
    assert.deepEqual(service.current().sources.map(s=>s.owner),['survey'])
    assert.deepEqual(keys(service.query(area,'waterloo')),[first.key])
    assert.equal(events.length,1)
    assert.deepEqual(events[0].change.removed,['bus/head'])
    run=()=>owner.dispose()
    host.motion([first])
    assert.equal(host.face(first.key),first)
    assert.deepEqual(drawn,[first.key])
    assert.equal(events.length,3)
    assert.equal(events[1].snapshot.sources[0],last)
    assert.equal(events[2].snapshot.sources[0],first)
    assert.deepEqual(events[2].change.changed,['bus/head'])
    host.stop()
  }
})

test('nested vehicle updates retain the survey notice and report only the displaced moving keys',()=>{
  for(const step of ['prepare','upload','motion']){
    let run
    function apply(name){if(step===name){const action=run;run=undefined;action?.()}}
    const host=registry({
      stage(){apply('prepare');return ()=>apply('upload')},
      stageMotion(){return ()=>apply('motion')}
    })
    const a=mobile('bus','a'),b=mobile('bus','b'),c=mobile('bus','c')
    const {service}=host,survey=service.register('survey'),events=[]
    survey.replace(0,[fixture('old'),fixture('lane')])
    host.motion([b,a]);host.motion([b,a])
    service.subscribe('watch',change=>events.push({change,snapshot:service.current()}))
    run=()=>host.motion([c,a])
    survey.replace(1,[fixture('lane',1),fixture('new',0,{key:a.key})])
    assert.equal(events.length,2)
    const {added,changed,removed}=events[1].change
    assert.deepEqual(added,['survey/new','bus/b'])
    assert.deepEqual(changed,['survey/lane'])
    assert.deepEqual(removed,['survey/old','bus/c','bus/a'])
    assert.deepEqual(keys(events[0].snapshot.sources),[a.key,c.key,'lane','old'])
    assert.deepEqual(keys(service.current().sources),[b.key,'lane',a.key])
    assert.equal(host.face(a.key).owner,'survey')
    assert.equal(host.face(c.key),undefined)
    host.stop()
  }
})

test('a nested reorder changes the removal order even when no light moves',()=>{
  let run
  const host=registry({stageMotion:()=>()=>{const apply=run;run=undefined;apply?.()}})
  const a=mobile('bus','a'),b=mobile('bus','b'),events=[]
  host.motion([a,b]);host.motion([a,b])
  host.service.subscribe('watch',change=>events.push(change))
  run=()=>{host.motion([b,a]);host.project({instant:1,twilight:1})}
  host.motion([])
  assert.deepEqual(events[0].changed,['bus/b','bus/a'])
  assert.deepEqual(events[1].removed,events[0].changed)
  host.stop()
})

test('releasing a retired key reveals a vehicle submitted during staging',()=>{
  let run,drawn
  const host=registry({stageMotion(list){
    const apply=run;run=undefined;apply?.()
    return ()=>{drawn=keys(list)}
  }})
  const a=mobile('car','a'),b=mobile('car','b'),survey=host.service.register('survey')
  survey.replace(0,[fixture('desk',0,{key:a.key})])
  survey.replace(1,[])
  run=()=>host.motion([a,b])
  survey.dispose()
  const visible=[a.key,b.key]
  assert.deepEqual(drawn,visible)
  assert.deepEqual(keys(host.service.current().sources),visible)
  host.service.register('other').replace(0,[])
  assert.deepEqual(keys(host.service.current().sources),visible)
  host.stop()
})

function lighting(){
  const scene=new Scene(),physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  const binding=renderBinding(scene,physics,{initTexture(){},properties:{get:()=>({})}})
  binding.stage([])()
  binding.resume()
  return {binding,batch:scene.children.at(-1)}
}

test('a failed correction restores the last committed survey and an unrelated survey needs no correction',()=>{
  for(const step of ['prepare','upload'])for(const reject of ['prepare','upload','unrelated']){
    const {binding,batch}=lighting()
    let run,hidden=0,visible=0
    const first=mobile('bus','head',1),last=mobile('bus','head',7)
    function apply(){const f=run;run=undefined;f?.()}
    const host=registry({stage:binding.stage,stageMotion(list){
      if(list[0]===last)visible++
      const correction=!list.length&&++hidden===2
      if(step==='prepare')apply()
      if(correction&&reject==='prepare')throw Error('correction')
      const commit=binding.stageMotion(list)
      return ()=>{
        if(step==='upload')apply()
        if(correction&&reject==='upload')throw Error('correction')
        commit()
      }
    }})
    const owner=host.service.register('survey')
    host.motion([first]);host.motion([first])
    run=()=>owner.replace(0,reject==='unrelated'?[]:[fixture('desk',9,{key:first.key})])
    if(reject==='unrelated'){
      host.motion([last])
      assert.equal(visible,1)
      assert.equal(batch.geometry.getAttribute('position').getX(0),7)
      assert.equal(host.service.current().sources[0].position.x,7)
    }else{
      assert.throws(()=>host.motion([last]),/correction/)
      assert.equal(batch.geometry.drawRange.count,0)
      assert.deepEqual(binding.active(),['survey/desk'])
      assert.equal(host.face(first.key).owner,'survey')
    }
    host.stop();binding.suspend()
  }
})

test('a vehicle submitted while restoring a survey survives the failed update',()=>{
  for(const during of ['prepare','commit']){
    const {binding,batch}=lighting()
    const a=mobile('car','a',1),b=mobile('car','b',32)
    let run,empty=0
    const host=registry({stage:binding.stage,stageMotion(list){
      const attempt=list.length?0:++empty
      if(attempt===3&&during==='prepare')host.motion([b])
      const upload=binding.stageMotion(list)
      return ()=>{
        const apply=run;run=undefined;apply?.()
        if(attempt===2)throw Error('rejected correction')
        if(attempt===3&&during==='commit')host.motion([b])
        upload()
      }
    }})
    const owner=host.service.register('survey')
    host.motion([a])
    run=()=>owner.replace(0,[fixture('desk',9,{key:a.key})])
    assert.throws(()=>host.motion([mobile('car','a',7)]),/rejected correction/)
    assert.deepEqual(keys(host.service.current().sources),[b.key,a.key])
    assert.deepEqual(binding.active(),['survey/desk','car/b'])
    assert.equal(batch.geometry.getAttribute('position').getX(0),32)
    assert.equal(batch.geometry.drawRange.count,1)
    host.stop();binding.suspend()
  }
})

test('a rejected vehicle upload rolls back the fixed page and permits the same revision again',()=>{
  const {binding,batch}=lighting()
  let refuse=false
  const host=registry({stage:binding.stage,stageMotion(list){
    const upload=binding.stageMotion(list)
    return ()=>{if(refuse)throw Error('refused');upload()}
  }})
  const owner=host.service.register('survey'),a=mobile('car','a',1)
  owner.replace(0,[fixture('lamp')])
  host.motion([a])
  const before=host.service.current(),replace=()=>owner.replace(1,[fixture('desk',7,{key:a.key})])
  refuse=true
  assert.throws(replace,/refused/)
  assert.equal(host.service.current(),before)
  assert.deepEqual(binding.active(),['survey/lamp','car/a'])
  assert.equal(batch.geometry.drawRange.count,1)
  refuse=false
  replace()
  assert.deepEqual(binding.active(),['survey/desk'])
  assert.equal(batch.geometry.drawRange.count,0)
  host.stop();binding.suspend()
})

test('listeners can submit a different pose while the glow buffer or lighting texture retires',()=>{
  for(const page of [false,true]){
    const {binding,batch}=lighting()
    const host=registry({stage:binding.stage,stageMotion:binding.stageMotion})
    const first=mobile('car','a',1)
    host.motion([first])
    // The moving texture grows in pages of 64 rows of 256 texels.
    const outer=Array.from({length:page?4100:2},(_,i)=>mobile('car','lamp'+(1000+i),i%64*8,
      {position:point(i%64*8,3,Math.floor(i/64)*8)}))
    const retiring=page?binding.values.nightData.value:batch.geometry
    let calls=0
    retiring.addEventListener('dispose',()=>{
      assert.equal(++calls,1)
      host.motion([mobile('bus','head',30)])
      assert.deepEqual(binding.active(),['bus/head'])
    })
    host.motion(outer)
    assert.equal(calls,1)
    assert.deepEqual(keys(host.service.current().sources),keys(outer))
    assert.deepEqual(binding.active(),outer.map(s=>s.owner+'/'+s.id))
    assert.equal(batch.geometry.drawRange.count,outer.length)
    const positions=batch.geometry.getAttribute('position')
    const atlas=binding.values.nightData.value.image,start=binding.values.motionOffset.value*atlas.width*4
    for(let i=0;i<outer.length;i++){
      assert.equal(positions.getX(i),outer[i].position.x)
      assert.equal(atlas.data[start+16*i],outer[i].position.x)
    }
    host.stop();binding.suspend()
  }
})

test('remounting the same keys preserves explicit winners and refreshes only published fixtures',()=>{
  const host=registry(),{service}=host
  const batch=service.register('surfaces'),owner=service.register('design')
  const lamp=(id,x,extra)=>fixture(id,x,{inferred:true,...extra})
  host.project({instant:1,twilight:1})
  batch.replace(0,[lamp('a',1),lamp('b',2),lamp('c',3)])
  owner.replace(0,[fixture('custom',10,{key:'b',gate:'owner'})])
  const prior=service.current(),events=[]
  service.subscribe('test',e=>events.push(e))
  batch.replace(1,[lamp('c',7,{gate:'owner'}),lamp('b',8),lamp('a',1)])
  const next=service.current()
  assert.deepEqual(events[0].changed,['surfaces/a','surfaces/c'])
  assert.deepEqual(events[0].added,[])
  assert.deepEqual(events[0].removed,[])
  assert.deepEqual(keys(next.sources),['b','a','c'])
  assert.equal(prior.sources[0],next.sources[0])
  assert.notEqual(prior.sources[1],next.sources[1])
  assert.equal(prior.sources[2].position.x,3)
  assert.equal(host.face('c').position.x,7)
  assert.equal(host.face('b').position.x,10)
  host.project({instant:2,twilight:.5})
  assert.deepEqual(events.at(-1).changed,['surfaces/a'])
  assert.equal(host.face('c').effectiveCandela,80)
  // Same IDs, different precedence or a colliding mount still needs arbitration.
  assert.throws(()=>batch.patch(2,[fixture('b',12)],[]))
  assert.throws(()=>batch.patch(2,[lamp('a',12,{key:'c'})],[]))
  batch.patch(2,[lamp('c',11,{key:'moved'})],[])
  assert.equal(host.face('c'),undefined)
  assert.equal(host.face('moved').position.x,11)
  owner.replace(1,[])
  assert.equal(host.face('b'),undefined)
  batch.patch(3,[lamp('b',12)],[])
  assert.equal(host.face('b'),undefined)
  owner.dispose()
  assert.equal(host.face('b').position.x,12)
})

test('a rejected moving upload leaves the previous fixed light visible through its key and snapshot',()=>{
  let fail=false,installed
  const host=registry({stage:rows=>()=>{installed=rows},stageMotion:()=>()=>{
    if(fail)throw Error('refused upload')
  }})
  const owner=host.service.register('fixed')
  host.project({instant:1,twilight:1})
  owner.replace(0,[fixture('door',1)])
  const before=host.service.current()
  fail=true
  assert.throws(()=>owner.replace(1,[fixture('door',9)]),/refused upload/)
  assert.equal(host.service.current(),before)
  assert.equal(host.face('door').position.x,1)
  assert.equal(installed[0].position.x,1)
  fail=false
  owner.replace(1,[fixture('door',9)])
  assert.equal(host.face('door').position.x,9)
  assert.equal(installed[0].position.x,9)
  assert.equal(before.sources[0].position.x,1)
})
