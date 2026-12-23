// The isolated bench used by check.mjs. It never ships in the game bundle.
import {createStore} from '../../../src/things/save-state/store.ts'
import {bin} from '../../../src/things/inventory-and-ownership/graph.ts'
import {itemId,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {runtimes} from '../../../src/things/crafting-system/thing.ts'
import {space} from '../../../src/things/held-props-and-grips/impact.ts'
import {registerCapture} from '../../../src/things/capture-harness/thing.ts'

const prefix='waterloo.thing.1.',faults=new Set(),writes=[]
const feet={x:-22.71,y:6.788,z:39.35},point={x:-23.51,y:7.888,z:39.35}
const open=itemId('crafting-fixture','input'),shut=itemId('crafting-fixture','shut'),output=itemId('crafting-fixture','output')
let ctx,services,held,setups=0
const backend={
  getItem:k=>localStorage.getItem(k),
  setItem(k,v){
    if(faults.has(k.slice(prefix.length)))throw Error('Denied fixture write')
    writes.push(k.slice(prefix.length))
    localStorage.setItem(k,v)
  }
}
const events=[],notices=[],mixes=[],walls=[]
let ms=0,fixture,off=[]
const run=()=>runtimes.get(ctx.city)
function clearWorld(){
  while(off.length)off.pop()()
  while(walls.length){
    const {bounds,wall}=walls.pop()
    for(const cell of bounds.grid.cells.values()){const i=cell.indexOf(wall);if(i>=0)cell.splice(i,1)}
  }
}
function barrier(kind){
  const {physics}=ctx
  const [bounds,...line]={
    wall:[physics.walls,[-23.1,38.6],[-23.1,40.1],.005,6.788,9.6],
    glass:[physics.walls,[-23.1,38.6],[-23.1,40.1],.005,6.788,9.6,false],
    door:[physics.closure??physics.outdoor,[-23.1,38.6],[-23.1,40.1],.02,6.788,8.9],
    slab:[physics.walls,[-23.1,39.35],[-23.1,39.35],.5,8.02,8.04],
    // The same leaf swung clear of the path.
    'open door':[physics.closure??physics.outdoor,[-23.6,40.1],[-22.4,40.1],.02,6.788,8.9]
  }[kind]
  walls.push({bounds,wall:bounds.line(...line)})
}
const large={...bin([2000,1500,1000],100000,10),separate:true}
function seed(o={}){
  clearWorld()
  const {inventory,save}=services,{service,test}=run()
  events.length=notices.length=mixes.length=0;ms=0
  const where={anchor:'crafting-fixture',...space(ctx)}
  const input=o.shut?shut:open
  const def=closure=>({kind:'crafting-store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:large},...(closure?{closure}:{})})
  inventory.register('crafting-fixture',1,{units:['input','output','shut'].map(name=>(
    {key:name,owner:'fixture',def:def(name==='shut'?'locked':undefined),place:{anchor:'crafting-stores',offsite:true}}))})
  fixture={sample:{open:true,power:true,permitted:true,tip:0},tips:o.tips??[],revision:0,
    station:{id:'crafting-fixture/bench',family:'wood-bench',place:{...where,level:where.level+(o.floor??0)},
      base:{...point,y:feet.y+(o.rise??0),x:o.reach?feet.x-o.reach:point.x},point,slots:1,
      tools:[{id:'gouge',capability:'carving',level:o.carving??1,powered:!!o.powered},{id:'handsaw',capability:'saw',level:1,maxLength:600}],
      input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},
      sample:(_,stroke)=>({...fixture.sample,tip:fixture.tips[stroke]??0})}}
  replace()
  off.push(service.registerActor('p0001',{read:()=>({feet,...space(ctx),ready:true})}))
  off.push(service.registerVessel({id:'crafting-fixture/pot',read:()=>({open:true,point}),mix:e=>mixes.push(e)}))
  off.push(service.subscribe({},e=>events.push({...e,at:ms,saved:save.snapshot('crafting-system').status})))
  // Take earlier pieces off the bench so only this case's stock can be used.
  const old=[...inventory.contents(open),...inventory.contents(output),...inventory.at(where.anchor)]
  if(old.length){
    const q={producer:'crafting-fixture',serial:inventory.serial('crafting-fixture'),actor:'player',minute:0,expected:{},
      changes:old.map(v=>({id:v.id,kind:'move',place:{anchor:'crafting-away',offsite:true}}))}
    for(const c of q.changes)if(inventory.get(c.id).owner!=='player')c.skip=true
    q.changes=q.changes.filter(c=>!c.skip)
    if(q.changes.length){
      const plan=inventory.preview(q)
      if(plan.status!=='valid'||inventory.commit({...q,expected:plan.expected}).status!=='committed')throw Error('clear '+plan.reason)
    }
  }
  if(o.points!==undefined)test.seed('player','wood',o.points)
  test.force(o.draw)
  for(const kind of o.barriers??[])barrier(kind)
  return (o.stock??['hardwood-blank']).map((row,i)=>{
    const {material=row,name='',size,mass,loose,owner='player'}=typeof row==='string'?{}:row
    const place=loose?{...where,xyz:[point.x+loose[0],point.y+loose[1],point.z],q:[0,0,0,1]}:{parent:input,slot:'main',position:'c'+(i+1)}
    const r=service.supply('player',(name||'stock')+'-'+inventory.serial('crafting-system'),material,owner,place,'fixture supplier',size,mass)
    if(r.status!=='committed')throw Error('stock '+r.reason)
    return r.id
  })
}
function replace(extra={}){
  Object.assign(fixture.station,extra)
  off.push(run().service.registerStations('crafting-fixture',++fixture.revision,[{...fixture.station}]))
}
const spoon=route=>key('wooden-spoon',route)
const controller={
  seed,barrier,replace,mixes,feet,point,ids:{input:open,output},
  get services(){return services},get crafting(){return run().service},
  select:route=>run().service.select('player',fixture.station.id,route&&spoon(route)),
  preview:(route,actor='player',pins)=>run().service.preview(actor,fixture.station.id,spoon(route),pins),
  start:(plan,serial)=>run().service.start(plan,serial),
  // Advance only the job clock, in 10 ms steps split at the requested time.
  to(t){while(ms<t){const d=Math.min(10,t-ms);ms+=d;run().advance(d/1000)}},
  contact(o){Object.assign(fixture.sample,o)},
  fault(name){
    if(name==='hold'){held={start:Promise.withResolvers(),end:Promise.withResolvers()};return held.start.promise}
    faults.add(name)
  },
  release(name){if(name==='hold')held.end.resolve();else faults.delete(name)},
  winner(){
    const w=services.resolver.current().interact
    return w&&{key:w.key,label:w.label,error:w.error,rank:w.rank}
  },
  stage:name=>services.activity.sync('walker',{physical:name}),
  read(id){const v=services.inventory.get(id);return v&&JSON.parse(JSON.stringify(v))},
  trace(){
    const {inventory,activity,save,resolver}=services
    return structuredClone({ms,events,mixes,notice:ctx.city.message,writes:[...writes],setups,
      practice:run().service.practice('player','wood'),rival:run().service.practice('p0001','wood'),
      products:inventory.byProvider('crafting-system').filter(v=>v.def.kind==='wooden-spoon').map(v=>run().service.product(v.id)),
      stock:inventory.byProvider('crafting-system').filter(v=>/^hardwood/.test(v.def.kind)).map(v=>v.id),
      action:activity.read().action?.subtype??null,audit:run().test.audit(),registered:resolver.registered,
      status:Object.fromEntries(['crafting-system','inventory-and-ownership'].map(k=>[k,save.snapshot(k).status])),
      bytes:localStorage.getItem(prefix+'crafting-system')})
  },
  retirements:id=>services.inventory.history(id).filter(e=>e.terms.changes.some(c=>c.id===id&&c.kind==='retire')).length,
}
window.controller=controller
export function overlay(entries){
  const save=entries.find(t=>t.id==='save-state'),crafting=entries.find(t=>t.id==='crafting-system')
  return [...entries.filter(t=>t!==save&&t!==crafting),
    {...save,createStore:list=>createStore(list,()=>backend)},
    {...crafting,async setup(c){
      setups++
      if(held&&!held.used){
        held.used=true;held.start.resolve()
        await held.end.promise
      }
      return crafting.setup(c)
    }},
    {id:'crafting-probe',requires:['crafting-system','inventory-and-ownership','interaction-arbitration','player-activity-state','save-state'],
      setup(c){
        ctx=c
        services={inventory:c.get('inventory-and-ownership'),resolver:c.get('interaction-arbitration'),
          activity:c.get('player-activity-state'),save:c.get('save-state')}
        c.onCleanup(clearWorld)
        c.onCleanup(registerCapture('crafting-system',{
          prepare:o=>({stock:seed(o??{})}),
          async ready(){c.signal.throwIfAborted();if(!run())throw Error('Missing crafting runtime')},
          target:()=>[point.x,point.y,point.z],
          observe:()=>JSON.parse(JSON.stringify({events,ms})),
          dispose:clearWorld
        }))
      }}]
}
