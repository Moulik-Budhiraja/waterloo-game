import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import {fixturesOnly} from '../../fixture-surfaces.ts'
import {capacity,limit,Slots} from './slots.ts'
import {span} from './bins.ts'
import {Table} from './table.ts'
import {bindProps} from './shader.ts'
import {model,type Family,type Mark} from './families.ts'
import {onShadow,ownRows} from '../level-of-detail/instances.ts'

export type Look={palette:number,wear:0|1|2,seed:number,marks:string}
// One drawn part. The matrix keeps full precision here. The instance buffer
// holds it as floats and the table keeps what the position lost.
export type Item={key:string,family:string,matrix:T.Matrix4,box:T.Box3,look:Look,faces?:Float32Array,at:number,size:number}
const passes=['eye','sun','other'] as const
type Pass=typeof passes[number]

// The instances that one camera can see, copied from the resident rows.
class View{
  readonly matrix:T.InstancedBufferAttribute
  readonly state:T.InstancedBufferAttribute
  readonly attributes:T.BufferGeometry['attributes']
  readonly slots:number[]=[]
  private sent=[-1,-1]
  constructor(size:number,source:T.BufferGeometry['attributes'],uploaded:(bytes:number)=>void){
    this.matrix=buffer(new Float32Array(size*16),16)
    this.state=buffer(new Uint32Array(size*4),4)
    this.attributes=Object.assign(Object.create(source),{instanceMatrix:this.matrix,propState:this.state})
    ;[this.matrix,this.state].forEach((a,i)=>a.onUpload(()=>{
      if(this.sent[i]!==a.version)uploaded(a.userBytes??a.array.byteLength)
      a.userBytes=0;this.sent[i]=a.version
    }))
  }
  get ready(){return this.sent[0]===this.matrix.version&&this.sent[1]===this.state.version}
  restore(){this.sent=[-1,-1]}
  fill(matrix:Float32Array,state:Uint32Array){
    copy(this.matrix,new Uint32Array(matrix.buffer),this.slots)
    copy(this.state,state,this.slots)
  }
}
declare module 'three'{interface BufferAttribute{userBytes?:number}}
function buffer(array:Float32Array|Uint32Array,width:number){
  return new T.InstancedBufferAttribute(array,width).setUsage(T.DynamicDrawUsage) as T.InstancedBufferAttribute
}
function changed(a:T.BufferAttribute,first:number,last:number){
  const width=a.itemSize
  a.addUpdateRange(first*width,(last-first+1)*width)
  a.userBytes=(a.userBytes??0)+(last-first+1)*width*4
  a.needsUpdate=true
}
// Upload from the first row that differs to the last.
function copy(a:T.BufferAttribute,from:Uint32Array,slots:number[]){
  const to=new Uint32Array(a.array.buffer),width=a.itemSize
  let first=-1,last=-1
  for(let i=0;i<slots.length;i++)for(let k=0;k<width;k++){
    const word=from[slots[i]*width+k]
    if(to[i*width+k]===word)continue
    to[i*width+k]=word
    if(first<0)first=i
    last=i
  }
  if(last>=0)changed(a,first,last)
}

type Segment={mesh:T.InstancedMesh,state:T.InstancedBufferAttribute,size:number,views:Record<Pass,View>}
type Cell={box:T.Box3,items:Set<Item>}
type Topology={family:Family,geometry:T.BufferGeometry,palette:number,slots:Slots<Item>,segments:Segment[],
  cells:Map<string,Cell>,dirty:Set<number>,revision:number,synced:number}
type Seen={camera?:T.Camera,matrix:T.Matrix4,revision:number}

export class PropBatch{
  readonly group=new T.Group()
  readonly table=new Table()
  readonly stats={bytes:0,rows:0}
  // Draw every resident in every pass, for a reference count.
  full=false
  private readonly gfx:Graphics
  private readonly kinds=new Map<string,Topology>()
  private readonly marks=new Map<string,number>()
  private readonly seen=Object.fromEntries(passes.map(k=>[k,{matrix:new T.Matrix4(),revision:-1}])) as Record<Pass,Seen>
  private material?:T.Material
  private depth?:T.Material
  private revision=0
  private detach?:()=>void
  constructor(gfx:Graphics){
    this.gfx=gfx
    this.group.name='street-prop-instancing'
    this.group.matrixAutoUpdate=false
  }
  register(family:Family){
    if(this.kinds.has(family.id))throw Error('Duplicate family '+family.id)
    const colours=family.palette.map(c=>new T.Color(c))
    const palette=this.table.allocate(colours.length)
    this.table.write(palette,colours.flatMap(c=>[c.r,c.g,c.b,1]))
    const sets=Object.entries(family.marks??{}).map(([id,list])=>this.decorate(family.id+'/'+id,list))
    this.kinds.set(family.id,{family,geometry:model(family),palette,slots:new Slots(),segments:[],cells:new Map(),dirty:new Set(),revision:0,synced:0})
    return ()=>{
      const kind=this.kinds.get(family.id)
      if(!kind||kind.family!==family)return
      if(kind.slots.count)throw Error('Family still in use '+family.id)
      for(const s of kind.segments)this.retire(s)
      this.kinds.delete(family.id);this.table.release(palette,colours.length)
      for(const drop of sets)drop()
    }
  }
  private decorate(id:string,list:readonly Mark[]){
    const size=1+4*list.length,at=this.table.allocate(size)
    this.table.write(at,[list.length,0,0,0,...list.flatMap(m=>{
      const c=new T.Color(m.color)
      return [...m.center,m.width/2,...m.normal,m.height/2,...m.up,0,c.r,c.g,c.b,1]
    })])
    this.marks.set(id,at)
    return ()=>{this.marks.delete(id);this.table.release(at,size)}
  }
  triangles(family:string){return this.kinds.get(family)!.geometry.index!.count/3}
  bounds(family:string){return this.kinds.get(family)!.geometry.boundingBox!}
  add(item:Omit<Item,'at'|'size'>):Item{
    const kind=this.kinds.get(item.family)!
    const size=item.faces?item.faces.length/4:1
    const placed=Object.assign(item,{at:this.table.allocate(size),size})
    this.place(kind,placed)
    kind.dirty.add(kind.slots.add(placed))
    this.join(kind,placed)
    return placed
  }
  // The placement already carries its new matrix, bounds and look.
  update(item:Item,cell:string){
    const kind=this.kinds.get(item.family)!
    this.leave(kind,item,cell);this.join(kind,item)
    this.place(kind,item);kind.dirty.add(kind.slots.find(item)!)
  }
  remove(item:Item){
    const kind=this.kinds.get(item.family)!
    const moved=kind.slots.remove(item)
    kind.dirty.delete(kind.slots.count)
    if(moved!==undefined)kind.dirty.add(moved)
    this.leave(kind,item,cellOf(item));this.table.release(item.at,item.size)
  }
  slot(item:Item){
    const kind=this.kinds.get(item.family)!
    return kind.slots.handle(kind.slots.find(item)!)
  }
  pick(family:string,handle:ReturnType<PropBatch['slot']>){return this.kinds.get(family)?.slots.resolve(handle)?.key}
  private place(kind:Topology,item:Item){
    const e=item.matrix.elements,low=(i:number)=>e[i]-Math.fround(e[i])
    this.table.write(item.at,item.faces??[low(12),low(13),low(14),kind.palette])
  }
  private join(kind:Topology,item:Item){
    const k=cellOf(item),cell=kind.cells.get(k)??{box:new T.Box3(),items:new Set()}
    cell.items.add(item);cell.box.union(item.box);kind.cells.set(k,cell)
    this.revision++;kind.revision++
  }
  private leave(kind:Topology,item:Item,k:string){
    const cell=kind.cells.get(k)!
    cell.items.delete(item)
    if(!cell.items.size)kind.cells.delete(k)
    else{
      cell.box.makeEmpty()
      for(const other of cell.items)cell.box.union(other.box)
    }
    this.revision++;kind.revision++
  }

  private finish(){
    if(this.material)return
    const inputs={propTable:this.table.uniform,propZero:{value:0}}
    const material=Object.assign(this.gfx.material(),{fixturesOnly,cityFinish:'props'})
    const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
    for(const m of [material,depth]){
      const compile=m.onBeforeCompile,key=m.customProgramCacheKey,colour=m===material
      m.onBeforeCompile=function(s,r){compile.call(this,s,r);bindProps(s,inputs,colour)}
      m.customProgramCacheKey=function(){return 'props-'+(colour?key.call(this):'depth')}
    }
    this.material=material;this.depth=depth
  }
  private segment(kind:Topology,size:number,from?:Segment){
    this.finish()
    const source=kind.geometry,g=new T.BufferGeometry()
    for(const [name,a] of Object.entries(source.attributes))g.setAttribute(name,a)
    g.setIndex(source.index)
    g.boundingBox=source.boundingBox;g.boundingSphere=source.boundingSphere
    const state=buffer(new Uint32Array(size*4),4)
    g.setAttribute('propState',state)
    const mesh=new T.InstancedMesh(g,this.material,size)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name=kind.family.id
    mesh.customDepthMaterial=this.depth
    mesh.castShadow=mesh.receiveShadow=true
    mesh.matrixAutoUpdate=false
    mesh.boundingSphere=new T.Sphere()
    if(from){
      const n=Math.min(size,from.size)
      ;(mesh.instanceMatrix.array as Float32Array).set((from.mesh.instanceMatrix.array as Float32Array).subarray(0,n*16))
      ;(state.array as Uint32Array).set((from.state.array as Uint32Array).subarray(0,n*4))
    }
    for(const a of [mesh.instanceMatrix,state]){
      a.userBytes=a.array.byteLength
      a.onUpload(()=>{this.stats.bytes+=a.userBytes??0;a.userBytes=0})
    }
    const views=Object.fromEntries(passes.map(k=>{
      const v=new View(size,g.attributes,n=>{this.stats.bytes+=n})
      // Three uploads and frees these with the geometry they belong to.
      g.setAttribute('_'+k+'Matrix',v.matrix).setAttribute('_'+k+'State',v.state)
      return [k,v]
    })) as Segment['views']
    const s:Segment={mesh,state,size,views}
    const attributes=g.attributes
    let count=0
    const select=(pass:Pass,camera:T.Camera)=>{
      count=mesh.count
      const v=views[pass],seen=this.seen[pass]
      if(this.full||seen.camera!==camera||seen.revision!==this.revision||!v.ready||
        !seen.matrix.equals(product(camera)))return
      g.attributes=v.attributes;mesh.count=v.slots.length
    }
    mesh.onBeforeRender=(_r,_s,camera)=>select(camera===this.eye?'eye':'other',camera)
    mesh.onBeforeShadow=(_r,_o,_c,camera)=>select(camera===this.seen.sun.camera?'sun':'other',camera)
    const restore=()=>{g.attributes=attributes;mesh.count=count}
    mesh.onAfterRender=mesh.onAfterShadow=restore
    ownRows.set(mesh,camera=>{select(camera===this.eye?'eye':'other',camera);return restore})
    this.group.add(mesh)
    return s
  }
  // Freeing a geometry also frees the vertex data it shares. Take that data
  // out first if another segment of the same kind still draws it.
  private retire({mesh}:Segment,shared?:T.BufferGeometry){
    mesh.removeFromParent()
    if(shared){
      for(const name of Object.keys(shared.attributes))mesh.geometry.deleteAttribute(name)
      mesh.geometry.setIndex(null)
    }
    mesh.geometry.dispose();mesh.dispose()
  }
  // Bring the buffers up to date. Nothing draws between a change and this.
  sync(){
    for(const kind of this.kinds.values()){
      if(!kind.dirty.size&&kind.synced===kind.revision)continue
      kind.synced=kind.revision
      const {slots,segments}=kind
      for(let i=0;i<Math.max(segments.length,Math.ceil(slots.count/limit));i++){
        const count=Math.max(0,Math.min(limit,slots.count-i*limit)),size=capacity(count),old=segments[i]
        if(old?.size===size)continue
        if(size)segments[i]=this.segment(kind,size,old)
        if(old)this.retire(old,slots.count?kind.geometry:undefined)
      }
      segments.length=Math.ceil(slots.count/limit)
      const rows=[...kind.dirty].sort((a,b)=>a-b)
      kind.dirty.clear()
      for(let i=0;i<rows.length;i++){
        const first=rows[i]
        while(rows[i+1]===rows[i]+1&&rows[i+1]%limit)i++
        const s=segments[Math.floor(first/limit)]
        for(let slot=first;slot<=rows[i];slot++)this.row(kind,s,slot)
        changed(s.mesh.instanceMatrix,first%limit,rows[i]%limit)
        changed(s.state,first%limit,rows[i]%limit)
      }
      this.stats.rows+=rows.length
      const box=new T.Box3()
      for(const cell of kind.cells.values())box.union(cell.box)
      segments.forEach((s,i)=>{
        s.mesh.count=Math.min(limit,slots.count-i*limit)
        box.getBoundingSphere(s.mesh.boundingSphere!)
      })
    }
  }
  private row(kind:Topology,s:Segment,slot:number){
    const item=kind.slots.ids[slot],{look}=item,i=slot%limit
    item.matrix.toArray(s.mesh.instanceMatrix.array,i*16)
    const marks=look.marks&&this.marks.get(item.family+'/'+look.marks)
    ;(s.state.array as Uint32Array).set([look.seed,(look.palette|look.wear<<16)>>>0,marks||0,item.at],i*4)
  }

  private eye?:T.Camera
  // Choose what each camera sees before Three uploads this frame's buffers.
  // The baked light reads these rows before any camera draws them.
  attach(scene:T.Scene,parent:T.Object3D,eye:T.Camera,canvas?:EventTarget){
    this.sync()
    if(this.group.parent===parent)return
    this.detach?.()
    this.eye=eye
    parent.add(this.group)
    const batch=this,before=scene.onBeforeRender
    const sun=scene.children.find(o=>o instanceof T.DirectionalLight&&o.castShadow) as T.DirectionalLight|undefined
    const draw:typeof before=function(this:T.Scene,r,s,camera,...rest){
      before.call(this,r,s,camera,...rest)
      batch.sync()
      batch.prepare(camera===eye?'eye':'other',camera)
      if(camera===eye&&r.shadowMap.enabled&&sun?.castShadow&&sun.visible&&(sun.shadow.autoUpdate||sun.shadow.needsUpdate))cast('sun',sun)
    }
    const cast=(pass:Pass,light:T.DirectionalLight)=>{
      light.shadow.updateMatrices(light)
      batch.prepare(pass,light.shadow.camera)
    }
    scene.onBeforeRender=draw
    // The sun shafts cast again, from a light of their own.
    const forget=onShadow(scene,light=>cast('other',light))
    const restored=()=>{
      this.table.restore()
      for(const kind of this.kinds.values())for(const s of kind.segments)for(const v of Object.values(s.views))v.restore()
    }
    canvas?.addEventListener('webglcontextrestored',restored)
    this.detach=()=>{
      // Another feature may have wrapped this hook since. Leave it a stub.
      if(scene.onBeforeRender===draw)scene.onBeforeRender=before
      else batch.prepare=batch.sync=()=>{}
      forget()
      canvas?.removeEventListener('webglcontextrestored',restored)
      this.group.removeFromParent()
    }
  }
  prepare(pass:Pass,camera:T.Camera){
    const seen=this.seen[pass],matrix=product(camera)
    if(seen.camera===camera&&seen.revision===this.revision&&seen.matrix.equals(matrix))return
    seen.camera=camera;seen.revision=this.revision;seen.matrix.copy(matrix)
    frustum.setFromProjectionMatrix(matrix,camera.coordinateSystem,camera.reversedDepth)
    for(const kind of this.kinds.values()){
      const views=kind.segments.map(s=>s.views[pass])
      for(const v of views)v.slots.length=0
      for(const cell of kind.cells.values())if(frustum.intersectsBox(cell.box))for(const item of cell.items)
        if(frustum.intersectsBox(item.box)){
          const slot=kind.slots.find(item)!
          views[Math.floor(slot/limit)].slots.push(slot%limit)
        }
      kind.segments.forEach((s,i)=>views[i].fill(s.mesh.instanceMatrix.array as Float32Array,s.state.array as Uint32Array))
    }
  }
  report(){
    const kinds=[...this.kinds.values()].map(k=>({family:k.family.id,count:k.slots.count,segments:k.segments.length,
      capacity:k.segments.reduce((n,s)=>n+s.size,0),
      visible:Object.fromEntries(passes.map(p=>[p,k.segments.reduce((n,s)=>n+s.views[p].slots.length,0)]))}))
    const shared=[...this.kinds.values()].reduce((n,k)=>n+bytesOf(k.geometry),0)
    const slots=kinds.reduce((n,k)=>n+k.capacity,0)
    return {kinds,uploadedBytes:this.stats.bytes+this.table.uploads,rowsWritten:this.stats.rows,
      bytes:{shared,base:slots*80,views:slots*80*passes.length,table:this.table.bytes},
      texels:{used:this.table.used,capacity:this.table.texels}}
  }
  dispose(){
    this.detach?.()
    for(const kind of this.kinds.values())for(const s of kind.segments)this.retire(s)
    this.kinds.clear();this.table.dispose();this.material?.dispose();this.depth?.dispose()
  }
}
export function cellOf({matrix:{elements:e}}:{matrix:T.Matrix4}){return Math.floor(e[12]/span)+'_'+Math.floor(e[14]/span)}
const frustum=new T.Frustum(),view=new T.Matrix4()
const product=(c:T.Camera)=>view.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
function bytesOf(g:T.BufferGeometry){
  return Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,g.index?.array.byteLength??0)
}
