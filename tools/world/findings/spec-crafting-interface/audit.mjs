// Node 24 from the source root. No room mount, game save or renderer required.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {materials,products} from '../../../../src/things/crafting-system/catalogue.ts'
import {createCrafting} from '../../../../src/things/crafting-system/index.ts'
import {createInventory,itemId,key} from '../../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../../src/things/inventory-and-ownership/graph.ts'
import {rangeBeacon} from '../../../../src/things/electronics-bench/beacon.ts'
import {sites,catalogue} from '../../../../src/things/makerspace-equipment/sites.ts'

const groups=(rows,by)=>Object.fromEntries(Object.entries(Object.groupBy(rows,by)).map(([id,list])=>[id,list.length]))
const rows=sites.flatMap(catalogue),routes=products.flatMap(p=>p.routes)
console.log('Direct consumers',load().filter(item=>item.deps.includes('crafting-interface')).map(item=>item.id))
console.log('Base results, routes, materials',products.length,routes.length,materials.length)
console.log('Routes per family',groups(routes.flatMap(r=>r.families),family=>family))
const installed=[...products,rangeBeacon]
console.log('Including electronics registration',new Set(installed.map(p=>p.id)).size,installed.flatMap(p=>p.routes).length,
  installed.flatMap(p=>p.routes).filter(r=>r.families.includes('electronics-bench')).length)
console.log('Sites, unique equipment IDs',sites.length,new Set(rows.map(r=>r.id)).size,groups(rows,r=>r.city),groups(rows,r=>r.family))
for(const [file,names] of [
  ['3d-printing/filament',['clip']],
  ['electronics-bench/instruments',['case','light','switchcap']],
  ['makerspace-equipment/bench/sedra-l0',['part__spoon__workshop__l0']]
]){
  const b=readFileSync('public/assets/things/'+file+'.glb')
  const g=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))
  const primitives=names.flatMap(name=>g.meshes[g.nodes.find(n=>n.name===name).mesh].primitives)
  console.log(file,names,primitives.length,'primitives',primitives.reduce((n,p)=>n+g.accessors[p.indices].count/3,0),'triangles')
}

// Replay the identical lamp route against stock changes in an isolated service.
const actor='player',id='work',unit=itemId(id,id),place={anchor:id,city:'waterloo',room:'E5',level:1}
const route=key('bike-tail-light','solder')
function trial({x=1.5,y=.75,wall=false,owner=actor,power=true,gap=0,draw=10,interrupt=false,travel=false}={}){
  const inv=createInventory(undefined,()=>true)
  const bins={input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
  inv.register(id,1,{units:[{key:id,owner:'team',place:{anchor:id,offsite:true},
    def:{fixed:true,kind:'store',mass:48000,size:[1200,1350,750],bins}}]})
  const run=createCrafting({inventory:inv,minute:()=>720,seed:37,clear:(_,b)=>!wall||b.x===0})
  const c=run.service
  try{
    let room=place.room
    c.registerActor(actor,{read:()=>({...place,room,feet:{x:0,y:0,z:.8},ready:true})})
    c.registerStation({id,family:'electronics-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,equipment:unit,
      tools:[{id:'iron',capability:'soldering',level:1,powered:true}],sample:()=>({power,open:true,permitted:true,tip:gap}),
      input:{unit,slot:'input'},output:{unit,slot:'output'}})
    let state='hidden'
    c.registerKnowledge({read:(_,p)=>p==='bike-tail-light'?state:'hidden'})
    const list=()=>c.list(actor,id)
    assert.equal(list().length,0)
    state='seen'
    assert.deepEqual(list().map(v=>Object.keys(v).sort()),[['silhouette','status']])
    state='known'
    assert.equal(list().length,2)
    const preview=()=>c.preview(actor,id,route)
    assert.equal(preview().shortages.length,2)
    const battery=c.supply(actor,'cell','battery-pack',actor,{actor,slot:'pocket1'},'fixture')
    const led=c.supply(actor,'strip','led-strip',owner,{...place,xyz:[x,1.05+y,0],q:[0,0,0,1]},'fixture')
    for(const item of [battery,led])assert.equal(item.status,'committed',item.reason)
    const p=preview()
    if(!p.plan)return [p.reason,p.shortages.length]
    assert.deepEqual(p.units.map(u=>u.id),[led.id,battery.id])
    const events=[]
    run.test.force(draw)
    c.subscribe({actor},e=>events.push(e))
    const serial=c.nextStart(actor)
    if(travel){
      // Even at identical coordinates another room must refuse the open bill.
      room='E6'
      assert.equal(c.start(p.plan,serial).status,'refused')
      assert.equal(c.nextStart(actor),serial)
      room=place.room
    }
    const start=c.start(travel?preview().plan:p.plan,serial)
    assert.equal(start.status,'started',start.reason)
    run.advance(2.29)
    if(interrupt)c.cancel(start.job.id)
    run.advance(.11)
    const result=events.find(e=>e.type==='result')?.result
    if(travel){
      assert.equal(events.filter(e=>e.type==='result').length,1)
      room='E6'
      assert.equal(c.waiting(actor,id),undefined)
      const pickup=()=>c.collect(actor,id,result.item).status
      const away=pickup()
      room=place.room
      return [events[0].type,away,pickup(),pickup()]
    }
    return [events.map(e=>e.type).join(' '),result?.outcome,result?.waste,c.practice(actor,'electronics').points]
  }finally{run.dispose()}
}
for(const [args,expected] of [
  [{travel:true},['refusal','refused','committed','refused']],
  [{x:1.501},['stock',1]],[{y:.751},['stock',1]],[{wall:true},['stock',1]],
  [{owner:'team'},['authority',1]],[{power:false},['tools',0]],
  [{gap:.020},['made',160,2]],[{draw:9},['failed',60,1]],[{gap:.021},'miss finish'],[{interrupt:true},'cancel']
]){
  const result=trial(args)
  console.log(args,result)
  if(typeof expected==='string')assert.ok(result[0].endsWith(expected)&&result.at(-1)===0)
  else assert.deepEqual(result.slice(-expected.length),expected)
}
