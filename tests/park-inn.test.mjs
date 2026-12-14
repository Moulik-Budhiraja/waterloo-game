import test from 'node:test'
import assert from 'node:assert/strict'
import {innPose,innReference} from '../tools/park-inn-survey.mjs'
import {counterFront,counterPitch,inn,innFrame,innId,innMaples,innTables,innWalls,innY,patio,patioStairs,patioUV} from '../src/park-inn-plan.ts'
import {Chase} from '../src/camera.ts'
import {Walker} from '../src/physics.ts'
import {Life} from '../src/life.ts'
import {data,ground,phys,site} from './world.mjs'

const crowd={selected:[]},rooms={phys}
const free=([x,z])=>!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.141,z,.299,1.621)
const target=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1])
const idle={right:0,forward:0,run:false,jump:false}

test('the kiosk footprint and silhouette agree with the Park Inn photograph and the new patio grid',()=>{
  const q=innPose(),ref=innReference()
  assert.equal(ref.points.length,12)
  assert.equal(ref.heldOut.length,5)
  assert.ok(q.rms<4&&q.heldRms<11.5)
  assert.ok(Math.abs(q.focal-996*24/36)<49)
  const b=data.blocks.find(b=>b.id===innId)
  assert.deepEqual(b.p,innWalls)
  assert.equal(b.base,innY)
  for(const [u,v] of innMaples){
    const [x,z]=patio(u,v)
    const t=data.trees.filter(a=>Math.hypot(x-a[0],z-a[1])<.83)
    assert.equal(t.length,1)
    assert.ok(t[0][4]<.126&&t[0][5]<.131)
  }
  for(const [x,z,kind] of data.props){
    const [u,v]=patioUV(x,z)
    if(u> -27&&u<0&&v> -14&&v<0)assert.notEqual(kind,'table')
  }
  assert.ok(free(innFrame(-2.75,-4.75)))
  assert.ok(ground.at(...innFrame(-2.75,-4.75))<innY-1.6)
})

function walk(start,finish,flights){
  const p=new Walker(),yaw=target(start,finish),[x,z]=start
  const d=Math.hypot(x-finish[0],z-finish[1])
  assert.ok(free(start),JSON.stringify(start))
  p.teleport(x,phys.height(x,z),z,yaw)
  let changes=0
  for(let i=0;i<160;i++){
    const last=p.y
    p.tick(1/60,{...idle,forward:1},yaw,phys)
    const rise=Math.abs(last-p.y)
    assert.ok(rise<.151)
    if(rise>.054)changes++
    if(Math.hypot(p.x-x,p.z-z)>=d-.03)break
  }
  assert.equal(changes,flights)
  assert.ok(Math.hypot(p.x-finish[0],p.z-finish[1])<.08,JSON.stringify([start,finish,[p.x,p.z]]))
}

test('four three-step flights and the level west entries connect the upper pavement to the picnic court',()=>{
  for(const [u,v] of [...patioStairs,[-18.174,0],[-23.524,0]]){
    const route=d=>v===0?patio(u,d):patio(d,v)
    const upper=route(1.856),lower=route(-1.39)
    const n=u< -17?0:3
    walk(upper,lower,n)
    walk(lower,upper,n)
  }
})

// Search on the actual floor from the sidewalk and aim a player's
// camera at each available place. Retain the route to use while carrying
// a purchase from a service window to a seat under the shade structure.
function findApproaches(){
  const p=new Walker(),cam=new Chase(),life=new Life()
  const choices=[...new Set([...site.points.cells.values()].flat())].filter(q=>{
    const [u,v]=patioUV(q.x,q.z)
    return v<0&&v> -15&&u> -27&&u<0
  })
  const used=new Set(),queue=[[0,0]],found=new Map()
  let head=0
  while(head<queue.length&&found.size<choices.length){
    const [i,j,from]=queue[head++],key=(i+100)*512+j+128
    if(i< -56||i>105||j>4||j< -99||used.has(key))continue
    const [x,z]=patio(-18.13+i*.179,1.916+j*.179),y=phys.height(x,z)
    if(from&&Math.abs(y-from.y)>.154)continue
    used.add(key)
    if(!free([x,z]))continue
    const step={x,y,z,from}
    for(const q of choices){
      if(found.has(q))continue
      const d=Math.hypot(q.x-x,q.z-z)
      if(d<.507||d>1.47)continue
      const yaw=target([x,z],[q.x,q.z])
      p.teleport(x,y,z,yaw)
      cam.place(yaw,.148)
      if(life.offer(p,cam,rooms,site,crowd)?.point===q)found.set(q,{...step,yaw})
    }
    queue.push([i+1,j,step],[i-1,j,step],[i,j+1,step],[i,j-1,step])
  }
  assert.equal(found.size,choices.length,JSON.stringify(choices.filter(q=>!found.has(q))))
  return found
}
test('all 28 patio seats are reachable and a walker can collect, carry and finish food at a shaded table',()=>{
  const places=findApproaches()
  const seats=[...places].filter(([q])=>q.seat!==undefined)
  assert.equal(seats.length,28)
  for(const table of innTables){
    const [x,z]=inn(...table)
    assert.equal(seats.filter(([q])=>Math.hypot(q.x-x,q.z-z)<.91).length,4)
  }
  for(const [q,{x,y,z,yaw}] of seats){
    const life=new Life(),p=new Walker(),cam=new Chase()
    p.teleport(x,y,z,yaw);cam.place(yaw,.148)
    life.act(p,cam,rooms,site,crowd,{})
    assert.equal(life.seat?.point,q)
    life.act(p,cam,rooms,site,crowd,{})
    assert.ok(free([p.x,p.z]))
    assert.equal(life.seat,undefined)
  }
  const seat=seats.find(([q])=>patioUV(q.x,q.z)[0]< -20)
  for(const [ix,product,n] of [[-1,'drink',3],[0,'cone',3],[1,'burger',4]]){
    const [q,pickup]=[...places].find(([q])=>q.product===product)
    const [a,b]=innFrame(ix*counterPitch,counterFront+.273)
    assert.ok(Math.hypot(q.x-a,q.z-b)<.02)
    const life=new Life(),p=new Walker(),cam=new Chase()
    const use=()=>life.act(p,cam,rooms,site,crowd,{})
    const finish=()=>{
      p.elapsed+=1.55
      life.step(.016,p,{...idle},cam,phys)
    }
    const visit=s=>{p.teleport(s.x,s.y,s.z,s.yaw??0);cam.place(p.heading,.148)}
    const route=s=>{const r=[];for(;s;s=s.from)r.push(s);return r}
    visit(pickup)
    use()
    assert.equal(life.motion,'collect')
    finish()
    for(const s of route(pickup).concat(route(seat[1]).reverse())){
      assert.ok(free([s.x,s.z]))
      visit(s)
      life.step(.016,p,{...idle},cam,phys)
      assert.equal(life.product,product)
    }
    use()
    assert.equal(life.seat?.point,seat[0])
    for(let i=0;i<n;i++){
      use()
      assert.equal(life.motion,'eat')
      finish()
      assert.equal(life.portions,n-i-1)
    }
    assert.equal(life.product,undefined)
    use()
    assert.equal(life.seat,undefined)
    assert.ok(free([p.x,p.z]))
  }
})
