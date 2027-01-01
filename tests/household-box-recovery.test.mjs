// Ivo finishes Thursday's errand wherever the box is left. These drive the
// game's own update on the real Lester Street map, walls and roads.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import {PerspectiveCamera,Scene} from 'three'
import {phys,plan} from './world.mjs'
import {Driving} from '../src/driving.ts'
import {Grid,nearLine} from '../src/geo.ts'
import {Bounds} from '../src/physics.ts'
import {lengths,roofs,widths} from '../src/road-contact.ts'
import {action,clock,collect,distance,path,start} from '../src/household.ts'
// Stand in for the models, but only where the neighbours load them. The map
// above has already imported the real modules.
const stubs={
  cold:"import {Group} from 'three'; export const loadCold=async()=>({scene:new Group()})",
  people:`import {Bone,Group} from 'three'
    const limbs=['Hips Spine Chest Head','Chest ArmL ForeL HandL','Chest ArmR ForeR HandR','Hips ThighL ShinL FootL','Hips ThighR ShinR FootR']
    export class Person{
      group=new Group();bones={}
      constructor(){
        for(const limb of limbs)limb.split(' ').reduce((up,name)=>{
          const bone=this.bones[name]??=new Bone()
          if(!bone.parent){up.add(bone);bone.position.y=.25}
          return bone
        },this.group)
      }
      owner(){return this}
      pose(q){this.group.position.set(q.x,q.y,q.z)}
    }`
}
const hook=registerHooks({
  resolve(name,context,next){
    const found=next(name,context),stub=/\/(cold|people)\.ts$/.exec(found.url)?.[1]
    return stub&&context.parentURL?.endsWith('/src/neighbours.ts')?{...found,url:found.url+'?stub='+stub}:found
  },
  load(url,context,next){
    const stub=url.split('?stub=')[1]
    return stub?{shortCircuit:true,format:'module',source:stubs[stub]}:next(url,context)
  }
})
const {neighbours}=await import('../src/neighbours.ts').finally(()=>hook.deregister())
const {createResidents}=await import('../src/things/resident-model/index.ts')
const {householdLink}=await import('../src/things/resident-model/live.ts')
const town=JSON.parse(readFileSync(new URL('../public/assets/population.json',import.meta.url)))
const key='waterloo.households.v1',dt=1/30
const local={year:2026,month:12,day:17,dayOfWeek:4,minute:1022},later={...local,minute:1040}
const inRoad=q=>!!plan.roads.at(q.x,q.z)?.some(l=>l.type==='road'&&!l.sky&&nearLine(q.x,q.z,l.p,l.w/2))
const inHouse=q=>!!plan.at(q.x,q.z)

async function open(t,save){
  const old=['window','localStorage'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])
  t.after(()=>{
    for(const [k,d] of old)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k]
    phys.parcels.grid.cells.clear()
  })
  const rows=new Map(save?[[key,JSON.stringify(save)]]:[])
  Object.defineProperty(globalThis,'localStorage',{configurable:true,
    value:{getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)}})
  globalThis.window=new EventTarget()
  const people=['p0001','p0002','p0003','p0004'].map(id=>({id,name:id,shift:null}))
  const city={state:{data:{cash:12}},allows:()=>true,close(){},notify(){},drive:{},crowd:{encounters:{}},
    panel:{dataset:{},querySelector:()=>({}),contains:()=>true}}
  const view={sees:false},camera=new PerspectiveCamera(55,1.6,.1,500),p={x:0,y:0,z:0,elapsed:1,grounded:true,heading:0}
  const homes=await neighbours(new Scene(),phys,p,{visible:()=>view.sees},{},{visible:[]},local,{camera},city,
    {people,households:[{id:'h0001',incomeBand:1}]})
  const {s}=homes
  function look(at){
    Object.assign(p,{x:at.x+6,z:at.z,y:plan.floor(at.x+6,at.z)})
    camera.position.set(at.x+12,p.y+4,at.z);camera.lookAt(at.x,p.y,at.z)
    camera.updateMatrixWorld();view.sees=true
  }
  // The player picks the box up, is hit at this spot, and walks off.
  function drop(x,z,from={x,z}){
    clock(s,local)
    assert.ok(action(s,'accept',s.revision)&&action(s,'pickup',s.revision))
    Object.assign(p,from);homes.loseGrip(x,z,0)
    Object.assign(p,{x:0,z:0});view.sees=false
  }
  function run(seconds=400){
    const trip={seconds:0,faults:new Set(),returned:false,lift:undefined}
    for(;trip.seconds<seconds&&s.phase!=='delivered';trip.seconds+=dt){
      const was={...s.ivo},phase=s.phase,box=s.ground&&{...s.ground}
      p.elapsed+=dt
      homes.update(later,dt,false)
      if(phase==='retry'&&s.phase==='retry'&&box&&distance(s.ground,box)>.01)trip.returned=true
      if(phase==='retry'&&s.phase==='primary')trip.lift={ivo:was,box}
      if(distance(was,s.ivo)>1.42*dt+1e-6)trip.faults.add('jumped')
      if(inRoad(s.ivo))trip.faults.add('stood in the road')
      const y=plan.floor(s.ivo.x,s.ivo.z)
      if(inHouse(s.ivo)||phys.walls.blocked(s.ivo.x,y+.15,s.ivo.z,.25,1.6))trip.faults.add('inside a wall')
    }
    return trip
  }
  function finished(){
    assert.equal(s.phase,'delivered')
    assert.equal(s.inventory.books,'porch')
    assert.equal(s.owner.books,'h0001')
    assert.deepEqual([s.receipt.helper,s.handler],['p0001','p0001'])
    assert.equal(s.money.player,1200)
    assert.equal(s.money.h0001,5000)
  }
  return {homes,s,p,drop,run,look,finished}
}

// Spots a player can stand in, spread evenly along and across the walk.
function places(near,far,count){
  const found=[]
  for(let k=0;found.length<count&&k<count*8;k++){
    const i=k%6,u=(k*.618034)%1,o=(near+(far-near)*((k*.414214)%1))*(k%4<2?1:-1),a=path[i],b=path[i+1],l=distance(a,b)
    const q={x:a.x+(b.x-a.x)*u-(b.z-a.z)/l*o,z:a.z+(b.z-a.z)*u+(b.x-a.x)/l*o}
    if(distance(q,path[6])>.94&&!inHouse(q)&&!inRoad(q)&&!phys.blocked(q.x,plan.floor(q.x,q.z)+.1,q.z,.32,1.6))found.push(q)
  }
  return found
}
function fetched(h,trip){
  h.finished()
  assert.equal(trip.returned,false)
  assert.deepEqual([...trip.faults],[])
  const {ivo,box}=trip.lift,gap=distance(ivo,box)
  assert.ok(gap>=.74&&gap<=.94,'lifted from '+gap+' m')
  for(let i=1;i<8;i++){
    const x=ivo.x+(box.x-ivo.x)*i/8,z=ivo.z+(box.z-ivo.z)*i/8
    assert.equal(phys.walls.blocked(x,plan.floor(x,z)+.4,z,.02,.5),false,'lifted through a wall')
  }
}
for(const [near,far,count] of [[0,.9,24],[.9,2,48],[2,4,48],[4,9,24]])
test(`Ivo fetches every box dropped ${near} to ${far} m off his route`,async t=>{
  const boxes=places(near,far,count)
  assert.equal(boxes.length,count)
  const failed=[]
  for(const box of boxes){
    const h=await open(t)
    h.drop(box.x,box.z)
    try{fetched(h,h.run())}catch(error){failed.push([box,h.s.phase,error.message.split('\n')[0]])}
  }
  assert.deepEqual(failed,[])
})

test('Ivo steps back from a box dropped against him, then lifts it',async t=>{
  for(const [x,z] of [[.3,.4],[.73,0],[-.26,-.682],[-.25,-.45],[0,-.73],[0,0]]){
    const h=await open(t)
    h.drop(path[6].x+x,path[6].z+z)
    fetched(h,h.run())
  }
})

test('Ivo walks round a tree and a house to reach a box',async t=>{
  for(const [x,z] of [[436.3,-737.9],[435.1,-740.7],[447,-727],[470,-728]]){
    const h=await open(t)
    h.drop(x,z)
    fetched(h,h.run())
  }
})

test('a save in which Ivo is already stuck recovers',async t=>{
  for(const [name,ivo,target,box] of [
    ['against the box',{x:431.487,z:-730.813},0,{x:432.05,z:-731.27}],
    ['behind the tree',{x:438.21,z:-733.47},0,{x:436.3,z:-737.9}],
    ['at a house wall',{x:444.28,z:-734.08},0,{x:441.2,z:-739.6}],
    ['on his porch',{...path[6]},5,{x:path[6].x+.33,z:path[6].z-.6}],
    ['just clear of the collider',{...path[6]},5,{x:path[6].x+.73,z:path[6].z}]
  ]){
    const s=start(local)
    clock(s,local);action(s,'accept',s.revision)
    s.position=s.ground=box;clock(s,later)
    Object.assign(s,{ivo,target})
    const h=await open(t,s)
    assert.deepEqual(h.s.ivo,ivo,name)
    fetched(h,h.run())
  }
})

test('a save with Ivo inside a house puts him back on the pavement',async t=>{
  for(const carrying of [false,true]){
    const s=start(local)
    clock(s,local);action(s,'accept',s.revision)
    s.position=s.ground={x:447,z:-727};clock(s,later)
    s.ivo={x:455,z:-715};s.target=carrying?2:0
    if(carrying)Object.assign(s,{phase:'primary',next:2,ground:null,position:{...s.ivo},inventory:{books:'p0001'}})
    const h=await open(t,s)
    h.run();h.finished()
  }
})

test('a box in the road or across it goes back to Nora’s out of sight, and Ivo never goes after it',async t=>{
  for(const [x,z] of [[439,-703],[427,-712]]){
    const h=await open(t)
    h.drop(x,z)
    h.look({x,z})
    const before=h.run(200)
    assert.equal(h.s.phase,'retry')
    assert.deepEqual(h.s.ground,{x,z})
    assert.deepEqual([...before.faults],[])
    h.look(path[0])
    h.run(5)
    assert.deepEqual(h.s.ground,{x,z},'it must not appear beside Nora while the player watches')
    Object.assign(h.p,{x:0,z:0})
    const trip=h.run()
    h.finished()
    assert.equal(trip.returned,true)
    assert.ok(distance(trip.lift.box,path[0])<2)
    assert.deepEqual([...trip.faults],[])
  }
})

test('a player who never looks away cannot hold up the errand for good',async t=>{
  const h=await open(t)
  h.drop(439,-703);h.look({x:439,z:-703})
  h.run(600);h.finished()
})

test('a box left far away, or while Lester Street is not loaded, still gets delivered',async t=>{
  const away=await open(t)
  away.drop(70,60)
  away.run();away.finished()
  const known=plan.terrain.known
  t.after(()=>{plan.terrain.known=known})
  plan.terrain.known=()=>false
  const h=await open(t)
  h.drop(447,-727)
  const trip=h.run()
  h.finished()
  assert.deepEqual([...trip.faults],[])
  assert.ok(trip.seconds<240,'he waited '+Math.round(trip.seconds)+' s')
})

test('Ivo lifts a box Nora has kept, from either spot by her door',async t=>{
  for(const [x,z] of [[.55,-1.02],[.42,.8]]){
    const h=await open(t)
    h.drop(path[0].x+x,path[0].z+z)
    const trip=h.run()
    fetched(h,trip)
    // Leave room for Nora, who stands on the doorstep.
    assert.ok(distance(trip.lift.ivo,path[0])>.7)
  }
})

test('a box knocked out of the player’s hands at a wall lands on the player’s side',async t=>{
  // Walk up to the house beside the porch until its wall stops the player.
  let p={x:440.6,z:-740}
  for(let i=0;i<80;i++){const [x,z]=phys.move(p.x,p.z,plan.floor(p.x,p.z),.05,0);p={x,z}}
  const h=await open(t)
  h.drop(p.x+.35,p.z,p)
  const box={...h.s.ground}
  assert.equal(inHouse(box),false)
  assert.equal(phys.walls.blocked(box.x,plan.floor(box.x,box.z)+.1,box.z,.2,.35),false)
  fetched(h,h.run())
})

test('a dropped box stays in view beside the player, however far it is from Nora’s',async t=>{
  const h=await open(t)
  h.drop(436,-760)
  h.look({x:436,z:-760})
  h.homes.update({...local,minute:1030},dt,false)
  assert.equal(h.s.phase,'retry')
  assert.equal(h.homes.books.visible,true)
})

test('the residents’ records and the porch label credit Ivo, whether he found the box or it came back',async t=>{
  for(const [x,z,returned] of [[447,-727,false],[439,-703,true]]){
    const h=await open(t)
    clock(h.s,local)
    const residents=createResidents(1023,town,undefined,undefined,h.s)
    h.homes.guard.resident=householdLink(residents,h.s)
    assert.ok(action(h.s,'accept',h.s.revision));h.homes.guard.resident()
    assert.ok(action(h.s,'pickup',h.s.revision));h.homes.guard.resident()
    h.homes.loseGrip(x,z,0);h.homes.guard.resident()
    assert.equal(h.run().returned,returned)
    h.finished()
    const notes=residents.recall('p0003',{kind:'books'}).map(n=>n.outcome)
    assert.deepEqual([...notes].sort(),['agreed','agreed','carrying','delivered','expired','primary'])
    const held=residents.fact('p0003','household','books','commitment')
    assert.deepEqual([held.phase,held.holder,held.helper],['delivered','porch','p0001'])
    Object.assign(h.p,{x:path[6].x+1,z:path[6].z,y:plan.floor(path[6].x+1,path[6].z)})
    h.look({x:path[6].x-5,z:path[6].z})
    assert.equal(h.homes.offer()[1],'Books delivered by Ivo')
  }
})

// A search for a way round starts by collecting the walls in a wide circle.
// Count those circles, not milliseconds, so a busy computer cannot fail these.
function searches(t){
  const found=[],{grid}=phys.walls,{around}=grid
  t.mock.method(grid,'around',function(x,z,r){
    if(r>=15)found.push(r)
    return around.call(this,x,z,r)
  })
  return found
}
// Saves made before Ivo kept off the road can have him on the far side of it.
function across(box,carrying=false){
  const s=start(local)
  clock(s,local);action(s,'accept',s.revision)
  s.position=s.ground={...box};clock(s,later)
  s.ivo={x:426.1,z:-712};s.target=carrying?3:0
  if(carrying)Object.assign(s,{phase:'primary',next:3,ground:null,position:{...s.ivo},inventory:{books:'p0001'}})
  return s
}

test('a box left streets away never sets off a search of all the ground between',async t=>{
  const found=searches(t)
  for(const [x,z] of [[364,-513],[422,-380],[230,-1060]]){
    const h=await open(t)
    h.drop(x,z)
    const trip=h.run()
    h.finished()
    assert.equal(trip.returned,true)
    assert.ok(Math.max(0,...found)<=45,'searched '+Math.round(Math.max(...found))+' m around')
  }
})

test('Ivo does not repeat a failed search every frame',async t=>{
  const found=searches(t)
  for(const [box,carrying] of [[{x:427,z:-712},true],[{x:439,z:-703},false]]){
    const h=await open(t,across(box,carrying))
    found.length=0
    const trip=h.run()
    h.finished()
    assert.ok(found.length,'he has to look for a way')
    assert.ok(found.length<trip.seconds,found.length+' searches in '+Math.round(trip.seconds)+' s')
  }
})

test('a failed search does not hold up a box moved within reach, or the next errand',async t=>{
  const found=searches(t),box={x:439,z:-703}
  const h=await open(t,across(box)),{s}=h
  h.run(1)
  assert.deepEqual(s.ivo,{x:426.1,z:-712},'the road is in the way')
  s.position=s.ground={x:427,z:-709}
  h.run(.1)
  assert.ok(distance(s.ivo,s.ground)<3.1,'he sets off at once')
  const again=await open(t,across(box,true))
  again.run(1)
  again.s.phase='delivered'
  again.homes.update(later,dt,false)
  found.length=0;again.s.phase='primary'
  again.homes.update(later,dt,false)
  assert.ok(found.length,'the next errand starts with a fresh look')
})

test('a car parked on his walk does not trap Ivo',async t=>{
  // The player's own cars and the town's are kept in different layers.
  const was=phys.vehicles,drive=new Driving(new Grid(52),phys),half=widths[0],len=lengths[0],top=roofs[0]
  let car
  t.after(()=>{phys.vehicles=was;if(car?.parking.walls.length)drive.unstore(car)})
  for(const own of [true,false])for(const at of [0,1,2,3,4])for(const [x,z] of [[path[2].x+.4,path[2].z+1.5],[path[0].x+.55,path[0].z-1.02]]){
    phys.vehicles=new Bounds()
    const h=await open(t),spot=at?path[at]:collect,y=plan.floor(spot.x,spot.z)
    h.drop(x,z)
    car={...spot,y,a:0,body:0,coat:0,parking:{key:'t',half,len,top,walls:[]}}
    if(own)drive.store(car)
    else phys.vehicles.box(car.x,car.z,2*half,2*len,0,y-.2,top+.2)
    for(let i=0;i<(at?900:300)&&h.s.phase!=='delivered';i++){
      h.run(1)
      const {ivo}=h.s
      assert.ok(Math.abs(ivo.x-car.x)>half||Math.abs(ivo.z-car.z)>len,`inside ${own?'the player\'s':'a'} car at point ${at}`)
    }
    // Nobody can lift the box from under a car. He waits until it has gone.
    if(own)drive.unstore(car)
    phys.vehicles=new Bounds()
    for(let i=0;i<400&&h.s.phase!=='delivered';i++)h.run(1)
    h.finished()
  }
})
