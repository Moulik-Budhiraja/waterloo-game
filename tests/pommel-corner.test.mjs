import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,plan,site} from './world.mjs'
import {Batch,STONE} from '../src/mesh.ts'
import {pommelCurb,pommelDrop,pommelEastLanding,pommelPost,pommelSurface} from '../src/pommel-corner.ts'
import {distSq} from '../src/geo.ts'
import {intervals} from '../src/streets-paint.ts'
import {floorType} from '../src/sound.ts'
import {lawnAt} from '../src/grass.ts'
import {landing} from '../src/travel.ts'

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

test('Pommel Gate to Old Post and the adjoining sidewalks remain open both ways',()=>{
  const a=[-1213.257,128.488],b=[-1283.696,245.118],east=[-1273.38,253.62]
  assert.deepEqual([walk(a,b,546),walk(b,a,546)],[13,13])
  assert.equal(landing(phys,...b)?.offset,0)
  for(const [p,q] of [[b,east],[east,[-1225.25,290.27]],[b,[-1301.21,231.16]]]){
    assert.ok(Math.max(walk(p,q,260),walk(q,p,260))<100)
  }
})

test('the west crossing lands on a flush concrete fan with both posts on the verge',()=>{
  const setback=Math.sqrt(Math.min(...pommelDrop.slice(1).map((p,i)=>distSq(-1283.696,245.118,pommelDrop[i],p))))
  assert.ok(Math.abs(setback-1.64)<.1)
  const lines=data.streetPlan.curbs.map(pommelCurb).filter(Boolean)
  assert.equal(lines.length,3)
  assert.ok(lines.some(l=>!l.length))
  assert.ok(lines.some(l=>l.at(-1)===pommelDrop[0]))
  assert.ok(lines.some(l=>l[0]===pommelDrop.at(-1)))
  for(const p of [[-1285,246.6],[-1284,246.5],[-1283,246.4],[-1282.2,246]]){
    assert.equal(pommelSurface(...p),'concrete')
    assert.equal(floorType(ground,...p),'paving')
    assert.equal(lawnAt(phys,...p),false)
  }
  const posts=data.streetPlan.posts.map(([x,z])=>pommelPost(x,z)).filter(Boolean)
  assert.equal(posts.length,2)
  for(const p of posts)assert.equal(pommelSurface(...p),undefined)
  const paint=data.streetPlan.paint.filter(q=>q.w===.154&&Math.hypot(q.p[0][0]+1275,q.p[0][1]-252)<2)
  assert.equal(paint.length,2)
  for(const line of paint){
    const [{a,b}]=[...intervals(line)]
    assert.deepEqual(a,line.p[0])
    assert.ok(b[0]<line.p[1][0]-1)
    assert.equal(pommelSurface(...b),'asphalt')
  }
})

test('east Pommel curb stays at gutter level across the sidewalk and rises on both sides',()=>{
  // Walking uses the ground surface, so measure the actual street mesh too.
  const mesh=new Batch()
  for(const cell of site.cells.values()){
    if(Math.hypot(cell.x+1274.445,cell.z-252.742)<42)for(const draw of cell.work)draw(mesh)
  }
  const heights=[]
  mesh.kinds.forEach((kind,i)=>{
    if(kind!==STONE)return
    const [x,y,z]=mesh.positions.slice(3*i,3*i+3)
    const dx=x+1274.445,dz=z-252.742
    const along=.514*dx-.858*dz,across=.858*dx+.514*dz
    if(Math.abs(across)<.23)heights.push([along,y-ground.at(x,z)])
  })
  for(const side of [-1,1]){
    const peak=(a,b)=>Math.max(...heights.filter(([d])=>side*d>=a&&side*d<b).map(([,h])=>h))
    assert.ok(Math.abs(peak(0,1.22)-.011)<.001,'raised curb in the sidewalk')
    assert.ok(peak(1.1,1.22)>.01,'missing gutter at the edge')
    assert.ok(peak(1.5,2.3)>.08&&peak(1.5,2.3)<.14)
  }
  for(const d of [-.8,0,.8])for(const r of [.25,.55,.85,1.15]){
    const x=-1274.445+.514*d+.858*r,z=252.742-.858*d+.514*r
    assert.equal(floorType(ground,x,z),'paving')
    assert.equal(lawnAt(phys,x,z),false)
  }
})

test('east Pommel footsteps stay on concrete across the gutter and switch at the road edge',()=>{
  assert.equal(floorType(ground,-1274.81,253.24),'paving')
  const drop=data.streetPlan.curbs.map(pommelEastLanding).find(Boolean).flush
  for(const [[x,z],[u,v]] of [[drop[0],drop[1]],[drop[1],drop[2]]]){
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    for(const t of [.1,.35,.6,.9]){
      const at=r=>floorType(ground,x+t*dx+r*dz/len,z+t*dz-r*dx/len)
      for(const r of [-.1,.02,.17,.35])assert.equal(at(r),'paving')
      assert.equal(at(.37),'asphalt')
    }
  }
  assert.equal(floorType(ground,-1273,252),'grass')
})
