import {test} from 'node:test'
import assert from 'node:assert/strict'
import {venues,interior,site,phys,labels} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'
import {actions,rowRoutes,standingY} from './activity.mjs'
import {Life} from '../src/life.ts'
import {intersects} from '../src/things/interaction-arbitration/geometry.ts'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Interiors} from '../src/interiors.ts'
import {storeys} from '../src/levels.ts'
import {neighbouringSeats} from '../tools/survey/seat-spacing.mjs'

const still={forward:0,right:0,run:false,jump:false}

// Use a standing player's eye even at elevated counter stools. For booths
// test every sideways step, followed by standing back on the same aisle.
test('every shop floor has working orders and every unoccupied chair can be entered and left',t=>{
  const p=new Walker(),cam=new Chase(),life=new Life(),rooms=new Interiors(phys,labels)
  const prior=phys.furniture,height=phys.walkY,bad=[]
  let seats=0,classes=0,via=0,orders=0,floors=0,sauce=0,total=0,blocked=0
  try{
    for(const l of venues)if(l.b.shop)for(const n of storeys(l)){
      const r=interior(l,n),points=actions(r)
      const {count,close}=neighbouringSeats(r,.5)
      total+=count
      assert.deepEqual(close,[],l.b.shop+' floor '+n+' has seats closer than half a metre')
      floors++
      rooms.active=r
      phys.furniture=r.barriers
      phys.walkY=r.y
      const crowd={selected:r.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
      const routes=rowRoutes(r,points),act=()=>life.act(p,cam,rooms,site,crowd,{})
      function approach(q){
        const first=q.via[0]||q.point
        for(const [u,v,a]of q.positions){
          const [x,z]=r.world(u,v),y=standingY(r,u,v)
          if(phys.blocked(x,y+.11,z))continue
          p.teleport(x,y,z,a);cam.place(a,.14)
          if(life.offer(p,cam,rooms,site,crowd)?.point===first)return [x,y,z]
        }
      }
      // rowRoutes returns a shortest approach, now direct for every seat.
      // Also reach each neighbour from the original aisle via its linked seat.
      const linked=[],byPoint=new Map(routes.map(q=>[q.point,q]))
      const shoulder=({x,y,z})=>({x,y:y+1.374,z})
      for(const q of routes)for(const next of [q.point.left,q.point.right])if(next){
        const a=shoulder(q.point),b=shoulder(next)
        const walls=r.barriers.grid.around(a.x,a.z,1.2)
        if([...walls].some(w=>w.camera&&intersects(a,b,w))){
          // A floor-to-ceiling post splits one pair at Nuri.
          assert.equal(l.b.shop,'Nuri Village')
          q.obstructed=next
        }else{
          assert.ok(byPoint.has(next))
          linked.push({...byPoint.get(next),via:[...q.via,q.point],positions:q.positions,extra:true})
        }
      }
      for(const q of [...routes,...linked]){
        const {point,centre}=q
        if(point.seat===undefined&&!point.product&&!point.hotSauce)continue
        life.reset()
        if(point.hotSauce){
          const lunch=routes.find(a=>a.point.product==='rocks')
          assert.ok(lunch&&approach(lunch))
          act()
          for(let i=0;i<60;i++)life.step(1/60,p,still,cam,phys)
        }
        const name=l.b.shop+' '+n+' '+point.label+' '+centre.map(v=>v.toFixed(2))
        const at=approach(q)
        if(!at){bad.push(name);continue}
        act()
        if(point.hotSauce){
          assert.equal(life.hotLines,1,name)
          sauce++
        }else if(point.product){
          assert.equal(life.product,point.product,name)
          assert.equal(life.motion,'collect',name)
          orders++
        }else{
          const shift=seat=>{
            const side=life.seat?.point.left===seat?-1:1
            life.step(1/75,p,{...still,right:side},cam,phys)
            for(let i=0;i<25;i++)life.step(1/75,p,still,cam,phys)
          }
          const path=[...q.via,point]
          for(const seat of path.slice(1)){
            shift(seat)
            assert.ok(life.seat?.point===seat,name)
            assert.ok(Math.hypot(p.x-seat.x,p.y-seat.y,p.z-seat.z)<.003,name)
          }
          if(!q.extra&&q.obstructed){
            assert.ok(life.seat?.point===point,name)
            shift(q.obstructed)
            blocked++
          }
          assert.ok(life.seat?.point===point,name)
          assert.ok(Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)<.003,name)
          act()
          assert.ok(!life.seat&&Math.hypot(at[0]-p.x,at[1]-p.y,at[2]-p.z)<.003,name)
          if(!q.extra){
            if(l.b.shop==='Michaels')classes++
            seats++
          }
          if(q.via.length)via++
        }
      }
    }
  }finally{phys.furniture=prior;phys.walkY=height}
  t.diagnostic([floors+' floors',total+' seats',seats+' available',via+' via row',blocked+' blocked by post',orders+' orders',sauce+' sauce'].join(', '))
  assert.deepEqual(bad,[])
  // The art store has a workshop table instead of generated restaurant rows.
  assert.equal(classes,12)
  assert.equal(blocked,2)
  assert.ok(via>=1230)
  assert.ok(floors>=124&&orders>=203&&seats-classes>=2467&&via>0&&sauce===1)
})

// At a checkout the character can reach down to collect a bag, but a
// counter behind the player should not pre-empt a chair across the aisle.
test('face the counter to order, with the till reachable right up close',()=>{
  const p=new Walker(),cam=new Chase(),world=Object.create(phys),rooms=new SimulatedRooms(world,labels),life=new Life()
  const r=interior(venues.find(l=>l.b.id===39606058))
  rooms.live.set(r.l,r)
  rooms.enter(r)
  const crowd={selected:[]}
  r.counter('Pick up lunch',0,7.592,'meal')
  const q=actions(r).find(q=>q.label==='Pick up lunch')
  const yaw=r.yaw
  const offer=(v,a)=>{
    const [u,w]=r.world(0,7.592+v)
    p.teleport(u,standingY(r,0,7.592+v),w,a)
    // Look down at the test till. The restaurant's own tills are also in range.
    cam.place(a,v===0?.83:.3)
    cam.tick(0,p,world,true)
    return life.offer(p,cam,rooms,site,crowd)?.point
  }
  assert.ok(offer(0,yaw)===q)
  assert.ok(offer(.33,yaw+Math.PI)===q)
  assert.ok(offer(.925,yaw+Math.PI)!==q)
  assert.ok(offer(.925,yaw)===q)
})
