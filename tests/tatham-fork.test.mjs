import test from 'node:test'
import assert from 'node:assert/strict'
import {driveGround,flush,joined,kerbs} from '../src/tatham-drive.ts'
import {eastReturn,loopWalk,northReturn,southReturn,yardEdge} from '../src/tatham-fork.ts'
import {lotAt,lotGround} from '../src/tatham-lot.ts'
import {lawnAt} from '../src/grass.ts'
import {Walker} from '../src/physics.ts'
import {data,phys,plan,site} from './world.mjs'

const seen=(x,z)=>driveGround(x,z)??lotGround(x,z)??({1:'lawn',3:'concrete',4:'pavers',5:'asphalt'}[plan.terrain.surface(x,z)]??'other')
// Distance to the kerb face on both sides of a point, along (dx,dz).
const span=(x,z,dx,dz,kind='asphalt')=>[-1,1].map(s=>{
  for(let t=0;t<12;t+=.01)if(seen(x+dx*s*t,z+dz*s*t)!==kind)return t
  return Infinity
})
const follow=line=>{
  const w=new Walker();let side=0
  w.teleport(line[0][0],phys.height(...line[0]),line[0][1],0)
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    let done=false
    for(let n=0;n<3600&&!done;n++){
      w.tick(1/60,{forward:1,right:0,jump:false,run:false},Math.atan2(w.x-b[0],w.z-b[1]),phys)
      side=Math.max(side,Math.abs((w.x-a[0])*(b[1]-a[1])-(w.z-a[1])*(b[0]-a[0]))/l)
      done=Math.hypot(w.x-b[0],w.z-b[1])<.12
    }
    if(!done)return {stuck:[w.x,w.z],side}
  }
  return {side}
}

test('the fork is as wide as in the spring 2026 aerial',()=>{
  // Middle of each bright kerb line, measured from the point. The face is .1 m nearer.
  const cuts=[
    [94.4,223,.8,.6,3.82,3.93],[95,222.2,.8,.6,3.61,3.77],[95.6,221.4,.8,.6,3.45,3.6],[97.5,219,.8,.6,3.31,3.18], // into the fork
    [88,238,.9138,.4061,3.13,3.24]                                                                          // the south arm
  ]
  for(const [x,z,dx,dz,a,b] of cuts){
    const [l,r]=span(x,z,dx,dz)
    assert.ok(Math.abs(l+.1-a)<.1&&Math.abs(r+.1-b)<.1,`${x}, ${z}: ${l.toFixed(2)} and ${r.toFixed(2)}`)
  }
})

test('the south arm narrows evenly to the mapped road',()=>{
  let last=Infinity
  // Centres down the arm, square to it.
  for(const [x,z] of [[88.3,237],[87,240.2],[85.4,243.5],[83.8,246.3],[82.2,248.9],[80.9,250.6],[79.4,252.4]]){
    const [l,r]=span(x,z,z>248?.777:.88,z>248?.63:.47),w=l+r
    assert.ok(w<last+.1&&w>3.2,`${w.toFixed(2)} m at ${x}, ${z}`)
    last=w
  }
  assert.ok(last<4.1,String(last))
})

test('no lawn is left between the arms, the yard and its stalls',()=>{
  for(const [x0,x1,z0,z1] of [[70.5,78,211,229],[84,95,223,229],[87.5,92,229,235]])
    for(let x=x0;x<=x1;x+=.25)for(let z=z0;z<=z1;z+=.25)assert.equal(seen(x,z),'asphalt',`${x}, ${z}`)
  // The map still has lawn in both places.
  assert.equal(plan.terrain.surface(73.2,224.5),1)
  assert.equal(plan.terrain.surface(94.5,228.5),1)
  for(const p of [[88,220],[83,233],[97,229]]){
    assert.equal(seen(...p),'lawn');assert.ok(lawnAt(phys,...p))
  }
})

test('kerbs run round the fork without stubs',()=>{
  const gap=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
  assert.ok(kerbs.some(k=>k!==northReturn&&gap(k.at(-1),northReturn[0])<4.5))
  assert.ok(flush.some(k=>gap(k.at(-1),northReturn[0])<.01),'flush run by the pavers')
  assert.ok(gap(yardEdge[0],northReturn.at(-1))<.01)
  assert.ok(flush.concat(kerbs).some(k=>k.some(p=>gap(p,eastReturn.at(-1))<.01)))
  // A raised kerb sinks over its last 1.12 m. A shorter end piece would leave a step.
  for(const k of [northReturn,southReturn,eastReturn])for(const [a,b] of [[k[0],k[1]],[k.at(-1),k.at(-2)]])
    if(!flush.some(f=>f.some(p=>gap(p,a)<.01))||k===northReturn)assert.ok(gap(a,b)>1.12,String(a))
  for(const k of [northReturn,southReturn,eastReturn])for(let i=1;i<k.length-1;i++){
    const t=Math.atan2(k[i][1]-k[i-1][1],k[i][0]-k[i-1][0]),u=Math.atan2(k[i+1][1]-k[i][1],k[i+1][0]-k[i][0])
    assert.ok(Math.abs(Math.atan2(Math.sin(u-t),Math.cos(u-t)))<.62,'corner at '+lotAt(...k[i]))
  }
  // Both loose ends lie on an edge of the mapped road.
  for(const p of [southReturn.at(-1),eastReturn[0]]){
    const [x,z]=lotAt(...p),kinds=new Set()
    for(let a=0;a<6.28;a+=.3)kinds.add(seen(x+.6*Math.cos(a),z+.6*Math.sin(a)))
    assert.ok(kinds.has('asphalt')&&kinds.has('lawn'),[...kinds].join())
  }
  assert.equal(data.streetPlan.curbs.filter(joined).length,4)
})

test('the loop walk is one band with no loose end',()=>{
  // Aerial edges: inner and outer, from (122.5,157.5). At 110 degrees the inner
  // edge is already easing back to the mapped slab.
  for(const [deg,inner,outer] of [[90,10.36,12.88],[100,10.32,12.84],[110,9.9,12.96]]){
    const a=deg*Math.PI/180,edge=[]
    for(let r=8,was;r<15;r+=.01){const s=seen(122.5+r*Math.cos(a),157.5+r*Math.sin(a))==='concrete';if(was!==undefined&&s!==was)edge.push(r);was=s}
    assert.equal(edge.length,2,`${deg}: ${edge}`)
    assert.ok(Math.abs(edge[0]-inner)<.2&&Math.abs(edge[1]-outer)<.2,`${deg}: ${edge}`)
  }
  // The end of the old slab.
  assert.equal(plan.terrain.surface(118.2,170.2),3)
  assert.equal(seen(118.2,170.2),'lawn')
  assert.ok(loopWalk.length<50)
})

test('people can walk every way through the fork and round the loop',()=>{
  const routes=[
    [[103,210],[96,220],[88,225.5],[74,224]],            // drive to the yard
    [[103,210],[96,221],[90,233],[84.5,245],[79.4,252.4],[73,259]], // drive to the south arm
    [[74,224],[86,226.5],[90,233],[86,242]],            // yard to the south arm
    [[92,210],[93.5,216],[95.5,220],[100.5,219],[103.5,219.6]], // side path to the steps
    [[115,166.3],[118.5,168.2],[122.5,169.1],[126.5,168.5],[130,166.4]]    // loop walk
  ]
  for(const r of routes)for(const line of [r,[...r].reverse()]){
    const {side,stuck}=follow(line)
    assert.ok(!stuck&&side<.15,`${line[0]} to ${line.at(-1)}: ${JSON.stringify({side,stuck})}`)
  }
})

test('trees, lamps and the ground around the fork are as before',()=>{
  for(const t of data.trees)assert.ok(!['asphalt','concrete','pavers'].includes(driveGround(t[0],t[1])),'tree at '+t.slice(0,2))
  assert.ok(site.lamps.filter(l=>driveGround(l.x,l.z)).every(l=>['lawn','bed'].includes(driveGround(l.x,l.z))))
  assert.equal(driveGround(113,158),'concrete')
  for(const p of [[76,256.5],[66.7,266],[62,257],[104,232],[80,205],[121,160],[118,158],[131.5,164],[88,205]])assert.equal(driveGround(...p),undefined,String(p))
})
