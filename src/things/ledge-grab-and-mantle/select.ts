import type {Point} from '../traversal-markup/index.ts'
import type {TraversalService} from '../traversal-markup/service.ts'
import type {AirMove} from '../player-controller/step.ts'
import type {Stroke} from './stroke.ts'

const eps=1e-9
export function select(s:TraversalService,q:AirMove,report?:(reason:string)=>void){
  const [x,y,z]=q.feet
  if(q.airOrigin-y>=12||q.grounded)return
  const marks=s.query({origin:q.feet,level:0,kinds:['ledge'],bounds:[[x-1.2,y-.1,z-1.2],[x+1.2,y+2.4,z+1.2]]}).marks
  report?.(marks.length?'limits':'unmarked')
  for(const face of marks){
    const {point:[u,h,v],outward:[nx,,nz],hands,stand}=face
    if(!hands||!stand||!face.active||face.velocity.some(Boolean))continue
    const gap=(x-u)*nx+(z-v)*nz,dot=Math.sin(q.heading)*nx+Math.cos(q.heading)*nz
    if(gap<.29-eps||gap>.56+eps||dot<.5-eps||h-y<.13-eps||h-y>2.30+eps||
      Math.hypot(x-stand[0],z-stand[2])>gap+.30+eps)continue
    const top=h+.085,out=Math.min(.36,gap)
    const path:Point[]=[[u+nx*out,Math.max(y,h-1.75),v+nz*out],[u+nx*out,top,v+nz*out],[stand[0],top,stand[2]]]
    const approach=s.approach({rigId:'player',feet:q.feet,level:0,origin:[x,h+.1,z],reach:.65,path,
      required:[stand],palms:hands.map(([a,b,c])=>[a+nx*out,b+.08,c+nz*out])},face)
    report?.([approach.status,approach.hit?.body.owner,approach.hit?.part].filter(Boolean).join('/'))
    if(approach.status!=='clear')continue
    const stroke:Stroke={face,gap,from:q.heading,yaw:Math.atan2(nx,nz)}
    return {...q,token:face.key,tx:stand[0],ty:stand[1],tz:stand[2],stroke}
  }
}

