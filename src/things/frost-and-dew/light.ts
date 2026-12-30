import {Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Position} from '../surface-weather-layer/film.ts'
import {transmission} from '../surface-weather-layer/film.ts'
import {forests} from '../surface-weather-layer/render.ts'
import {eligible,fixed,kindOf,snapshot,type Mesh} from '../ambient-light-and-occlusion/scene.ts'
import {scenery} from '../ambient-light-and-occlusion/scenery.ts'
import {reach,type Cast} from '../ambient-light-and-occlusion/probe.ts'
import type {Conditions} from './history.ts'

export const centre={x:48,y:5.5,z:40}
export const contains=(x:number,z:number)=>x>=32&&x<64&&z>=24&&z<56
export function trace(p:Position,d:Vector3,cast:Cast){
  if(d.y<=0)return 0
  const origin={...p,y:p.y+.002}
  let t=0,L=1
  const seen=new Set<string>()
  for(;;){
    const hit=cast(origin,d,t,reach)
    if(!hit)return L
    if(hit.transmission<=0)return 0
    if(!seen.has(hit.part))L*=hit.transmission
    seen.add(hit.part)
    t=hit.distance+.00001
  }
}

// The detached wall uses the same triangle index and crossing code as a
// resident building. Its two triangles are a single physical sheet.
function panel(transmission:number){
  return scenery([{part:'wall',pos:{data:new Float32Array([51,6,39,51,8,39,51,8,41,51,6,41]),stride:3,offset:0,scale:1},
    ix:new Uint16Array([0,1,2,0,2,3]),first:0,end:6,tint:[1,1,1],room:false,ground:false,metal:0,
    transform:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],transmission,bounds:[51,7,40,1.42]}])
}
const wall=panel(0),glass=panel(.75),east=new Vector3(.8,.6,0)
export function fixture(p:Position,mode:NonNullable<Conditions['light']>){
  return typeof mode==='number'?mode:mode==='split'?Number(p.x>=49.5):trace(p,east,mode==='glass'?glass:wall)
}
export function blockers(ctx:Context,focus:Position=centre){
  const objects:Mesh[]=[]
  ctx.scene.traverse(o=>{
    if(eligible(o)&&fixed(o)&&kindOf(o)!=='leaves'&&!o.geometry.attributes.bough)objects.push(o)
  })
  const cast=scenery(snapshot(objects,focus,reach+24))
  const woods=forests.get(ctx.city)
  const trees=[...new Set(woods?.grid.around(focus.x,focus.z,reach+32)??[])]
  return (p:Position,d:Vector3)=>{
    let L=trace(p,d,cast)
    if(!L)return 0
    for(const tree of trees){
      const y=tree.y+tree.h*.5,t=(y-p.y-.002)/d.y
      if(t<=0||t>reach)continue
      const x=p.x+t*d.x,z=p.z+t*d.z
      if(Math.abs(tree.x-x)<16&&Math.abs(tree.z-z)<16)L*=transmission({x,y,z},[tree])
    }
    // Include the remote horizon, including courtyards, outside the detailed
    // triangle range. Skip terrain samples whose page is still unknown.
    for(let t=reach;t<6500&&p.y+t*d.y<300;t+=2){
      const x=p.x+t*d.x,z=p.z+t*d.z,y=p.y+.002+t*d.y
      const b=ctx.plan.at(x,z)?.b
      if(b&&y>=b.base&&y<=b.base+b.h||ctx.ground.known(x,z)&&ctx.ground.at(x,z)>=y)return 0
    }
    return L
  }
}
