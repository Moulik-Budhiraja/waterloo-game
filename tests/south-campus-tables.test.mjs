import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshBasicMaterial,Vector3} from 'three'
import {ArtsFurniture,asset,feet,settle,size} from '../src/arts-furniture.ts'
import {beside,centre,diners,layout,mapped,pitch,replaced,yaw} from '../src/south-campus-tables.ts'
import {local} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {Interiors} from '../src/interiors.ts'
import {site,phys,plan,labels,data} from './world.mjs'

const items=site.southTables.items
const bytes=await readFile(new URL('../public/assets/'+asset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
scene.updateMatrixWorld(true)
const at=(u,v)=>local(...centre,yaw,u,v)
const open=(u,v)=>{const [x,z]=at(u,v);return !phys.blocked(x,phys.height(x,z),z)}

test('one mapped picnic table becomes two tables and four benches',()=>{
  assert.deepEqual(items.map(f=>f.model),['Table','Backless','Backless','Table','Backless','Backless'])
  assert.equal(data.props.filter(([x,z,t])=>replaced(x,z,t)).length,1)
  assert.ok(!replaced(...mapped,'bench')&&!replaced(-29.88,213.51,'table'))
  // Nothing of the old table remains in the way.
  const [a,b]=[items[0],items[3]]
  assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-pitch)<1e-6&&pitch>size.Table.w)
  for(const p of data.props.map(beside))if(Math.hypot(p[0]-centre[0],p[1]-centre[1])<8&&p[2]!=='table'){
    const [u,v]=local(0,0,-yaw,p[0]-centre[0],p[1]-centre[1])
    assert.ok(Math.abs(u)>3.3||Math.abs(v)>1.9,p.join())
  }
})
test('the pieces stand on the strip and share one level along the boards',()=>{
  const v=new Vector3()
  for(const f of items){
    const {x,w,z,d}=feet[f.model]
    for(const s of [-1,1])for(const c of z)for(const e of [-.5,.5]){
      v.set(s*x,0,c+e*d).applyMatrix4(f.matrix)
      const gap=v.y-plan.terrain.at(v.x,v.z)-.008
      assert.ok(gap>-settle-.001&&gap<.018,`${f.id} foot ${gap}`)
    }
  }
  // Butted boards meet without a step that would catch a tray.
  for(const [a,b] of [[0,3],[1,4],[2,5]]){
    const ends=[-1,1].flatMap(s=>[-1,1].map(t=>[site.southTables.surface(a,s*1.2,0),site.southTables.surface(b,t*1.2,0)]))
    const [p,q]=ends.sort((m,n)=>m[0].distanceTo(m[1])-n[0].distanceTo(n[1]))[0]
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.15&&Math.abs(p.y-q.y)<.025,`${a}-${b} step ${p.y-q.y}`)
  }
})
test('surface coordinates lie on the modelled boards, for books and food',()=>{
  const own=scene.getObjectByName('TableTimber'),v=new Vector3()
  let top=-9
  own.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)top=Math.max(top,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y)}})
  const f=items[0],up=new Vector3().setFromMatrixColumn(f.matrix,1)
  for(const [a,b] of [[0,0],[-1.1,.4],[1.1,-.4]]){
    const p=site.southTables.surface(0,a,b)
    const h=p.clone().sub(new Vector3().setFromMatrixPosition(f.matrix)).dot(up)
    assert.ok(Math.abs(h-top)<.0015,h+' '+top)
    assert.ok(p.y-plan.terrain.at(p.x,p.z)>.7&&p.y-plan.terrain.at(p.x,p.z)<.79)
  }
  assert.equal(site.southTables.surface(0,1.3,0),undefined)
  assert.equal(site.southTables.surface(0,0,.5),undefined)
  try{
    site.southTables.set(0,{timber:false})
    assert.equal(site.southTables.surface(0,0,0),undefined)
  }finally{site.southTables.set(0,{timber:true})}
})
test('every seat can be used from the open side and hands, knees and pack clear',()=>{
  const rooms=new Interiors(phys,labels),hush={selected:[]}
  let used=0
  for(const f of items.filter(f=>f.model!=='Table')){
    for(const [i,s] of f.seats.entries()){
      const c=(s.x-f.x)*Math.sin(f.yaw)+(s.z-f.z)*Math.cos(f.yaw)
      assert.ok(c+.53<.85-size.Table.d/2,'hands') // reach in front of the seat
      assert.ok(.457+.16<size.Table.h-.0368-.011,'thighs under the plate')
      const [x,z]=local(f.x,f.z,f.yaw,[-.6,0,.6][i],-.8)
      const p=new Walker(),cam=new Chase(),life=new Life(),y=phys.height(x,z),a=Math.atan2(x-s.x,z-s.z)
      assert.ok(!phys.blocked(x,y,z),'approach')
      p.teleport(x,y,z,a);cam.place(a,.2)
      life.act(p,cam,rooms,site,hush,{})
      assert.ok(f.seats.includes(life.seat?.point),f.id+' seat '+i)
      life.act(p,cam,rooms,site,hush,{})
      assert.ok(!life.seat&&Math.hypot(p.x-x,p.z-z)<.01)
      used++
    }
  }
  assert.equal(used,12)
})
test('a walker can go all the way round and ten places stay free',()=>{
  for(let u=-3.4;u<=3.4;u+=.1)for(const v of [-1.75,1.75])assert.ok(open(u,v),`side ${u.toFixed(1)},${v}`)
  for(let v=-1.75;v<=1.75;v+=.1)for(const u of [-3.1,3.1])assert.ok(open(u,v),`end ${u},${v.toFixed(1)}`)
  for(const v of [-1.1,-.45,.45,1.1])assert.ok(!open(1.2,v),'through '+v)
  const seats=items.flatMap(f=>f.seats)
  assert.equal(diners.length,2)
  for(const d of diners)assert.equal(seats.filter(s=>Math.hypot(s.x-d.x,s.z-d.z)<.02).length,1)
})
test('a table can be taken away, and the set swaps to light models far off',()=>{
  const f=items[3],[x,z]=local(f.x,f.z,f.yaw,1.2,0),mid=()=>phys.blocked(x,f.y+.2,z)
  assert.ok(mid())
  try{site.southTables.set(3,{present:false});assert.ok(!mid())}finally{site.southTables.set(3,{present:true})}
  assert.ok(mid())
  const own=new ArtsFurniture(site,new MeshBasicMaterial(),layout);own.adopt(scene)
  const cost=d=>{own.update(centre[0]+d,centre[1]);const m=own.group.children.filter(m=>m.visible);return [m.length,m.reduce((t,m)=>t+m.count*m.geometry.index.count/3,0)]}
  const [nearDraws,near]=cost(0),[farDraws,far]=cost(60)
  assert.ok(nearDraws<=5&&near<12000,nearDraws+' '+near)
  assert.ok(farDraws<=5&&far<900,farDraws+' '+far)
  assert.deepEqual(cost(400),[0,0])
  const loose=own.take(0)
  assert.equal(loose.children.length,2)
})
test('the court is paved evenly up to the lawn',()=>{
  const under=(u,v)=>plan.terrain.surface(...at(u,v))
  const paving=under(-6,-5)
  for(const [u,v] of [[-3.5,0],[3.5,0],[0,-2],[0,2],[4,-2],[3.5,-5]])assert.equal(under(u,v),paving,`${u},${v}`)
})
