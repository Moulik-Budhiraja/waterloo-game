import test from 'node:test'
import assert from 'node:assert/strict'
import {Batch,STONE} from '../src/mesh.ts'
import {data,plan,phys,site,ground} from './world.mjs'
import {oldPostApron,oldPostEntrance} from '../src/old-post-apron.ts'
import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'
import {landing} from '../src/travel.ts'

test('Old Post driveway follows the curb bend and covers the grass up to the sidewalk',()=>{
  const matches=data.streetPlan.curbs.map(oldPostEntrance).filter(Boolean)
  assert.equal(matches.length,1)
  const {before,flush,after}=matches[0]
  assert.deepEqual(before.at(-1),flush[0])
  assert.deepEqual(after[0],flush.at(-1))
  assert.deepEqual(flush[1],[-1228.94,303.4])
  const length=([x,z],[u,v])=>Math.hypot(x-u,z-v)
  assert.ok(Math.abs(length(flush[0],flush[1])+length(flush[1],flush[2])-4.85)<.05)
  assert.ok(length(...before.slice(-2))>1.12&&length(...after.slice(0,2))>1.12)
  for(const along of [-2,0,2])for(const across of [-1.8,-.5,0,1.8]){
    const x=-1229.665+.828104*along-.560574*across,z=305.861+.560574*along+.828104*across
    assert.ok(oldPostApron(x,z),[x,z].join())
    assert.equal(floorType(plan.terrain,x,z),'paving')
    assert.equal(lawnAt(phys,x,z),false)
  }
  // Grass blades can reach beyond their planting point.
  assert.ok(!oldPostApron(-1231.7,304)&&!lawnAt(phys,-1231.7,304))
  for(const p of [[-1233,303],[-1226.5,306.5],[-1228,302],[-1231.5,309]])assert.ok(!oldPostApron(...p))
})

function walk(a,b,n){
  let [x,z]=a,step=0
  for(let i=1;i<n;i++){
    const [u,v]=a.map((c,j)=>c+(b[j]-c)*i/(n-1))
    const y=plan.floor(x,z),[X,Z]=phys.move(x,z,y,u-x,v-z)
    assert.ok(Math.hypot(X-u,Z-v)<.005&&!phys.wet(X,Z)&&!phys.blocked(X,y+.14,Z),[u,v].join())
    step=Math.max(step,Math.abs(plan.floor(X,Z)-y))
    x=X;z=Z
  }
  return Math.ceil(step*1000)
}

test('Old Post approach, next bend and apron stay open in both directions',t=>{
  const end=[-1223.695,311.107]
  assert.equal(landing(phys,...end)?.offset,0)
  for(const [a,b,n,limit] of [
    [[-1179.149,330.288],end,195,16],
    [end,[-1235.07,303.41],57,50],
    [[-1235.07,303.41],[-1245.28,296.4],52,50],
    [[-1227.6,302.6],[-1230.04,307.8],25,50]
  ]){
    const steps=[walk(a,b,n),walk(b,a,n)]
    t.diagnostic(n+' points each way, maximum steps in mm '+steps.join(', '))
    assert.ok(steps.every(s=>s<=limit))
  }
})

test('the street mesh drops to 11 mm at both sides of the bend and rises outside the apron',()=>{
  const mesh=new Batch()
  for(const cell of site.cells.values()){
    if(Math.hypot(cell.x+1229,cell.z-304)<42)for(const draw of cell.work)draw(mesh)
  }
  const {flush}=data.streetPlan.curbs.map(oldPostEntrance).find(Boolean)
  for(const [x,z] of [flush[0],flush[2]]){
    const dx=x-flush[1][0],dz=z-flush[1][1],len=Math.hypot(dx,dz)
    const low=[],high=[]
    mesh.kinds.forEach((kind,i)=>{
      if(kind!==STONE)return
      const [u,y,v]=mesh.positions.slice(3*i,3*i+3)
      const along=((u-x)*dx+(v-z)*dz)/len
      if(Math.abs((u-x)*dz-(v-z)*dx)/len>.22)return
      if(along>=-len+.1&&along<=.01)low.push(y-ground.at(u,v))
      if(along>1.12&&along<2.4)high.push(y-ground.at(u,v))
    })
    assert.ok(Math.abs(Math.max(...low)-.011)<.001)
    assert.ok(Math.abs(Math.max(...high)-.145)<.001)
    for(const t of [.15,.5,.85]){
      const side=Math.sign(dx)
      const paved=r=>oldPostApron(x-t*dx+side*r*dz/len,z-t*dz-side*r*dx/len)
      assert.ok(paved(.35)&&!paved(.37))
    }
  }
})
