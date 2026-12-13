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

// An enclosed exit stair or an upper bridge can be physically separate
// from the rest of its level. Require a real walk in both directions to
// the main component of the connected floor, including the half landing.
export function servedComponents(r,nav){
  const reached=new Set([nav.main])
  const {level:n,l}=r
  const needed=new Set(nav.targets.map(p=>nav.component(p,.368)))
  if(needed.size===1&&needed.has(nav.main))return reached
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
