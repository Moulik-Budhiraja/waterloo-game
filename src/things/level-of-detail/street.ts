import {boundBatch} from '../../mesh.ts'
import {actorRanges,barkRange} from './moving.ts'
import {staticRanges} from './static.ts'
import {residents} from './residents.ts'
import {Box3,type BufferGeometry,Matrix4,Mesh,type InstancedMesh,Vector3,type Object3D} from 'three'
import type {Architecture} from '../../buildings.ts'
import type {Woods} from '../../trees.ts'
import type {CampusProps} from '../../site.ts'
import type {Terrain} from '../../terrain.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Layout} from '../../layout.ts'
import {engWorld,engSeam} from '../../eng-plan.ts'
import {key} from '../world-streaming/index.ts'
import {footprint} from './area.ts'
import {compatible,edge,eyePlanes,tile} from './ground.ts'
import type {Detail,Part} from './index.ts'
import type {View} from './policy.ts'

export type Sources={arch:Architecture,woods:Woods,site:CampusProps,terrain:Terrain,grass:{mesh:Mesh}}
type Binding={part:Part,node:Object3D,geometry?:BufferGeometry,frame:number,x:number,z:number,remove:()=>void}
export class Street{
  records=new Map<string,Binding>()
  entrance?:Vector3[]
  private panes=new Map<Layout,()=>void>()
  private tiles=new Map<string,ReturnType<typeof tile>>()
  private frame=0
  private previous:Binding[]=[]
  private cursor=0
  private batches=new Map<string,NonNullable<ReturnType<typeof staticRanges>>>()
  private bark=new Map<InstancedMesh,ReturnType<typeof barkRange>>()
  private bodies=new WeakMap<Object3D,string>()
  private sources?:Sources
  private seam?:{west:BufferGeometry,east:BufferGeometry,a:number[][],b:number[][],valid:boolean}
  force?:string
  extras:ReturnType<typeof residents>
  private service:Detail
  private ctx:Context
  constructor(service:Detail,ctx:Context){
    this.service=service;this.ctx=ctx
    ctx.people.detailAt=footprint(ctx.player)
    this.extras=residents(ctx.people,ctx.people.detailAt)
  }
  private bind(owner:string,id:string,node:Object3D,x:number,z:number,part='body',roomBounds?:Box3){
    // Most frames visit the same objects in order. Only skip the key lookup
    // when both the source and its placement are still identical.
    const index=this.cursor++,last=this.previous[index]
    // A ground refresh replaces the geometry on a live tile mesh. Its
    // bounds and clipped draw ranges still belong to the old geometry.
    const geometry=owner==='ground'&&node instanceof Mesh?node.geometry:undefined
    if(last?.node===node&&last.geometry===geometry&&last.frame===this.frame-1&&last.x===x&&last.z===z&&
      last.part.owner===owner&&last.part.instance===id&&last.part.part===part){
      last.frame=this.frame
      return last.part
    }
    const label=owner+'/'+id+'/'+part
    const old=this.records.get(label)
    if(old?.node===node&&old.geometry===geometry&&old.part.area===key(x,z)){
      old.frame=this.frame;old.x=x;old.z=z;this.previous[index]=old
      return old.part
    }
    old?.remove()
    const binding=this.register(label,owner,id,node,x,z,part,roomBounds)
    if(geometry)binding.geometry=geometry
    this.records.set(label,binding)
    this.previous[index]=binding
    return binding.part
  }
  private register(label:string,owner:string,id:string,node:Object3D,x:number,z:number,part:string,roomBounds?:Box3){
    if(owner==='room'&&node.updateWorldMatrix===Mesh.prototype.updateWorldMatrix)for(const child of node.children){
      if(child instanceof Mesh&&!('boundingBox' in child)&&child.updateWorldMatrix===Mesh.prototype.updateWorldMatrix)boundBatch(child.geometry)
    }
    const bounds=roomBounds?.clone()??(owner==='tree'||owner==='person'?new Box3():new Box3().setFromObject(node))
    let draws=0,triangles=0
    if(!roomBounds)node.traverse(o=>{
      if(o instanceof Mesh){
        draws++
        triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
      }
    })
    const record:Part={owner,area:key(x,z),instance:id,part,variant:'source',revision:0,bounds,
      transform:node.matrixWorld,bindings:node,passes:['eye','shadow','reflection'],batch:label,
      levels:[{level:0,triangles,draws,bytes:0,missing:0,limit:Infinity,proof:()=>true}],apply:()=>{}}
    if(owner==='building'||owner==='prop'){
      const binding=staticRanges(node,this.ctx.gfx.walls,this.ctx.camera,record)
      if(binding)this.batches.set(label,binding)
    }
    if(owner==='person'){
      // A gameplay pool may hand a body directly to another resident.
      const previous=this.bodies.get(node)
      if(previous&&previous!==label){
        this.records.get(previous)?.remove()
        this.records.delete(previous)
      }
      this.bodies.set(node,label)
      const binding=actorRanges(node,this.ctx.camera,record)
      if(binding)this.batches.set(label,binding)
    }
    const off=this.service.registerPart(record)
    const binding:Binding={part:record,node,x,z,frame:this.frame,remove:()=>{
      binding.frame=-1
      off()
      if(owner==='person')this.bodies.delete(node)
      this.batches.get(label)?.dispose();this.batches.delete(label)
      if(owner==='ground'){this.tiles.get(id)?.dispose();this.tiles.delete(id)}
    }}
    return binding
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
    let release:(()=>void)|undefined
    const off=this.service.registerOpening({host:l.b.id+'/west',floor:1,rooms:[l.b.id+'/1'],polygon,open:false,transmission:1,
      bounds:box,
      prepare:()=>{
        if(rooms.active||rooms.phys.passage)return
        // A distant exterior alone must not activate interior lights.
        release??=rooms.retainOpening(l,1)
        rooms.detailRooms.add(l)
        rooms.load(l,1).setVisible(true)
      }})
    this.panes.set(l,()=>{rooms.detailRooms.delete(l);release?.();off()})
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
    const district=people.detailAt!
    if(!this.sources){
      this.sources=s
      arch.detailAt=woods.detailAt=site.detailAt=district
    }
    this.frame++;this.cursor=0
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
      const x=l.origin[0],z=l.origin[1],id=String(l.b.id),level=String(r.level)
      const room=this.bind('room',id,r.group,x,z,level)
      const light=this.bind('lighting',id,r.group,x,z,level,room.bounds)
      light.bindings=this.ctx.gfx.lights.maps.get(l.b.id+'_'+r.level)
      light.levels[0].draws=light.levels[0].triangles=0
    })
    site.cells.forEach((c,id)=>{if(c.obj&&district(c.x,c.z))this.bind('prop',String(id),c.obj,c.x,c.z)})
    this.extras.update(this.ctx.player.elapsed)
    for(const [id,{person,row}] of this.extras.live){
      const p=this.bind('person',String(id),person.group,row.x,row.z)
      p.bounds.min.copy(person.group.position).addScalar(-3);p.bounds.max.copy(person.group.position).addScalar(3)
    }
    for(const r of people.selected)if(r.actor&&district(r.x,r.z)){
      const p=this.bind('person',String(r.id),r.actor.person.group,r.x,r.z)
      p.bounds.min.set(r.x-2,r.y-1,r.z-2);p.bounds.max.set(r.x+2,r.y+3,r.z+2)
    }
    const planes=eyePlanes(camera)
    const trunks=new Set<InstancedMesh>()
    for(const [batch,stand] of woods.layers[0].entries())if(stand.index&&stand.rows){
      const transform=new Matrix4()
      trunks.add(stand.bark)
      const range=this.bark.get(stand.bark)??barkRange(stand.bark,camera)
      this.bark.set(stand.bark,range)
      range.allowed.clear()
      let suffix=true
      for(let slot=stand.index-1;slot>=0;slot--){
        stand.bark.getMatrixAt(slot,transform)
        const x=transform.elements[12],z=transform.elements[14]
        if(!district(x,z)){suffix=false;continue}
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
          if(name==='bark'){
            suffix=suffix&&!planes.intersectsBox(p.bounds)
            const clipped=suffix
            p.batch='bark/'+stand.rows[slot]
            p.levels[1]={...p.levels[0],level:1,triangles:0,proof:v=>clipped&&v.pass==='eye'&&v.camera===camera&&['fine','touch'].includes(v.profile)}
            p.apply=n=>{if(n===1)range.allowed.add(slot)}
          }
        }
      }
    }
    this.bind('grass','meadow',grass.mesh,this.ctx.player.x,this.ctx.player.z)
    const west=terrain.tiles.get('-1_0')?.mesh,east=terrain.tiles.get('0_0')?.mesh
    if(!west||!east)this.seam=undefined
    else if(this.seam?.west!==west.geometry||this.seam.east!==east.geometry){
      const a=edge(west.geometry,0),b=edge(east.geometry,0)
      this.seam={west:west.geometry,east:east.geometry,a,b,valid:compatible(a,b)}
    }
    // All Terrain tiles use immutable world-space geometry. Clip only whole
    // off-camera runs, never resample a border or change the shadow pass.
    for(const [mesh,b] of this.bark)if(!trunks.has(mesh)){b.dispose();this.bark.delete(mesh)}
    for(const b of this.batches.values())b.update(planes)
    for(const [id,{mesh}] of terrain.tiles){
      const [x,z]=id.split('_').map(Number)
      const p=this.bind('ground',id,mesh,x*256,z*256)
      let t=this.tiles.get(id)
      if(!t){
        const binding=tile(mesh,camera)
        this.tiles.set(id,t=binding)
        p.apply=level=>{binding.selected.enabled=level===1}
        const seamTile=id==='-1_0'||id==='0_0'
        p.levels.push({...p.levels[0],level:1,proof:v=>['fine','touch'].includes(v.profile)&&v.pass==='eye'&&
          (!seamTile||!!this.seam?.valid)&&(!this.force||this.force===id)&&!!binding.selected.span})
      }
      const span=t.update(planes)
      p.levels[1].triangles=span?span.count/3:p.levels[0].triangles
    }
    this.previous.length=this.cursor
    this.records.forEach((r,id)=>{if(r.frame!==this.frame){r.remove();this.records.delete(id)}})
  }
  dispose(){
    if(this.sources){
      const {arch,woods,site}=this.sources
      arch.detailAt=woods.detailAt=site.detailAt=undefined
    }
    for(const b of this.bark.values())b.dispose()
    this.bark.clear()
    this.extras.dispose()
    this.ctx.people.detailAt=undefined
    for(const off of this.panes.values())off()
    for(const r of this.records.values())r.remove()
    this.records.clear();this.panes.clear();this.previous.length=0;this.seam=undefined
  }
}
