import {Box3,Vector3} from 'three'
import {dt,type Body} from './body.ts'
import type {Joint} from './impulses.ts'

// One prop bouncing must not split the timestep of every other rig in
// the city. Bound a whole passive island by its total kinetic energy:
// even if all energy went to its lightest part it could travel at most
// sqrt(2 E / m) dt. Sphere radii include every orientation. Merge and
// recompute the bound until disjoint, including after a possible rebound.
// Drives, motors and takeovers can introduce energy mid-step. Keep those
// in the general solver with a shared time of impact.
export function islands(bodies:Body[],joints:Joint[]){
  if(bodies.length<2||bodies.some(b=>!b.mobile||b.drive||b.torque.lengthSq())||
    joints.some(j=>!j.a.rig||j.a.rig!==j.b.rig||!j.prepare))return
  type Island={bodies:Body[],joints:Joint[],energy:number,lightest:number,bounds:Box3,sweep:Box3}
  const byRig=new Map<object,Island>()
  const point=new Vector3()
  for(const b of bodies){
    const key=b.rig??b
    let group=byRig.get(key)
    if(!group){
      group={bodies:[],joints:[],energy:0,lightest:Infinity,bounds:new Box3(),sweep:new Box3()}
      byRig.set(key,group)
    }
    group.bodies.push(b)
    group.energy+=b.mass*(b.v.length()+b.acceleration.length()*dt)**2+Math.max(0,b.w.dot(b.momentum))
    group.lightest=Math.min(group.lightest,b.mass)
    const r=b.reach
    group.bounds.expandByPoint(point.copy(b.p).addScalar(r)).expandByPoint(point.copy(b.p).addScalar(-r))
  }
  if(byRig.size<2)return
  for(const j of joints)byRig.get(j.a.rig!)!.joints.push(j)
  const groups=[...byRig.values()]
  const fit=(a:Island)=>a.sweep.copy(a.bounds).expandByScalar(.04+Math.sqrt(a.energy/a.lightest)*dt)
  for(const g of groups)fit(g)
  let merged=true
  while(merged){
    merged=false
    for(let i=0;i<groups.length;i++){
      const a=groups[i]
      for(let j=groups.length-1;j>i;j--){
        const b=groups[j]
        if(!a.sweep.intersectsBox(b.sweep))continue
        a.bodies.push(...b.bodies);a.joints.push(...b.joints)
        a.energy+=b.energy;a.lightest=Math.min(a.lightest,b.lightest)
        a.bounds.union(b.bounds);fit(a)
        groups.splice(j,1);merged=true
      }
    }
  }
  return groups.length>1?groups:undefined
}
