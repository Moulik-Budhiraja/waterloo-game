import {servedComponents} from '../tools/survey/egress.mjs'
import {Walker} from '../src/physics.ts'
import {Chase} from '../src/camera.ts'
import {Life} from '../src/life.ts'
import {phys as shared,site,labels,navigation} from './world.mjs'
import {SimulatedRooms} from './routes.mjs'
import {chickenBox} from '../src/lazeez-food.ts'

export function actions(room){
  return [...new Set([...room.activity.points.cells.values()].flat())]
}
// The prompt follows the view. Stand the camera where the game would, then
// turn slightly or look up and down until the control is offered. Returns the
// pitch that worked, or nothing if no view the player can reach selects it.
export function look(point,yaw,{p,cam,life,rooms,crowd={selected:[]}}){
  const views=[0,-.128,.128,-.282,.282,-.523,.523].map(turn=>[turn,.14])
  for(let i=1;i<=24;i++)for(const pitch of [.14+i*.045,.14-i*.045])if(pitch>=-.38&&pitch<=1.23)views.push([0,pitch])
  for(const [turn,pitch] of views){
    cam.place(yaw+turn,pitch)
    cam.tick(0,p,rooms.phys,true)
    if(life.offer(p,cam,rooms,site,crowd)?.point===point)return pitch
  }
}
// Enter the same floors as the player. Share read-only spatial grids
// while keeping active barriers, adjoining rooms and stairs local.
const scenes=new WeakMap()
function simulation(room){
  if(!scenes.has(room)){
    const s=new SimulatedRooms(Object.create(shared),labels)
    s.live.set(room.l,room)
    s.enter(room)
    scenes.set(room,s)
  }
  return scenes.get(room)
}
// A stool can raise the avatar after sitting. Its seat height isn't a
// place the player can stand to trigger it.
export function standingY(room,u,v,nearY){
  const phys=simulation(room).phys,[x,z]=room.world(u,v)
  const base=phys.height(x,z)
  // In the observatory a roof walk sits directly over a hallway on
  // the same named level. Select the actual walking surface near the
  // interaction, never the height of a seat or other furnishing.
  if(Number.isFinite(nearY)&&Math.abs(nearY-base)>1.25){
    const run=phys.flightAt(x,z,nearY)
    if(run?.stair.level===room.level&&Math.abs(run.y-nearY)<.48)return run.y
  }
  return base
}
// A finite limit stops each target's search after that many positions.
export function approaches(room,targets=actions(room).filter(a=>a.product||a.refill||a.run),step=.18,limit=Infinity){
  if(!targets.length)return []
  const nav=navigation(room,step)
  const main=new Set(nav.targets.map(t=>nav.component(t,.29)).filter(v=>v>0))
  if(room.l.b.ref==='CPH'&&room.level===2){
    for(const id of servedComponents(room,nav))if(id>0)main.add(id)
  }
  if(!main.size)main.add(nav.components.indexOf(Math.max(...nav.components)))
  const p=new Walker(),cam=new Chase(),life=new Life(),crowd={selected:room.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  const rooms=simulation(room),phys=rooms.phys
  // The sauce nozzle is offered only with a freshly bought box. Order it
  // through a reachable till, and wait for the handoff before looking.
  function buyLunch(){
    const options=actions(room).filter(q=>chickenBox(q.product))
    const route=approaches(room,options,step,limit).find(q=>q.positions.length)
    if(!route)return
    const [u,v,yaw]=route.positions[0],[x,z]=room.world(u,v)
    p.teleport(x,standingY(room,u,v),z,yaw);cam.place(yaw,.14)
    life.act(p,cam,rooms,site,crowd,{})
    const still={right:0,forward:0,run:false,jump:false}
    for(let i=0;i<60&&life.motion;i++)life.step(1/60,p,still,cam,phys)
  }
  return targets.map(point=>{
    const {x,z,radius}=point
    const [u,v]=room.toRoom([x,z]),positions=[]
    if(point.hotSauce)buyLunch()
    const seek=(a0,b0,angles,pitches=[.14])=>{
      if(positions.length>=limit)return
      if((a0-u)**2+(b0-v)**2>radius*radius||!main.has(nav.component([a0,b0])))return
      const [a,b]=room.world(a0,b0),y=standingY(room,a0,b0,point.y)
      if(phys.blocked(a,y+.11,b)||crowd.selected.some(s=>Math.abs(s.y-y)<.65&&Math.hypot(s.x-a,s.z-b)<.474))return
      const bearing=Math.atan2(a-x,b-z)
      for(const pitch of pitches)for(const turn of angles){
        const yaw=bearing+turn
        p.teleport(a,y,b,yaw);cam.place(yaw,pitch)
        if(rooms.liftAvailable(p)||life.offer(p,cam,rooms,site,crowd)?.point!==point)continue
        positions.push([a0,b0,yaw,pitch])
        return
      }
    }
    for(let i=-radius;i<radius;i+=step)for(let j=-radius;j<radius;j+=step)seek(u+i,v+j,[0])
    // The reach grid and the flood-fill grid have different origins.
    // Also try the actual walkable cells in a tight aisle, including
    // slight changes of aim where two adjacent offers compete.
    if(!positions.length){
      const angles=[0,-.128,.128,-.282,.282,-.523,.523]
      const corner=nav.point(nav.cell(u-radius,v-radius))
      for(let i=corner[0];i<=u+radius;i+=step)for(let j=corner[1];j<=v+radius;j+=step)seek(i,j,angles)
    }
    // From the steps, a tier above can sit nearer the middle of the view
    // than the row beside the player. Look down at the row instead.
    if(!positions.length)for(let i=-radius;i<radius;i+=step)for(let j=-radius;j<radius;j+=step)seek(u+i,v+j,[0],[.32,.5,.68])
    if(point.hotSauce)life.reset()
    return {point,centre:[u,v],positions}
  })
}

// Simulate the lateral moves from each aisle seat. Retain the actual
// entry point and full list of intermediate seats for reproducible routes.
export function rowRoutes(room,targets=actions(room),step=.18,limit=Infinity){
  const direct=approaches(room,targets,step,limit).map(q=>({...q,via:[]}))
  const table=new Map(direct.map(q=>[q.point,q]))
  const queue=direct.filter(q=>q.positions.length&&(q.point.left||q.point.right))
  const p=new Walker(),cam=new Chase(),life=new Life()
  const rooms=simulation(room),phys=rooms.phys
  const crowd={selected:room.patrons.map(s=>({x:s.p[0],z:s.p[1],y:s.base}))}
  for(let i=0;i<queue.length;i++){
    const q=queue[i]
    for(const dir of [-1,1]){
      const target=table.get(dir<0?q.point.left:q.point.right)
      if(!target||target.positions.length)continue
      const [u,v,yaw,pitch]=q.positions[Math.floor(q.positions.length/2)]
      const [x,z]=room.world(u,v),first=q.via[0]||q.point
      const input={right:dir,forward:0,run:false,jump:false}
      const feet=standingY(room,u,v)
      p.teleport(x,feet,z,yaw);cam.place(yaw,pitch)
      life.reset()
      life.act(p,cam,rooms,site,crowd,{})
      if(life.seat?.point!==first)continue
      const chain=[...q.via,q.point]
      for(const seat of [...chain.slice(1),target.point]){
        input.right=life.seat?.point.left===seat?-1:1
        life.step(1/75,p,input,cam,phys)
        input.right=0
        for(let j=0;j<25;j++)life.step(1/75,p,input,cam,phys)
        if(life.seat?.point!==seat||Math.hypot(p.x-seat.x,p.z-seat.z,p.y-seat.y)>.001)break
      }
      if(life.seat?.point!==target.point)continue
      life.act(p,cam,rooms,site,crowd,{})
      if(life.seat||Math.hypot(p.x-x,p.z-z,p.y-feet)>.001)continue
      target.positions=q.positions
      target.via=chain
      queue.push(target)
    }
  }
  return direct
}
