import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3 as V} from 'three'
import {Grid} from '../src/geo.ts'
import {Body,currentBounds} from '../src/things/physics-and-ragdoll/body.ts'
import {nearbySupports} from '../src/things/physics-and-ragdoll/road.ts'
import {PhysicsService} from '../src/things/physics-and-ragdoll/service.ts'
import {Space} from '../src/things/physics-and-ragdoll/space.ts'
import {liveWorld} from '../src/things/physics-and-ragdoll/world.ts'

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

const part={id:'frame',shape:{kind:'box',half:[1,.25,.5]}}
function body(id,position,extra={}){
  return new Body({id,owner:'cars',group:'car',position,parts:[part],...extra},1)
}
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
