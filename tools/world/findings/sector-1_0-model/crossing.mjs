// Walk across the lawn-side edge of the Coutts stair in free-roam steps.
//   node tools/world/findings/sector-1_0-model/crossing.mjs
// Prints the largest change of walking height in one 10 mm update at the end of
// each flight, both ways, and the gap under the cheek at the 17 tread centres.
import {phys,plan} from '../../../../tests/world.mjs'
import {couttsWorld as world,couttsLocal} from '../../../../src/coutts-plan.ts'
import {flights,landings,middle,half,cheek,riser} from '../../../../src/coutts-steps.ts'
export function walk(from,to,step=.01){
  let [x,z]=from,y=phys.height(x,z),jump=0,at
  const n=Math.ceil(Math.hypot(to[0]-x,to[1]-z)/step),dx=(to[0]-x)/n,dz=(to[1]-z)/n
  for(let i=0;i<n;i++){
    phys.walkY=y;[x,z]=phys.move(x,z,y,dx,dz)
    const h=phys.height(x,z)
    if(Math.abs(h-y)>jump){jump=Math.abs(h-y);at=couttsLocal(x,z)}
    y=h
  }
  return {miss:Math.hypot(x-to[0],z-to[1]),jump,at,end:couttsLocal(x,z)}
}
export const outer=middle+half+cheek
// The reviewer's walk and a crossing at the foot of each flight that starts and
// ends outside the block tiers, so neither end stands inside a wall
export const crossings=[[[115.475,-6.485],[116.007,-5.410]],...flights.map(([,b])=>[world(b-.005,26.8),world(b-.005,30.8)])]
// Top of the cheek over each tread centre against the walking height there
export const strip=flights.flatMap(([a,b,n],i)=>Array.from({length:n-1},(_,j)=>{
  const u=a+(b-a)*(j+.5)/(n-1),top=landings[i]+.006-riser*(j+.5)
  return {u,gap:top-phys.height(...world(u,outer-.14)),reach:walk(world(u,26.8),world(u,outer-.14)).miss}
}))
if(import.meta.filename===process.argv[1]){
  const mm=n=>Math.round(n*1000)
  for(const [a,b] of crossings)for(const [p,q] of [[a,b],[b,a]]){
    const r=walk(p,q)
    console.log('cross',couttsLocal(...p).map(n=>n.toFixed(3)).join(','),'to',couttsLocal(...q).map(n=>n.toFixed(3)).join(','),'jump',mm(r.jump),'mm at',r.at?.map(n=>n.toFixed(3)).join(','),'short by',mm(r.miss),'mm')
  }
  console.log('strip',strip.length,'centres, gap mm',strip.map(s=>mm(s.gap)).join(' '),'unreached mm',strip.map(s=>mm(s.reach)).join(' '))
  for(const v of [27.5,28,29,30,30.5])console.log('ground v',v,[-6,-5,-4,-2.85,-2,-1,0,.67,1.5,2.5,3.83,4.5].map(u=>plan.terrain.at(...world(u,v)).toFixed(2)+'/'+plan.terrain.raw(...world(u,v)).toFixed(2)).join(' '))
  console.log('landings',landings.map(n=>n.toFixed(3)).join(' '))
}
