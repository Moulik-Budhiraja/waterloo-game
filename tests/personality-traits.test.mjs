import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import people from '../tools/things/personality-traits/people.json' with {type:'json'}
import {audit,catalogue,derive,personalities,sums} from '../src/things/personality-traits/index.ts'
import {accepts,createResidents} from '../src/things/resident-model/index.ts'

const reset=saved=>createResidents(1023,town,saved)
const fixture=(id,age)=>({id,age,personality:{resolve:.5,interest:.5}})
const row=(r,id,key,value)=>r.commit('test',r.serial('test')+1,{[id]:r.get(id).revision},[{kind:'trait',id,key,value}]).status

test('the population carries the catalogued counts',()=>{
  const r=reset(),a=audit(town.people.map(p=>r.get(p.id)))
  assert.deepEqual([a.ids,a.lines,a.hobbies,a.tells],[60,60,60,60])
  assert.deepEqual(a.sizes,{1:304,2:620,3:1198,4:371})
  assert.deepEqual(a.held,people)
  assert.deepEqual(a.problems,[])
  assert.equal(catalogue.reduce((n,t)=>n+t.weight,0),695)
  assert.deepEqual(new Set(catalogue.map(t=>t.motion)).size,12)
  assert.deepEqual(new Set(catalogue.map(t=>t.trigger)).size,15)
})
test('growing up adds traits and never replaces one',()=>{
  assert.deepEqual(derive(fixture('fixture-13',12)),['hot-headed'])
  assert.deepEqual(derive(fixture('fixture-13',13)),['hot-headed','gloomy'])
  assert.deepEqual(derive(fixture('fixture-13',18)),['hot-headed','gloomy','nerdy','dog-lover'])
  assert.deepEqual(derive(fixture('fixture-traits',2)),[])
  assert.deepEqual(derive(fixture('fixture-traits',3)),['outgoing'])
  for(let n=0;n<300;n++){
    const [a,b,c]=[3,13,18].map(age=>derive(fixture('grow-'+n,age)))
    assert.deepEqual([b.slice(0,1),c.slice(0,2)],[a,b])
  }
})
test('sums match the worked examples and stay inside their clamps',()=>{
  const alex=sums(['calm','foodie','flirty']),nora=sums(['bookish','easygoing','trusting'])
  assert.deepEqual([alex.courage,alex.composure,alex.talk,alex.social],[-5,20,30,90])
  assert.deepEqual([nora.courage,nora.talk,nora.call],[-20,10,30])
  assert.deepEqual([sums(['timid','anxious']).courage,sums(['timid','anxious']).composure],[-40,-40])
  assert.equal(sums(['scatterbrained','impatient']).lead,-6)
  assert.equal(sums(['dog-lover','timid','anxious']).dogs,10)
  assert.ok(Object.values(sums([])).every(n=>n===0))
})
test('requests are validated whole and survive a reload',()=>{
  const r=reset(),{service:s}=personalities(r),id='p0004',seen=[]
  s.subscribe(p=>seen.push(p))
  const first=r.get(id).revision
  assert.deepEqual(s.traits(id),['punctual','dog-lover','tidy'])
  assert.equal(s.change(id,{add:['messy']},first),'conflict')
  assert.equal(s.change(id,{add:['messy','kind'],remove:['tidy']},first),'changed')
  assert.deepEqual(s.traits(id),['messy','kind','punctual','dog-lover'])
  assert.equal(s.change(id,{add:['messy','kind'],remove:['tidy']},first),'stale')
  const next=r.get(id).revision
  assert.equal(s.change(id,{add:['brave']},next),'full')
  assert.equal(s.change(id,{add:['messy'],remove:['tidy']},next),'same')
  assert.equal(s.change(id,{add:['unheard-of']},next),'unknown')
  assert.equal(s.change('nobody',{add:['brave']},0),'unknown')
  assert.equal(r.get(id).revision,next)
  assert.deepEqual(seen,[id])
  const saved=r.save()
  assert.ok(accepts(saved))
  assert.deepEqual(personalities(reset(saved)).service.traits(id),['messy','kind','punctual','dog-lover'])
  const child=town.people.find(p=>p.age===4).id
  assert.equal(s.change(child,{add:['party-animal']},0),'too-young')
})
test('unknown trait IDs in a record are ignored and kept',()=>{
  const r=reset(),{service:s}=personalities(r)
  assert.equal(row(r,'p0004','personality-traits/from-the-future',1),'committed')
  assert.deepEqual(s.traits('p0004'),['punctual','dog-lover','tidy'])
  assert.equal(s.change('p0004',{remove:['tidy']},r.get('p0004').revision),'changed')
  assert.equal(r.get('p0004').values['["trait","personality-traits/from-the-future"]'],1)
})
test('a birthday is reported once and other edits are not',()=>{
  const age={v:12},seen=[]
  const r={get:id=>({...fixture(id,age.v),revision:0,values:{}}),serial:()=>0,subscribe:()=>()=>{}}
  const t=personalities(r)
  t.service.subscribe(id=>seen.push(id))
  t.service.traits('fixture-13');t.update();age.v=13
  assert.equal(t.service.traits('fixture-13').length,2)
  t.update();t.update()
  assert.deepEqual(seen,['fixture-13'])
})
test('told lines follow strength order and bad records start empty',()=>{
  const r=reset(),t=personalities(r),s=t.service
  assert.equal(s.line('p0003'),'bookish')
  s.told('p0003','bookish');s.told('p0003','bookish');s.told('p0003','brave')
  assert.equal(s.line('p0003'),'easygoing')
  assert.deepEqual(t.save(),{version:1,told:{p0003:['bookish']}})
  assert.equal(personalities(r,t.save()).service.line('p0003'),'easygoing')
  for(const bad of [undefined,null,{version:9},{version:1,told:[]},{version:1,told:{p0003:'bookish'}},{version:1,told:{p0003:[4]}}])
    assert.equal(personalities(r,bad).service.line('p0003'),'bookish')
})
test('nobody without a record has traits, and stopping clears everything',()=>{
  const r=reset(),t=personalities(r),s=t.service
  for(const id of ['player','nobody']){
    assert.deepEqual(s.traits(id),[])
    assert.ok(Object.values(s.modifiers(id)).every(n=>n===0))
    assert.equal(s.temper(id),undefined)
  }
  t.force('p0004',['brave'])
  assert.ok(s.has('p0004','brave'));t.update()
  assert.equal(r.serial('personality-traits'),0)
  t.force('p0004',null)
  assert.ok(!s.has('p0004','brave'))
  t.stop()
  assert.deepEqual(s.traits('p0004'),[])
  assert.equal(s.change('p0004',{add:['brave']},0),'disposed')
})
