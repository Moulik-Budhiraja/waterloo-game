import test from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float32BufferAttribute,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,
  PerspectiveCamera,PlaneGeometry,Ray,Scene,Vector3} from 'three'
import {Air} from '../src/horizon.ts'
import {Shelter} from '../src/shelter.ts'
import {Cover} from '../src/things/rain-rendering/cover.ts'
import {lines} from '../src/things/rain-rendering/lines.ts'
import {seeds} from '../src/things/rain-rendering/profile.ts'

const point=(x,y,z)=>({x,y,z})
function panel(y){
  const m=new Mesh(new PlaneGeometry(5,5))
  m.rotation.x=-Math.PI/2
  m.position.y=y
  return m
}
const tree={x:0,y:0,z:0,sx:1,sz:1,type:1,row:16018,h:6,turn:0,foliage:.5}

test('a late shelter refresh keeps the published texture aligned and retries a failed draw',()=>{
  const air=new Air(),scene=new Scene(),eye=new PerspectiveCamera()
  const roof=new Shelter(air,scene,[],true)
  let draws=0,fail=false,again=false
  const renderer={
    shadowMap:{enabled:true},getRenderTarget:()=>null,setRenderTarget(){},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(o){
      if(o!==scene)return
      draws++
      if(fail)throw Error('Interrupted')
      if(again)roof.invalidate()
    }
  }
  eye.position.set(165,7,-371)
  roof.update(renderer,eye)
  roof.invalidate()
  roof.invalidate()
  assert.deepEqual(air.roofCentre.value.toArray(),[165,-371])
  eye.position.x++
  fail=true
  assert.throws(()=>roof.update(renderer,eye),/Interrupted/)
  assert.deepEqual(air.roofCentre.value.toArray(),[165,-371])
  assert.equal(renderer.shadowMap.enabled,true)
  assert.equal(scene.matrixWorldAutoUpdate,true)
  fail=false
  again=true
  roof.update(renderer,eye)
  assert.deepEqual(air.roofCentre.value.toArray(),[166,-371])
  again=false
  roof.update(renderer,eye)
  roof.update(renderer,eye)
  assert.equal(draws,4)
})

test('city surface changes redraw only the affected shelter projection',()=>{
  const scene=new Scene(),eye=new PerspectiveCamera(),root=new Group(),outside=new Group()
  const door=panel(4),swap=panel(6),far=panel(5),excluded=panel(3)
  const panes=new InstancedMesh(new PlaneGeometry(4,4),new MeshBasicMaterial(),2)
  panes.setMatrixAt(0,new Matrix4().makeTranslation(1,2,3))
  panes.setMatrixAt(1,new Matrix4().makeTranslation(4,2,3))
  far.position.x=150
  root.add(door,panes,far)
  outside.add(excluded)
  scene.add(root,outside)
  const air=new Air(),roof=new Shelter(air,scene,[root],true)
  let draws=0
  const renderer={
    shadowMap:{enabled:false},getRenderTarget:()=>null,setRenderTarget(){},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(o,c){
      if(o!==scene)return
      if(o.matrixWorldAutoUpdate)o.updateMatrixWorld()
      c.updateMatrixWorld()
      draws++
    }
  }
  const draw=(expected,force=false)=>{
    const before=draws
    roof.invalidate(true)
    roof.update(renderer,eye,force)
    assert.equal(draws-before,Number(expected))
  }
  draw(true)
  for(let i=0;i<10;i++){
    far.position.x++
    excluded.position.y++
    draw(false)
  }
  eye.position.x=.51
  draw(true)
  assert.equal(air.roofCentre.value.x,1)
  draw(false)
  root.position.z=1
  draw(true)
  door.rotation.z=.2
  draw(true)
  door.geometry.attributes.position.needsUpdate=true
  draw(true)
  door.geometry.index.needsUpdate=true
  draw(true)
  door.geometry.setDrawRange(0,3)
  draw(true)
  panes.count=1
  draw(true)
  panes.setMatrixAt(0,new Matrix4().makeTranslation(3,2,4))
  panes.instanceMatrix.needsUpdate=true
  draw(true)
  draw(false)
  far.position.x=10
  draw(true)
  far.visible=false
  draw(true)
  door.visible=false
  root.add(swap)
  draw(true)
  swap.visible=false
  door.visible=true
  draw(true)
  draw(false)
  door.material.visible=false
  draw(true)
  draw(false)
  roof.invalidate()
  draw(true)
  draw(true,true)
  draw(false)
})

test('a shelter check shares its roof poses with the draw and leaves unrelated trees alone',()=>{
  const scene=new Scene(),eye=new PerspectiveCamera(),group=new Group(),other=new Group(),pane=panel(3)
  group.add(pane);scene.add(other,group)
  const roof=new Shelter(new Air(),scene,[group],false)
  let outside=0,updates=0,draws=0
  for(const node of [other,group]){
    const before=node.updateMatrixWorld
    node.updateMatrixWorld=function(force){
      if(this===other)outside++
      else updates++
      before.call(this,force)
    }
  }
  const renderer={
    shadowMap:{enabled:true},getRenderTarget:()=>null,setRenderTarget(){},
    getClearColor:c=>c,getClearAlpha:()=>1,setClearColor(){},clear(){},
    render(o,c){
      if(o!==scene)return
      if(o.matrixWorldAutoUpdate)o.updateMatrixWorld()
      c.updateMatrixWorld()
      assert.equal(pane.matrixWorld.elements[13],scene.position.y+group.position.y+pane.position.y)
      draws++
    }
  }
  function check(expected){
    roof.invalidate(true)
    roof.update(renderer,eye)
    assert.equal(scene.matrixWorldAutoUpdate,true)
    assert.deepEqual([draws,updates,outside],expected)
  }
  check([1,1,0])
  other.position.x=1
  check([1,2,0])
  scene.position.y=4
  check([2,3,0])
  group.position.y=6
  check([3,4,0])
  scene.updateMatrixWorld=function(force){Scene.prototype.updateMatrixWorld.call(this,force)}
  check([3,5,1])
  scene.matrixWorldAutoUpdate=false
  roof.invalidate(true)
  roof.update(renderer,eye)
  assert.equal(scene.matrixWorldAutoUpdate,false)
  assert.deepEqual([draws,updates,outside],[3,5,1])
})

test('vertical rain coverage matches exact ray hits at facets, seams, slopes and clearance limits',()=>{
  let state=17
  const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/2**32)
  const grid=new Cover(293,-298)
  const vertices=[]
  for(let i=0;i<230;i++){
    const x=292+4*random(),y=1+8*random(),z=-299+4*random()
    vertices.push(x,y,z,x+random(),y+random(),z,x,y+random(),z+(i%8?random():0))
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(vertices,3))
  grid.mesh(new Mesh(g))
  grid.tree({...tree,x:293,z:-298,h:22})
  const ray=new Ray(),out=new Vector3(),step=96/448
  function top(x,z){
    const c=grid.cells.get(Math.floor(x)*100000+Math.floor(z))
    let y=-Infinity
    if(!c)return y
    ray.origin.set(x,c.high+1,z)
    ray.direction.set(0,-1,0)
    for(const f of c.faces)if(f.high>y&&ray.intersectTriangle(f.a,f.b,f.c,false,out))y=Math.max(y,out.y)
    return y
  }
  for(let i=0;i<8000;i++){
    const k=i%g.attributes.position.count
    const x=i%4?292+4*random():g.attributes.position.getX(k)
    const z=i%4?-299+4*random():g.attributes.position.getZ(k)
    const h=top(x,z)
    assert.equal(grid.top(x,z),h)
    if(!Number.isFinite(h))continue
    const y=h-(i%2?.35:.351)
    const over=(u,v)=>top(x+u,z+v)>y+.35
    const expected=h>y+.35&&[-step,step].some(u=>[-step,step].some(v=>over(u,0)&&over(0,v)&&over(u,v)))
    assert.equal(grid.covered(point(x,y,z)),expected)
  }
})

test('local rain edits agree with a fresh load, including removals, instance changes and overlapping rooms',()=>{
  const group=new Group(),a=panel(2),b=panel(3),parent=new Group()
  const copies=new InstancedMesh(new PlaneGeometry(2,2).rotateX(-Math.PI/2),new MeshBasicMaterial(),2)
  copies.setMatrixAt(0,new Matrix4().makeTranslation(1,5,0))
  copies.setMatrixAt(1,new Matrix4().makeTranslation(-1,4,0))
  const pane=new Mesh(new PlaneGeometry(4,5))
  pane.position.y=2
  group.add(a,parent,copies);parent.add(b,pane)
  const roots=new Set([group]),map=new Cover(0,0),trees=[{...tree}]
  const rooms=[{outer:[[-2,-2],[2,-2],[2,2],[-2,2]],world:(x,z)=>[x,z],toRoom:p=>p,
    y:6,h:3,inside:(x,z)=>x<1&&Math.abs(z)<2}]
  function compare(ignore){
    map.load(roots,ignore,trees,rooms)
    const reference=new Cover(0,0).load(roots,ignore,trees,rooms)
    assert.equal(map.cells.size,reference.cells.size)
    for(let i=-18;i<=18;i++)for(let j=-9;j<=9;j++){
      const x=i/5,z=j/3,p=point(x,11,z),q=point(x+.03,.7,z-.02)
      assert.equal(map.top(x,z),reference.top(x,z))
      assert.equal(map.transmission(q),reference.transmission(q))
      assert.deepEqual(map.first(p,q),reference.first(p,q))
      assert.equal(map.blocked(p,q,i,j),reference.blocked(p,q,i,j))
      assert.equal(map.blocked(point(x,8,z),point(x,7,z),i,j),reference.blocked(point(x,8,z),point(x,7,z),i,j))
    }
  }
  compare()
  const face=map.cells.get(0).faces.find(f=>f.owner===a.id)
  assert.ok(face)
  compare()
  assert.ok(map.cells.get(0).faces.includes(face))
  parent.position.y=2;pane.rotation.y=.74;b.name='canopy'
  trees[0].foliage=1;rooms[0].y=2
  compare()
  copies.setMatrixAt(0,new Matrix4().makeTranslation(-1,7,-1))
  copies.instanceMatrix.needsUpdate=true
  compare()
  copies.count=1;trees.length=0;rooms.length=0
  compare(a)
  b.geometry.setDrawRange(3,3);group.remove(copies);parent.remove(pane)
  compare()
  const {position}=b.geometry.attributes
  position.setZ(2,2);position.needsUpdate=true
  b.geometry.computeBoundingBox()
  compare()
  b.geometry.index.setX(4,0);b.geometry.index.needsUpdate=true
  compare()
  group.remove(parent)
  compare()
  roots.clear()
  compare()
  assert.equal(map.cells.size,0)
})

test('a refresh preserves the first surveyed surface when coincident triangles have the same name',()=>{
  const first=panel(2),second=panel(2),root=new Group(),roots=new Set([root])
  for(const [m,code] of [[first,3],[second,6]]){
    m.name='platform'
    m.geometry.setAttribute('surface',new Float32BufferAttribute([code,code,code,code],1))
    root.add(m)
  }
  const grid=new Cover(0,0)
  function check(code){
    const sample=g=>g.load(roots,null,[]).first(point(.3,5,.2),point(.3,0,.2)).face.code
    assert.equal(sample(new Cover(0,0)),code)
    assert.equal(sample(grid),code)
  }
  check(3)
  first.geometry.attributes.surface.needsUpdate=true
  check(3)
  root.add(first)
  check(6)
  second.geometry.attributes.position.needsUpdate=true
  check(6)
  root.remove(second)
  check(3)
})

test('equal rain hits keep the first grid cell before considering mesh order within it',()=>{
  for(const swap of [false,true]){
    const xyz=(x,y,z)=>swap?[z,y,x]:[x,y,z]
    const pos=(x,y,z)=>point(...xyz(x,y,z))
    function platform(left,code){
      const g=new BufferGeometry()
      g.setAttribute('position',new Float32BufferAttribute([
        ...xyz(left,0,0),...xyz(1,0,0),...xyz(0,0,1)
      ],3))
      g.setAttribute('surface',new Float32BufferAttribute([code,code,code],1))
      const m=new Mesh(g)
      m.name='platform'
      return m
    }
    const paving=platform(0,3),water=platform(-1,6)
    const roots=new Set([paving,water]),grid=new Cover(0,0)
    function check(start,expected,end=.0625){
      grid.load(roots,null,[])
      const p=pos(start,.125,.25),q=pos(end,-.125,.25)
      const extra={amount:.000005},tip=pos(end,q.y-extra.amount,.25)
      assert.equal(grid.first(p,q).face.code,expected)
      assert.equal(grid.blocked(p,q,0,0,undefined,extra),true)
      assert.equal(extra.hit.face.code,expected)
      assert.equal(grid.landing(p,tip,extra).face.code,expected)
    }
    // Both hits lie over the paving. Only water belongs to the first cell.
    check(-.03125,6)
    check(.0625,6,-.03125)
    check(.03125,3)
    paving.geometry.attributes.position.needsUpdate=true
    check(-.03125,6)
    check(.03125,3)
    water.name='z-last'
    check(-.03125,3)
  }
})

test('shorelines cancel across tiles and return after the lake moves or a water surface changes',()=>{
  const grid=new Cover(0,0),left=panel(2),right=panel(2),roots=new Set([left])
  const surface=new Float32BufferAttribute([6,6,6,6],1)
  left.geometry.setAttribute('surface',surface)
  left.geometry.applyMatrix4(new Matrix4().makeRotationX(-Math.PI/2))
  right.geometry.copy(left.geometry).deleteAttribute('surface')
  left.rotation.x=right.rotation.x=0
  right.name='Silver Lake'
  right.position.x=5
  function check(size,lake=right){
    grid.load(roots,null,[],[],lake)
    const ref=new Cover(0,0)
    for(const m of roots)ref.mesh(m)
    if(lake)ref.mesh(lake)
    assert.equal(grid.banks.size,size)
    assert.deepEqual([...grid.banks],[...ref.banks])
    const hit=g=>g.first(point(0,4,0),point(0,0,0))
    assert.deepEqual(hit(grid),hit(ref))
  }
  check(6)
  check(6)
  right.position.x++
  check(8)
  surface.array.fill(2);surface.needsUpdate=true
  check(4)
  surface.array.fill(6);surface.needsUpdate=true
  check(8)
  left.geometry.deleteAttribute('surface')
  check(4)
  check(0,null)
  right.name='building'
  check(0)
  roots.clear()
  check(0,null)
})

test('a roof placed between an update and a view masks the same drop until wrap',()=>{
  const grid=new Cover(0,0),roots=new Set(),seed=seeds(),camera=new PerspectiveCamera()
  seed.set([0,1/23,0,.5])
  grid.load(roots,null,[])
  const rain=lines(seed,()=>grid,{display(){}},()=>({D:1,weight:1}),()=>true)
  rain.observer.step({x:0,y:0,z:0,time:0},new Float64Array(2),new Float32Array(4))
  assert.equal(rain.trace().slot.dead,false)
  roots.add(panel(2));grid.load(roots,null,[])
  rain.observer.view(camera)
  assert.equal(rain.trace().slot.dead,true)
  roots.clear();grid.load(roots,null,[])
  rain.observer.view(camera)
  assert.equal(rain.trace().slot.dead,true)
})

test('dense rain cells keep exact hits across height bands, negative seams and edits',()=>{
  const vertices=[]
  for(let i=0;i<=64;i++){
    const y=i/16
    vertices.push(-1,y,-1,0,y,-1,-1,y,0)
  }
  function panel(points){
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    return new Mesh(g)
  }
  const grid=new Cover(0,0),layers=panel(vertices),roots=new Set([layers])
  grid.load(roots,null,[])
  const drop=(a,b)=>grid.first(point(-.75,a,-.75),point(-.74,b,-.75))
  for(let i=0;i<=64;i++){
    const y=i/16
    for(const d of [-1/64,1/64]){
      const hit=drop(y+d,y-d)
      assert.equal(hit.face.a.y,y)
      assert.equal(hit.t,.5)
    }
  }
  assert.equal(drop(4,-1).face.a.y,63/16)
  assert.equal(grid.top(-.75,-.75),4)
  // The last covered x rounds up to the next quarter if converted to a
  // fraction of the cell before scaling. Keep both sides of the seam.
  const edge=panel([-.5,5,-.75,-.25,5,-.75,-.25,5,-.5])
  edge.position.x=-(2**-54)
  roots.add(edge)
  grid.load(roots,null,[])
  assert.equal(grid.top(-.25+edge.position.x,-.625),5)
  assert.equal(grid.top(-.25,-.625),-Infinity)
  roots.delete(edge)
  layers.position.y=-1
  grid.load(roots,null,[])
  assert.equal(grid.top(-.25+edge.position.x,-.625),-Infinity)
  assert.equal(grid.top(-.75,-.75),3)
  assert.equal(drop(3.01,2.99).face.a.y,3)
  grid.mesh(panel([-1,6,-1,0,6,-1,-1,6,0]))
  assert.equal(grid.top(-.75,-.75),6)
  assert.equal(drop(6.01,5.99).face.a.y,6)
})

test('the slanted drop and extended landing ray can hit different triangles',()=>{
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute([
    .5,.5,0, 1,.5,0, .5,.5,1,
    0,.25,0, 1,.25,0, 0,.25,1
  ],3))
  const grid=new Cover(0,0)
  grid.mesh(new Mesh(geometry))
  const p=new Vector3(.25,1,.25),tip=new Vector3(.75,0,.25),end=new Vector3()
  const ray=new Ray(),hit=new Vector3(),probe={amount:.000005}
  // The visible tip grazes the high ledge. Its extension goes under
  // that edge. Compare each result to its own original Three.js ray.
  function independent(q){
    ray.origin.copy(p)
    ray.direction.subVectors(q,p)
    for(const f of grid.cells.get(0).faces){
      if(!ray.intersectTriangle(f.a,f.b,f.c,false,hit))continue
      const t=hit.sub(ray.origin).dot(ray.direction)/ray.direction.lengthSq()
      if(t>0&&t<=1+1e-10)return {id:f.id,t:Math.min(1,t),face:f}
    }
    return null
  }
  for(let i=-64;i<=64;i++){
    tip.x=.75+i/2**22
    end.copy(tip)
    end.y-=probe.amount
    assert.equal(grid.blocked(p,tip,0,0,undefined,probe),true)
    assert.deepEqual(grid.first(p,tip),independent(tip))
    assert.deepEqual(probe.hit,independent(end))
    assert.deepEqual(grid.landing(p,end,probe),independent(end))
    if(!i){
      assert.equal(grid.first(p,tip).face.high,.5)
      assert.equal(grid.landing(p,end,probe).face.high,.25)
    }
  }
  // An edited segment or a different survey must get a fresh query.
  assert.equal(grid.landing(p,point(.2,.75,.2),probe),null)
  assert.equal(new Cover(0,0).landing(p,end,probe),null)
})

test('the rain column index follows mesh moves, tree removal, and sparse cells',()=>{
  for(const radius of [0,4.5,32,124]){
    const g=new Cover(-12.25,-994.75,radius),mesh=panel(2),root=new Group()
    mesh.position.set(g.x,2,g.z)
    root.add(mesh)
    const survey=trees=>g.load(new Set([root]),null,trees)
    function verify(){
      for(let x=-25;x<-3;x++)for(let z=-1002;z<-988;z++)
        assert.equal(g.cells.at(x,z),g.cells.get(x*100000+z))
    }
    survey([{...tree,x:g.x,z:g.z}])
    verify()
    assert.ok(Math.abs(g.top(g.x,g.z)-2)<1e-12)
    const cell=g.cells.get(-13*100000-995)
    mesh.position.x+=6
    mesh.position.y+=2
    survey([])
    assert.equal(g.top(g.x,g.z),-Infinity)
    verify()
    root.clear()
    survey([])
    assert.equal(g.cells.size,0)
    const outside=-23*100000-992
    g.cells.set(outside,cell)
    verify()
    g.cells.delete(outside)
    verify()
    g.cells.set(-13*100000-995,cell)
    verify()
    g.cells.clear()
    verify()
  }
})

test('a short rain segment can reach a tilted face after its world hit rounds back onto the tip',()=>{
  const grid=new Cover(0,0)
  const y=1e6,unit=2**-33
  const p=new Vector3(.25,y,.25),q=new Vector3(.25,y-unit,.25)
  const a=new Vector3(0,y-unit,0),b=new Vector3(1,y-2*unit,0),c=new Vector3(0,y-unit,1)
  const face={id:'slope',a,b,c,low:b.y,high:a.y}
  grid.insert(0,0,1,1,a.y,face)
  const ray=new Ray(p,new Vector3().subVectors(q,p))
  assert.deepEqual(ray.intersectTriangle(a,b,c,false,new Vector3()),q)
  assert.equal(grid.first(p,q)?.face,face)
  const probe={amount:unit}
  grid.blocked(p,q,0,0,undefined,probe)
  assert.equal(probe.hit?.face,face)
  assert.equal(probe.hit.t,.5)
  assert.equal(grid.first(p,new Vector3(.25,y+unit,.25)),null)
})

test('falling rain keeps side hits, sloping edges and both tip lengths in dense columns',()=>{
  const wall=.25+1/128
  function grid(copies){
    const geometry=new BufferGeometry(),vertices=[]
    for(let i=0;i<copies;i++)vertices.push(
      wall,.25,0, wall,1,0, wall,.25,1,
      0,.5,0, .5,.75,0, 0,.5,.5,
      .5,.625,0, 1,.625,0, .5,.625,1,
      0,5,0, 1,5,0, 0,5,1)
    geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
    const g=new Cover(0,0)
    g.mesh(new Mesh(geometry))
    return g
  }
  const sparse=grid(1),dense=grid(10),probe={amount:.000005}
  const project=hit=>hit&&[hit.t,hit.face.a,hit.face.b,hit.face.c]
  let hits=0,extensions=0
  for(const x of [.25,wall,.5,.75])for(const distance of [0,.03125,1/32+2**-20,-.03125])
    for(const dy of [.15,.21875,.27,.55])for(const y of [.53,.625002,.625,.72]){
      const a=point(x-distance/2,y+dy,.125),tip=point(x+distance/2,y,.125)
      const end=point(tip.x,y-probe.amount,tip.z)
      const hit=sparse.first(a,tip),landing=sparse.first(a,end)
      if(hit)hits++
      if(!hit&&landing)extensions++
      assert.deepEqual(project(dense.first(a,tip)),project(hit))
      assert.equal(dense.blocked(a,tip,0,0,undefined,probe),sparse.blocked(a,tip,0,0))
      assert.deepEqual(project(dense.landing(a,end,probe)),project(landing))
    }
  assert.ok(hits&&extensions)
})

test('short drops crossing many thin height bands keep interior and extended-tip hits',()=>{
  const grid=new Cover(0,0),vertices=[]
  // Fill several words on the far side of the cell, leaving an empty
  // column, an interior shelf and one ledge at the extended tip.
  for(let i=0;i<72;i++){
    const y=i/512
    vertices.push(.75,y,0, 1,y,0, 1,y,1)
  }
  vertices.push(0,.0625,0, .25,.0625,0, 0,.0625,.25,
    0,0,.5, .25,0,.5, 0,0,.75)
  grid.mesh(new Mesh(new BufferGeometry().setAttribute('position',new Float32BufferAttribute(vertices,3))))
  const a=point(.05,.2,.05),b=point(.055,-.01,.05)
  assert.equal(grid.first(a,b).face.a.y,.0625)
  a.z=b.z=.38
  assert.equal(grid.first(a,b),null)
  a.z=b.z=.55
  b.y=.000002
  const tip={amount:.000005}
  assert.equal(grid.blocked(a,b,1,0,undefined,tip),false)
  assert.equal(grid.landing(a,point(b.x,b.y-tip.amount,b.z),tip).face.a.y,0)
})

test('falling and vertical rays find the last bit of a word and a short final group',()=>{
  for(const count of [5,31,32,33,63,64,65,70]){
    const grid=new Cover(0,0),points=[]
    for(let i=0;i<count;i++){
      // The ledge lies strictly between the tip bands. Other faces
      // cover the top and bottom bands away from the test column.
      const last=i===count-1,x=last?0:.75,y=last?.5:i%2
      points.push(x,y,0, x+.25,y,0, x,y,.25)
    }
    grid.mesh(new Mesh(new BufferGeometry().setAttribute('position',new Float32BufferAttribute(points,3))))
    const a=point(.0625,.625,.0625),b=point(.0625,.375,.0625),probe={amount:.000005}
    assert.equal(grid.top(a.x,a.z),.5)
    assert.equal(grid.top(.5,.5),-Infinity)
    assert.equal(grid.blocked(a,b,0,0,undefined,probe),true)
    assert.equal(grid.first(a,b).t,.5)
    assert.equal(grid.landing(a,point(b.x,b.y-probe.amount,b.z),probe).face.a.y,.5)
    assert.equal(grid.first(point(.0625,2,.0625),point(.0625,-1,.0625)).t,.5)
    assert.equal(grid.first(point(.5,2,.5),point(.5,-1,.5)),null)
  }
})

test('a changed room ceiling invalidates a vertical rain bound even with the same faces',()=>{
  const geometry=new BufferGeometry(),vertices=[]
  for(let i=0;i<16;i++)vertices.push(0,.75,0, 1,.75,0, 0,.75,1)
  vertices.push(.8,2,.8, 1,2,.8, .8,2,1)
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  const g=new Cover(0,0),roots=new Set([new Mesh(geometry)])
  const a=point(.125,1.125,.125),tip=point(.125,.875,.125)
  const room={outer:[[0,0],[1,0],[1,1],[0,1]],world:(x,z)=>[x,z],toRoom:p=>p,y:0,h:2**53,inside:()=>false}
  g.load(roots,null,[])
  assert.equal(g.blocked(a,tip,0,0),false)
  // Exaggerate the ceiling so rounding the vertical ray's distance
  // changes the height recovered from the same triangle.
  g.load(roots,null,[],[room])
  assert.equal(g.top(tip.x,tip.z),1)
  assert.equal(g.blocked(a,tip,0,0),true)
  g.load(roots,null,[])
  assert.equal(g.blocked(a,tip,0,0),false)
})

test('a partly surveyed indexed roof retains draw offsets, crossing faces and edge contacts',()=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([
    -1,8,-1, 1,8,-1, 0,8,1,     // outside the draw range
    -4,2,-4, 4,2,-4, 0,2,4,     // crosses the survey with all vertices outside
    2,3,0, 3,3,0, 2,3,1,        // touches its eastern edge
    9,5,-1, 11,5,-1, 10,5,1,
  ],3))
  const far=Array(300).fill([9,10,11]).flat()
  g.setIndex([0,1,2,...far,3,4,5,6,7,8,...far,0,1,2])
  g.setDrawRange(3,2*far.length+6)
  const slab=new Mesh(g)
  slab.name='slab'
  const map=new Cover(0,0,2).load(new Set([slab]),null,[])
  const hit=(x,z)=>map.first(point(x,10,z),point(x,0,z))?.face.id
  assert.equal(hit(0,0),'slab/0/301')
  assert.equal(hit(2,.25),'slab/0/302')
  assert.deepEqual(map.cells.get(0).faces.map(f=>f.id),['slab/0/301'])
})

test('rain survey bounds use transformed coordinates and custom position readers',()=>{
  const g=new BufferGeometry()
  const pos=new Float32BufferAttribute([9,5,-1, 11,5,-1, 10,5,1, 0,0,0],3)
  g.setAttribute('position',pos)
  g.setIndex(Array(300).fill([0,1,2]).flat())
  const slab=new Mesh(g)
  const hit=()=>new Cover(0,0,2).load(new Set([slab]),null,[]).first(point(0,10,0),point(0,0,0))
  assert.equal(hit(),null)
  slab.position.x=-10
  slab.updateMatrixWorld()
  assert.equal(hit().t,.5)
  slab.position.x=0
  slab.updateMatrixWorld()
  const get=pos.getX.bind(pos)
  pos.getX=i=>get(i)-10
  assert.equal(hit().t,.5)

  // Reading an attribute can itself change the next coordinate.
  // Only the second face presents its vertices inside the survey.
  delete pos.getX
  const outside=pos.array,inside=outside.map((v,i)=>i%3===0?v-10:v)
  let reads=0
  Object.defineProperty(pos,'array',{get:()=>Math.floor(reads++/9)===1?inside:outside})
  const map=new Cover(0,0,2)
  slab.name='changing'
  map.mesh(slab)
  assert.equal(map.first(point(0,10,0),point(0,0,0)).face.id,'changing/0/1')
})

test('rain hits and held column lists keep the same public faces through mesh edits',()=>{
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute([0,2,0, 2,2,0, 0,2,2, 2,2,2],3))
  g.setIndex([0,1,2,2,1,3])
  const slab=new Mesh(g),roots=new Set([slab])
  slab.name='walk'
  const map=new Cover(0,0).load(roots,null,[])
  const p=point(.25,4,.25),q=point(.25,0,.25)
  const hit=map.first(p,q)
  const column=map.cells.get(0),list=column.faces
  assert.equal(hit.face,list[0])
  assert.equal(hit.face,map.cells.get(100001).faces[0])
  assert.equal(hit.face.id,'walk/0/0')
  assert.equal(hit.face.owner,slab.id)
  assert.deepEqual({...column}.faces,list)
  assert.equal(new Set(list.flatMap(f=>[f.a,f.b,f.c])).size,6)
  assert.deepEqual(list[0].b,list[1].b)
  list[0].b.y++
  assert.equal(list[1].b.y,2)
  assert.ok(map.first(p,q).t<hit.t)
  list[0].b.y--

  const other=panel(1)
  roots.add(other)
  map.load(roots,null,[])
  assert.equal(column.faces,list)
  assert.equal(list[0],hit.face)
  assert.ok(list.find(f=>f.owner===other.id).a instanceof Vector3)
  slab.position.y=1
  slab.name='raised'
  map.load(roots,null,[])
  const raised=map.first(p,q)
  assert.equal(raised.face.id,'raised/0/0')
  assert.equal(raised.t,.25)
  assert.equal(list.find(f=>f.owner===slab.id),raised.face)
  assert.ok(!list.includes(hit.face))
  assert.deepEqual(hit.face.b.toArray(),[2,2,0])
  roots.delete(slab)
  map.load(roots,null,[])
  assert.ok(list.every(f=>f.owner===other.id))
})

test('dense rain surveys preserve exact transformed coordinates until the next revision',()=>{
  const vertices=[],n=220
  for(let i=0;i<n;i++){
    const h=i/1024
    vertices.push(0,h,0, 1,h,0, 0,h,1)
  }
  const g=new BufferGeometry(),position=new Float32BufferAttribute(vertices,3)
  g.setAttribute('position',position)
  const m=new Mesh(g),offset=2+2**-32
  m.position.y=offset
  const roots=new Set([m]),grid=new Cover(0,0).load(roots,null,[])
  const top=offset+(n-1)/1024,p=point(.125,3,.125),q=point(.125,1,.125)
  position.array.fill(0)
  m.position.y=4
  assert.equal(grid.top(p.x,p.z),top)
  const hit=grid.first(p,q)
  assert.equal(hit.t,(3-top)/2)
  const list=grid.cells.get(0).faces
  assert.equal(hit.face,list[n-1])
  for(let i=0;i<n;i++){
    const f=list[i],h=offset+i/1024
    assert.equal(f.id,m.id+'/0/'+i)
    assert.deepEqual(f.a.toArray(),[0,h,0])
    assert.deepEqual(f.b.toArray(),[1,h,0])
    assert.deepEqual(f.c.toArray(),[0,h,1])
  }
  position.needsUpdate=true
  g.computeBoundingBox()
  grid.load(roots,null,[])
  assert.equal(grid.first(p,q),null)
  assert.equal(hit.face.a.y,top)
})

test('packed and inspected faces give identical roof heights and paired splash hits on a slope',()=>{
  const points=[],g=new BufferGeometry()
  for(let i=0;i<72;i++){
    const y=i/32
    points.push(0,y,0, 1,y+.125,0, 0,y-.25,1, 1,y+.125,0, 1,y-.125,1, 0,y-.25,1)
  }
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  const roof=new Mesh(g)
  roof.position.y=2**-32
  const roots=new Set([roof]),packed=new Cover(0,0).load(roots,null,[]),inspected=new Cover(0,0).load(roots,null,[])
  const faces=inspected.cells.get(0).faces
  assert.equal(faces.length,144)
  function sample(grid,x,z,y){
    const top=grid.top(x,z),above=point(x,top+y,z),tip=point(x+.03,top+.01,z-.01)
    const more={amount:.125}
    const blocked=grid.blocked(above,tip,0,0,undefined,more)
    const hit=grid.landing(above,point(tip.x,tip.y-more.amount,tip.z),more)
    return {top,blocked,hit}
  }
  for(const side of [-1,0,1]){
    for(let i=1;i<=30;i++){
      const x=i/32,z=1-x+side*2**-36
      assert.deepEqual(sample(packed,x,z,.4),sample(inspected,x,z,.4))
    }
  }
  // A hit publishes only its own triangle. Subsequent tests can encounter
  // inspected and packed faces in a single column, in either order.
  for(const start of [2.25,1.25,.1]){
    const a=point(.15,start,.35),b=point(.45,start-.35,.57)
    assert.deepEqual(packed.first(a,b),inspected.first(a,b))
  }
})

test('indexed rain pages keep signed zeros, slot collisions and independent hit vertices',()=>{
  const data=new Float32Array(3*259)
  data.set([-0,2,-0, 1,2,-0, 0,2,1])
  data.set([-.25,3,-.25, .75,3,-.25, -.25,3,.75],3*256)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(data,3))
  // Offsets differing by 256 vertices occupy the same scratch slots.
  g.setIndex(Array(150).fill([0,1,2,256,257,258]).flat())
  const roof=new Mesh(g)
  const survey=()=>new Cover(0,0).load(new Set([roof]),null,[])
  const direct=survey()
  const read=g.index.getX.bind(g.index)
  g.index.getX=i=>read(i)
  const expected=survey()
  const a=direct.cells.get(0).faces,b=expected.cells.get(0).faces
  assert.equal(a.length,300)
  assert.deepEqual(a,b)
  assert.equal(a[0].a.x,0)
  assert.equal(a[1].a.y,3)
  assert.notEqual(a[0].a,a[2].a)
  const down=grid=>grid.first(point(.1,4,.1),point(.1,0,.1))
  assert.deepEqual(down(direct),down(expected))
  assert.equal(down(direct).t,.25)
})

test('a custom surface reader can change later positions in an indexed rain batch',()=>{
  const g=new BufferGeometry(),pos=new Float32BufferAttribute([0,1,0, 1,1,0, 0,1,1],3)
  const surface=new Float32BufferAttribute([1,1,1],1)
  g.setAttribute('position',pos)
  g.setAttribute('surface',surface)
  g.setIndex(Array(260).fill([0,1,2]).flat())
  let reads=0
  surface.getX=()=>{
    if(++reads===1)pos.getY=()=>2
    return 1
  }
  const map=new Cover(0,0)
  map.mesh(new Mesh(g))
  const faces=map.cells.get(0).faces
  assert.equal(reads,260)
  assert.equal(faces[0].b.y,1)
  assert.equal(faces[1].b.y,2)
  assert.equal(map.top(.1,.1),2)
})

test('adjacent rain surveys share only the mask, keeping the new hit and owner',()=>{
  function roof(name){
    const g=new BufferGeometry(),points=[]
    for(let i=0;i<24;i++){
      const y=i/8
      points.push(0,y,0, 1,y,0, 0,y,1)
    }
    g.setAttribute('position',new Float32BufferAttribute(points,3))
    const mesh=new Mesh(g)
    mesh.name=name
    return mesh
  }
  const first=roof('east'),second=roof('west')
  const previous=Cover.forDrops(0,0).load(new Set([first]),null,[])
  const next=Cover.forDrops(9.5,0).load(new Set([second]),null,[])
  const hit=grid=>grid.first(point(.2,3,.2),point(.21,2.75,.2))
  const a=hit(previous),mask=previous.cells.get(0).mask
  assert.ok(mask)
  assert.throws(()=>{a.face.b.y++},TypeError)
  next.reuseMasks(previous)
  assert.equal(next.cells.get(0).mask,mask)
  const b=hit(next)
  assert.equal(a.t,b.t)
  assert.equal(a.face.owner,first.id)
  assert.equal(b.face.owner,second.id)
  assert.equal(b.id,'west/0/23')
  assert.notEqual(a.face,b.face)
  assert.equal(next.cells.get(0).faces[23],b.face)
  second.position.y=1
  next.load(new Set([second]),null,[])
  assert.equal(next.top(.2,.2),31/8)
  assert.equal(previous.top(.2,.2),23/8)
  assert.equal(previous.cells.get(0).mask,mask)
})

test('rain masks check every vertex, the beam origin and exposed lists before reuse',()=>{
  function survey(x,flip=false,rooms=[],grid=Cover.forDrops(x,0)){
    const geometry=new BufferGeometry(),points=[]
    for(let i=0;i<24;i++){
      const y=i/8
      if(flip&&i===23)points.push(1,y,1, 1,y,0, 0,y,1)
      else points.push(0,y,0, 1,y,0, 0,y,1)
    }
    geometry.setAttribute('position',new Float32BufferAttribute(points,3))
    return grid.load(new Set([new Mesh(geometry)]),null,[],rooms)
  }
  const a=survey(0)
  assert.equal(a.top(.125,.125),23/8)
  const changed=survey(9.5,true)
  changed.reuseMasks(a)
  assert.equal(changed.cells.get(0).mask,undefined)
  assert.equal(changed.top(.125,.125),22/8)
  const room={outer:[[0,0],[1,0],[1,1],[0,1]],world:(x,z)=>[x,z],y:0,h:9}
  const high=survey(-9.5,false,[room])
  high.reuseMasks(a)
  assert.equal(high.cells.get(0).mask,undefined)
  assert.equal(high.top(.125,.125),23/8)
  const live=survey(0,false,[],new Cover(0,0))
  live.reuseMasks(a)
  assert.equal(live.cells.get(0).mask,undefined)
  const again=survey(10)
  a.cells.get(0).faces.reverse()
  again.reuseMasks(a)
  assert.equal(again.cells.get(0).mask,undefined)
})
