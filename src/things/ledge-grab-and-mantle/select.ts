import type {Point} from '../traversal-markup/index.ts'
import type {Contact,TraversalService} from '../traversal-markup/service.ts'
import type {AirMove} from '../player-controller/step.ts'
import type {clearance} from './clearance.ts'
import type {rectangles} from './bounds.ts'
import type {Stroke} from './stroke.ts'
import {freeze} from '../physics-and-ragdoll/body.ts'

const eps=1e-9
export type Query=Pick<AirMove,'feet'|'heading'|'airOrigin'|'grounded'>&{level?:number}
function check(s:TraversalService,face:Contact,feet:Point,gap:number,t:number){
  const {point:[u,h,v],outward:[nx,,nz],stand,hands}=face
  const top=h+.085,out=Math.min(.36,gap),a=u+nx*out,b=v+nz*out
  const path:Point[]=[]
  if(t<.1)path.push([a,Math.max(feet[1],h-1.75),b])
  if(t<.31)path.push([a,top,b])
  if(t<.47)path.push([stand![0],top,stand![2]])
  // Traversal's side test describes the grip, not the crossing hips.
  // Keep it on the original face after crossing and sweep the remaining
  // horizontal interval to the validated exit at crest height.
  const crossed=(feet[0]-u)*nx+(feet[2]-v)*nz<0
  const start:Point=crossed?[u,top,v]:feet
  if(crossed&&!path.length)path.push([stand![0],top,stand![2]])
  // The legacy vertical barrier has a rounded 10 mm collision skin.
  // End clearance rays above that skin, retaining the real palm anchors.
  const contact:Contact=face.owner==='bounds'||face.owner==='coping'?{...face,point:[u,h+.035,v],
    hands:hands!.map(([x,,z])=>[x,h+.035,z])}:face
  return s.recheck({contact},{rigId:'player',feet:start,level:face.level,
    origin:t>=.26?[u,h+.04,v]:[feet[0],h+.1,feet[2]],reach:.65,path,required:[stand!],
    palms:t>=.26?undefined:hands!.map(([x,y,z])=>[x+nx*out,y+.08,z+nz*out])})
}
export function probe(s:TraversalService,q:Query){
  const [x,y,z]=q.feet,drop=Math.max(0,q.airOrigin-y)
  const refuse=(reason:string,face?:Contact,blocker?:string)=>freeze({reason,drop,face,blocker,clear:false,
    hands:face?.hands,tangent:face&&[face.outward[2],0,-face.outward[0]],topClear:false})
  if(!Number.isFinite(drop)||drop>=12)return refuse('cutoff')
  if(q.grounded)return refuse('grounded')
  const marks=s.query({origin:q.feet,level:q.level??0,kinds:['ledge'],bounds:[[x-1.2,y-.1,z-1.2],[x+1.2,y+2.4,z+1.2]]}).marks
  let miss=refuse(marks.length?'limits':'unmarked',marks[0])
  const score=(f:Contact)=>{const [nx,,nz]=f.outward,[u,h,v]=f.point
    return [-(Math.sin(q.heading)*nx+Math.cos(q.heading)*nz),(x-u)*nx+(z-v)*nz,Math.abs(h-y)]}
  for(const face of [...marks].sort((a,b)=>{
    const l=score(a),r=score(b)
    for(let i=0;i<3;i++)if(Math.abs(l[i]-r[i])>eps)return l[i]-r[i]
    const id=(f:Contact)=>[f.owner,f.instance,f.part,f.key].join('\0')
    return id(a)<id(b)?-1:id(a)>id(b)?1:0
  })){
    const {point:[u,h,v],outward:[nx,,nz],hands,stand}=face
    if(!hands||!stand||stand[1]-y<.13-eps||stand[1]-y>2.30+eps||face.normal[1]<Math.cos(Math.PI/18)||!face.active||face.velocity.some(Boolean))continue
    const gap=(x-u)*nx+(z-v)*nz,dot=Math.sin(q.heading)*nx+Math.cos(q.heading)*nz
    if(gap<.29-eps||gap>.56+eps||dot<.5-eps||h-y<.13-eps||h-y>2.30+eps||
      Math.hypot(x-stand[0],z-stand[2])>gap+.30+eps)continue
    const actual:Contact=face.owner==='coping'?{...face,hands:hands.map(([a,b,c])=>[a+.0545*nx,b-.007,c+.0545*nz])}:face
    const result=check(s,actual,q.feet,gap,0)
    if(result.status!=='clear'){miss=refuse(result.status,face,result.hit?.part);continue}
    return freeze({reason:'clear',face:actual,drop,clear:true,topClear:true,gap,hands:actual.hands!,exit:stand,tangent:[nz,0,-nx],
      depth:Math.max(...face.polygon.map(([a,,b])=>(u-a)*nx+(v-b)*nz))})
  }
  return miss
}
export function select(s:TraversalService,q:AirMove,report?:(reason:string)=>void,allowed=()=>true,fit?:ReturnType<typeof clearance>,bounds?:ReturnType<typeof rectangles>,level=0){
  const result=probe(s,{...q,level})
  report?.(result.reason)
  if(!('gap' in result))return
  const {gap,face,exit:[tx,ty,tz]}=result,[nx,,nz]=face.outward
  let sweep:ReturnType<NonNullable<typeof fit>>
  const backing=bounds?.get(face.instance)
  const stroke:Stroke={ledge:backing?.roof,face,gap,from:q.heading,yaw:Math.atan2(nx,nz),request:q,
    validate(p,t){
      const r=check(s,face,[p.x,p.y,p.z],gap,t)
      if(backing&&!backing.valid()||r.status==='stale')return 'stale'
      if(!allowed())return 'permission'
      if(r.status!=='clear')return r.status
      if(sweep&&!sweep(t))return 'pose'
    }}
  if(fit){
    sweep=fit(stroke)
    if(!sweep?.(0)){report?.('pose');return}
  }
  return {...q,token:face.key,tx,ty,tz,stroke}
}
