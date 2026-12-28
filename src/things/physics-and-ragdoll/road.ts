import {Box3,Vector3 as V} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Faces} from '../ground-surfaces/faces.ts'
import {tileAt} from '../ground-surfaces/tiles.ts'
import {Body,currentBounds,currentEntry} from './body.ts'
import {at,probe,sweepTime} from './collision.ts'
import {radius as standard,type Contact} from './wheels.ts'

// The axle point and deck precedence stay live. Only the indexed triangle's
// normal and name are constant for the lifetime of a published sheet.
type TyreFace={normal:V,world:string}
const wheelFaces=new WeakMap<Faces,{tile:string,revision:number,faces:Map<number,TyreFace>}>()
type Floor=Pick<Context,'ground'|'plan'>
type Pavement={point:V,normal:V,part:string,world:string}
function surface(x:number,y:number,z:number,normal:V,part:string,world:string,out?:Pavement){
  const point=new V(x,y,z)
  if(!out)return {point,normal,part,world}
  out.point=point;out.normal=normal;out.part=part;out.world=world
  return out
}
// Intersect the vertical axle path with the same indexed triangles as the
// terrain draw. Deck and custom Plan surfaces take precedence at their sites.
export function pavement({ground,plan}:Floor,x:number,z:number,out?:Pavement){
  const tile=tileAt(x,z)
  const sheet=ground.surfaces?.tiles.get(tile)
  const hit=sheet?.locate(Math.floor(x/2)+256*Math.floor(z/2),x,z,true)
  const y=plan.floor(x,z)
  if(sheet&&hit&&Math.abs(y-hit.y)<1e-5){
    const revision=ground.surfaces?.revision
    let recent=revision===undefined?undefined:wheelFaces.get(sheet)
    if(revision!==undefined&&(recent?.revision!==revision||recent.tile!==tile)){
      recent={tile,revision,faces:new Map()}
      wheelFaces.set(sheet,recent)
    }
    const cached=recent?.faces.get(hit.id)
    if(cached)return surface(x,y,z,cached.normal.clone(),hit.part.id,cached.world,out)
    const [a,b,c]=sheet.face(hit.id).v
    const p=new V().fromArray(a)
    const normal=new V().fromArray(b).sub(p).cross(new V().fromArray(c).sub(p)).normalize()
    if(normal.y<0)normal.negate()
    const world='terrain/'+tile+'/'+hit.id
    if(recent){
      if(recent.faces.size>=1024)recent.faces.clear()
      recent.faces.set(hit.id,{normal:normal.clone(),world})
    }
    return surface(x,y,z,normal,hit.part.id,world,out)
  }
  const normal=new V(plan.floor(x-.05,z)-plan.floor(x+.05,z),.1,
    plan.floor(x,z-.05)-plan.floor(x,z+.05)).normalize()
  const i=Math.floor(x/2),j=Math.floor(z/2)
  return surface(x,y,z,normal,'floor','plan/'+i+'/'+j+'/'+Number(x-2*i+z-2*j>2),out)
}

// A tyre is a query, not a second body. Reuse its mass geometry and never
// submit a second chassis collision for the suspension travel.
export class Road {
  private tyres=new Map<number,Body>()
  private floor?:Floor
  constructor(floor?:Floor){this.floor=floor}
  private wheel(radius:number){
    let tyre=this.tyres.get(radius)
    if(!tyre){
      tyre=new Body({id:'wheel',owner:'query',position:[0,0,0],gravity:false,parts:[{id:'tyre',shape:{kind:'sphere',radius}}]},0)
      tyre.v.y=-.4
      this.tyres.set(radius,tyre)
    }
    return tyre
  }
  sample(hub:V,supports:Body[],radius=standard,out?:Pavement&{compression:number}):Contact|undefined{
    const tyre=this.wheel(radius)
    let best:Contact|undefined
    if(this.floor){
      const ground=pavement(this.floor,hub.x,hub.z,out)
      const compression=.2+ground.point.y+radius-hub.y
      if(compression>=-1e-7&&compression<.4+radius){
        if(out){
          out.compression=Math.max(0,compression)
          best=out
        }else{
          const {point,normal,part,world}=ground
          best={point,normal,part,world,compression:Math.max(0,compression)}
        }
      }
    }
    if(!supports.length)return best
    tyre.p.copy(hub);tyre.p.y+=.2
    for(const b of supports)for(const l of b.lobes){
      const {min,max}=currentBounds(b,l)
      if(tyre.p.x+radius<min.x||tyre.p.x-radius>max.x||tyre.p.z+radius<min.z||tyre.p.z-radius>max.z||
        tyre.p.y+radius<min.y||tyre.p.y-.4-radius>max.y)continue
      // A suspension sweep sees the start pose, irrespective of platform
      // velocity. Damping uses relative velocity at the actual hit instead.
      const p=probe(tyre,b,tyre.lobes[0],l)
      const t=sweepTime(p,1)
      if(t===undefined)continue
      const s=p.hit??at(p,t),normal=s.n.negate()
      if(normal.y<.25||s.gap>1e-5)continue
      const compression=.4*(1-t)-Math.min(0,s.gap)/normal.y
      if(best&&best.compression>=compression)continue
      const point=tyre.p.clone().addScaledVector(tyre.v,t).addScaledVector(normal,-radius-s.gap)
      best={point,normal,compression,support:b,part:l.id}
    }
    return best
  }
}

export function nearbySupports(bodies:Iterable<Body>){
  const candidates:{box:Box3,body:Body}[]=[]
  let widest=0
  for(const b of bodies){
    if(b.group==='actor'||b.mode==='sensor'||b.accepts&&!b.accepts.has('car'))continue
    const row=b.lobes.length===1?currentEntry(b,b.lobes[0]):{box:new Box3(),body:b}
    const box=row.box
    if(b.lobes.length!==1)for(const l of b.lobes)box.union(currentBounds(b,l))
    candidates.push(row)
    widest=Math.max(widest,box.max.x-box.min.x)
  }
  // For a fleet, avoid scanning every chassis for every axle. Each
  // strip keeps insertion order and covers the full 2.1 m query margin.
  // A very wide platform is cheaper to test directly.
  let strips:Map<number,typeof candidates>|undefined
  if(candidates.length>=48&&widest<128){
    strips=new Map()
    for(const row of candidates){
      const {min,max}=row.box,start=Math.floor((min.x-3)/16),end=Math.floor((max.x+3)/16)
      if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)){strips=undefined;break}
      for(let i=start;i<=end;i++){
        const list=strips.get(i)
        if(list)list.push(row)
        else strips.set(i,[row])
      }
    }
  }
  return (body:Body)=>{
    const {x,y,z}=body.p,result:Body[]=[]
    const rows=strips?strips.get(Math.floor(x/16)):candidates
    if(!rows)return result
    for(const {box,body:b} of rows){
      if(b===body||box.min.y>y+.2||box.max.y<y-1.45||
        box.min.x>x+2.1||box.max.x<x-2.1||box.min.z>z+2.1||box.max.z<z-2.1)continue
      result.push(b)
    }
    return result
  }
}
