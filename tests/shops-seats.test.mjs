import {test} from 'node:test'
import assert from 'node:assert/strict'
import {venues,interior,site,phys,labels} from './world.mjs'
import {actions,rowRoutes,standingY} from './activity.mjs'
import {Life} from '../src/life.ts'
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
  let seats=0,classes=0,slides=0,orders=0,floors=0,sauce=0,total=0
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
        for(const [u,v,a,pitch]of q.positions){
          const [x,z]=r.world(u,v),y=standingY(r,u,v)
          if(phys.blocked(x,y+.11,z))continue
          p.teleport(x,y,z,a);cam.place(a,pitch)
          if(life.offer(p,cam,rooms,site,crowd)?.point===first)return [x,y,z]
        }
      }
      for(const q of routes){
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
          const slide=seat=>{
            const side=life.seat?.point.left===seat?-1:1
            life.step(1/75,p,{...still,right:side},cam,phys)
            for(let i=0;i<25;i++)life.step(1/75,p,still,cam,phys)
            assert.ok(life.seat?.point===seat,name)
          }
          for(const seat of [...q.via,point].slice(1))slide(seat)
          // Aim can pick any place on a bench, so few routes need to slide
          // along it. Go one place over and back unless a divider is between.
          const beside=point.left||point.right
          if(beside&&life.visible(p,phys,beside.x,beside.y,beside.z)){slide(beside);slide(point);slides++}
          assert.ok(life.seat?.point===point,name)
          assert.ok(Math.hypot(p.x-point.x,p.y-point.y,p.z-point.z)<.003,name)
          act()
          assert.ok(!life.seat&&Math.hypot(at[0]-p.x,at[1]-p.y,at[2]-p.z)<.003,name)
          if(l.b.shop==='Michaels')classes++
          seats++
        }
      }
    }
  }finally{phys.furniture=prior;phys.walkY=height}
  t.diagnostic([floors+' floors',total+' seats',seats+' available',slides+' slides',orders+' orders',sauce+' sauce'].join(', '))
  assert.deepEqual(bad,[])
  // The art store has a workshop table instead of generated restaurant rows.
  assert.equal(classes,12)
  assert.ok(floors>=124&&orders>=203&&seats-classes>=2467&&slides>1000&&sauce===1)
})

// Right up at a checkout the player looks down at it, or the prompt goes to
// the counters ahead. A till behind the player is never offered.
test('face the counter to order, with the till reachable right up close',()=>{
  const p=new Walker(),cam=new Chase(),rooms=new Interiors(phys,labels),life=new Life()
  const r=interior(venues.find(l=>l.b.id===39606058))
  rooms.active=r
  const crowd={selected:[]}
  r.counter('Pick up lunch',0,7.592,'meal')
  const q=actions(r).find(q=>q.label==='Pick up lunch')
  const yaw=r.yaw
  const offer=(v,a,pitch=.14)=>{
    const [u,w]=r.world(0,7.592+v)
    p.teleport(u,standingY(r,0,7.592+v),w,a);cam.place(a,pitch)
    return life.offer(p,cam,rooms,site,crowd)?.point
  }
  assert.ok(offer(0,yaw,.95)===q)
  for(const v of [.33,.925])for(const pitch of [.14,.95])assert.ok(offer(v,yaw+Math.PI,pitch)!==q)
  assert.ok(offer(.925,yaw)===q)
})
