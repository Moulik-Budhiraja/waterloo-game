import {crossDoors} from '../../src/eng-structure.ts'
import {engSeam,engineeringMapped} from '../../src/eng-plan.ts'
import {onStair,stairLength} from '../../src/physics.ts'
import {local} from '../../src/geo.ts'
import {walk,floor} from '../../tests/routes.mjs'
import {navigation} from '../../tests/world.mjs'

// A landing can open straight into the next building. Test the doorway
// from each building's own coordinates, including the change in level.
function reachesMain(r,nav,at){
  const area=nav.component(at,.146)
  if(area<=0)return false
  if(area===nav.main)return true
  for(const j of r.l.joints||[]){
    if(j.level!==r.level)continue
    const a=local(j.x,j.z,j.yaw,0,-.734),b=local(j.x,j.z,j.yaw,0,.734)
    if(nav.component(r.toRoom(a),.139)!==area)continue
    const peer=floor(j.peer,j.to),other=navigation(peer,.152)
    if(other.main<=0||other.component(peer.toRoom(b),.139)!==other.main)continue
    const point=(room,p,destination)=>[...room.toRoom(p),destination.l.b.ref??destination.l.b.id,destination.level]
    walk([point(r,a,r),point(r,b,peer)])
    walk([point(peer,b,peer),point(peer,a,r)])
    return true
  }
  return false
}

export function westWingRoute(){
  return [[-57.09,8.735],[-57.84,8.598],[-57.84,5.348],[-56.546,5.348],[-56.546,7.99],[-57.84,7.99],[-57.84,4.36]]
    .map(([x,z],i)=>[x,z,'PAS',i===6?2:1])
}

// The three adjacent doors on the southwest wall have independent
// landings. One goes up to the second storey, the others down to B1.
export function scienceExitRoutes(){
  return [
    [[-159.248,160.469,1],[-159.144,160.347,1],[-154.429,160.351,1],[-154.418,161.827,1],
      [-159.235,161.827,2],[-159.218,160.348,2],[-154.372,160.351,2],[-154.372,158.898,2]],
    [[-159.342,162.53,1],[-159.171,162.331,1],[-151.185,162.331],[-151.174,155.018],[-161.673,155.066]],
    [[-159.211,165.042,1],[-159.11,164.787,1],[-149.017,164.787],[-149.059,155.018],[-161.683,155.068]]
  ].map(route=>route.map(([x,z,n=-1])=>[x,z,'STC',n]))
}

// CPH 1337D and its outside balcony can only be reached by the
// internal stair from POETS. Start at the west terrace entrance.
export function poetsRoute(){
  return [
    [131.073,275.913,'CPH',1],[131.073,272.734,'CPH',1],
    [134.343,272.726,'CPH',1],[134.343,275.246,'CPH',1],
    [134.343,279.147,'CPH',2],[134.343,280.128,'CPH',2]
  ]
}

// An enclosed exit stair or an upper bridge can be physically separate
// from the rest of its level. Require a real walk in both directions to
// the main component of the connected floor, including the half landing.
export function servedComponents(r,nav){
  const reached=new Set([nav.main])
  const {level:n,l}=r
  if(l.b.ref==='CPH'&&n===2){
    const path=poetsRoute()
    const ground=floor(l,1)
    if(reachesMain(ground,navigation(ground,.152),path[0])){
      walk(path)
      walk(path.toReversed())
      reached.add(nav.component(path.at(-1),.152))
    }
  }
  if(engineeringMapped(l)&&l.adjoins&&n<=6){
    // Some sections of E7 are reached by crossing the partition twice.
    // Prove both thresholds, and the continuous stretch on the far side.
    const peer=floor(l.adjoins,n),other=navigation(peer,.152)
    const side=l.b.ref==='PSE'?-1:1
    const paths=crossDoors(n).map(([a,b])=>{
      const x=(a+b)*.5
      const p=[x,engSeam+.74*side,l.b.ref,n],q=[x,engSeam-.74*side,peer.l.b.ref,n]
      return {p,q,here:nav.component(p,.24),there:other.component(q,.24)}
    }).filter(k=>k.here>0&&k.there>0)
    for(const crossing of paths){
      if(reached.has(crossing.here))continue
      const through=paths.find(v=>v.here===nav.main&&v.there===crossing.there)
      if(!through)continue
      for(const {p,q} of [crossing,through]){
        walk([p,q])
        walk([q,p])
      }
      reached.add(crossing.here)
    }
  }
  const needed=new Set(nav.targets.map(p=>nav.component(p,.368)))
  if(needed.size===1&&needed.has(nav.main))return reached
  if(l.b.ref==='STC'&&n===1){
    for(const path of scienceExitRoutes()){
      const end=path.at(-1),other=floor(l,end[3])
      if(!reachesMain(other,navigation(other,.152),end))continue
      walk(path)
      walk(path.toReversed())
      reached.add(nav.component(path[0],.184))
    }
  }
  // The outer door in the PAS west wing only serves the stair. A pair
  // of U-turns occupies the volume between the street and floor two.
  if(l.b.ref==='PAS'&&n===1){
    const other=floor(l,2)
    const route=westWingRoute()
    if(reachesMain(other,navigation(other,.152),route.at(-1))){
      walk(route)
      walk(route.toReversed())
      reached.add(nav.component(route[0],.16))
    }
  }
  if([...needed].every(id=>reached.has(id)))return reached
  for(const a of r.stairs){
    const {lower,upper=lower+1}=a
    if(a.level!==lower||a.rise<.4||n!==lower&&n!==upper)continue
    const p=(s,d,level=lower)=>[...r.toRoom(onStair(s,d)),l.b.ref,level]
    const start=p(a,-.611)
    const b=r.stairs.find(s=>s.level===upper&&s.lower===lower&&s.rise>.4&&Math.abs(s.y-a.y-a.rise)<.05&&Math.hypot(s.bottom[0]-a.top[0],s.bottom[1]-a.top[1])<3)
    if(!b)continue
    const top=p(b,stairLength(b)+.611,upper)
    const component=nav.component(n===lower?start:top,.139)
    if(component<=0||!needed.has(component)||reached.has(component))continue
    const other=floor(l,n===lower?upper:lower)
    if(!reachesMain(other,navigation(other,.152),n===lower?top:start))continue
    const path=[start,p(a,stairLength(a)+.593),p(b,-.593,upper),top]
    walk(path)
    walk(path.toReversed())
    reached.add(component)
  }
  return reached
}
