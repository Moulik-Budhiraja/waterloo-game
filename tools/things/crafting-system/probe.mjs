// The isolated bench used by check.mjs. It never ships in the game bundle.
import {BoxGeometry,CylinderGeometry,Group,Mesh,MeshStandardMaterial} from 'three'
import {createStore} from '../../../src/things/save-state/store.ts'
import {bin} from '../../../src/things/inventory-and-ownership/graph.ts'
import {itemId,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {runtimes} from '../../../src/things/crafting-system/thing.ts'
import {space} from '../../../src/things/held-props-and-grips/impact.ts'
import {PhysicsService} from '../../../src/things/physics-and-ragdoll/service.ts'
import {account} from '../../../src/things/economy/thing.ts'
import * as audits from './catalogue.mjs'
import {registerCapture} from '../../../src/things/capture-harness/thing.ts'

const prefix='waterloo.thing.1.',faults=new Set(),writes=[]
const feet={x:-22.71,y:6.788,z:39.35},point={x:-23.51,y:7.888,z:39.35}
const open=itemId('crafting-fixture','input'),shut=itemId('crafting-fixture','shut'),output=itemId('crafting-fixture','output'),single=itemId('crafting-fixture','single')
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
const large=(count=10)=>({...bin([2000,1500,1000],100000,count),separate:true})
// Puts the station back. A reload needs only this, because its stores and stock are saved.
function install(o){
  clearWorld()
  const {inventory,save}=services,{service}=run()
  events.length=notices.length=mixes.length=0;ms=0
  const where={anchor:'crafting-fixture',...space(ctx)},q=ctx.player,spot=o.here?{x:q.x-.8,y:q.y+1.1,z:q.z}:point
  const input=o.shut?shut:open
  const def=name=>({kind:'crafting-store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:large({input:16,single:1}[name])},...(name==='shut'?{closure:'locked'}:{})})
  inventory.register('crafting-fixture',1,{units:['input','output','shut','single'].map(name=>(
    {key:name,owner:'fixture',def:def(name),place:{anchor:'crafting-stores',offsite:true}}))})
  fixture={sample:{open:true,power:true,permitted:true,tip:0},tips:o.tips??[],revision:0,
    station:{id:'crafting-fixture/bench',family:o.family??'wood-bench',place:{...where,level:where.level+(o.floor??0)},
      base:{...spot,y:spot.y-1.1+(o.rise??0),x:o.reach?feet.x-o.reach:spot.x},point:spot,slots:1,
      ...(o.rental?{rental:{owner:'crafting-fixture',cents:o.rental}}:{}),...(o.bay?{bay:o.bay}:{}),
      tools:o.tools??[{id:'gouge',capability:'carving',level:o.carving??1,powered:!!o.powered},{id:'handsaw',capability:'saw',level:1,maxLength:600}],
      input:{unit:input,slot:'main'},output:{unit:o.single?single:output,slot:'main'},
      sample:(_,stroke)=>({...fixture.sample,tip:fixture.tips[stroke]??0})}}
  replace()
  off.push(service.registerActor('p0001',{read:()=>({feet,...space(ctx),ready:true})}))
  off.push(service.registerVessel({id:'crafting-fixture/pot',read:()=>({open:true,point}),mix:e=>mixes.push(e)}))
  off.push(service.subscribe({},e=>events.push({...e,at:ms,saved:save.snapshot('crafting-system').status})))
  return where
}
function seed(o={}){
  const where=install(o),{inventory}=services,{service,test}=run(),input=o.shut?shut:open
  // Take earlier pieces off the bench so only this case's stock can be used.
  const old=[...inventory.contents(open),...inventory.contents(output),...inventory.contents(single),...inventory.at(where.anchor)]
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
  if(o.points!==undefined)test.seed('player',o.discipline??'wood',o.points)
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
const spoon=route=>route.startsWith('[')?route:key('wooden-spoon',route)

// An empty plate at the player's height for the vehicle bay, with the ordinary car and driving owners on it.
let plate
function flat(){
  ground()
  const {physics,city}=ctx,live=physics.bodies,room=physics.current,service=new PhysicsService(()=>[])
  service.connectCars(ctx)
  const floor=service.registerBody({id:'plate',owner:'crafting-fixture',mode:'static',position:[feet.x,feet.y-.05,feet.z],parts:[{id:'plate',shape:{kind:'box',half:[40,.05,40]}}]})
  if(!floor.ok)throw Error(floor.reason)
  physics.bodies=service
  plate={service,live,room,city}
}
function ground(){
  if(!plate)return
  if(ctx.physics.bodies===plate.service)ctx.physics.bodies=plate.live
  plate.service.dispose();plate=undefined
}
// The kart has no model of its own yet. These plain orange blocks only show where the solved body is.
const karts=new Map()
function draw(){
  const {garage}=run()
  for(const v of services.inventory.at('built-vehicles')){
    const at=garage.pose(v.id)
    if(!at)continue
    let shape=karts.get(v.id)
    if(!shape){
      const paint=new MeshStandardMaterial({color:0xe07020}),dark=new MeshStandardMaterial({color:0x202020})
      const box=(x,y,z,w,h,d,m)=>{const b=new Mesh(new BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b}
      shape=new Group();shape.matrixAutoUpdate=false
      shape.add(box(0,.2,0,.6,.08,1.5,paint),box(0,.32,-.62,.7,.14,.2,paint),box(0,.45,.42,.42,.42,.08,dark),box(0,.28,.2,.42,.08,.42,dark),box(0,.55,-.25,.3,.03,.03,dark))
      for(const [x,z] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
        const wheel=new Mesh(new CylinderGeometry(.14,.14,.13,20),dark)
        wheel.rotation.z=Math.PI/2;wheel.position.set(x*.43,.14,z*.544);shape.add(wheel)
      }
      ctx.scene.add(shape);karts.set(v.id,shape)
    }
    shape.matrix.fromArray(at.matrix);shape.matrixWorldNeedsUpdate=true
  }
}
const cents=(who,kind='cash',name='purse')=>account(who,kind,name)
const controller={
  // The whole catalogue, in worlds of its own beside the running game.
  audit:(name,letter)=>audits[name](letter&&(p=>p.id[0]===letter)),
  // Cached result reads, timed the way the measured baseline did it.
  lookups(){
    const {result,near}=run().service,keys=[...audits.ids()],rows=[]
    for(let b=0;b<6;b++){
      let hits=0
      const t=performance.now()
      for(let j=0;j<100000;j++){const id=keys[j%300];hits+=Number(result(id).id===id)}
      rows.push([performance.now()-t,hits])
    }
    return {keys:keys.length,warm:rows[0],rows:rows.slice(1),near:near(ctx.player).length}
  },
  visits:()=>run().test.audit().visits,
  listen(){const off=run().service.subscribe({},()=>{});return off},
  // The same frame twice, with every nearby object at full detail and then as the game would choose.
  detail(){
    const {courtDetail,walk}=window,gl=walk.renderer.getContext(),{drawingBufferWidth:w,drawingBufferHeight:h}=gl
    const read=full=>{
      courtDetail.full=full;walk.render()
      const pixels=new Uint8Array(w*h*4)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return pixels
    }
    const before=courtDetail.full
    read(true)
    const a=read(true),b=read(false)
    courtDetail.full=before
    let max=0,lit=0
    for(let i=0;i<a.length;i++)if(i%4<3){max=Math.max(max,Math.abs(a[i]-b[i]));lit+=a[i]>8}
    return {w,h,max,lit}
  },
  install:o=>{install(o)},flat,ground,draw,cents,
  // Advance the vehicle side by itself, as the game's frame would.
  drive(seconds,input={}){
    const {drive,cam}=ctx.city,{cars}=ctx.physics.bodies,p=ctx.player
    for(let i=0;i<Math.round(seconds*60);i++){
      if(drive.car)drive.step(1/60,p,{forward:0,right:0,jump:false,run:false,...input},cam,[])
      cars.prepare(1/60);ctx.physics.bodies.advance(1/60);cars.finish(1/60)
      run().garage.update(space(ctx))
    }
    draw()
    return drive.speed
  },
  kart(){
    const [v]=services.inventory.at('built-vehicles')
    if(!v)return
    const at=run().garage?.pose(v.id),car=run().garage.car(v.id),{cars}=ctx.physics.bodies
    return structuredClone({id:v.id,mass:v.gross,owner:v.owner,holder:v.holder??null,parts:services.inventory.contents(v.id).map(v=>v.id).sort(),place:v.place,pose:at&&{...at,handle:undefined},
      wheels:car?cars.wheels(car).map(w=>w.load):[],product:run().service.product(v.id)})
  },
  enter(){
    const [v]=services.inventory.at('built-vehicles'),car=run().garage.car(v.id),p=ctx.player,room=ctx.physics.current
    p.teleport(car.x+1,car.y,car.z,car.a)
    // The plate stands in for the bay floor, so the library's furniture is not consulted.
    const {phys}=ctx.city.drive,solid=phys.blocked
    phys.blocked=()=>false
    try{return ctx.city.drive.enter(car,p,ctx.city.cam)}finally{phys.blocked=solid}
  },
  leave:()=>ctx.city.drive.park(ctx.player,ctx.city.cam,true),
  block(position,half){
    const b=ctx.physics.bodies.registerBody({id:'crafting-block',owner:'crafting-fixture',mode:'static',position,parts:[{id:'block',shape:{kind:'box',half}}]})
    if(!b.ok)throw Error(b.reason)
    return structuredClone(ctx.physics.bodies.read(b.handle).position)
  },
  money:()=>({cash:services.economy.balance(cents('player')),rival:services.economy.balance(cents('p0001')),held:services.economy.balance(cents('crafting-fixture','escrow','station-deposits'))}),
  // Moves money between two people as the payer.
  pay(from,to,amount,serial,delivery){
    const {economy}=services,row=who=>economy.wallet(who).find?.(p=>p.id===cents(who))
    const r=economy.transfer({producer:'crafting-fixture-pay',serial,actor:from,reason:'fixture payment',place:'LIB',instant:delivery?delivery.minute*60000:0,...(delivery?{delivery}:{}),
      legs:[{id:cents(from),cents:-amount,revision:row(from).revision},{id:cents(to),cents:amount,revision:row(to).revision}]})
    return r.status
  },
  fund:(who,amount)=>services.economy.open({producer:'crafting-fixture-open/'+who,serial:1,actor:'world',reason:'fixture',place:'LIB',instant:0,id:cents(who),cents:amount}).status,
  shift(id,place,actor='player'){
    const {inventory}=services,q={producer:'crafting-fixture',serial:inventory.serial('crafting-fixture'),actor,minute:0,expected:{},changes:[{id,kind:'move',place}]}
    return inventory.commit({...q,expected:inventory.preview(q).expected}).status
  },
  supply(name,material,place){return run().service.supply('player',name,material,'player',place,'fixture supplier')},
  contents:id=>services.inventory.contents(id).map(v=>v.id),
  force:n=>run().test.force(n),
  reports:()=>{const {reports,incidents}=ctx.city.state.data;return JSON.parse(JSON.stringify({reports,incidents:incidents??[]}))},
  walkOff(metres){const p=ctx.player;p.teleport(p.x+metres,p.y,p.z,p.a??0)},
  // The nearest level patch to the west that the ordinary placement check accepts.
  patch(){
    const p=ctx.player,product=run().service.result('go-kart')
    for(let x=4;x<14;x+=.5)for(let z=-8;z<=8;z+=.5){
      const at=dz=>({x:p.x-x,y:ctx.physics.height(p.x-x,p.z+z),z:p.z+z+dz}),bay={position:at(0),yaw:0,exit:at(1)}
      if(!run().garage.placement.check(bay,product,p))return bay
    }
  },
  beside(){const c=run().garage.car(services.inventory.at('built-vehicles')[0].id),p=ctx.player;p.teleport(c.x+1.1,c.y,c.z,Math.PI/2);return [p.x,p.y,p.z]},
  seated:()=>!!ctx.city.drive.car,
  machines:()=>structuredClone(run().service.machines()),
  points:(discipline,actor='player')=>run().service.practice(actor,discipline).points,
  seed,barrier,replace,mixes,feet,point,ids:{input:open,output,single},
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
    {id:'crafting-probe',requires:['crafting-system','inventory-and-ownership','interaction-arbitration','player-activity-state','save-state','economy','physics-and-ragdoll'],
      setup(c){
        ctx=c
        services={inventory:c.get('inventory-and-ownership'),resolver:c.get('interaction-arbitration'),
          activity:c.get('player-activity-state'),save:c.get('save-state'),economy:c.get('economy')}
        c.onCleanup(ground)
        c.onCleanup(()=>{for(const shape of karts.values())shape.removeFromParent();karts.clear()})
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
