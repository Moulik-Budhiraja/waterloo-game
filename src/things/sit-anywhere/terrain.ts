import {grass} from '../traversal-markup/grass.ts'
import {Vector3} from 'three'
import {porterLocal} from '../../porter-plan.ts'
import type {View} from '../interaction-arbitration/index.ts'
import {flights,half,tread,riser,stepLine,stepTop,across} from '../../arts-steps.ts'
import {lawnAt} from '../../grass.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Context} from '../feature-modules/index.ts'
import type {TraversalService} from '../traversal-markup/service.ts'
import {action} from '../localized-text-system/controls.ts'
import {supports,type Support} from './bench.ts'

export const terrainSeats=new WeakSet<ActionPoint>()
// Resolve the actual pointer ray on the same square as the feet. Projection
// then checks both sight segments against the current world.
export function touchPatch(ctx:Context,view:View,s:Support,q:ActionPoint){
  const v=view.touch!
  const ray=new Vector3(v.x,v.y,.5).unproject(ctx.camera).sub(ctx.camera.position).normalize()
  if(ray.y>=0)return
  const {x,y,z}=s.hip
  let h=y
  for(let i=0;i<5;i++){
    const hit=ray.clone().multiplyScalar((h-view.lens.y)/ray.y).add(view.lens)
    if(hit.distanceTo(view.lens)>20)return
    h=ctx.physics.height(hit.x,hit.z)
    const a=q.seat!,dx=hit.x-x,dz=hit.z-z
    if(Math.abs(hit.y-h)<.001&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<=.3&&
      Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<=.3)return {x:hit.x,y:h,z:hit.z}
  }
}
export function terrain(ctx:Context,traversal:TraversalService){
  const {physics:phys,player:p}=ctx
  // restAt includes every rig, including the requesting player's own body.
  // Use the same triangle clipper with the traversal approach self filter.
  const solver=phys.bodies
  const filtered:typeof solver=solver&&Object.create(solver)
  if(filtered&&solver)filtered.overlap=(shape,pose,filter)=>solver.overlap(shape,pose,{...filter,
    test:h=>h.id!=='player'||h.owner!=='throw-target'&&!h.owner.startsWith('rig/')})
  const steps=new Map<string,ActionPoint>()
  let lawn:ActionPoint|undefined
  function make(s:Support,seat:number){
    const q={...s.hip,y:s.stance.y,seat,radius:1.77,...action('interaction.action.sit')}
    supports.set(q,s)
    terrainSeats.add(q)
    return q
  }
  const clear:Support['clear']=(a,b)=>{
    const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.05))
    let last=a.y
    for(let j=0;j<=n;j++){
      const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n,y=phys.height(x,z)
      if(!Number.isFinite(y)||Math.abs(last-y)>.3||phys.wet(x,z)||phys.roof(x,z,y)<y+1.8||
        phys.blocked(x,y+.06,z,.29,1.68))return false
      last=y
    }
    return Math.abs(last-b.y)<.12
  }
  function stairs(out:ActionPoint[],reach:number){
    if(p.x< -20||p.x>4||p.z<96||p.z>117)return
    // Fixed 60 cm slots along each curved riser. Invert the survey's
    // signed perpendicular distance, not the smoothed walking ramp.
    for(let i=Math.ceil((p.z-reach)/.6);i<=Math.floor((p.z+reach)/.6);i++){
      const z=i*.6
      for(const offset of flights)for(let j=0;j<3;j++){
        const key=[offset,i,j].join('/')
        let q=steps.get(key)
        if(!q){
          const d=j*tread-half+.15
          let x=stepLine(z)+offset
          for(let k=0;k<6;k++)x+=d-across(x-offset,z)
          const y=stepTop(x,z)
          if(y===undefined||stepTop(x,z-.27)!==y||stepTop(x,z+.27)!==y)continue
          const slope=(stepLine(z+.15)-stepLine(z-.15))/.3
          const seat=Math.atan2(-1,slope),u=x+.6*Math.sin(seat),v=z+.6*Math.cos(seat)
          const stance={x:u,y:phys.height(u,v),z:v},hip={x,y,z}
          q=make({profile:'low',stance,hip,footHeight:y-riser,clear,
            valid:()=>stepTop(x,z)===y&&clear(stance,hip)},seat)
          steps.set(key,q)
        }
        const s=supports.get(q)!
        if(Math.hypot(p.x-q.x,p.z-q.z)<=reach&&Math.abs(p.y-q.y)<=.79&&
          (p.x-q.x)*Math.sin(q.seat!)+(p.z-q.z)*Math.cos(q.seat!)>=0&&s.valid()&&clear(p,s.stance))out.push(q)
      }
    }
  }
  function porter(out:ActionPoint[],reach:number){
    const [u,v]=porterLocal(p.x,p.z)
    if(Math.abs(u)>8||Math.abs(v-27)>6)return
    const {x,y,z}=p
    const search={origin:[x,y,z] as [number,number,number],level:0,kinds:['seat'],
      bounds:[[x-reach,y-.8,z-reach],[x+reach,y+.8,z+reach]] as [[number,number,number],[number,number,number]]}
    for(const m of traversal.query(search).marks){
      if(m.owner!=='porter-skin'||!m.active||!m.feet?.length)continue
      const [a,h,b]=m.point,[dx,,dz]=m.outward
      if(Math.hypot(x-a,z-b)>reach||(x-a)*dx+(z-b)*dz<0)continue
      const key=[m.instance,m.key,m.generation,m.revision].join('/')
      let q=steps.get(key)
      if(!q){
        const x=a+.6*dx,z=b+.6*dz,hip={x:a,y:h,z:b},stance={x,y:phys.height(x,z),z}
        const valid=()=>traversal.query(search).marks.some(c=>c.active&&c.instance===m.instance&&c.key===m.key&&
          c.generation===m.generation&&c.revision===m.revision)&&clear(stance,hip)
        q=make({profile:'low',hip,stance,footHeight:m.feet[0][1],valid,clear},Math.atan2(dx,dz))
        steps.set(key,q)
      }
      const s=supports.get(q)!
      if(clear(p,s.stance)&&clear(s.stance,s.hip))out.push(q)
    }
  }
  return (yaw:number,pitch:number,direct:boolean)=>{
    const out:ActionPoint[]=[]
    stairs(out,direct?2.344:1.77)
    porter(out,direct?2.344:1.77)
    if(!direct&&pitch<.85||out.length)return out
    const {x,z}=p,y=phys.height(x,z),seat=yaw+Math.PI
    if(Math.abs(p.y-y)>.08||!lawnAt(phys,x,z))return out
    if(!lawn||lawn.x!==x||lawn.z!==z||lawn.y!==y||lawn.seat!==seat){
      const hip={x,y,z},dx=-Math.sin(yaw),dz=-Math.cos(yaw)
      const valid=()=>!phys.wet(x,z)&&lawnAt(phys,x,z)&&clear(hip,hip)&&
        [-.16,.16].every(side=>{
          const u=x+.48*dx+side*dz,v=z+.48*dz-side*dx
          return lawnAt(phys,u,v)&&Math.abs(phys.height(u,v)-y)<.08&&!phys.blocked(u,y+.04,v,.13,.5)
        })&&!!(filtered?grass(ctx,filtered,[x,y,z],[dx,0,dz],'seat'):
          traversal.world?.restAt([x,y,z],[dx,0,dz],'seat'))
      lawn=make({profile:'ground',hip,stance:hip,clear,valid},seat)
    }
    if(supports.get(lawn)!.valid())out.push(lawn)
    return out
  }
}
