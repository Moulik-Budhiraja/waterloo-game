import {actorRanges,barkRange} from './moving.ts'
import {staticRanges} from './static.ts'
import {residents} from './residents.ts'
import {Box3,Frustum,Matrix4,Mesh,type InstancedMesh,Vector3,type Object3D} from 'three'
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
export class Street{
  records=new Map<string,{part:Part,node:Object3D,remove:()=>void}>()
  entrance?:Vector3[]
  private panes=new Map<Layout,()=>void>()
  private tiles=new Map<string,ReturnType<typeof tile>>()
  private batches=new Map<string,NonNullable<ReturnType<typeof staticRanges>>>()
  private bark=new Map<InstancedMesh,ReturnType<typeof barkRange>>()
  private bodies=new WeakMap<Object3D,string>()
  private seen=new Set<string>()
  private sources?:Sources
  private seam?:{west:Mesh,east:Mesh,a:number[][],b:number[][],valid:boolean}
  force?:string
  extras:ReturnType<typeof residents>
  private service:Detail
  private ctx:Context
  constructor(service:Detail,ctx:Context){
    this.service=service;this.ctx=ctx
    ctx.people.detailAt=footprint(ctx.player)
    this.extras=residents(ctx.people,ctx.people.detailAt)
  }
  private bind(owner:string,id:string,node:Object3D,x:number,z:number,part='body'){
    const label=owner+'/'+id+'/'+part
    this.seen.add(label)
    const old=this.records.get(label)
    if(old?.node===node&&old.part.area===key(x,z))return old.part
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
    this.records.set(label,{part:record,node,remove:()=>{
      off()
      if(owner==='person')this.bodies.delete(node)
      this.batches.get(label)?.dispose();this.batches.delete(label)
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
    const off=this.service.registerOpening({host:l.b.id+'/west',floor:1,rooms:[l.b.id+'/1'],polygon,open:false,transmission:1,
      contributes:({camera})=>new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box),
      prepare:()=>{
        if(rooms.active||rooms.phys.passage)return
        rooms.detailRooms.add(l)
        rooms.load(l,1).setVisible(true)
      }})
    this.panes.set(l,()=>{rooms.detailRooms.delete(l);off()})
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
    this.seen.clear()
    for(const [l,off] of this.panes){
      if(!arch.live.has(l)){off();this.panes.delete(l)}
      rooms.detailRooms.delete(l)
    }
    for(const [l,m] of arch.live)if(district(...l.origin)||l.b.ref==='PSE'){
      this.bind('building',String(l.b.id),m.group,...l.origin)
      if(l.b.ref==='PSE'&&!this.panes.has(l))this.opening(l)
    }
    this.service.visibleRooms(view)
    for(const [l,r] of rooms.live)if(rooms.detailRooms.has(l)){
      this.bind('room',String(l.b.id),r.group,...l.origin,String(r.level))
      const light=this.bind('lighting',String(l.b.id),r.group,...l.origin,String(r.level))
      light.bindings=this.ctx.gfx.lights.maps.get(l.b.id+'_'+r.level)
      light.levels[0].draws=light.levels[0].triangles=0
    }
    for(const [id,c] of site.cells)if(c.obj&&district(c.x,c.z))this.bind('prop',String(id),c.obj,c.x,c.z)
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
    else if(this.seam?.west!==west||this.seam.east!==east){
      const a=edge(west.geometry,0),b=edge(east.geometry,0)
      this.seam={west,east,a,b,valid:compatible(a,b)}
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
    for(const [id,r] of this.records)if(!this.seen.has(id)){r.remove();this.records.delete(id)}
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
    this.records.clear();this.panes.clear()
  }
}
