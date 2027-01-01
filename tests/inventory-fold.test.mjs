import test from 'node:test'
import assert from 'node:assert/strict'
import {accepts,count,createInventory,itemId,key,profiles,requests} from '../src/things/inventory-and-ownership/index.ts'
import {random} from './random.mjs'

const people=['A','B','C'],anchors=['desk','floor','bin'].map(anchor=>({anchor,offsite:true}))
// One random request. Some are refused, and have to be refused alike.
function request(inv,r,ids){
  const pick=a=>a[Math.floor(r()*a.length)],producer=r()<.7?'maker':'other',actor=pick(people),id=pick(ids),live=inv.get(id)
  const kind=pick(['issue','issue','hold','stow','drop','move','give','update','retire','take','lend','recover'])
  const serial=inv.serial(producer),fresh=itemId(producer,key('thing',serial),1)
  const change=kind==='issue'?{id:fresh,kind,owner:actor,def:r()<.2?profiles.satchel:{kind:'box',mass:100,size:[50,40,30]},place:pick([...anchors,{actor,slot:'left'}])}:
    kind==='stow'||kind==='move'?{id,kind,place:{parent:pick(ids),slot:'main'}}:kind==='drop'?{id,kind,place:pick(anchors)}:
    kind==='give'||kind==='lend'?{id,kind,recipient:pick(people),place:{actor:pick(people),slot:'right'}}:
    kind==='update'?{id,kind,def:{...live?.def,mass:Math.ceil(r()*200)},...(r()<.5?{cause:'work'}:{})}:
    kind==='take'?{id,kind,case:'case/'+serial,location:'desk',place:{actor,slot:'right'}}:{id,kind,cause:'spent'}
  if(kind==='issue')ids.push(fresh)
  return {producer,actor,serial,minute:serial,expected:{},changes:[change]}
}
const read=(inv,ids)=>JSON.parse(JSON.stringify({units:ids.map(id=>[inv.get(id)??null,inv.get(id)?inv.history(id).at(-1)?.sequence??0:0]),
  owned:people.map(p=>inv.owned(p).map(v=>v.id)),held:people.map(p=>inv.held(p).map(v=>v.id)),selected:people.map(p=>inv.selection(p)),
  audit:{...inv.audit(),subscriptions:0},serials:['maker','other'].map(p=>inv.serial(p))}))

for(const seed of [1,2,3,4,5,6,7,8])test('random requests end the same with and without folding (seed '+seed+')',()=>{
  const r=random(seed),ids=[itemId('maker','none',1)],all=[]
  let a=createInventory(),b=createInventory(),folds=0
  for(const inv of [a,b])inv.adopt({people,items:[],marks:[]})
  for(let i=0;i<800;i++){
    const q=request(a,r,ids),[one,two]=[a,b].map(inv=>{
      const plan=inv.preview(q)
      return plan.status==='valid'?inv.commit({...q,expected:plan.expected}):plan
    })
    assert.deepEqual([two.status,two.reason,two.revisions],[one.status,one.reason,one.revisions])
    if(one.status==='committed')all.push(one.terms)
    const held=b.save().entries.length
    b.fold()
    if(b.save().entries.length<held)folds++
    if(r()<.02){
      assert(accepts(b.save()))
      b=createInventory(JSON.parse(JSON.stringify(b.save())));a=createInventory(a.save())
      assert.deepEqual(read(b,ids),read(a,ids))
    }
  }
  assert.deepEqual(read(b,ids),read(a,ids))
  assert(folds>1);assert.equal(count(b.save()),count(a.save()));assert.equal([...requests(a.save())].length,all.length)
  // Nothing that was accepted once can be applied again or swapped for other terms.
  for(const q of all){
    assert.equal(b.commit(q).status,'duplicate')
    assert.equal(b.commit({...q,minute:q.minute+1}).reason,'conflict')
    assert.equal(b.commit({...q,serial:all.length*2}).reason,'gap')
  }
})
test('a damaged base is refused',()=>{
  const inv=createInventory(),r=random(9),ids=[itemId('maker','none',1)]
  inv.adopt({people:[...people,key('traffic',1),key('traffic',2)],items:[],marks:[]})
  while(inv.save().entries.length<64){
    const q=request(inv,r,ids),plan=inv.preview(q)
    if(plan.status==='valid')inv.commit({...q,expected:plan.expected})
  }
  inv.fold()
  const good=JSON.parse(JSON.stringify(inv.save()))
  assert(good.base&&accepts(good))
  for(const f of [d=>d.base.units[0].place={actor:'A',slot:'nowhere'},d=>d.base.digests[0][1]=d.base.digests[0][1].slice(1),
    d=>d.base.digests.pop(),d=>d.base.sequence++,d=>d.base.events.reverse(),d=>d.base.entries=0,d=>d.base.people.push(people[0]),
    d=>delete d.base.ranges,d=>d.base.issued[0][1]=-1,d=>d.extra=1,d=>d.base.marks=[1],d=>d.base.units.push(d.base.units[0])]){
    const data=structuredClone(good);f(data)
    assert(!accepts(data),String(f))
  }
})
test('arrivals in traffic take one range, not a name each',()=>{
  const inv=createInventory()
  for(let n=0;n<3000;n++)inv.adopt({people:[key('traffic',n)],items:[],marks:[]})
  inv.fold()
  const data=inv.save()
  assert.deepEqual(data.base.ranges,[['traffic',0,2999]])
  assert(JSON.stringify(data).length<1000)
  const back=createInventory(data)
  assert.equal(back.audit().count,3000);assert.equal(back.held(key('traffic',2999)).length,1)
})
test('a card reissued again and again still leads to the one in use, and brings its claims',()=>{
  const inv=createInventory(),id=n=>itemId('maker',key('card',n),1),last=80
  inv.adopt({people:['A','B'],items:[],marks:[]})
  for(let n=1;n<=last;n++){
    const prior=inv.get(id(n-1)),thefts=prior?.thefts??[],place={actor:'A',slot:'left'}
    const q={producer:'maker',actor:'A',serial:n,minute:n,expected:{},changes:[
      {id:id(n),kind:'issue',owner:'B',def:{...profiles.card,credentials:[{lock:'car/'+n,version:1,uses:['drive']}]},place:{anchor:'desk',offsite:true},
        ...(thefts.length?{claims:thefts}:{})},
      ...(prior?[{id:id(n-1),kind:'retire',cause:'reissued',successors:[id(n)]}]:[]),
      {id:id(n),kind:'take',case:id(n),location:'desk',place}]}
    assert.equal(inv.commit({...q,expected:inv.preview(q).expected}).status,'committed')
    inv.fold()
  }
  const data=JSON.parse(JSON.stringify(inv.save()))
  assert(data.base&&accepts(data))
  const back=createInventory(data),next=id=>back.history(id).flatMap(e=>e.terms.changes).find(c=>c.id===id&&c.kind==='retire').successors[0]
  let now=id(1),steps=0
  while(!back.get(now)){now=next(now);steps++}
  assert.deepEqual([now,steps],[id(last),last-1])
  assert.equal(back.get(now).thefts.length,last)
  // Gone for good, the whole line goes with it.
  const filler=n=>({producer:'other',actor:'A',serial:n,minute:200,expected:{},changes:[{id:itemId('other',key('box',n),1),kind:'issue',owner:'A',
    def:{kind:'box',mass:1,size:[1,1,1]},place:{anchor:'desk',offsite:true}}]})
  const q={producer:'maker',actor:'A',serial:last+1,minute:200,expected:{},changes:[{id:now,kind:'retire',cause:'spent'}]}
  assert.equal(back.commit({...q,expected:back.preview(q).expected}).status,'committed')
  for(let n=1;n<=64;n++)assert.equal(back.commit({...filler(n),expected:back.preview(filler(n)).expected}).status,'committed')
  back.fold()
  assert.equal(back.history(id(1)).length,0);assert.equal(back.preview({...q,serial:last+2}).reason,'absent')
})
