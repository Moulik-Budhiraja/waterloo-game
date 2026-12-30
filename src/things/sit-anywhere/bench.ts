import type {TraversalService} from '../traversal-markup/service.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Physics,Barrier} from '../../physics.ts'
import {local,wrap} from '../../geo.ts'

type Point={x:number,y:number,z:number}
export const boards=new WeakMap<ActionPoint,()=>{lip:number,hip:Point,terminal?:Barrier,timber?:boolean,street?:boolean,backed?:boolean}|undefined>()
export function board(q:ActionPoint,depth:number,top:number){
  const lip=depth/2,[x,z]=local(q.x,q.z,q.seat!,0,lip-.15)
  boards.set(q,()=>({lip,hip:{x,y:top,z}}))
}
// A streamed street bench has one authored centre socket. The traversal
// owner supplies the plane, and the barrier objects identify its lifetime.
export function streetBench(q:ActionPoint,depth:number,walls:Barrier[],phys:Physics){
  const a=q.seat!,lip=depth/2
  const terminal=walls.find(w=>[w.a,w.b].every(([x,z])=>
    (x-q.x)*Math.sin(a)+(z-q.z)*Math.cos(a)>lip-.001))
  const backed=depth<.52||Math.hypot(q.x-47,q.z-51)>22
  boards.set(q,()=>{
    if(!terminal||walls.some(w=>w.breached||!phys.outdoor.grid.at(...w.a)?.includes(w)))return
    return {lip,hip:{x:q.x,y:q.y+.481,z:q.z},terminal,street:true,backed}
  })
}
export const arc=(d:number)=>wrap(d)===Math.PI?-Math.PI:wrap(d)
export function route(q:ActionPoint,origin:Point,phys:Physics,traversal?:TraversalService){
  const owner=supports.get(q)
  if(owner){
    const {stance,hip}=owner,length=Math.hypot(origin.x-stance.x,origin.z-stance.z)
    if(q.radius<0||length>2.344||!owner.valid()||owner.fits?.('neutral',false)===false)return
    return {hip:{...hip},stance:{...stance},length,heading:arc(q.seat!+Math.PI),
      bend:()=>owner.clear(stance,hip),valid:()=>supports.get(q)===owner&&owner.valid(),walkable:owner.clear}
  }
  const support=boards.get(q)?.()
  if(!support||q.radius<0)return
  const {lip,hip}=support,yaw=q.seat!
  // Court benches carry an explicit hip socket. Match it to the original
  // slot, never to an adjacent seat on the same piece of timber.
  function socket(){
    const {x,y,z}=hip
    return traversal?.query({origin:[x,y,z],bounds:[[x-.02,y-.02,z-.02],[x+.02,y+.02,z+.02]],
      level:0,kinds:['seat']}).marks.find(c=>c.owner===(support?.street?'site':'arts-furniture')&&c.active)
  }
  const marked=support.timber||support.street
  const mark=marked&&traversal?socket():undefined
  if(traversal&&marked){
    if(!mark)return
    const [u,h,v]=mark.point
    const result=traversal.approach({level:0,feet:[origin.x,origin.y,origin.z],origin:[origin.x,h,origin.z],
      reach:Math.hypot(origin.x-u,origin.z-v)+1e-9},mark)
    if(result.status!=='geometry-only')return
    Object.assign(hip,{x:u,y:h,z:v})
  }
  const valid=()=>{
    if(!boards.get(q)?.()||q.radius<0)return false
    if(!mark)return true
    const next=socket()
    return next?.generation===mark.generation&&next.revision===mark.revision&&next.key===mark.key
  }
  const [x,z]=local(q.x,q.z,yaw,0,lip+.45)
  const stance={x,z,y:phys.height(x,z)}
  const length=Math.hypot(origin.x-x,origin.z-z)
  if(length>2.344||!Number.isFinite(stance.y))return
  function walkable(from:Point,to:Point){
    const steps=Math.max(1,Math.ceil(Math.hypot(from.x-to.x,from.z-to.z)/.05))
    let last=from.y
    for(let i=0;i<=steps;i++){
      const u=from.x+(to.x-from.x)*i/steps,v=from.z+(to.z-from.z)*i/steps
      const y=phys.height(u,v)
      if(!Number.isFinite(y)||Math.abs(last-y)>.3||phys.wet(u,v)||phys.roof(u,v,y)<y+1.85||
        phys.blocked(u,y+.14,v,.299,1.56))return false
      last=y
    }
    return Math.abs(last-to.y)<.03
  }
  // The controller stops outside the lip. Above the board sweep the torso
  // and pack, below it only the shins and shoes travel in front of the lip.
  function bend(){
    for(let i=0;i<=12;i++){
      const t=i/12,u=x+(hip.x-x)*t,v=z+(hip.z-z)*t
      if(phys.blocked(u,hip.y+.04,v,.235,1.18,false,false,support?.terminal)||phys.roof(u,v,hip.y)<hip.y+1.18)return false
    }
    for(const side of [-.12,.12]){
      const [u,v]=local(q.x,q.z,yaw,side,lip+.28)
      if(phys.blocked(u,stance.y+.02,v,.126,.55))return false
    }
    return true
  }
  return {hip,stance,length,bend,valid,walkable,heading:arc(yaw+Math.PI)}
}

// Optional owner geometry in the same world frame as the authored place.
// Translation is absolute relative to the frame at reservation.
export type Support={
  profile:import('./rest.ts').Profile,hip:Point,stance:Point,
  valid:()=>boolean,clear:(from:Point,to:Point)=>boolean,
  fits?:(pose:import('./rest.ts').Rest,mirror:boolean)=>boolean,
  offset?:()=>Point,fold?:(down:boolean)=>void,table?:Point,footHeight?:number
}
export const supports=new WeakMap<ActionPoint,Support>()
