import {referenceDraw} from './reference.ts'
import type {Sources,Street} from './street.ts'
import {FrontSide,Vector2,Vector3,Box3,Matrix4,type WebGLRenderer,type PerspectiveCamera,type BufferGeometry,type InstancedMesh} from 'three'
import type {ArtsFurniture} from '../../arts-furniture.ts'
import {key} from '../world-streaming/index.ts'
import {Detail} from './index.ts'

// The legacy Blender export has no certified Far level. Derive an eye-only
// index range from the actual baked triangles. Keep every sloping edge and bolt.
// For a local eye above this horizontal plane the winding is strictly back-facing.
export function reduction(g:BufferGeometry){
  const a=new Vector3(),b=a.clone(),c=a.clone(),p=g.attributes.position,index=g.index!
  const keep:number[]=[]
  for(let i=0;i<index.count;i+=3){
    const x=index.getX(i),y=index.getX(i+1),z=index.getX(i+2)
    a.fromBufferAttribute(p,x);b.fromBufferAttribute(p,y);c.fromBufferAttribute(p,z)
    if(a.y===b.y&&b.y===c.y&&b.sub(a).cross(c.sub(a)).y<-.015)continue
    keep.push(x,y,z)
  }
  return keep
}
export class Court extends Detail{
  street?:Street
  furniture?:ArtsFurniture
  camera:PerspectiveCamera
  profile?:string
  private state=''
  private clear:(()=>void)[]=[]
  private models:InstancedMesh[]=[]
  private content=''
  private loaded=false
  settled:Promise<void>=Promise.resolve()
  intercept?:(generation:number)=>Promise<void>
  released?:(generation:number)=>void
  get owners(){return this.resources.owners(this.content)}
  request(required=false,retry=false){
    if(this.loaded)return Promise.resolve()
    const generation=this.generation
    this.emit('requested',this.content,'court indices')
    const lease=this.resources.acquire(this.content,String(generation),async()=>{
      const indices=this.models.map(mesh=>reduction(mesh.geometry))
      await this.intercept?.(generation)
      const cleanup:(()=>void)[]=[]
      return {bind:()=>{
        this.models.forEach((mesh,i)=>this.attach(mesh,indices[i],cleanup))
      },release:()=>{
        cleanup.splice(0).reverse().forEach(fn=>fn())
        this.released?.(generation)
      }}
    },required,retry)
    this.settled=lease.ready.then(handle=>{
      if(this.generation!==generation)return
      ;(handle as {bind():void,release():void}).bind()
      this.loaded=true;this.state=''
      this.emit('ready',this.content,'indices bound')
    }).catch(error=>{
      if(generation===this.generation)this.emit('failed',this.content,String(error))
      throw error
    })
    return this.settled
  }
  override restart(){
    if(this.loaded)this.emit('released',this.content,'restart')
    super.restart();this.loaded=false;this.state=''
    this.ranges.clear()
  }
  private ranges=new Map<InstancedMesh,{start:number,count:number,warm:boolean,enabled:boolean}>()
  private size=new Vector2()
  constructor(camera:PerspectiveCamera){super();this.camera=camera}
  private attach(mesh:InstancedMesh,keep:number[],cleanup:(()=>void)[]){
    const original=mesh.geometry,start=original.index!.count
    if(keep.length===start)return
    // One upload for both ranges. Shadow and reflection draws always use the
    // complete original range, even if the renderer re-enters for another camera.
    // Reuse the baked attributes. The source range stays first for loose
    // copies, raycasts, and any other renderer using the same buffer.
    const geometry=original,source=original.index!
    geometry.dispose()
    geometry.setIndex([...original.index!.array,...keep]);geometry.setDrawRange(0,start)
    const range={start,count:keep.length,warm:false,enabled:false}
    this.ranges.set(mesh,range)
    const before=mesh.onBeforeRender,after=mesh.onAfterRender
    mesh.onBeforeRender=(...args)=>{
      before.apply(mesh,args)
      if(args[2]===this.camera&&range.enabled&&args[4].side===FrontSide)geometry.setDrawRange(start,range.count)
    }
    mesh.onAfterRender=(...args)=>{
      geometry.setDrawRange(0,start)
      if(args[2]===this.camera)range.warm=true
      after.apply(mesh,args)
    }
    cleanup.push(()=>{
      mesh.onBeforeRender=before;mesh.onAfterRender=after
      geometry.dispose();geometry.setIndex(source);geometry.setDrawRange(0,Infinity)
    })
  }
  present(f:ArtsFurniture,renderer:WebGLRenderer,sources?:Sources){
    if(this.full)referenceDraw.add(renderer)
    else referenceDraw.delete(renderer)
    const pools=f.bindDetail(true)
    if(!pools.size)return
    if(!this.furniture){
      this.furniture=f
      for(const [name,{mesh}] of pools)if(name.endsWith('Timber'))this.models.push(mesh)
      this.content=this.models.map(m=>m.geometry.uuid).join('/')+'/underside-v1'
      void this.request().catch(error=>{if(error.name!=='AbortError')console.warn('Court fallback',error)})
    }
    const state=f.items.map(i=>i.present?i.timber?'1':'2':'0').join('')
    if(state!==this.state){
      this.clear.splice(0).forEach(fn=>fn());this.state=state
      for(const i of f.items)if(i.present){
        for(const name of [i.model+'Frame'+i.finish,...(i.timber?[i.model+'Timber']:[]),'Pads']){
          const mesh=pools.get(name)!.mesh,g=mesh.geometry,range=this.ranges.get(mesh)
          if(!g.boundingBox)g.computeBoundingBox()
          const bounds=new Box3()
          const transforms=name==='Pads'?i.pads:[i.matrix]
          for(const m of transforms)bounds.union(g.boundingBox!.clone().applyMatrix4(m))
          const inverse=new Matrix4().copy(i.matrix).invert(),eye=new Vector3()
          const common={bytes:0,missing:0,draws:1}
          this.clear.push(this.registerPart({area:key(i.x,i.z),owner:'arts',instance:String(i.id),part:name,
            variant:i.finish,revision:0,bounds,transform:i.matrix,bindings:mesh.material,passes:['eye'],batch:name,
            levels:[{...common,level:0,triangles:(range?.start??g.index!.count)/3*transforms.length,limit:Infinity,proof:()=>true},
              ...range?[{...common,level:1,triangles:range.count/3,limit:512,proof:()=>{
                // The view is recomputed per instance. A mixed batch stays full.
                eye.copy(this.camera.position).applyMatrix4(inverse)
                return (!this.profile||['fine','touch'].includes(this.profile))&&range.warm&&eye.y>g.boundingBox!.max.y+1&&eye.y>Math.hypot(eye.x,eye.z)*.2
              }}]:[]],apply:level=>{if(range)range.enabled=level===1}}))
        }
      }
    }
    this.camera.updateMatrixWorld(true)
    renderer.getDrawingBufferSize(this.size)
    const view={camera:this.camera,width:this.size.x,height:this.size.y,pass:'eye',signature:'court',
      profile:this.profile??(matchMedia('(pointer: coarse)').matches?'touch':'fine')}
    if(sources)this.street?.present(sources,view)
    this.select(view)
  }
  dispose(){
    this.street?.dispose()
    this.restart()
    this.clear.splice(0).forEach(fn=>fn())
    this.furniture?.bindDetail(false);this.ranges.clear()
  }
}
