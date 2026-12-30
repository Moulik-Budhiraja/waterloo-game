import {referenceDraw} from './reference.ts'
import {BufferAttribute,DynamicDrawUsage,Frustum,Matrix4,Mesh,Material,LessEqualDepth,
  type BufferGeometry,type Camera,type RenderItem,type Scene,type WebGLRenderer} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Architecture} from '../../buildings.ts'
import {facets} from './facets.ts'
import {hiddenPiece} from './clip.ts'
import {coverage} from './occlusion.ts'

type Row={mesh:Mesh,geometry:BufferGeometry,position:BufferAttribute,start:number,size:number,valid:()=>boolean}
type Replay={camera:Camera,rows:RenderItem[],original:RenderItem[]}
const batches=new WeakMap<Scene,Replay>()

// Replay only the matching eye pass. Picking, shadows, reflections and
// authored solar materials keep the original per-building render list.
export function doorReplay(scene:Scene,camera:Camera,rows:RenderItem[]){
  const pass=batches.get(scene)
  return pass&&pass.camera===camera&&pass.original===rows?pass.rows:rows
}

const identity=new Matrix4()
function fixed(mesh:Mesh,wall:Material){
  if(mesh.material!==wall||mesh.constructor!==Mesh||mesh.castShadow||!mesh.receiveShadow||
    mesh.onBeforeRender!==Mesh.prototype.onBeforeRender||mesh.onAfterRender!==Mesh.prototype.onAfterRender||
    mesh.renderOrder!==0||!mesh.matrixWorld.equals(identity))return false
  const g=mesh.geometry
  return g.drawRange.start===0&&g.drawRange.count===Infinity&&!g.groups.length
}

// Closed entrances are short, world-space Batch meshes. Glass and operable
// leaves live on child groups. Never copy a changed or packed index stream.
function inspect(mesh:Mesh,start:number):Row|undefined{
  const geometry=mesh.geometry,index=geometry.index,attrs=geometry.attributes
  if(!index||index.version||!index.count||index.count>=4096||index.count%3||index.normalized||
    index.itemSize!==1||!(index.array instanceof Uint16Array)||Object.keys(attrs).length!==5||
    !attrs.position||attrs.position.count>=2048)return
  const columns=[attrs.position,attrs.normal,attrs.color,attrs.uv,attrs.surface]
  const sizes=[3,3,3,2,1]
  for(const [i,a] of columns.entries())if(!(a instanceof BufferAttribute)||a.itemSize!==sizes[i]||
    a.version||a.normalized||a.count!==attrs.position.count||
    !(i===4?a.array instanceof Uint8Array:a.array instanceof Float32Array))return
  const [position,normal,color,uv,surface]=columns as BufferAttribute[]
  const data=columns.map(a=>a.array),indices=index.array,count=position.count
  return {mesh,geometry,position,start,size:index.count,valid(){
    const a=geometry.attributes
    if(mesh.geometry!==geometry||geometry.index!==index||index.version||index.array!==indices||
      index.itemSize!==1||index.count!==this.size||index.normalized||a.position!==position||
      a.normal!==normal||a.color!==color||a.uv!==uv||a.surface!==surface)return false
    for(let i=0;i<columns.length;i++){
      const attr=columns[i] as BufferAttribute
      if(attr.version||attr.array!==data[i]||attr.count!==count||attr.normalized||attr.itemSize!==sizes[i])return false
    }
    return true
  }}
}

export function doorBanks(renderer:WebGLRenderer,world:Scene,eye:Camera,arch:Architecture){
  const wall=arch.gfx.walls
  const candidates:Mesh[]=[],sources:Mesh[]=[],selected:Row[]=[],order:Row[]=[],drawn:Row[]=[]
  const members=new Map<Mesh,Row>(),rows:RenderItem[]=[]
  const volume=new Frustum(),pose=new Matrix4()
  let joined:Mesh|undefined
  function invalidate(){
    batches.delete(world)
    for(const row of members.values())row.geometry.removeEventListener('dispose',invalidate)
    sources.length=order.length=selected.length=drawn.length=rows.length=0
    members.clear()
    if(joined){
      facets.delete(joined.geometry)
      joined.geometry.dispose()
      joined=undefined
    }
  }
  function build(){
    invalidate()
    let start=0
    for(const mesh of candidates){
      sources.push(mesh)
      const row=inspect(mesh,start)
      if(!row)continue
      members.set(mesh,row)
      row.geometry.addEventListener('dispose',invalidate)
      start+=row.size
    }
    if(members.size<4)return
    const g=mergeGeometries(Array.from(members.values(),row=>row.geometry))
    if(!g)return
    const indices=g.index!.array
    const index=new BufferAttribute(indices.slice(),1).setUsage(DynamicDrawUsage)
    g.setIndex(index)
    joined=new Mesh(g,wall)
    joined.receiveShadow=true
    joined.name='Closed entrances'
    // At draw time the depth prepass has established the occluders. Test
    // the original small boxes, including on the matching sunlight replay.
    facets.set(g,(r,direct,camera,scene,geometry,material,object,group)=>{
      const cover=coverage(r,scene,camera,object as Mesh,material)
      volume.setFromProjectionMatrix(pose.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      drawn.length=0
      for(const row of selected)if(!hiddenPiece(row.position,cover,volume))drawn.push(row)
      if(!drawn.length)return
      if(drawn.length!==order.length||drawn.some((row,i)=>row!==order[i])){
        let n=0
        order.length=0
        for(const row of drawn){
          index.array.set(indices.subarray(row.start,row.start+row.size),n)
          n+=row.size
          order.push(row)
        }
        index.clearUpdateRanges()
        index.addUpdateRange(0,n)
        index.needsUpdate=true
        g.setDrawRange(0,n)
      }
      direct.call(r,camera,scene,geometry,material,object,group)
    })
  }
  function stale(){
    if(candidates.length!==sources.length)return true
    for(let i=0;i<candidates.length;i++)if(candidates[i]!==sources[i])return true
    for(const row of members.values())if(!row.valid())return true
    return false
  }
  function prepare(device:WebGLRenderer,camera:Camera,opaque:RenderItem[],upload:(o:Mesh)=>void){
    batches.delete(world)
    if(referenceDraw.has(device)||device!==renderer||camera!==eye||world.overrideMaterial||renderer.xr.isPresenting||!renderer.sortObjects||
      'isArrayCamera' in camera||wall.depthFunc!==LessEqualDepth||wall.polygonOffset||wall.displacementMap||
      !wall.visible||wall.transparent||!wall.depthWrite||!wall.depthTest||wall.stencilWrite||wall.wireframe||
      wall.onBeforeRender!==Material.prototype.onBeforeRender)return opaque
    candidates.length=0
    for(const item of arch.live.values())if(item.bank)for(const o of item.bank.children)
      if(o instanceof Mesh&&fixed(o,wall))candidates.push(o)
    if(stale())build()
    candidates.length=0
    if(!joined)return opaque
    selected.length=rows.length=0
    // Equal-depth fragments use the last submitted colour. Moving a door
    // past a wall or sill changes overhead views, even if the relative
    // order of the doors stays fixed. Merge only one contiguous run.
    let start=0,length=0,run=0
    for(let i=0;i<opaque.length;i++){
      const item=opaque[i]
      const row=item.material===wall?members.get(item.object as Mesh):undefined
      if(!row){run=0;continue}
      if(item.group||item.groupOrder||item.geometry!==row.geometry||!row.mesh.layers.test(eye.layers))return opaque
      if(++run>length){length=run;start=i+1-run}
    }
    if(length<4)return opaque
    for(let i=0;i<opaque.length;i++){
      const item=opaque[i]
      if(i<start||i>=start+length)rows.push(item)
      else{
        if(i===start)rows.push({...item,object:joined,id:joined.id,geometry:joined.geometry})
        selected.push(members.get(item.object as Mesh)!)
      }
    }
    joined.layers.mask=eye.layers.mask
    upload(joined)
    batches.set(world,{camera,rows,original:opaque})
    return rows
  }
  Object.assign(world,{doorRows:prepare})
}
