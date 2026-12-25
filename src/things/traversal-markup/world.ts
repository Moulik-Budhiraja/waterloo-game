import {grass} from './grass.ts'
import {Matrix4,Vector3} from 'three'
import {segments} from '../../geo.ts'
import {silverLevel} from '../../park-lake-plan.ts'
import type {Context} from '../feature-modules/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Point} from './index.ts'
import type {Surface} from './service.ts'

const identity=new Matrix4().toArray()
export type Support={point:Point,face:Surface,walking?:number}
export type Shore={key:string,edge:Point[],inward:Point,dry:Point,wet:Point,surface:number|null,
  depth:null,active:false,reason:'unknown-bed'|'unknown-surface'}

// Use the very same indexed triangles as the physical world. No wall
// prism, glass pane or interpolated plan ramp can supply a new support.
export function world(ctx:Context,solver:PhysicsService){
  const {ground,rooms,physics}=ctx
  const revisions=new WeakMap<object,number>()
  let generation=0
  function support([x,y,z]:Point,level:number):Support|null|undefined{
    if(level===0){
      if(!ground.known(x,z))return undefined
      const t=ground.surfaces?.supportsAt(x,z).find(t=>t.y<=y+.000001)
      if(!t)return ground.surfaces?.tiles.has(Math.floor(x/256)+'_'+Math.floor(z/256))?null:undefined
      return {point:[x,t.y,z],walking:ctx.plan.floor(x,z),face:{polygon:t.vertices as Point[],normal:t.normal.toArray(),
        instance:t.triangle,owner:t.owner,level,revision:t.revision,material:String(t.code),part:t.part,
        holes:[],lip:[],transform:identity}}
    }
    for(const layout of new Set(ctx.plan.blocks.at(x,z))){
      const stack=rooms.live.get(layout)
      const room=stack&&(stack.layers??[stack]).find(r=>r.level===level)
      if(!room?.body?.index||y<room.y-1)continue
      const hit=solver.ray([x,y,z],[x,room.y-1,z],{actors:true,sensors:false})[0]
      if(!hit)return null
      const prefix='room/'+layout.b.id+'/'+level+'/lens/'
      if(hit.part!=='room'||hit.body.owner!=='world'||!hit.body.id.startsWith(prefix)||hit.normal[1]<=0)return undefined
      const i=Number(hit.body.id.slice(prefix.length)),mesh=room.body
      const polygon=[i,i+1,i+2].map(k=>{
        const v=new Vector3().fromBufferAttribute(mesh.attributes.position,mesh.index!.getX(k))
        const [u,w]=room.world(v.x,v.z)
        return [u,v.y+room.y,w] as Point
      })
      if(!revisions.has(mesh))revisions.set(mesh,++generation)
      return {point:hit.point,face:{polygon,normal:hit.normal,instance:hit.body.id,owner:'room',level,
        revision:revisions.get(mesh)!,material:hit.material,part:hit.part,holes:[],lip:[],transform:identity}}
    }
    return undefined
  }
  // A wet bit is not a bathymetric survey. Keep these separate from
  // executable entries even where the visible lake elevation is known.
  function shores([min,max]:[Point,Point]):Shore[]{
    const result:Shore[]=[]
    const x=(min[0]+max[0])/2,z=(min[2]+max[2])/2,d=Math.max(max[0]-min[0],max[2]-min[2])/2
    const waters=d<256?new Set(physics.streams.around(x,z,d+1)):new Set([...physics.streams.cells.values()].flat())
    for(const water of waters){
      const stream='w' in water
      for(const ring of stream?[water.p]:[water.p,...water.holes??[]])for(const [a,b,len] of segments(ring,!stream)){
        if(!len)continue
        for(const side of [-1,1]){
          const nx=(a[1]-b[1])*side/len,nz=(b[0]-a[0])*side/len
          const offset=stream?-water.w*.44:0
          const u=(a[0]+b[0])/2+nx*offset,v=(a[1]+b[1])/2+nz*offset
          if(u<min[0]||u>max[0]||v<min[2]||v>max[2]||!ground.known(u,v))continue
          if(physics.wet(u-.3*nx,v-.3*nz)||!physics.wet(u+.3*nx,v+.3*nz))continue
          const surface=physics.swimmable(u+.3*nx,v+.3*nz)?silverLevel:null
          const y=surface??ground.finished(u,v)
          if(y<min[1]||y>max[1])continue
          result.push({key:JSON.stringify([a,b,side,offset]),edge:[a,b].map(([i,j])=>[i+nx*offset,y,j+nz*offset]),
            dry:[u-.3*nx,ground.finished(u-.3*nx,v-.3*nz),v-.3*nz],wet:[u+.3*nx,y,v+.3*nz],
            inward:[nx,0,nz],surface,depth:null,active:false,reason:surface===null?'unknown-surface':'unknown-bed'})
        }
      }
    }
    return result
  }
  return {support,shores,restAt:(point:Point,facing:Point,kind:'seat'|'lie')=>grass(ctx,solver,point,facing,kind),loaded:(level:number)=>[...rooms.live.values()].some(r=>(r.layers??[r]).some(q=>q.level===level))}
}
