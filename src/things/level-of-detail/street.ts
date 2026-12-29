import {residents} from './residents.ts'
import {Box3,Frustum,Matrix4,Mesh,Vector3,type Object3D} from 'three'
import type {Architecture} from '../../buildings.ts'
import type {Woods} from '../../trees.ts'
import type {CampusProps} from '../../site.ts'
import type {Terrain} from '../../terrain.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Layout} from '../../layout.ts'
import {engWorld,engSeam} from '../../eng-plan.ts'
import {key} from '../world-streaming/index.ts'
import {district} from './area.ts'
import {compatible,edge,tile} from './ground.ts'
import type {Detail,Part} from './index.ts'
import type {View} from './policy.ts'

export type Sources={arch:Architecture,woods:Woods,site:CampusProps,terrain:Terrain,grass:{mesh:Mesh}}
export class Street{
  records=new Map<string,{part:Part,node:Object3D,seen:number,remove:()=>void}>()
  entrance?:Vector3[]
  private panes=new Map<Layout,()=>void>()
  private tiles=new Map<string,ReturnType<typeof tile>>()
  private frame=0
  private sources?:Sources
  private seam?:{west:Mesh,east:Mesh,a:number[][],b:number[][],valid:boolean}
  force?:string
  extras:ReturnType<typeof residents>
  private service:Detail
  private ctx:Context
  constructor(service:Detail,ctx:Context){
    this.service=service;this.ctx=ctx
    ctx.people.detailAt=district
    this.extras=residents(ctx.people)
  }
  private bind(owner:string,id:string,node:Object3D,x:number,z:number,part='body'){
    const label=owner+'/'+id+'/'+part
    const old=this.records.get(label)
    if(old?.node===node&&old.part.area===key(x,z)){
      old.seen=this.frame
      return old.part
    }
    old?.remove()
    const bounds=owner==='tree'||owner==='person'?new Box3():new Box3().setFromObject(node)
    let draws=0,triangles=0
    node.traverse(o=>{
      if(o instanceof Mesh){
        draws++
        triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
      }
    })
    const record:Part={owner,area:key(x,z),instance:id,part,variant:'source',revision:0,bounds,
      transform:node.matrixWorld,bindings:node,passes:['eye','shadow','reflection'],batch:label,
      levels:[{level:0,triangles,draws,bytes:0,missing:0,limit:Infinity,proof:()=>true}],apply:()=>{}}
    const off=this.service.registerPart(record)
    this.records.set(label,{part:record,node,seen:this.frame,remove:()=>{
      off()
      if(owner==='ground'){this.tiles.get(id)?.dispose();this.tiles.delete(id)}
    }})
    return record
  }
  private opening(l:Layout){
    const {rooms}=this.ctx
    const point=(v:number,h:number)=>{
      const [x,z]=engWorld(-38.82,v)
      return new Vector3(x,l.b.base+h,z)
    }
    const polygon=[point(22.368,0),point(engSeam,0),point(engSeam,2.703),point(22.368,2.703)]
    this.entrance=polygon
    const box=new Box3().setFromPoints(polygon)
    const release=rooms.retainOpening(l,1)
    const off=this.service.registerOpening({host:l.b.id+'/west',floor:1,rooms:[l.b.id+'/1'],polygon,open:false,transmission:1,
      contributes:({camera})=>new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box),
      prepare:()=>{
        if(rooms.active||rooms.phys.passage)return
        rooms.detailRooms.add(l)
        rooms.load(l,1).setVisible(true)
      }})
    this.panes.set(l,()=>{rooms.detailRooms.delete(l);release();off()})
  }
  edges(corrupt=false){
    const s=this.seam
    if(!s)throw Error('Missing adjacent tiles')
    if(!corrupt)return {count:s.a.length,valid:s.valid}
    const b=s.b.map(row=>row.slice())
    b[0][1]+=.01
    return {count:s.a.length,valid:compatible(s.a,b)}
  }
  present(s:Sources,view:View){
    const {arch,woods,site,terrain,grass}=s,{rooms,people,camera}=this.ctx
    if(!this.sources){
      this.sources=s
      arch.detailAt=woods.detailAt=site.detailAt=district
    }
    // Mark the existing records in place. These maps cover the streamed
    // area, so avoid building a set and allocating entry pairs every draw.
    this.frame++
    for(const [l,off] of this.panes){
      if(!arch.live.has(l)){
        off();this.panes.delete(l)
        const room=rooms.live.get(l)
        if(room&&room!==rooms.active&&room!==rooms.active?.joined)rooms.unload(room)
      }
      rooms.detailRooms.delete(l)
    }
    arch.live.forEach((m,l)=>{
      const x=l.origin[0],z=l.origin[1]
      if(!district(x,z)&&l.b.ref!=='PSE')return
      this.bind('building',String(l.b.id),m.group,x,z)
      if(l.b.ref==='PSE'&&!this.panes.has(l))this.opening(l)
    })
    this.service.visibleRooms(view)
    rooms.live.forEach((r,l)=>{
      if(!rooms.detailRooms.has(l))return
      const x=l.origin[0],z=l.origin[1]
      this.bind('room',String(l.b.id),r.group,x,z,String(r.level))
      const light=this.bind('lighting',String(l.b.id),r.group,x,z,String(r.level))
      light.bindings=this.ctx.gfx.lights.maps.get(l.b.id+'_'+r.level)
      light.levels[0].draws=light.levels[0].triangles=0
    })
    site.cells.forEach((c,id)=>{
      if(c.obj&&district(c.x,c.z))this.bind('prop',String(id),c.obj,c.x,c.z)
    })
    this.extras.update(this.ctx.player.elapsed)
    for(const [id,{person,row}] of this.extras.live){
      const p=this.bind('person',String(id),person.group,row.x,row.z)
      p.bounds.min.copy(person.group.position).addScalar(-3);p.bounds.max.copy(person.group.position).addScalar(3)
    }
    for(const r of people.selected)if(r.actor&&district(r.x,r.z)){
      const p=this.bind('person',String(r.id),r.actor.person.group,r.x,r.z)
      p.bounds.min.set(r.x-2,r.y-1,r.z-2);p.bounds.max.set(r.x+2,r.y+3,r.z+2)
    }
    for(const [batch,stand] of woods.layers[0].entries())if(stand.index&&stand.rows){
      const transform=new Matrix4()
      for(let slot=0;slot<stand.index;slot++){
        stand.bark.getMatrixAt(slot,transform)
        const x=transform.elements[12],z=transform.elements[14]
        if(!district(x,z))continue
        for(const name of ['bark','crown'] as const){
          const mesh=stand[name],p=this.bind('tree',String(stand.rows[slot]),mesh,x,z,name)
          if(p.revision!==mesh.instanceMatrix.version||p.transform===mesh.matrixWorld){
            const g=mesh.geometry
            if(!g.boundingBox)g.computeBoundingBox()
            p.transform=transform.clone()
            p.bounds.copy(g.boundingBox!).applyMatrix4(transform).expandByScalar(2)
            p.revision=mesh.instanceMatrix.version
            p.bindings={mesh,slot}
            p.batch='woods/'+batch+'/'+name
            p.levels[0].triangles=(g.index?.count??g.attributes.position.count)/3
            p.levels[0].draws=slot===0?1:0
          }
        }
      }
    }
    this.bind('grass','meadow',grass.mesh,this.ctx.player.x,this.ctx.player.z)
    const west=terrain.tiles.get('-1_0')?.mesh,east=terrain.tiles.get('0_0')?.mesh
    if(!west||!east)this.seam=undefined
    else if(this.seam?.west!==west||this.seam.east!==east){
      const a=edge(west.geometry,0),b=edge(east.geometry,0)
      this.seam={west,east,a,b,valid:compatible(a,b)}
    }
    for(const [id,{mesh}] of terrain.tiles){
      const [x,z]=id.split('_').map(Number)
      const p=this.bind('ground',id,mesh,x*256,z*256)
      if(mesh!==west&&mesh!==east)continue
      let t=this.tiles.get(id)
      if(!t){
        const binding=tile(mesh,camera)
        this.tiles.set(id,t=binding)
        p.apply=level=>{binding.selected.enabled=level===1}
        p.levels.push({...p.levels[0],level:1,proof:v=>['fine','touch'].includes(v.profile)&&v.pass==='eye'&&!!this.seam?.valid&&(!this.force||this.force===id)&&!!binding.selected.span})
      }
      const span=t.update()
      p.levels[1].triangles=span?span.count/3:p.levels[0].triangles
    }
    this.records.forEach((r,id)=>{
      if(r.seen!==this.frame){r.remove();this.records.delete(id)}
    })
  }
  dispose(){
    if(this.sources){
      const {arch,woods,site}=this.sources
      arch.detailAt=woods.detailAt=site.detailAt=undefined
    }
    this.extras.dispose()
    this.ctx.people.detailAt=undefined
    for(const off of this.panes.values())off()
    for(const r of this.records.values())r.remove()
    this.records.clear();this.panes.clear()
  }
}
