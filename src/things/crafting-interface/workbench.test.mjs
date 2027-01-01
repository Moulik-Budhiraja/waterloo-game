import test from 'node:test'
import assert from 'node:assert/strict'
import {createCrafting} from '../crafting-system/index.ts'
import {createInventory,itemId,key} from '../inventory-and-ownership/index.ts'
import {bin} from '../inventory-and-ownership/graph.ts'
import {catalogue,publications} from './index.ts'
import {bill,reason,tally} from './bill.ts'
import {createMaterials} from '../crafting-materials/index.ts'

const actor='player',id='work',unit=itemId(id,id),place={anchor:id,city:'waterloo',room:'E5',level:1}
const route=key('bike-tail-light','solder'),point={x:153.525464,y:7.095,z:-324.786880}
const base={...point,y:6.045},feet={x:152.822009,y:6.045,z:-324.405893}
const words=en=>en
function setup({x=1.5,y=.75,level=1,glass,owner=actor}={}){
  const inventory=createInventory(undefined,()=>true)
  const bins={input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
  inventory.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},
    def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
  const run=createCrafting({inventory,minute:()=>720,seed:37,clear:(a,b)=>
    b.x===point.x||!glass||(glass==='shoulder'?a.x===point.x:a.x!==point.x)})
  const c=run.service
  const materials=createMaterials(new AbortController().signal)
  const state={room:'E5',power:true,permitted:true,known:'known'}
  c.registerActor(actor,{read:()=>({...place,room:state.room,feet,ready:true})})
  c.registerStation({id,family:'electronics-bench',place,base,point,slots:1,equipment:unit,
    tools:[{id:'iron',capability:'soldering',level:1,powered:true}],
    sample:()=>({power:state.power,open:true,permitted:state.permitted,tip:0}),
    input:{unit,slot:'input'},output:{unit,slot:'output'}})
  c.registerKnowledge({read:(_,p)=>p==='bike-tail-light'?state.known:'hidden'})
  const battery=c.supply(actor,'cell','battery-pack',actor,{actor,slot:'pocket1'},'fixture')
  const led=c.supply(actor,'strip','led-strip',owner,{...place,level,xyz:[point.x+x,point.y+y,point.z],q:[0,0,0,1]},'fixture')
  for(const v of [battery,led])assert.equal(v.status,'committed',v.reason)
  const pins=new Map()
  const list=(filter='')=>catalogue(c,id,filter,'Unidentified design',pins)
  const preview=()=>list()[0].methods.find(p=>p.route===route)
  const show=(language=words)=>bill(c,materials.service,id,preview(),pins.get(route)??{},'led-strip',language,[])
  return {c,inventory,state,run,list,preview,show,pins,led,battery}
}
for(const [options,expected] of [
  [{},undefined],[{x:0,y:0},undefined],[{x:1.501},'stock'],[{y:.751},'stock'],[{level:2},'stock'],
  [{glass:'shoulder'},'stock'],[{glass:'station'},'stock'],[{owner:'p0001'},'authority']
])test('E5 stock '+JSON.stringify(options),()=>{
  const {preview,show,run}=setup(options)
  try{
    const p=preview()
    assert.equal(p.reason,expected)
    assert.equal(p.shortages.length,expected?1:0)
    const text=show().items.map(i=>i.label).join('\n')
    assert.match(text,/Carried/)
    if(expected){assert.match(text,/broken monitor/i);assert.doesNotMatch(text,/45\/100|160 g waste/)}
    else{assert.match(text,/Nearby/);assert.match(text,/45\/100/);assert.match(text,/160 g waste/)}
  }finally{run.dispose()}
})

test('French workbench labels preserve the same bill, stock controls and selected parts',()=>{
  const {show,preview,run}=setup(),fr=(_,french)=>french
  try{
    const original=preview().plan,en=show(),translated=show(fr)
    const text=translated.items.map(i=>i.label).join('\n')
    assert.match(text,/Sur soi/)
    assert.match(text,/À proximité/)
    assert.match(text,/160 g de déchets/)
    assert.match(text,/Automatique/)
    assert.match(text,/Tablette de sortie/)
    assert.match(text,/10\u00a0% d’échec {3}· {3}Perte\u00a0: Ruban à DEL \(/)
    assert.match(text,/ · À vous$/m)
    assert.match(en.items.map(i=>i.label).join('\n'),/ · Yours$/m)
    assert.doesNotMatch(text,/player|CAD|LED strip|battery pack/)
    assert.equal(reason('stale',fr),'Vérifiez les changements.')
    assert.equal(reason(undefined,fr),'Prêt')
    assert.deepEqual([0,1,2].map(n=>tally(n,2,fr)),['0 / 2 prêt','1 / 2 prêt','2 / 2 prêts'])
    assert.equal(tally(0,2,en=>en),'0 / 2 ready')
    assert.equal(reason('provider-status',fr),'provider status')
    assert.deepEqual(translated.items.map(i=>i.id),en.items.map(i=>i.id))
    assert.deepEqual([...translated.actions.keys()],[...en.actions.keys()])
    assert.deepEqual(preview().plan,original)
    assert.equal(show().signature,en.signature)
  }finally{run.dispose()}
})

test('Knowledge gates rows, method search and every visible bill',()=>{
  const {state,list,run}=setup()
  try{
    assert.equal(list('  LIGHT ')[0].ready,1)
    assert.equal(list('SPEAKER')[0].methods.length,2)
    state.known='seen'
    assert.equal(list('light').length,0)
    assert.equal(list()[0].name,'Unidentified design')
    assert.equal(list()[0].methods.length,0)
    assert.doesNotMatch(JSON.stringify(list()),/battery|light|strip/)
    state.known='hidden';assert.deepEqual(list(),[])
  }finally{run.dispose()}
})

test('Removing a pin cannot spend the other strip, clearing it restores the bill',()=>{
  const {c,run,pins,preview,show,inventory,led}=setup()
  try{
    const spare=c.supply(actor,'spare','led-strip',actor,{parent:unit,slot:'input'},'fixture')
    pins.set(route,{'led-strip':spare.id})
    const p=preview(),serial=c.nextStart(actor)
    assert.equal(p.units[0].id,spare.id)
    const producer='workbench-test',request={producer,actor,minute:720,serial:inventory.serial(producer),expected:{},
      changes:[{kind:'move',id:spare.id,place:{anchor:'away',offsite:true},cause:'remove'}]}
    assert.equal(inventory.commit({...request,expected:inventory.preview(request).expected}).status,'committed')
    assert.match(show().problem,/unavailable/)
    assert.equal(c.start(p.plan,serial).status,'refused')
    assert.equal(c.nextStart(actor),serial)
    pins.clear()
    assert.equal(preview().units[0].id,led.id)
    assert.equal(c.start(preview().plan,serial).status,'started')
  }finally{run.dispose()}
})

test('Room change refuses the unchanged plan, then guards one collection',()=>{
  const {c,run,state,preview}=setup()
  try{
    run.test.force(10)
    const serial=c.nextStart(actor),original=preview().plan
    for(const change of [{room:'E6'},{power:false},{permitted:false}]){
      const old={...state}
      Object.assign(state,change)
      assert.equal(c.start(original,serial).status,'refused')
      assert.equal(c.nextStart(actor),serial)
      Object.assign(state,old)
    }
    const job=c.start(preview().plan,serial).job
    run.advance(1.2)
    assert.equal(c.job(job.id).remaining,1.2)
    run.advance(1.2)
    const item=c.waiting(actor,id).id
    state.room='E6'
    assert.equal(c.waiting(actor,id),undefined)
    assert.equal(c.collect(actor,id,item).status,'refused')
    state.room='E5'
    assert.equal(c.collect(actor,id,item).status,'committed')
    assert.equal(c.collect(actor,id,item).status,'refused')
  }finally{run.dispose()}
})

test('Observer re-entry, removal, failure and presentation versions',()=>{
  const bus=publications(()=>Object.freeze({session:1})),seen=[]
  bus.service.subscribe(k=>{seen.push(k);if(k==='opened'){remove();bus.emit('changed')}})
  const remove=bus.service.subscribe(()=>assert.fail('removed'))
  bus.service.subscribe(()=>{throw Error('isolated')})
  bus.emit('opened')
  assert.deepEqual(seen,['opened','changed'])
  const adapter={source:()=>''},stop=bus.service.registerPresentation('fixture',1,adapter)
  assert.equal(bus.service.registerPresentation('fixture',1,adapter),stop)
  for(const n of [0,1,3])assert.throws(()=>bus.service.registerPresentation('fixture',n,{source:()=>''}))
  stop();stop();assert.deepEqual(bus.adapters(),[])
  bus.dispose()
})

test('Walking on opposite sides of the final stroke preserves exactly one receipt',()=>{
  for(const elapsed of [2.29,2.30]){
    const {c,run,preview}=setup()
    try{
      const events=[]
      c.subscribe({actor},e=>events.push(e.type))
      run.test.force(10)
      assert.equal(c.start(preview().plan,c.nextStart(actor)).status,'started')
      run.advance(elapsed)
      run.interrupt(actor,'movement')
      if(elapsed<2.30){
        assert.equal(events.at(-1),'cancel')
        assert.equal(preview().units.length,2)
        assert.equal(c.start(preview().plan,c.nextStart(actor)).status,'started')
      }
      run.advance(2.40)
      assert.equal(events.filter(e=>e==='result').length,1)
      assert.equal(c.practice(actor,'electronics').points,2)
      const item=c.waiting(actor,id).id
      assert.equal(c.collect(actor,id,item).status,'committed')
      assert.equal(c.collect(actor,id,item).status,'refused')
    }finally{run.dispose()}
  }
})
