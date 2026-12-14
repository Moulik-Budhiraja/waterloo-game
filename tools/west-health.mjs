import {hs,hsBase,hsLocal,hsGround,hsWorld,hsDoors,eastEntry,westEntry,pondAt} from '../src/west-health-plan.ts'
import {walkway,landings} from './west-routes.mjs'
import {inRing} from '../src/geo.ts'

const project=ring=>ring.map(([x,z])=>hsWorld(x,z))
const paths=[
  [2.256,[[...eastEntry,.337],[8.628,-22.857,.301],[11.268,-20.531,.286],[15.33,-19.07,.218],
    [21.86,-18.39,.169],[26.68,-19.02,.106],[31.9,-19.85,.049],[33.75,-20.69,.018],[43.82,-29.88,-.16]]],
  [2.803,[[...westEntry,.337],[-12.896,-32.238,.16],[-15.838,-33.47,.066],[-19.211,-34.736,-.035]]],
  [1.514,[[21.86,-18.39,.169],[20.261,-23.104,.217],[18.295,-25.468,.268]]],
  [3.296,[[-39.03,7.38,1.51],[-24.18,4.407,1.624],[-.71,4.014,1.335],[21.811,3.736,1.101],[33.31,1.73,.904]]],
  [2.273,[[33.31,1.73,.904],[34.15,-.776,.723],[35.59,-4.561,.378],[36.94,-8.34,.179],[33.222,-17.187,.079],[31.9,-19.85,.049]]],
  [2.776,[[43.82,-29.88,-.16],[28.711,-38.811,.167]]]
]
const close=(x,z,u,v)=>Math.hypot(x-u,z-v)<.269
export function hsMap(blocks,streets,trees){
  const b=blocks.find(q=>q.id===hs)
  if(!b)return
  Object.assign(b,{p:project(hsGround),base:hsBase,h:11.416-hsBase,levels:2,entries:project(hsDoors),visit:true})
  for(const s of streets){
    if(!['bike','foot'].includes(s.type))continue
    const q=s.p.map(p=>hsLocal(...p))
    if(s.type==='foot'){
      if(q.some(([x,z])=>close(x,z,-.07,-18.12)))s.p=project(paths[0][1].toReversed())
    }else{
      const i=q.findIndex(([x,z])=>close(x,z,-24.18,3.58))
      if(i>=0){
        const seq=project(paths[3][1].slice(1,-1))
        if(q[i+1]?.[0]<q[i][0])seq.reverse()
        s.p.splice(i,1,...seq)
      }
    }
  }
  streets.push({type:'foot',w:2.803,surface:'concrete',p:project(paths[1][1])})
  for(let j=trees.length-1;j>=0;j--){
    const [x,z]=hsLocal(...trees[j])
    if(Math.abs(x)<36&&z> -64&&z<3&&inRing(x,z,hsGround))trees.splice(j,1)
  }
}
export function hsGrade(field,ix,trees){
  // A survey return beneath the water is not a tree. Opposite, the
  // 2018 canopy covered three trunks. The newer views show two stumps
  // beside a single spruce, a young maple and saplings at the bank.
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(Math.hypot(x+332.12,z+87.46)<.73||Math.hypot(x+316,z+124)<.73)trees.splice(i,1)
  }
  trees.push([-314.29,-127.08,7.45,2,.613,.655],[-319.59,-127.16,1.418,0,.059,.067],
    [-308.91,-124.68,2.121,1],[-311.04,-124.75,1.33,0],[-306.36,-122.48,2.593,0])
  // Keep the water level at the retaining wall and clear below the
  // windows. Do this before setting grades on the public approaches.
  landings(field,ix,hsWorld,[[...pondAt(-21.23,-53.117),-1.702,...pondAt(-7.152,-53.117),-1.684,2.161]],3.039)
  walkway(field,ix,hsWorld,paths.flatMap(([w,p])=>p.slice(1).map((q,i)=>[...p[i],...q,w/2+.317])))
  landings(field,ix,hsWorld,hsDoors.map(([x,z,w])=>[x,z,.337,x,z,.337,w*.613]),1.763)
}
export function hsPaving(g,inside,{fill,stroke,colors}){
  if(!inside({p:project([[-44,-62],[-44,8],[46,8],[46,-62]])}))return
  const patch=(ring,c=colors.concrete)=>fill(g,project(ring),null,c)
  fill(g,[[-316.316,-126.428],[-314.052,-125.359],[-312.871,-126.761],[-313.666,-127.946],
    [-315.452,-128.041],[-316.532,-127.365]],null,colors.gravel)
  // The access van turns on a small flush circular apron.
  const circle=r=>Array.from({length:60},(_,i)=>[-25.08+r*Math.cos(i*Math.PI/30),-36.116+r*Math.sin(i*Math.PI/30)])
  patch(circle(9.93),colors.paved)
  patch(circle(3.254))
  patch([[1.275,-22.943],[1.257,-14.001],[15.761,-14.001],[16.799,-19.213],[6.061,-25.184]],colors.garden)
  patch([pondAt(-9.12,-24.738),[6.12,-20.683],[10.113,-18.561],[14.16,-18.231],[11.375,-22.523],pondAt(-7.9,-26.478)])
  patch([[-17.799,-18.517],[-17.763,-26.881],[-12.103,-27.272],[-12.427,-30.499],[-16.017,-32.24],[-19.511,-27.623]])
  for(const [w,p] of paths)stroke(g,project(p),w,colors.concrete)
}
