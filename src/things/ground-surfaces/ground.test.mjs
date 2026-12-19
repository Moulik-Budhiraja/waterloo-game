import assert from 'node:assert/strict'
import test from 'node:test'
import {ground,phys} from '../../../tests/world.mjs'
import {Surfaces,stations,margin} from './index.ts'
import {lawnAt} from '../../grass.ts'
import {floorType} from '../../sound.ts'
import {pathPoint,eastInset,course,line,unit} from '../../two-row-path.ts'
import {Terrain} from '../../terrain.ts'

const index=ground.surfaces=new Surfaces()
const terrain=new Terrain({tiles:[]},ground,{})
const tiles=[terrain.shape(0,0),terrain.shape(-256,0)]
test('the inclusive lawn cut controls footsteps and the rendered triangle',()=>{
 for(const d of [-.25,-.01,0,.01,.25,.5]){
  const p=pathPoint(51,eastInset(51)-3.2+d),hit=index.groundAt(...p)
  assert.equal(hit.code,d<0?1:4)
  assert.equal(ground.surface(...p),hit.code)
  assert.equal(floorType(ground,...p),d<0?'grass':'paving')
  assert.ok(Math.abs(hit.y-ground.at(...p))<.001)
  const offset=Number(hit.triangle.split('/')[1])*3
  const g=tiles[0]
  for(let i=0;i<3;i++)assert.equal(g.attributes.surface.getX(g.index.getX(offset+i)),hit.code)
  if(d>=0)assert.ok(!lawnAt(phys,...p))
 }
 assert.ok(Math.abs(index.groundAt(57.8,58.1).y-5.207)<.001)
})
test('both margins survive the narrowing and every emitted bend station',()=>{
 for(const [i,s] of [59,61.75,64.5].entries()){
  const [a,b]=margin(s,true),[c,d]=margin(s,false)
  assert.ok(Math.abs(Math.hypot(c-a,d-b)-(40+i)*course)<.002)
 }
 for(const east of [true,false])for(const s of stations(east)){
  const p=margin(s,east)
  assert.equal(index.groundAt(...p)?.part,'two-row')
  assert.ok(!lawnAt(phys,...p))
 }
 for(const {k} of line)for(let i=0;i<42;i++)assert.ok(1-k*((i+.5)*course-3.2)>0)
 assert.equal(unit,.305)
})
test('replacement survives disposal of previous buffers',()=>{
 const next=terrain.shape(0,0)
 for(const g of tiles){assert.ok(g.userData.extra<=65536);g.dispose()}
 assert.equal(index.tiles.size,1)
 next.dispose();next.dispose()
 assert.equal(index.tiles.size,0)
})

test('every split bend vertex remains on paving and every triangle retains its class',async()=>{
 const {pathAt}=await import('../../two-row-path.ts')
 const g=terrain.shape(0,0)
 let count=0,miss=0
 for(const group of index.tiles.get('0_0').values())for(const {v,part} of group){
  const x=v.reduce((s,p)=>s+p[0],0)/3,z=v.reduce((s,p)=>s+p[2],0)/3
  assert.equal(index.surface(x,z),part.code)
  if(part.id!=='two-row')continue
  for(const [u,,w] of v){
   const q=pathAt(u,w,3.21)
   if(!q||q.s<140||Math.abs(Math.abs(q.t)-3.2)>.002)continue
   count++
   if(index.groundAt(u,w)?.part!=='two-row'||index.surface(u,w)!==4||lawnAt(phys,u,w))miss++
  }
 }
 assert.ok(count>300)
 assert.equal(miss,0)
 g.dispose()
})
