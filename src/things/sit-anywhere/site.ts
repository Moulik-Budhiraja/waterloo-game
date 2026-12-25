import type {ActionPoint} from '../../actions.ts'
import type {Physics} from '../../physics.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {supports,type Support} from './bench.ts'

export const picnicPlaces=new WeakSet<ActionPoint>()
const inferred=new WeakSet<Support>()
// Keep the owner's point and occupancy group. Older stadium, terrace and
// park generators supply a seated base instead of a lip and a hip socket.
export function siteSupport(q:ActionPoint,p:{x:number,y:number,z:number},phys:Physics){
  const prior=supports.get(q)
  if(prior&&!inferred.has(prior))return
  const d=Math.hypot(p.x-q.x,p.z-q.z),f=Math.min(1,.732/(d||1))
  const x=q.x+(p.x-q.x)*f,z=q.z+(p.z-q.z)*f
  const stance={x,y:phys.height(x,z),z}
  const picnic=picnicPlaces.has(q)
  const hip={x:q.x,y:q.y+(picnic?.4855:.461),z:q.z}
  const support:Support={
    profile:picnic?'desk':'backless',hip,stance,
    valid:()=>q.radius>=0&&!!phys.streetActivity?.points.at(q.x,q.z)?.includes(q),
    clear:(a,b)=>{
      if(!clear(phys,{...a,y:a.y+1.12},{...b,y:b.y+1.12}))return false
      const bend=[a,b].some(v=>v.x===hip.x&&v.y===hip.y&&v.z===hip.z)
      const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.06))
      let last=a.y
      for(let i=0;i<=n;i++){
        const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
        const y=phys.height(x,z)
        if(!Number.isFinite(y)||phys.wet(x,z)||phys.roof(x,z,y)<y+1.75)return false
        if(bend){
          if(phys.blocked(x,hip.y+.49,z,.19,.64))return false
        }else if(Math.abs(last-y)>.30||phys.blocked(x,y+.14,z,.29,1.56))return false
        last=y
      }
      return true
    }
  }
  inferred.add(support)
  supports.set(q,support)
}
