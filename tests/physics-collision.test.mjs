import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BufferGeometry,Float32BufferAttribute,Matrix3,Matrix4,Quaternion,Vector3 as V} from 'three'
import {Driving} from '../src/driving.ts'
import {Bounds} from '../src/physics.ts'
import {Grid} from '../src/geo.ts'
import {exterior} from '../src/things/audio-system/panes.ts'
import {Faces} from '../src/things/ground-surfaces/faces.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {angular,Body,currentBounds,spinFromMomentum,turn} from '../src/things/physics-and-ragdoll/body.ts'
import {anatomicalJoint,bounded} from '../src/things/physics-and-ragdoll/articulation.ts'
import {at,manifold,pair,separation,world} from '../src/things/physics-and-ragdoll/collision.ts'
import {rotateTensor,solid} from '../src/things/physics-and-ragdoll/shapes.ts'
import {constraints,k,solve,solveRows,transfer} from '../src/things/physics-and-ragdoll/impulses.ts'
import {nearbySupports,pavement,Road} from '../src/things/physics-and-ragdoll/road.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {Space} from '../src/things/physics-and-ragdoll/space.ts'
import {TyreScratch,centre,chassis,suspension,tyreForces} from '../src/things/physics-and-ragdoll/wheels.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'
import {doorwayBounds} from '../src/things/door-handling/hinge.ts'

const bounds=(a,b)=>new Box3(new V(...a),new V(...b))
const ids=bodies=>bodies.map(b=>b.handle.id)
function scene(){
  const surfaces={tiles:new Map(),revision:1}
  return {physics:{},plan:{blocks:new Grid(),floor:()=>0},ground:{surfaces,finished:()=>0},rooms:{live:new Map()},sound:{}}
}
function sheet(faces,rows){
  return {buckets:new Map(rows.map(([k,ids])=>[k,Uint32Array.from(ids)])),reads:0,
    face(id){this.reads++;return faces[id]}}
}
const triangle=(y,code=5)=>({v:[[0,y,0],[0,y,2],[2,y,0]],part:{id:'road',code}})
const region=bounds([.1,-1,.1],[1.9,1,1.9])

test('wheels share a terrain normal only within a published sheet and sample decks at every hub',()=>{
  const ctx=scene(),surfaces=ctx.ground.surfaces
  const surface=slope=>{
    const face=triangle(0),tile=sheet([face],[[0,[0]]])
    face.v[1][1]=2*slope
    tile.locate=(_,x,z)=>({id:0,y:z*face.v[1][1]/2,part:face.part})
    return {tile,face}
  }
  const {tile,face}=surface(1)
  surfaces.tiles.set('0_0',tile)
  ctx.plan.floor=(x,z)=>surfaces.tiles.get('0_0').locate(0,x,z).y
  const first=pavement(ctx,.1,.2)
  first.normal.set(1,0,0)
  const second=pavement(ctx,.3,.4)
  assert.equal(tile.reads,1)
  assert.deepEqual(second.normal,new V(0,1,-1).normalize())
  assert.deepEqual(second.point,new V(.3,.4,.4))
  assert.equal(second.world,'terrain/0_0/0')
  face.v[1][1]=-2
  surfaces.revision++
  assert.equal(pavement(ctx,.3,.4).normal.distanceTo(new V(0,1,1).normalize()),0)
  const replacement=surface(0)
  surfaces.tiles.set('0_0',replacement.tile)
  assert.deepEqual(pavement(ctx,.3,.4).normal,new V(0,1,0))
  delete surfaces.revision
  replacement.face.v[1][1]=2
  assert.deepEqual(pavement(ctx,.3,.4).normal,new V(0,1,-1).normalize())
  replacement.face.v[1][1]=-2
  assert.equal(pavement(ctx,.3,.4).normal.distanceTo(new V(0,1,1).normalize()),0)
  ctx.plan.floor=()=>1.5
  const deck=pavement(ctx,.3,.4)
  assert.equal(deck.part,'floor')
  assert.equal(deck.point.y,1.5)
})

test('axles, floor heights and sweeps agree across signed tile boundaries and replacements',()=>{
  const ctx=scene(),index=ctx.ground.surfaces=new Surfaces()
  const world=liveWorld(ctx)
  ctx.plan.floor=ctx.ground.finished=(x,z)=>index.height(x,z)??0
  function put(i,j,y){
    const x=i*256,z=j*256,g=new BufferGeometry(),s=new Faces(g)
    g.setAttribute('position',new Float32BufferAttribute([x,y,z,x,y,z+2,x+2,y,z],3))
    g.setIndex([0,1,2])
    s.add(128*i+256*128*j,0,{id:'road',code:5,ring:[]})
    s.seal()
    index.tiles.set(i+'_'+j,s)
  }
  function check(i,j,y){
    const x=i*256,z=j*256,name='terrain/'+i+'_'+j+'/0'
    assert.equal(index.height(x,z),y)
    const tyre=pavement(ctx,x+.25,z+.25)
    assert.equal(tyre.point.y,y)
    assert.equal(tyre.world,name)
    assert.deepEqual(ids(world(bounds([x+.1,y-.1,z+.1],[x+1.9,y+.1,z+1.9]))),[name])
  }
  // Opposite ends and out-of-range coordinates must not alias each other.
  const tiles=[[-8,-8,1],[7,7,2],[0,0,3],[-1,0,4],[8,-8,5],[-9,7,6],[0,16,7]]
  for(const row of tiles)put(...row)
  for(let pass=0;pass<2;pass++)for(const row of tiles)check(...row)
  index.tiles.delete('-1_0')
  assert.equal(index.height(-256,.25),undefined)
  assert.equal(pavement(ctx,-255.75,.25).part,'floor')
  put(-1,0,8)
  check(-1,0,8)
})

test('terrain bounds and oriented planes keep the same ordered faces as testing every vertex',()=>{
  const ctx=scene(),world=liveWorld(ctx)
  let seed=76543
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32)
  const faces=[triangle(0),triangle(.5+1e-10),triangle(.5),triangle(-.5)]
  for(let k=0;k<48;k++)faces.push({part:{id:'cut',code:7},
    v:Array.from({length:3},()=>[3*random(),random()*2-1,random()*2])})
  const list=faces.map((_,i)=>i).reverse()
  // A curb can be listed in several cells and the next tile can reuse its ID.
  const right=sheet(faces,[[0,list],[1,[0,1]]]),left=sheet([triangle(0)],[[-1,[0]]])
  ctx.ground.surfaces.tiles.set('0_0',right).set('-1_0',left)
  const box=bounds([-.01,-1,0],[3,1,1.99])
  const broad=ids(world(box))
  assert.deepEqual(broad,['terrain/-1_0/0',...list.map(i=>'terrain/0_0/'+i)])
  const reads=right.reads
  for(let i=0;i<100;i++){
    const planes=[{axis:new V(0,1,0),min:-.5,max:.5}]
    if(i)planes.push({axis:new V(random()-.5,random()-.5,random()-.5),min:-.25,max:.25})
    const query=i?bounds([-.01,-.75,.13],[.3+random()*2.5,.7,1.8]):box
    const expected=broad.filter(id=>{
      const points=faces[Number(id.split('/')[2])].v.map(p=>new V(...p))
      return query.intersectsBox(new Box3().setFromPoints(points))&&planes.every(({axis,min,max})=>{
        const values=points.map(p=>p.dot(axis))
        return Math.max(...values)>=min&&Math.min(...values)<=max
      })
    })
    assert.deepEqual(ids(world(query,planes)),expected)
  }
  assert.equal(right.reads,reads)
})

test('dense road cells keep every face touching the side plane including the final partial batch',()=>{
  const ctx=scene(),world=liveWorld(ctx)
  const faces=Array.from({length:35},(_,i)=>{
    const x=[.25,1.75,.75,1.25,.875][Math.floor(i/8)]
    return {part:{id:'road',code:5},v:[[x,0,.2],[x,0,.4],[x+.125,0,.2]]}
  })
  const list=faces.map((_,i)=>i)
  ctx.ground.surfaces.tiles.set('0_0',sheet(faces,[[0,list]]))
  const plane={axis:new V(0,1,0),min:0,max:0}
  const names=indices=>indices.map(i=>'terrain/0_0/'+i)
  for(const sign of [-1,1]){
    const side={axis:new V(sign,0,0),min:sign*.875,max:sign*.875}
    assert.deepEqual(ids(world(region,[plane,side])),names([...list.slice(16,24),...list.slice(32)]))
    side.min=side.max=sign*(.875+Number.EPSILON)
    assert.deepEqual(ids(world(region,[plane,side])),names(list.slice(32)))
  }
  assert.deepEqual(ids(world(region)),names(list))
})

test('a cold road query reads indexed terrain in cell order and retains precise surveys after a reload',()=>{
  const ctx=scene(),world=liveWorld(ctx)
  const ordered=[5,0,1,7,6,3,4,2,8]
  const install=(height,precise=false)=>{
    const g=new BufferGeometry(),tile=new Faces(g,precise)
    const faces=ordered.map((_,i)=>triangle(height+i/32))
    g.setAttribute('position',new Float32BufferAttribute(faces.flatMap(f=>f.v.flat()),3))
    g.setIndex(faces.flatMap((_,i)=>[3*i+1,3*i+2,3*i]))
    for(const id of ordered)tile.add(0,id,faces[id].part,faces[id].v)
    tile.seal()
    ctx.ground.surfaces.tiles.set('0_0',tile)
    return tile
  }
  const planes=[{axis:new V(0,1,0),min:0,max:.25},{axis:new V(1,0,0),min:.25,max:1}]
  const installed=install(0),packed=installed.copyPositions(ordered,12)
  assert.ok(packed instanceof Float32Array)
  assert.deepEqual([...packed.slice(0,9*ordered.length)],ordered.flatMap(id=>installed.face(id).v.flat()))
  packed.fill(-1)
  const first=world(region,planes)
  assert.deepEqual(ids(first),ordered.map(id=>'terrain/0_0/'+id))
  assert.deepEqual(first.map(b=>b.p.y),ordered.map(id=>id/32))
  assert.deepEqual(world(region,planes),first)
  install(.25)
  assert.deepEqual(ids(world(region,planes)),['terrain/0_0/0'])
  const precise=install(.25+1e-10,true)
  assert.equal(precise.copyPositions(ordered),undefined)
  assert.deepEqual(world(region,planes),[])
  install(0)
  assert.deepEqual(ids(world(region,planes)),ids(first))
})

test('recent roads stay warm across both the cell and triangle limits',()=>{
  for(const count of [1,16]){
    const ctx=scene(),faces=[],rows=[]
    for(let i=0;i<25;i++)for(let j=0;j<25;j++){
      const ids=[]
      for(let k=0;k<count;k++){
        const face=triangle(-k)
        for(const v of face.v){v[0]+=2*i;v[2]+=2*j}
        ids.push(faces.length);faces.push(face)
      }
      rows.push([i+256*j,ids])
    }
    const tile=sheet(faces,rows),query=liveWorld(ctx)
    ctx.ground.surfaces.tiles.set('0_0',tile)
    const above=(x,u,v)=>query(bounds([x,.01,.1],[u,2,v]))
    assert.deepEqual(above(.1,49.9,49.9),[])
    assert.equal(tile.reads,625*count)
    assert.deepEqual(above(38.1,49.9,49.9),[])
    assert.equal(tile.reads,625*count)
    assert.deepEqual(above(.1,1.9,1.9),[])
    assert.equal(tile.reads,626*count)
  }
})

test('one more terrain contact keeps the other recent faces warm',()=>{
  const ctx=scene(),faces=Array.from({length:129},(_,i)=>triangle(i))
  const tile=sheet(faces,[[0,faces.map((_,i)=>i)]])
  ctx.ground.surfaces.tiles.set('0_0',tile)
  const query=liveWorld(ctx),read=y=>ids(query(bounds([.1,y-.1,.1],[1.9,y+.1,1.9])))
  const hits=query(bounds([.1,-.1,.1],[1.9,128.1,1.9]))
  assert.deepEqual(ids(hits),faces.map((_,i)=>'terrain/0_0/'+i))
  const reads=tile.reads
  assert.deepEqual(read(127),['terrain/0_0/127'])
  assert.equal(tile.reads,reads)
  assert.deepEqual(read(0),['terrain/0_0/0'])
  assert.equal(tile.reads,reads+1)
})

test('stream replacements, floor overlays, masks and materials take effect on warm cells',()=>{
  const ctx=scene(),{surfaces}=ctx.ground,registered=[]
  const link=ctx.physics.ground={version:1,material:({code})=>({name:'ground-'+code+'-'+link.version})}
  const world=liveWorld(ctx,name=>registered.push(name)),service=new PhysicsService(world)
  let floor=0
  ctx.plan.floor=()=>floor
  surfaces.tiles.set('0_0',sheet([triangle(0)],[[0,[0]]]))
  const id='terrain/0_0/0',material=()=>world(region)[0].lobes[0].material
  assert.deepEqual(ids(world(region)),[id])
  assert.deepEqual(registered,[])
  assert.equal(material(),'ground-5-1')
  link.version++
  assert.equal(material(),'ground-5-2')
  surfaces.tiles.set('0_0',sheet([triangle(.125,7)],[[0,[0]]]))
  assert.equal(material(),'ground-7-2')
  assert.equal(world(region)[0].p.y,.125)
  assert.deepEqual(registered,['ground-5-1','ground-5-2','ground-7-2'])
  const unmask=service.replaceWorld(id)
  assert.deepEqual(service.space.world(region),[])
  unmask()
  assert.deepEqual(ids(service.space.world(region)),[id])
  floor=.25;surfaces.revision++
  const plan=['plan/0/0/0','plan/0/0/1']
  assert.deepEqual(ids(world(region)),[id,...plan])
  floor=0;surfaces.revision++
  assert.deepEqual(ids(world(region)),[id])
  surfaces.tiles.delete('0_0')
  assert.deepEqual(ids(world(region)),plan)
})

test('a moving plan floor can appear and disappear without republishing its terrain',()=>{
  const ctx=scene(),{surfaces}=ctx.ground
  surfaces.tiles.set('0_0',sheet([triangle(0)],[[0,[0]]]))
  ctx.physics.ground={version:1,material:({y})=>({name:y>.5?'upper':'lower'})}
  let height=0
  ctx.plan.floor=()=>height
  const warm=liveWorld(ctx,()=>{}),read=query=>query(region).map(b=>[b.handle.id,b.p.y,b.lobes[0].material])
  for(const next of [0,.4,.8,0]){
    height=next
    const faces=read(warm)
    assert.deepEqual(faces,read(liveWorld(ctx,()=>{})))
    assert.equal(faces.length,height?3:1)
    assert.equal(faces.at(-1)[1],height)
  }
})

test('an unversioned terrain edit invalidates both the cell bounds and the body for that face',()=>{
  const ctx=scene(),{surfaces}=ctx.ground,face=triangle(0)
  delete surfaces.revision
  surfaces.tiles.set('0_0',sheet([face],[[0,[0]]]))
  const warm=liveWorld(ctx),first=warm(region)[0]
  for(const point of face.v)point[1]=.5
  const fresh=liveWorld(ctx)
  for(const y of [0,.5]){
    const box=bounds([.1,y-.05,.1],[1.9,y+.05,1.9])
    const read=query=>query(box).map(b=>[b.handle.id,b.p.y])
    assert.deepEqual(read(warm),read(fresh))
  }
  assert.equal(warm(region)[0].p.y,.5)
  assert.equal(first.p.y,0)
})

test('an unversioned floor can change its overlay and individual corner heights on the same sheet',()=>{
  const ctx=scene(),{surfaces}=ctx.ground
  delete surfaces.revision
  surfaces.tiles.set('0_0',sheet([triangle(0)],[[0,[0]]]))
  let centre=0,corner=0
  ctx.plan.floor=(x,z)=>x===1&&z===1?centre:x===0&&z===0?corner:0
  const world=liveWorld(ctx)
  assert.equal(world(region).length,1)
  centre=.125
  assert.deepEqual(ids(world(region)),['terrain/0_0/0','plan/0/0/0','plan/0/0/1'])
  corner=.25
  assert.equal(world(region)[1].p.y,.25)
  centre=0
  assert.equal(world(region).length,1)
})

test('support reports follow a live material and moved ground without changing earlier snapshots',()=>{
  let material='hard'
  const floor=body('tread',[0,-.25,0],{mode:'static',owner:'world',group:'world'})
  Object.defineProperty(floor.lobes[0],'material',{get:()=>material})
  const service=new PhysicsService(()=>[floor]),hits=[]
  service.on('support',e=>hits.push(e))
  const result=service.registerBody({owner:'player',id:'test',position:[0,.2,0],
    parts:[{id:'ball',shape:{kind:'sphere',radius:.2}}]})
  assert(result.ok)
  const read=()=>service.read(result.handle).support.transform
  service.advance(1/120)
  const first=read()
  service.advance(1/120)
  assert.equal(read(),first)
  material='road'
  floor.p.x=.05
  floor.q.setFromAxisAngle(new V(0,1,0),.07)
  service.advance(1/120)
  assert.deepEqual(hits.map(e=>e.materials),[['hard','hard'],['hard','hard'],['hard','road']])
  assert.equal(hits[0].parts,hits[1].parts)
  assert.deepEqual(read(),floor.pose())
  assert.deepEqual(first,{position:[0,-.25,0],orientation:[0,0,0,1]})
  assert.ok(Object.isFrozen(first.position)&&Object.isFrozen(first.orientation))
})

test('cached barriers still follow live grids, proxy filters, room levels and in-place edits',()=>{
  const ctx=scene(),world=liveWorld(ctx),grid=new Grid(1)
  const line={a:[0,1],b:[2,1],base:0,top:2,r:.1}
  grid.addBox(line,[0,0,2,2])
  ctx.physics.furniture={grid};ctx.rooms.active={level:2}
  ctx.physics.bodies={cars:{proxy:(wall,moving)=>wall===line&&moving?.owner==='driver'}}
  const box=bounds([.25,.2,.25],[1.75,.6,1.75])
  assert.deepEqual(ids(world(box)),['furniture/0/1/2/1/0.1/0/2'])
  assert.equal(world(box)[0].level,2)
  assert.deepEqual(world(box,[],{owner:'driver'}),[])
  ctx.rooms.active.level=3
  assert.equal(world(box)[0].level,3)
  line.a[0]=.5;line.b[1]=.75;line.top=1
  assert.deepEqual(ids(world(box)),['furniture/0.5/1/2/0.75/0.1/0/1'])
  assert.equal(world(box)[0].p.x,.5)
  line.top=.1
  assert.deepEqual(world(box),[])
  line.top=1;grid.cells.clear()
  assert.deepEqual(world(box),[])
})

test('a custom barrier provider runs independently of its backing grid contents',()=>{
  const ctx=scene(),grid=new Grid(2),line={a:[0,1],b:[2,1],base:0,top:2,r:.1}
  let calls=0
  grid.around=function*(){calls++;yield line}
  ctx.physics.walls={grid}
  const query=liveWorld(ctx),box=bounds([.25,.2,.25],[1.75,.6,1.75])
  const expected=['walls/0/1/2/1/0.1/0/2']
  assert.deepEqual(ids(query(box)),expected)
  grid.add({...line,a:[99,100],b:[100,100]},100,100)
  assert.deepEqual(ids(query(box)),expected)
  assert.equal(calls,2)
})

test('barriers, waterlines and layouts follow grid order across negative cells and custom providers',()=>{
  const ctx=scene(),walls=new Grid(.75),streams=new Grid(1),blocks=new Grid(2)
  const lines=[1,-1,0,.25].map(x=>({a:[x,-1],b:[x,1],base:0,top:2,r:.01}))
  for(const line of lines){
    walls.addBox(line,[line.a[0],-1,line.b[0],1])
    blocks.add(line,line.a[0],0,2)
  }
  streams.addBox({p:[[-.5,0],[.5,0]],w:.25},[-.5,-.1,.5,.1])
  ctx.physics.walls={grid:walls}
  ctx.physics.streams=streams
  ctx.plan.blocks=blocks
  let trace=[]
  ctx.physics.bodies={cars:{proxy:line=>{trace.push(['proxy',lines.indexOf(line)]);return line===lines[0]}}}
  ctx.physics.wet=(x,z)=>{trace.push(['wet',x,z]);return true}
  ctx.rooms.live.get=line=>{trace.push(['room',lines.indexOf(line)])}
  const world=liveWorld(ctx)
  function query(){
    trace=[]
    const hits=ids(world(bounds([-1.5,.1,-1.5],[1.5,.8,1.5]),[]))
    return {hits,trace}
  }
  const direct=query()
  assert.equal(direct.hits.length,4)
  assert.equal(direct.trace.filter(([kind])=>kind==='room').length,4)
  assert.equal(direct.trace.filter(([kind])=>kind==='wet').length,1)
  for(const grid of [walls,streams,blocks])grid.around=grid.around.bind(grid)
  assert.deepEqual(query(),direct)
  walls.around=function*(){yield lines[2]}
  assert.deepEqual(query().hits,['walls/0/-1/0/1/0.01/0/2',direct.hits.at(-1)])
})

test('a nested query preserves contact order across linked room doors and live window panes',()=>{
  const ctx=scene(),layout={b:{id:42}},item={group:{},panels:[]}
  ctx.plan.blocks.add(layout,1,1)
  const layer=level=>({level,l:layout,y:0,yaw:0,bounds:[0,0,2,2],toRoom:p=>p,world:(x,z)=>[x,z],
    group:{children:[{userData:{swingLeaf:{middle:0,width:1,height:2,depth:.08}},position:{x:1,y:0,z:1},rotation:{y:0}}]}})
  ctx.rooms.live.set(layout,{layers:[layer(1),layer(2)]})
  const pane={a:[0,-.005],b:[2,-.005],base:0,top:2,of:0}
  const far={a:[0,5],b:[2,5],base:0,top:2,of:1}
  exterior.set(item.group,[pane,far,{...pane,of:2}])
  let nested
  ctx.sound.architecture={live:{get(){
    if(!nested){
      nested=[]
      nested=ids(query(bounds([.9,.2,4.9],[1.1,1.8,5.1])))
    }
    return item
  }}}
  const query=liveWorld(ctx),scan=()=>ids(query(bounds([0,.2,0],[2,1.8,2])))
  const leaves=['room/42/1/leaf/0','room/42/2/leaf/0']
  assert.deepEqual(scan(),[...leaves,'glass/0/-0.005/2/-0.005/0.005/0/2'])
  assert.deepEqual(nested,['glass/0/5/2/5/0.005/0/2'])
  pane.a[1]=pane.b[1]=-.005-Number.EPSILON
  assert.deepEqual(scan(),leaves)
  exterior.set(item.group,[{...pane,a:[0,0],b:[2,0]}])
  assert.deepEqual(scan(),[...leaves,'glass/0/0/2/0/0.005/0/2'])
  exterior.delete(item.group)
  assert.deepEqual(scan(),leaves)
})

test('bank and individual door leaves touch at full reach and follow live rotations and widths',()=>{
  const ctx=scene(),layout={b:{id:17}},bank={visible:true}
  const part=x=>({position:{x,z:1},rotation:{y:0}})
  const panel={center:[1,1],width:2,yaw:0,y:0,height:2,leftSwingWidth:1.2,parts:[part(1),part(1.5)]}
  ctx.plan.blocks.add(layout,1,1)
  ctx.sound.architecture={live:new Map([[layout,{group:{},panels:[panel],bank}]])}
  const query=liveWorld(ctx),scan=x=>ids(query(bounds([x,.2,.99],[x+.01,1.8,1.01])))
  assert.deepEqual(scan(2),['entry/17/0'])
  assert.deepEqual(scan(2+2*Number.EPSILON),[])
  bank.visible=false
  assert.deepEqual(scan(1.5),['entry/17/0/0','entry/17/0/1'])
  panel.parts[0].rotation.y=Math.PI/2
  assert.deepEqual(scan(1.5),['entry/17/0/1'])
  assert.deepEqual(scan(1.89),['entry/17/0/1'])
  panel.telescoping=true
  assert.deepEqual(scan(1.89),[])
  panel.parts[1].position.x=8
  assert.deepEqual(scan(1.5),[])
  panel.parts=undefined
  assert.deepEqual(scan(1.5),['entry/17/0'])
})

const part={id:'frame',shape:{kind:'box',half:[1,.25,.5]}}
function body(id,position,extra={}){
  return new Body({id,owner:'cars',group:'car',position,parts:[part],...extra},1)
}

function parking(floor=()=>.4,adjust=()=>{}){
  const ctx=scene(),service=ctx.physics.bodies=new PhysicsService()
  ctx.plan.floor=floor
  ctx.physics.outdoor=new Bounds()
  const drive=new Driving(new Grid(52),ctx.physics)
  const car={x:0,y:.4,z:.1,a:0,body:0,coat:123,matrix:new Matrix4().makeTranslation(0,.4-.012,.1),
    parking:{key:'0/0.1/0',half:.907,len:2.368,top:1.493,walls:[]}}
  let updates=0
  ctx.player={x:0,z:0}
  ctx.city={drive,motors:{update(){updates++}}}
  ctx.checkpoint=()=>{}
  adjust(car,ctx)
  drive.store(car)
  const cars=service.connectCars(ctx)
  service.ray([-5,1,.1],[5,1,.1])
  const step=()=>{cars.prepare(1/60);service.advance(1/60);cars.finish(1/60)}
  return {service,drive,car,cars,step,updates:()=>updates,player:ctx.player}
}

test('a nearby survey car settles on its four tyre contacts once and wakes without a visual jump',()=>{
  const {service,car,cars,step,updates}=parking((x,z)=>.4+.006*x+.003*z)
  const h=cars.handle(car),walls=car.parking.walls,matrix=car.matrix
  step()
  assert.equal(service.read(h).mode,'sleeping')
  assert.equal(updates(),1)
  assert.equal(car.matrix,matrix)
  assert(Math.abs(matrix.elements[13]-.4)<1e-9)
  assert.deepEqual(car.suspension,cars.wheels(car).map(w=>w.compression-.2))
  assert.equal(new Set(car.suspension).size,4)
  const travel=car.suspension.slice()
  service.replaceWorld('remote',bounds([40,0,40],[41,2,41]))()
  for(let i=0;i<30;i++)step()
  assert.equal(updates(),1)
  assert.equal(car.parking.walls,walls)
  assert.deepEqual(cars.save(),[])
  assert.equal(service.read(h).mode,'sleeping')
  assert(service.wake(h).ok)
  step()
  assert.equal(cars.handle(car),h)
  for(let i=0;i<4;i++)assert(Math.abs(car.suspension[i]-travel[i])<.0001)
  assert(Math.abs(matrix.elements[13]-.4)<.0001)
})

test('a moving chassis still wakes, moves and saves a settled survey car',()=>{
  const {service,drive,car,cars,step}=parking()
  const h=cars.handle(car),walls=car.parking.walls
  step()
  assert.equal(service.read(h).mode,'sleeping')
  const hits=[]
  service.on('impact',e=>hits.push(e))
  const moving=service.registerBody({...chassis('moving',0,[0,1.2265,5.836],0),gravity:false,velocity:[0,0,-10]})
  assert(moving.ok)
  for(let i=0;i<12;i++)step()
  assert.equal(hits.filter(e=>e.a===h||e.b===h).length,1)
  assert.equal(service.read(h).mode,'awake')
  assert.equal(cars.handle(car),h)
  assert(car.z<0)
  assert.notEqual(car.parking.walls,walls)
  assert.equal(drive.map.at(car.x,car.z).filter(c=>c===car).length,1)
  assert.equal(cars.save()[0].key,car.parking.key)
})

test('a partial, steep or custom stance keeps its authored pose and distant cars wait for detail range',()=>{
  const checks=[
    parking((x,z)=>x>0&&z>0?-1:.4),
    parking((x,z)=>x>0&&z>0?.44:.4),
    parking((x,z)=>.4-.2*(z-.1),c=>c.matrix.makeRotationX(Math.atan(.2)).setPosition(0,.4-.012,.1)),
    parking(undefined,c=>{c.matrix.elements[13]=.39}),
    parking(undefined,c=>{c.suspension=[.01,.02,.03,.04]}),
    parking(undefined,(c,ctx)=>{ctx.player.x=100})
  ]
  for(const {car,cars,service,step,updates} of checks){
    const before=car.matrix.clone(),travel=car.suspension?.slice()
    step()
    assert.equal(service.read(cars.handle(car)).mode,'sleeping')
    assert.equal(updates(),0)
    assert.equal(car.matrix.equals(before),true)
    assert.deepEqual(car.suspension,travel)
  }
  const distant=checks.at(-1)
  distant.player.x=5
  distant.step()
  assert.equal(distant.updates(),1)
})

test('door handoffs wake overlapping lobes, supported bodies and their islands without disturbing the street',()=>{
  const service=new PhysicsService()
  const mask='entry/25/1/0'
  const near=body('wide',[2.6,0,0],{mode:'sleeping'})
  const high=body('high',[0,14,1],{mode:'sleeping'})
  const remote=body('far',[24,0,0],{mode:'sleeping'})
  const linked=body('tethered',[30,0,0],{mode:'sleeping'})
  const supported=body('supported',[9,0,0],{mode:'sleeping'})
  supported.support={body:{id:mask,owner:'world'}}
  const group=[near,high,remote,linked,supported]
  for(const b of group)service.space.bodies.set(b.key,b)
  service.solver.previous.set(near,new Set([linked]))
  const area=doorwayBounds({x:0,z:0},1)
  const undo=service.replaceWorld(mask,area)
  const states=()=>group.map(b=>b.mode)
  const expected=['awake','awake','sleeping','awake','awake']
  assert.deepEqual(states(),expected)
  for(const b of group)b.mode='sleeping'
  area.makeEmpty()
  undo()
  assert.deepEqual(states(),expected)
  for(const b of group)b.mode='sleeping'
  undo()
  assert.ok(group.every(b=>b.mode==='sleeping'))
  service.replaceWorld('unknown')
  assert.ok(group.every(b=>b.mode==='awake'))
})

test('masking and restoring a door both invalidate an already sampled vehicle corridor',()=>{
  const car=body('car',[0,0,0])
  const panel=body('panel',[1,0,0],{mode:'static',owner:'world',group:'world'})
  const service=new PhysicsService(()=>[panel])
  const hits=()=>service.space.pairs(0,undefined,[car],[]).map(p=>p.b.handle.id)
  assert.deepEqual(hits(),['panel'])
  const undo=service.replaceWorld('panel',doorwayBounds({x:1,z:0},1))
  assert.deepEqual(hits(),[])
  undo()
  assert.deepEqual(hits(),['panel'])
})

test('nested world queries and interrupted callbacks keep their own bounds, filters and results',()=>{
  const ctx=scene(),walls=new Grid(2),furniture=new Grid(2)
  const line=x=>({a:[x,.25],b:[x,.75],r:.01,base:0,top:1})
  const a=line(.25),b=line(.75),c=line(6.5)
  for(const item of [a,b])walls.add(item,item.a[0],.5)
  furniture.add(c,6.5,.5)
  ctx.physics.walls={grid:walls}
  ctx.physics.furniture={grid:furniture}
  const query=liveWorld(ctx),outer=body('outer',[.5,.5,.5]),inner=body('inner',[6.5,.5,.5])
  const sweep=()=>query(bounds([.1,.1,.1],[.9,.9,.9]),[],outer)
  const calls=[]
  let nested,interrupt=false
  ctx.physics.bodies={cars:{proxy(item,moving){
    calls.push([moving.handle.id,item.a[0]])
    if(item===a)nested=query(bounds([6.1,.1,.1],[6.9,.9,.9]),[],inner)
    if(item===b&&interrupt)throw new Error('interrupted')
    return false
  }}}
  const first=sweep()
  assert.deepEqual(calls,[['outer',.25],['inner',6.5],['outer',.75]])
  assert.deepEqual(ids(first),['walls/0.25/0.25/0.25/0.75/0.01/0/1','walls/0.75/0.25/0.75/0.75/0.01/0/1'])
  assert.deepEqual(ids(nested),['furniture/6.5/0.25/6.5/0.75/0.01/0/1'])
  interrupt=true
  assert.throws(sweep,/interrupted/)
  interrupt=false
  calls.length=0
  assert.deepEqual(sweep(),first)
  assert.deepEqual(calls,[['outer',.25],['inner',6.5],['outer',.75]])
  walls.cells.clear()
  assert.deepEqual(sweep(),[])
  assert.equal(first.length,2)
})

test('shared axle calculations leave each contact, force and custom sweep independent',()=>{
  const road=new Road(scene()),scratch=new TyreScratch(),car=body('car',[0,centre(0),0])
  const run=storage=>{
    const wheels=suspension(car,0,hub=>road.sample(hub,[]),storage)
    const forces=[]
    tyreForces(car,wheels,{acceleration:2,yaw:.5,grip:1.2},(_,v,p)=>forces.push({v,p}),
      wheels.map(()=>({grip:1.1,drag:.02})),storage)
    return {wheels,forces}
  }
  const first=run(scratch),reference=run()
  assert.equal(first.wheels.length,4)
  assert.deepEqual(first,reference)
  car.q.setFromAxisAngle(new V(0,1,0),1.2)
  car.p.x=6;car.v.set(3,0,1)
  assert.deepEqual(run(scratch),run())
  assert.deepEqual(first,reference)
  const hubs=[]
  suspension(car,0,hub=>{hubs.push(hub)})
  assert.equal(new Set(hubs).size,4)
  assert.equal(new Set(hubs.map(h=>h.x)).size,4)
})

test('in-place turns, relative angular velocities and hinge stops match quaternion operations',()=>{
  const axis=new V(1,0,0),limits={elbow:2,knee:1.9}
  for(const angle of [0,-0,.73,-1.91,Math.PI,4.7,-5.2]){
    const q=new Quaternion().setFromAxisAngle(new V(1,3,-2).normalize(),angle)
    for(const w of [new V(),new V(.7,-.2,1.15),new V(-.8,.5,-.3)])for(const t of [-1,0,1/120,1]){
      const speed=w.length()
      const rotor=new Quaternion().setFromAxisAngle(w.clone().divideScalar(speed||1),speed*t)
      const expected=speed*t?rotor.multiply(q).normalize():q.clone()
      const out=q.clone()
      assert.deepEqual(turn(out,w,t,out).toArray(),expected.toArray())
      const d=expected.clone().multiply(q.clone().invert())
      const v=new V(d.x,d.y,d.z).normalize().multiplyScalar(Math.sign(d.w||1)*2*Math.acos(Math.min(1,Math.abs(d.w)))*128)
      assert.deepEqual(angular(q,expected,1/128),v)
    }
    for(const [name,sign,max] of [['ShinL',-1,limits.knee],['ForeR',1,limits.elbow]]){
      const bend=2*Math.atan2(q.x*Math.sign(q.w||1),Math.abs(q.w))
      const expected=new Quaternion().setFromAxisAngle(axis,sign*Math.max(0,Math.min(max,sign*bend)))
      assert.deepEqual(bounded(name,q,limits).toArray(),expected.toArray())
    }
  }
})

test('world inertia and spin match full rotations, including in-place tensor updates',()=>{
  const b=body('ball',[0,0,0]),tensor=new Matrix3().set(4,.7,-.3,.7,5,.9,-.3,.9,6)
  b.momentum.set(.2,-.7,1.4)
  for(const angle of [0,.81,-.428,Math.PI]){
    const q=new Quaternion().setFromAxisAngle(new V(2,-5,3).normalize(),angle)
    const r=new Matrix3().setFromMatrix4(new Matrix4().makeRotationFromQuaternion(q))
    const expected=tensor.clone().premultiply(r).multiply(r.transpose())
    b.inverse.copy(tensor)
    assert.deepEqual(rotateTensor(b.inverse,q,b.inverse),expected)
    b.inverse.invert()
    spinFromMomentum(b)
    assert.deepEqual(b.w,b.momentum.clone().applyMatrix3(b.inverse))
    b.q.copy(q)
    b.tensor=tensor
    for(const kg of [.003,1,62.7]){
      b.mass=kg
      b.inertia()
      assert.deepEqual(b.inverse,expected.clone().multiplyScalar(kg).invert())
    }
  }
  const singular=new Matrix3().set(1,0,0,0,1,0,0,0,0)
  assert.deepEqual(rotateTensor(singular,new Quaternion(),singular,2),new Matrix3().multiplyScalar(0))
})

test('an off-centre joint transfers the same impulse and torque at each sweep',()=>{
  const arms=()=>[body('a',[-1,.125,.5],{mass:3,velocity:[.5,.1,-.2],spin:[.2,.1,-.3]}),
    body('b',[1,.5,0],{mass:7,velocity:[-.3,.7,.4],spin:[-.1,.12,.08]})]
  const [a,b]=arms(),[l,r]=arms(),pivot=new V(.25,-.5,.25)
  const joint=anatomicalJoint(a,b,'ArmL',pivot,{knee:2,elbow:2})
  joint.prepare()
  function effective(body){
    const {x,y,z}=pivot.clone().sub(body.p)
    const skew=new Matrix3().set(0,-z,y,z,0,-x,-y,x,0)
    const m=skew.clone().multiply(body.inverse).multiply(skew).multiplyScalar(-1)
    for(const i of [0,4,8])m.elements[i]+=body.im
    return m
  }
  const inverse=effective(l),other=effective(r)
  for(let i=0;i<9;i++)inverse.elements[i]+=other.elements[i]
  inverse.invert()
  for(let i=0;i<12;i++){
    const impulse=l.pointVelocity(pivot).sub(r.v).sub(r.w.clone().cross(pivot.clone().sub(r.p))).applyMatrix3(inverse)
    transfer(l,r,pivot,pivot,impulse)
    joint.solve()
    for(const key of ['v','w','momentum']){
      assert.deepEqual(a[key],l[key])
      assert.deepEqual(b[key],r[key])
    }
  }
})

test('contact scratch is distinct within a split and leaves earlier warm starts untouched',()=>{
  const floor=body('floor',[0,-.5,0],{mode:'static'})
  const contact=id=>{
    const box=body(id,[0,0,0],{velocity:[.8,-1,0]})
    return pair(box,floor,box.lobes[0],floor.lobes[0])
  }
  const first=contact('one'),second=contact('two'),surface={friction:.8,restitution:.25}
  const slots=[],rows=[]
  constraints(first,at(first),surface,true,rows,slots)
  constraints(second,at(second),surface,true,rows,slots)
  assert.equal(rows.length,8)
  assert.equal(new Set(rows).size,8)
  const row=rows[0]
  row.impulse=3;row.warm=.2
  const held=row.friction.set(1,2,3)
  rows.length=0
  constraints(second,at(second),surface,false,rows,slots)
  assert.equal(row,rows[0])
  assert.deepEqual(rows,constraints(second,at(second),surface,false))
  assert.deepEqual(held.toArray(),[1,2,3])
})

test('twelve friction sweeps match the vector equations for fixed and moving contacts',()=>{
  function reference(c){
    const {pair:{a,b},point:p,n}=c
    const velocity=()=>a.pointVelocity(p).sub(b.pointVelocity(p))
    const next=Math.max(0,c.impulse+(velocity().dot(n)+c.rebound)/c.K)
    if(next!==c.impulse)transfer(a,b,p,p,n.clone().multiplyScalar(next-c.impulse))
    c.impulse=next
    const slip=velocity().projectOnPlane(n),speed=slip.length()
    if(!c.mu||speed<1e-12)return
    slip.divideScalar(speed)
    const K=k(a,p,slip)+k(b,p,slip)
    const f=c.friction.clone().addScaledVector(slip,speed/K).clampLength(0,c.mu*next)
    transfer(a,b,p,p,f.clone().sub(c.friction))
    c.friction.copy(f)
  }
  for(const mode of ['static','awake','driven'])for(const mu of [0,.17,.8]){
    function contact(){
      const a=body('a',[-1,0,0],{mass:3,velocity:[5,.2,-2],spin:[-.7,.1,1]})
      const b=body('b',[1,0,0],{mass:7,mode})
      if(mode!=='static'){b.v.set(-.5,1.2,.15);b.setSpin(new V(.4,0,.82))}
      const point=new V(.01,.23,-.42),n=new V(1,.1,.03).normalize()
      return {pair:{a,b},point,n,armA:point.clone().sub(a.p),armB:point.clone().sub(b.p),
        imA:a.im,imB:b.im,K:k(a,point,n)+k(b,point,n),impulse:0,friction:new V(),mu,rebound:.25}
    }
    const row=contact(),expected=contact()
    for(let i=0;i<12;i++){
      solve(row);reference(expected)
      assert.equal(row.impulse,expected.impulse)
      assert.deepEqual(row.friction,expected.friction)
      for(const side of ['a','b'])for(const key of ['v','w','momentum'])
        assert.deepEqual(row.pair[side][key],expected.pair[side][key])
    }
  }
  // Each moving body changes sides mid-sweep. Check the state seen by
  // intervening joints and by contacts solved in one uninterrupted batch.
  function pile(){
    const a=body('a',[-1,0,0],{mass:3,velocity:[5,-2,.2],spin:[.7,.1,-1]})
    const b=body('b',[1,0,0],{mass:4,velocity:[-.5,-1,.1],spin:[-.4,0,.82]})
    const floor=body('c',[0,-.5,0],{mode:'static'})
    function contact(a,b,point,n,mu){
      return {pair:{a,b},point,n,armA:point.clone().sub(a.p),armB:point.clone().sub(b.p),
        imA:a.im,imB:b.im,K:k(a,point,n)+k(b,point,n),impulse:0,friction:new V(),mu,rebound:0}
    }
    return [contact(a,b,new V(0,.15,-.1),new V(1,0,0),.4),
      contact(a,floor,new V(-1,-.25,.2),new V(0,-1,0),.6),
      contact(b,floor,new V(1,-.25,-.1),new V(0,-1,0),.5),
      contact(b,a,new V(0,-.1,.2),new V(-1,0,0),0),
      contact(floor,a,new V(-.8,-.25,-.3),new V(0,1,0),.5)]
  }
  for(const chunk of [1,12]){
    const expected=pile(),rows=pile()
    for(let i=0;i<12;i+=chunk){
      solveRows(rows,i,chunk)
      for(let j=i;j<i+chunk;j++)for(const c of j&1?expected.toReversed():expected)reference(c)
      assert.deepEqual(rows,expected)
    }
  }
})

test('pose bounds refresh on movement, rotation and recentering while public swept boxes stay independent',()=>{
  const b=body('one',[0,0,0]),l=b.lobes[0]
  const first=currentBounds(b,l)
  assert.equal(first,currentBounds(b,l))
  b.swept(l,0).expandByScalar(50)
  assert.deepEqual(first,b.swept(l,0))
  b.p.x=5
  assert.deepEqual(currentBounds(b,l),b.swept(l,0))
  b.q.setFromAxisAngle(new V(0,1,0),Math.PI/2)
  assert.deepEqual(currentBounds(b,l),b.swept(l,0))
  b.properties({centre:[.3,0,0],inertia:[1,1,1]},1,false)
  assert.deepEqual(currentBounds(b,l),b.swept(l,0))
  assert.ok(first.max.x<2)
})

test('a custom world cannot empty the solved bounds it received during registration',()=>{
  const boxes=[],service=new PhysicsService(box=>{boxes.push(box);return []})
  const result=service.registerBody({owner:'props',id:'box',position:[0,0,0],parts:[part]})
  assert.ok(result.ok)
  boxes[0].makeEmpty()
  const hits=service.ray([-3,0,0],[3,0,0],{owner:'props'})
  assert.deepEqual(hits.map(hit=>hit.body.id),['box'])
})

test('timed sweeps leave earlier boxes held by custom providers unchanged',()=>{
  const boxes=[],space=new Space(box=>{boxes.push(box);return []})
  const moving=body('test',[0,0,0],{group:'prop',velocity:[4,0,0]})
  space.pairs(.1,undefined,[moving])
  const first=boxes[0].clone()
  space.pairs(.3,undefined,[moving])
  assert.ok(boxes[1].max.x>first.max.x)
  assert.deepEqual(boxes[0],first)
})

test('custom world casts leave the bounds retained by the reach callback unchanged',()=>{
  const space=new Space(box=>{box.makeEmpty();return []})
  let reached
  space.reach=box=>{reached=box}
  space.cast({kind:'sphere',radius:.1},{position:[-2,0,0]},{position:[2,0,0]})
  assert.equal(reached.isEmpty(),false)
})

test('custom world callbacks cannot change the saved extent of an active solve',()=>{
  for(const group of ['prop','actor','car']){
    const queries=[],moving=body('test',[0,0,0],{group})
    if(group==='actor')moving.rig={}
    const space=new Space((box,planes)=>{queries.push({box,planes});return []})
    space.beginStep([moving])
    space.pairs(0,undefined,[moving])
    const {box,planes}=queries[0]
    box.makeEmpty()
    if(planes)planes[0].min=Infinity
    space.pairs(0,undefined,[moving])
    space.endStep()
    assert.equal(queries.length,1,group)
  }
})

test('a warm chassis query tracks motion, rotation and shifted mass without dropping a kerb',()=>{
  const chassis=body('driver',[0,0,0])
  const kerb=body('kerb',[1.025,0,0],{owner:'world',mode:'static',group:'world',
    parts:[{id:'end',shape:{kind:'sphere',radius:.01}}]})
  let reads=0
  const space=new Space(()=>{reads++;return [kerb]})
  const hits=t=>space.pairs(t,undefined,[chassis],[]).map(p=>p.b.handle.id)
  assert.deepEqual(hits(0),[])
  chassis.v.x=1.8
  assert.deepEqual(hits(.01),['kerb'])
  chassis.properties({centre:[.02,0,0],inertia:[1,1,1]},1,false)
  assert.deepEqual(hits(.01),[])
  chassis.q.setFromAxisAngle(new V(0,1,0),.08)
  assert.deepEqual(hits(.01),['kerb'])
  assert.equal(reads,1)
  chassis.p.x=3
  assert.deepEqual(hits(.01),[])
  assert.equal(reads,2)
})

test('reused chassis sweeps match fresh queries through frame changes and leave custom callbacks intact',()=>{
  const ctx=scene(),query=liveWorld(ctx),live=new PhysicsService(query).space,retained=[]
  const line={a:[0,-1],b:[0,1],base:0,top:1,r:.03},grid=new Grid(4)
  grid.addBox(line,[0,-1,0,1],.03)
  ctx.physics.walls={grid}
  const separate=new PhysicsService((box,planes,moving)=>{
    retained.push({box,planes,id:moving.handle.id})
    return query(box,planes,moving)
  }).space
  const a=body('a',[0,.25,0]),b=body('b',[0,.25,0]),c=body('c',[0,.25,0])
  const read=({box,planes,id})=>[id,box.min.toArray(),box.max.toArray(),planes.map(p=>[p.axis.toArray(),p.min,p.max])]
  const pairs=(s,time)=>s.pairs(time,undefined,[b,a,c],[]).map(p=>[p.key,p.b.p.toArray()])
  let first,borrowed
  for(let i=0;i<12;i++){
    live.road.clear();separate.road.clear()
    a.p.x=b.p.x=(i%3-1)*.4
    c.p.x=a.p.x-1e-12
    if(i===4)b.properties({centre:[.2,.07,0],inertia:[1,1,1]},1,false)
    b.q.setFromAxisAngle(new V(0,1,0),i*.37)
    c.v.set(.2*i,0,-.5)
    line.top=i%2?-.1:1
    line.base=-.3
    ctx.plan.floor=()=>i%3===2?-.8:.02
    for(const t of [0,1/120,0])assert.deepEqual(pairs(live,t),pairs(separate,t))
    if(!i){
      first=retained.map(read)
      borrowed=live.road.get(a).bounds
      assert.deepEqual(first.map(([id])=>id),['c','a','b'])
    }
  }
  assert.ok([...live.road.values()].some(entry=>entry.bounds===borrowed))
  assert.deepEqual(retained.slice(0,first.length).map(read),first)
})

test('old snapshots stay immutable through mass, centre and shape changes',()=>{
  const service=new PhysicsService()
  const {handle}=service.registerBody({owner:'prop',id:'crate',position:[0,1,0],parts:[part],mass:2})
  const first=service.read(handle),copy=structuredClone(first)
  for(const value of [first,first.parts,first.inertia,first.position,first.orientation,first.center,first.velocity,first.spin])
    assert(Object.isFrozen(value))
  assert(service.setMass(handle,4).ok)
  assert.deepEqual(service.read(handle).inertia,first.inertia.map(n=>n*2))
  const properties={centre:[.05,0,0],inertia:[4,6,7]}
  assert(service.setMassProperties(handle,properties).ok)
  assert.deepEqual(service.read(handle).center,properties.centre)
  assert.deepEqual(service.read(handle).inertia,[4,0,0,0,6,0,0,0,7])
  assert(service.replaceParts(handle,[{id:'ball',shape:{kind:'sphere',radius:.25}}],first.revision+1).ok)
  assert.deepEqual(service.read(handle).parts,['ball'])
  assert.deepEqual(service.read(handle).center,[0,0,0])
  assert(service.impulseAt(handle,[0,1,0],[8,0,0]).ok)
  assert.equal(service.read(handle).velocity[0],2)
  assert.deepEqual(first,copy)
})

test('round contacts match every separating axis at faces, corners and the seam between two treads',()=>{
  const box=solid({kind:'box',half:[1,.15,.5]})
  const tread={vertices:[new V(-1,.15,-.5),new V(-1,.15,.5),new V(1,.15,.5)],
    edges:[[0,1],[1,2],[2,0]],faces:[new V(0,1,0)],radius:0}
  const angle=new Quaternion().setFromAxisAngle(new V(1,2,3).normalize(),.63)
  for(const q of [new Quaternion(),angle])for(const target of [box,tread]){
    const face=world(target,new V(),q)
    for(const halfLength of [0,.24])for(const x of [-1.12,-1,-.6,0,.001,.9,1.04])for(const z of [-.5,0,.27,.58]){
      const p=new V(x,.42+halfLength,z).applyQuaternion(q)
      const round=world(solid({kind:'capsule',halfLength,radius:.3}),p,q)
      // Repeating an endpoint forces the generic hull path without
      // changing any support, edge, or closest-point direction.
      const full={...round,vertices:[round.vertices[0],round.vertices.at(-1),round.vertices.at(-1)]}
      for(const limit of [Infinity,.0021,-.001]){
        assert.deepEqual(separation(round,face,limit),separation(full,face,limit))
        assert.deepEqual(separation(face,round,limit),separation(face,full,limit))
      }
    }
  }
})

test('box contacts match every separating axis inside a triangle and across its rim',()=>{
  const slab=solid({kind:'box',half:[.12,.2,.17]})
  const tilt=new Quaternion().setFromAxisAngle(new V(1,2,3).normalize(),.93)
  const vertices=[new V(-1,0,-1),new V(-1,0,1),new V(1,0,1)]
  for(const q of [new Quaternion(),tilt])for(const turn of [new Quaternion(),tilt]){
    for(const corners of [vertices,[...vertices].reverse(),[vertices[0],new V(-1,0,-1+1e-10),vertices[2]]]){
      const tri=world({vertices:corners,faces:[new V(0,1,0)],edges:[[0,1],[1,2],[2,0]],radius:0},new V(),q)
      // An extra copy of a corner keeps every projection unchanged,
      // while forcing the generic edge tests.
      const full={...tri,vertices:[...tri.vertices,tri.vertices[0]]}
      const height=Math.max(...slab.vertices.map(v=>v.clone().applyQuaternion(turn).y))
      for(const gap of [-.025,-.008,-.001,0,.002,.04])for(const x of [-1.12,-.88,-.5,.03,.2,.4]){
        const p=new V(x,height+gap,.2).applyQuaternion(q)
        const box=world(slab,p,q.clone().multiply(turn))
        for(const limit of [Infinity,.0021,-.001])
          assert.deepEqual(separation(box,tri,limit),separation(box,full,limit))
      }
    }
  }
})

test('reusing rotated vertices and normals preserves each component of the original transforms',()=>{
  const box=solid({kind:'box',half:[.2,.1,.3]})
  const p=new V(),q=new Quaternion(),prior=world(box,p,q)
  for(let i=0;i<36;i++){
    p.set(Math.sin(i),-i*.002,Math.cos(i))
    q.setFromAxisAngle(new V(1,i-8,-4).normalize(),i*.76)
    assert.equal(world(box,p,q,prior),prior)
    assert.deepEqual(prior.vertices,box.vertices.map(v=>v.clone().applyQuaternion(q).add(p)))
    assert.deepEqual(prior.faces,box.faces.map(v=>v.clone().applyQuaternion(q)))
  }
})

test('a lone contact on a face keeps both points when the opposite edge tips away',()=>{
  const p={a:{p:new V(3,2,1)}}
  const l={vertices:[new V(.5,0,.25)],radius:.25}
  const r={vertices:[new V(-1,0,0),new V(1,0,0)],radius:0}
  for(const d of [0,.001-1e-12,.001,.001+1e-12]){
    r.vertices[1].y=d
    const contact=manifold(p,{l,r,n:new V(0,1,0),gap:-.25})
    assert.deepEqual(contact.map(c=>c.id),d<.001?['a0']:['a0','b0'])
    assert.deepEqual(contact[0].point.toArray(),[3.5,2.125,1.25])
    if(d>=.001)assert.deepEqual(contact[1].point.toArray(),[2,2.125,1])
    assert.deepEqual(l.vertices[0].toArray(),[.5,0,.25])
  }
})

test('saved contact points stay independent across face clips of different sizes',()=>{
  const p={a:{p:new V(2,0,3)}},n=new V(0,1,0)
  const ring=(size,y)=>({radius:0,vertices:Array.from({length:size},(_,i)=>{
    const angle=2*Math.PI*i/size
    return new V(Math.cos(angle),y,Math.sin(angle))
  })})
  const ball={vertices:[new V(0,.4,0)],radius:.1}
  const one=manifold(p,{l:ball,r:ring(4,.5),n,gap:0})
  const many=manifold(p,{l:ring(11,.5),r:ring(11,.5),n,gap:0})
  assert.equal(many.length,4)
  const saved=many.map(c=>c.point.toArray())
  p.a.p.set(-3,0,-2)
  const other=manifold(p,{l:ring(4,.5),r:ring(4,.5),n,gap:0})
  assert.deepEqual(other.map(c=>c.id),['a0','a1','a2','a3'])
  assert.deepEqual(one[0].point.toArray(),[2,.5,3])
  assert.deepEqual(many.map(c=>c.point.toArray()),saved)
})

test('prediction callers keep independent poses as moving bodies advance in place',()=>{
  const b=body('box',[.5,-1,2],{velocity:[2,-.25,.3],spin:[.5,-.8,2]})
  b.torque.set(.5,-.3,.75)
  b.acceleration.set(.2,-9.81,1)
  const t=1/120,pose=b.predicted(t),held={p:pose.p.clone(),q:pose.q.clone()}
  const expected=b.predicted(t*2)
  b.advance(t)
  assert.deepEqual(b.p,held.p)
  assert.deepEqual(b.q.toArray(),held.q.toArray())
  b.advance(t)
  assert.deepEqual(pose,held)
  assert.notEqual(expected.p,pose.p)
  assert.notEqual(expected.q,pose.q)
})

test('correction planes and predicted poses never replace the exact contact witness',()=>{
  const space=new Space(()=>[])
  const a=body('a',[0,0,0]),b=body('b',[1.9994,.5004,0],{mode:'static'})
  const bodies=[a,b]
  space.beginStep(bodies)
  const candidate=()=>space.pairs(0,undefined,bodies,[])[0]
  const p=candidate()
  at(p,0,true)
  a.v.set(1,.4,.2);a.w.set(-.1,.5,.8);a.acceleration.set(3,-2,5)
  const exact=()=>pair(a,b,a.lobes[0],b.lobes[0])
  const normals=[]
  for(let i=0;i<24;i++){
    a.q.setFromAxisAngle(new V(0,0,1),.001*i)
    a.p.x+=.00002
    const trial=at(p,.1)
    assert.deepEqual(trial,at(exact(),.1))
    at(p,0,true)
    const sample=at(p),full=at(exact())
    assert.deepEqual(sample.n,full.n)
    assert.equal(sample.gap,full.gap)
    assert.deepEqual(manifold(p,sample),manifold(exact(),full))
    normals.push([sample.n,sample.n.clone()])
    at(p,.25)
    assert.deepEqual(manifold(p,at(p)),manifold(exact(),full))
  }
  for(const [held,original] of normals)assert.deepEqual(held,original)
  a.properties({centre:[.002,0,0],inertia:[1,1,1]},2,false)
  assert.deepEqual(at(candidate()).gap,at(exact()).gap)
  space.endStep()
})

test('opening checks retain actor supports on replaced faces, other actors and moving bodies',()=>{
  const floor=id=>body(id,[0,-.5,0],{owner:'world',group:'world',mode:'static'})
  const old=floor('ground'),fresh=floor('ground'),other=floor('other')
  const actor=id=>{
    const b=body(id,[0,0,0],{group:'actor'})
    b.rig={}
    return b
  }
  const free=actor('free'),standing=actor('standing'),base=actor('base'),rider=actor('rider')
  const cart=body('cart',[0,0,0]),crate=body('crate',[0,0,0])
  const space=new Space(()=>[other,fresh])
  for(const b of [standing,free,base,cart,rider,crate])space.bodies.set(b.key,b)
  const bodies=space.bodies.ordered()
  const rests=(body,below)=>{body.support={body:below.handle}}
  rests(standing,old);rests(rider,cart);rests(crate,base)
  const touches=(p,h)=>h&&p.handle.id===h.id&&p.handle.owner===h.owner
  for(let i=0;i<3;i++){
    if(i===1){standing.accepts=new Set(['car']);rests(rider,base)}
    if(i===2){crate.support=undefined;rider.support=undefined}
    space.beginStep(bodies)
    const opening=space.opening(bodies),full=space.pairs(0)
    const contacts=pairs=>pairs.filter(({a,b})=>a.group!=='actor'&&b.group!=='actor').map(p=>p.key)
    const supports=pairs=>pairs.filter(({a,b})=>touches(a,b.support?.body)||touches(b,a.support?.body)).map(p=>p.key).sort()
    assert.deepEqual(contacts(opening),contacts(full))
    assert.deepEqual(supports(opening),supports(full))
    assert.ok(opening.every(p=>p.a!==free&&p.b!==free))
    assert.ok(full.some(p=>p.a===free&&p.b===fresh))
    if(!i)assert.ok(opening.some(p=>p.a===standing&&p.b===fresh))
    space.endStep()
  }
})

test('world faces retain pair order across limb, chassis and single-body sweeps',()=>{
  const terrain=['right','left'].map(id=>body(id,[0,0,0],{owner:'world',mode:'static',group:'world'}))
  const space=new Space(()=>terrain)
  const a=body('a',[0,0,0],{group:'actor'}),b=body('b',[.3,0,0])
  a.rig={}
  const joint={a,b,def:{collide:false}}
  const keys=(list,joints,time=0)=>space.pairs(time,undefined,list,joints).map(p=>[p.a.handle.id,p.b.handle.id])
  const ground=[['a','left'],['a','right'],['b','left'],['b','right']]
  assert.deepEqual(keys([b,a],[joint]),ground)
  space.beginStep([a,b])
  assert.deepEqual(keys([b,a],[joint]),ground)
  assert.deepEqual(keys([a],[joint],1/120),ground.slice(0,2))
  assert.deepEqual(keys([b],[joint],1/120),ground.slice(2))
  joint.def.collide=true
  assert.deepEqual(keys([a,b],[joint],1/120),[['a','b'],...ground])
  space.endStep()
})

test('sorted islands, merged islands and unregistered probes visit the same pairs in order',()=>{
  const terrain=Array.from({length:30},(_,i)=>body('face'+(30-i),[0,0,0],{owner:'world',mode:'static',group:'world'}))
  const space=new Space(()=>terrain)
  const arms=['a','b','c','d'].map((id,i)=>body(id,[.18-.08*i,0,0],{group:'actor'}))
  for(const b of arms.slice().reverse())space.bodies.set(b.key,b)
  space.joints.set('hinge',{a:arms[0],b:arms[1],def:{collide:false}})
  const probe=body('z',[0,0,0])
  const sweeps=[arms,arms.slice().reverse(),[arms[2],arms[0],arms[1],probe]]
  const run=()=>sweeps.map(items=>space.pairs(1/120,undefined,items).map(p=>p.key))
  for(const size of [30,2]){
    terrain.length=size
    const expected=run()
    space.beginStep(arms)
    assert.deepEqual(run(),expected)
    space.endStep()
  }
})

test('tyre and shape sweeps see a moving platform at its solved pose, including refined hits',()=>{
  const road=new Road(),space=new Space(()=>[])
  const b=body('platform',[0,0,0]),hub=new V(0,.58,0)
  space.bodies.set(b.key,b)
  const cast=refine=>space.cast({kind:'sphere',radius:.25},{position:[0,2,0]},{position:[0,-1,0]},{refine})
  const before=cast(),tyre=road.sample(hub,[b],.3)
  assert.equal(before.length,1)
  assert.equal(tyre.support,b)
  const point=tyre.point.clone(),normal=tyre.normal.clone()
  b.v.set(15,-20,0);b.w.set(.5,1,1.5);b.torque.set(2,6,10);b.acceleration.set(1,-9.81,2)
  assert.deepEqual(cast(),before)
  const refined=cast((t,sample)=>{
    assert(sample(t/2).gap>0)
    assert(sample(t).gap<=1e-6)
    return t+.01
  })
  assert.equal(refined[0].fraction,before[0].fraction+.01)
  assert.notDeepEqual(refined[0].point,before[0].point)
  const after=road.sample(hub,[b],.3)
  assert.deepEqual(after.point,point)
  assert.deepEqual(after.normal,normal)
  b.p.x=20
  assert.equal(road.sample(hub,[b],.3),undefined)
})

test('casts preserve callback order and recheck live poses and owner membership',()=>{
  const space=new Space(()=>[]),seen=[]
  const a=body('a',[0,0,0]),b=body('b',[3,0,0]),c=body('c',[0,0,0],{owner:'doors'})
  for(const row of [b,c,a])space.bodies.set(row.key,row)
  const cast=owner=>space.cast({kind:'sphere',radius:.1},{position:[-3,0,0]},{position:[6,0,0]},
    {owner,test:h=>{seen.push(h.id);return true}}).map(h=>h.body.id)
  assert.deepEqual(cast('cars'),['a','b'])
  assert.deepEqual(seen,['b','a'])
  a.p.z+=5;b.suspended=true
  assert.deepEqual(cast('cars'),[])
  assert.deepEqual(cast('doors'),['c'])
  space.bodies.delete(c.key)
  assert.deepEqual(cast('doors'),[])
  assert.deepEqual(cast(),[])
  space.bodies.set(c.key,body('c',[3,0,0],{owner:'doors'}))
  assert.deepEqual(cast('doors'),['c'])
  space.bodies.clear()
  assert.deepEqual(cast('doors'),[])
})

test('sweep radii and rotated, offset lobes retain their exact contact limits',()=>{
  const space=new Space(()=>[])
  const target=body('gate',[0,0,0],{parts:[{...part,id:'left',offset:[-5,0,0]},{...part,id:'right',offset:[5,0,0]}]})
  target.q.setFromAxisAngle(new V(0,1,0),Math.PI/2)
  space.bodies.set(target.key,target)
  const shape={kind:'sphere',radius:.25},pose={position:[0,0,6.5]}
  assert.deepEqual(space.cast(shape,pose,pose),[])
  shape.radius=.5
  assert.deepEqual(space.cast(shape,pose,pose).map(h=>h.part),['left'])
  shape.radius=.25
  assert.deepEqual(space.cast(shape,pose,pose),[])
  shape.radius=0
  assert.throws(()=>space.cast(shape,pose,pose),/empty round shape/)
})

test('fleet support queries preserve order across negative strip edges, compounds and wide platforms',()=>{
  const fleet=Array.from({length:160},(_,i)=>body('car'+i,[(i%40-20)*1.61,i%3/2,(i%7-3)*.5]))
  fleet.push(body('compound',[-16,0,0],{parts:[part,{...part,id:'deck',offset:[5,0,0]}]}))
  fleet.push(body('disabled',[0,0,0],{accepts:['ball']}),body('actor',[0,0,0],{group:'actor'}),body('sensor',[0,0,0],{mode:'sensor'}))
  for(const wide of [false,true]){
    if(wide)fleet.push(body('long',[0,0,0],{parts:[{id:'bridge',shape:{kind:'box',half:[200,.1,2]}}]}))
    const lookup=nearbySupports(fleet)
    const eligible=fleet.filter(b=>b.mode!=='sensor'&&b.group!=='actor'&&(!b.accepts||b.accepts.has('car')))
      .map(b=>[b,b.lobes.reduce((box,l)=>box.union(b.swept(l,0)),new Box3())])
    for(const b of fleet){
      const {x,y,z}=b.p,box=bounds([x-2.1,y-1.45,z-2.1],[x+2.1,y+.2,z+2.1])
      const expected=eligible.filter(([other,a])=>other!==b&&box.intersectsBox(a)).map(([other])=>other.handle.id)
      assert.deepEqual(ids(lookup(b)),expected)
    }
  }
})

test('warm fleet sweeps retain the stable lobe and world order after ties, teleports and nested scans',()=>{
  const fleet=Array.from({length:48},(_,i)=>body(String(i),[i,0,i/100],{group:'cargo',
    parts:[{...part,id:'tail',offset:[0,0,1.5]},{...part,id:'front',offset:[0,0,-1.5]}]}))
  const other=Array.from({length:35},(_,i)=>body('post'+i,[i,0,0],{mode:'static'}))
  let nest=false
  const visits=[],space=new Space(box=>{
    visits.push(Math.round((box.min.z+box.max.z)*50))
    if(nest){nest=false;space.pairs(0,undefined,other)}
    return []
  })
  for(const b of fleet)space.bodies.set(b.key,b)
  function check(nested=false){
    for(const time of [0,1/120]){
      const read=()=>{
        visits.length=0
        const pairs=space.pairs(time,undefined,fleet)
        return [pairs.map(p=>p.key),visits.slice()]
      }
      // Outside the solver, the registry uses its ordinary stable sort.
      const expected=read()
      space.beginStep(fleet)
      nest=nested&&!time
      try{assert.deepEqual(read(),expected)}finally{space.endStep()}
    }
  }
  for(const b of fleet)b.q.setFromAxisAngle(new V(0,1,0),.25)
  check()
  for(const b of fleet){b.q.identity();b.v.x=-1}
  check()
  for(const b of fleet)b.p.x=-b.p.x
  check()
  fleet[2].suspended=true
  check()
  fleet[3].suspended=true;fleet[2].suspended=false
  fleet.reverse()
  check(true)
})

test('coincident bodies using the same geometry keep their own collision identities',()=>{
  const space=new Space(()=>[]),a=body('a',[0,0,0]),probe=body('z',[1,0,0])
  const b=new Body({id:'b',owner:'cars',group:'car',position:[0,0,0],parts:[part]},2,
    {lobes:a.lobes,tensor:a.tensor,center:a.center})
  for(const target of [a,b,a]){
    const [hit]=space.pairs(0,undefined,[target,probe])
    assert.equal(hit.a,target)
    assert.equal(hit.b,probe)
  }
})
