import {identifyLand,landBitmap} from '../ground-surfaces/masks.ts'
import type {Campus,Block,Tree} from '../../data.ts'
import {LocalScene} from './local.ts'
import {validReceipt} from '../../custody.ts'
import {clamp,insideWorld} from '../../geo.ts'
import {Ground} from '../../height.ts'
import {header,key,select,WorldStreaming,type AreaKey,type Ticket,type Position,type Page} from './index.ts'
import {consumeJSON} from './input.ts'
import {unreachable} from '../../steady.ts'
import type {Plan} from '../../layout.ts'
import {CityTerrain} from '../city-terrain-elevation/index.ts'
import {Texture} from 'three'
import type {Terrain} from '../../terrain.ts'

export type Grid={height:Int16Array<ArrayBuffer>,cover:Uint8Array<ArrayBuffer>}
export function grid(b:ArrayBuffer):Grid{
  if(b.byteLength!==133*266+512*256)throw Error('Ground dimensions')
  return {height:new Int16Array(b,0,133*133),cover:new Uint8Array(b,133*266)}
}
// Keep the verified arrays directly on the view. Only this module can
// unwrap them, and plain, caller-owned grids still work in LocalGround.
let heights:(page:Grid)=>Grid['height'],covers:(page:Grid)=>Grid['cover']
class GridView {
  #height:Grid['height']
  #cover:Grid['cover']
  #copy?:Grid
  // A static block makes the Safari build lower these fields to WeakMaps.
  static installReaders(){
    heights=page=>#height in page?page.#height:page.height
    covers=page=>#cover in page?page.#cover:page.cover
  }
  constructor({height,cover}:Grid){
    this.#height=height;this.#cover=cover
    Object.freeze(this)
  }
  // Both public arrays share a single writable copy per snapshot.
  get #snapshot(){return this.#copy??=grid(this.#height.buffer.slice(0))}
  get height(){return this.#snapshot.height}
  get cover(){return this.#snapshot.cover}
}
GridView.installReaders()
// A private copy of one page's heights, without the view's own snapshot.
export function pageHeights(page:Grid){return heights(page).slice()}

// Verify a private copy of the reference. A provider can hold the directory
// object across awaits, so check it again at handoff and publication.
async function readGrid(world:WorldStreaming,page:Page,signal:AbortSignal){
  const {key,version}=page,ref={...page.ground}
  const check=()=>{
    signal.throwIfAborted()
    const current=page.ground
    if(key!==page.key||version!==page.version||ref.digest!==current.digest||
      ref.url!==current.url||ref.bytes!==current.bytes)throw Error('Stale ground '+key)
  }
  const data=grid(await world.payload(ref,signal))
  check()
  return {world,signal,key,data,check}
}
// Providers stage in order. Only the survey for this page and staging
// generation can consume the private read, once, before publication.
const halos=new WeakMap<Page,Awaited<ReturnType<typeof readGrid>>>()
export async function surveyGrid(world:WorldStreaming,page:Page,signal:AbortSignal){
  signal.throwIfAborted()
  const entry=halos.get(page)
  if(entry?.world===world&&entry.signal===signal){
    halos.delete(page)
    entry.check()
    return new GridView(entry.data)
  }
  return new GridView((await readGrid(world,page,signal)).data)
}
// The survey runs 912 vertices either side of the origin, with 128
// intervals per sheet. Reuse names, never the sheets a session may retire.
const surveyKeys=Array.from({length:16},(_,i)=>Array.from({length:16},(_,j)=>`${i-8}_${j-8}` as AreaKey))
function sheetKey(i:number,j:number):AreaKey{return surveyKeys[i+8]?.[j+8]??`${i}_${j}`}
export class LocalGround extends Ground{
  pages=new Map<AreaKey,Grid>()
  get pageBytes(){
    let bytes=0
    for(const page of this.pages.values())bytes+=heights(page).buffer.byteLength
    return bytes
  }
  queries:DataView
  constructor(queries:ArrayBuffer){
    super(new ArrayBuffer(2))
    this.width=1825;this.half=912
    this.queries=new DataView(queries)
  }
  override known(x:number,z:number){
    const max=this.width-1.000001
    const i=Math.floor(clamp(x*.5+this.half,0,max)),j=Math.floor(clamp(z*.5+this.half,0,max))
    const u=i-912,v=j-912
    // The two-vertex overlap only reaches another sheet at its edge.
    for(let a=Math.floor((u-2)/128);a<=Math.floor((u+2)/128);a++)
      for(let b=Math.floor((v-2)/128);b<=Math.floor((v+2)/128);b++)
        if(this.pages.has(sheetKey(a,b)))return true
    const p=j*1825+i
    return [p,p+1,p+1825,p+1826].every(k=>!!(this.queries.getUint32(8+(k>>>5)*8,true)&1<<(k&31)))
  }
  private vertex(k:number){
    const q=this.queries,offset=8+(k>>>5)*8,mask=q.getUint32(offset,true),bit=1<<(k&31)
    if(!(mask&bit))throw Error('Missing height query '+k)
    // Count set bits before this vertex in its word.
    let n=mask&(bit-1)
    n-=(n>>>1)&0x55555555
    n=(n&0x33333333)+((n>>>2)&0x33333333)
    const rank=(((n+(n>>>4))&0x0f0f0f0f)*0x01010101)>>>24
    return q.getInt16(q.getUint32(offset+4,true)+2*rank,true)
  }
  private coverIndex(k:number){
    const q=this.queries,start=q.getUint32(0,true)
    let lo=0,hi=q.getUint32(4,true)
    while(lo<hi){
      const m=(lo+hi)>>>1,pos=start+m*5,n=q.getUint32(pos,true)
      if(n===k)return pos+4
      if(n<k)lo=m+1
      else hi=m
    }
    throw Error('Missing cover query '+k)
  }
  override code(u:number,v:number){
    const tile=this.pages.get(key(u/2-1792,v/2-1792))
    return tile?covers(tile)[(v%512)*256+((u%512)>>1)]:this.queries.getUint8(this.coverIndex(v*3584+(u>>1)))
  }
  view?:(k:string)=>Promise<Int16Array>
  private raster?:{x:number,z:number,data:Int16Array}
  override async sampleView(points:[number,number][]){
    const result=new Array<number>(points.length),groups=new Map<string,number[]>()
    const cell=(v:number)=>Math.max(-4,Math.min(3,Math.floor(v/512)))
    points.forEach(([x,z],i)=>{
      const k=cell(x)+'_'+cell(z),list=groups.get(k)??[]
      list.push(i);groups.set(k,list)
    })
    await Promise.all([...groups].map(async([k,list])=>{
      const data=await this.view!(k),[x,z]=k.split('_').map(Number)
      this.raster={x:x*256,z:z*256,data}
      try{for(const i of list)result[i]=this.at(...points[i])}
      finally{this.raster=undefined}
    }))
    return result
  }
  override interpolate(i:number,j:number,s:number,t:number){
    const x=i-912,z=j-912,ix=Math.floor(x/128),iz=Math.floor(z/128)
    if(this.raster){
      const a=this.raster.data,k=(z-this.raster.z)*257+x-this.raster.x
      return this.triangle(s,t,a[k],a[k+1],a[k+257],a[k+258])
    }
    const page=this.pages.get(sheetKey(ix,iz))
    if(page){
      const k=(z-iz*128+2)*133+x-ix*128+2,a=heights(page)
      return this.triangle(s,t,a[k],a[k+1],a[k+133],a[k+134])
    }
    // Keep the centre sheet first, then the same signed neighbour order.
    // An unowned interior cell goes straight to its survey vertices.
    for(let u=Math.floor((x-2)/128);u<=Math.floor((x+2)/128);u++){
      for(let v=Math.floor((z-2)/128);v<=Math.floor((z+2)/128);v++){
        if(u===ix&&v===iz)continue
        const neighbour=this.pages.get(sheetKey(u,v))
        if(neighbour){
          const k=(z-v*128+2)*133+x-u*128+2,a=heights(neighbour)
          return this.triangle(s,t,a[k],a[k+1],a[k+133],a[k+134])
        }
      }
    }
    const p=j*1825+i
    return this.triangle(s,t,this.vertex(p),this.vertex(p+1),this.vertex(p+1825),this.vertex(p+1826))
  }
}
export function sheets(x:number,z:number,u:number,v:number){
  const keys:string[]=[]
  for(let i=Math.max(-4,Math.floor(x/512));i<Math.min(4,Math.ceil(u/512));i++)
    for(let j=Math.max(-4,Math.floor(z/512));j<Math.min(4,Math.ceil(v/512));j++)keys.push(i+'_'+j)
  return keys
}
export const sessions=new WeakMap<Plan,Session>()
export class Session{
  world:WorldStreaming
  ground:LocalGround
  readonly base:CityTerrain
  private images=new AbortController()
  private warm=new Map<AreaKey,Texture>()
  private async image(world:WorldStreaming,page:Page,signal:AbortSignal){
    const land={...page.land}
    const bytes=await world.payload(land,signal)
    const blob=new Blob([bytes],{type:'image/png'})
    bytes.transfer?.(0)
    return world.decode(signal,async()=>{
      // Decode and orient this data texture before its first draw. Several
      // tiles can first appear together in one side of a car reflection.
      const bitmap=typeof createImageBitmap==='function'&&await createImageBitmap(blob,{
        imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'
      }).catch(()=>undefined)
      if(bitmap){
        if(signal.aborted){bitmap.close();signal.throwIfAborted()}
        const texture=landBitmap(bitmap)
        identifyLand(texture,land.digest)
        return texture
      }
      // Some WebGL browsers only support the image element decode path.
      signal.throwIfAborted()
      const img=new Image(),url=URL.createObjectURL(blob)
      try{
        img.src=url;await img.decode()
        signal.throwIfAborted()
        const texture=new Texture(img)
        texture.needsUpdate=true
        identifyLand(texture,land.digest)
        return texture
      }finally{URL.revokeObjectURL(url)}
    })
  }
  campus!:Campus
  mapBlocks?:Block[]
  fixed=new Map<number,number>()
  async chart(bytes:ArrayBuffer){
    const {mapView,...data}=JSON.parse(new TextDecoder().decode(bytes))
    const rows:Record<string,unknown[]>=mapView?.rows??{blocks:[],streets:[],areas:[],parking:[]}
    if(mapView){
      for(const [id,i] of mapView.fixed)this.fixed.set(id,i)
    }else await Promise.all(sheets(-2048,-2048,2048,2048).map(async k=>{
      for(const [layer,i,v,fixed] of await this.world.vectors(k,'map',this.images.signal)){
        rows[layer][i]=v
        if(fixed)this.fixed.set(v.id,i)
      }
    }))
    this.mapBlocks=rows.blocks as Block[]
    this.campus={...data,...rows,blocks:this.mapBlocks.filter(b=>this.fixed.has(b.id)),trees:[],tiles:[]}
    this.local!.fixed=this.fixed
  }
  private get reads(){
    const {flight}=this.ground
    return flight?AbortSignal.any([flight,this.images.signal]):this.images.signal
  }
  async aerial(x:number,z:number,u:number,v:number){
    const blocks:Block[]=[],trees:Tree[]=[],offsets:number[]=[]
    await Promise.all(sheets(x,z,u,v).map(async k=>{
      for(const [layer,i,value,offset] of await this.world.vectors(k,'air',this.reads)){
        if(layer==='trees')trees[i]=value
        else{blocks[i]=value;offsets[i]=offset}
      }
    }))
    const rows=(a:unknown[])=>Object.keys(a).map(Number)
    return {...this.campus,blocks:blocks.filter(Boolean),trees:trees.filter(Boolean),
      roofOffsets:rows(blocks).map(i=>offsets[i]),treeRows:rows(trees)}
  }
  // Pages inside the old collision margin can be visible at landing.
  // The streamer only stages new pages. Decode missing images on retained
  // pages while the camera flies, without publishing their meshes early.
  private arrivals=new Map<Page,Promise<Texture|undefined>>()
  prepareLanding({x,z}:Position,signal:AbortSignal){
    const {terrain,world}=this
    const flight=AbortSignal.any([signal,this.images.signal])
    const unused:(()=>void)[]=[]
    const release=()=>{
      flight.removeEventListener('abort',release)
      for(const cancel of unused)cancel()
      unused.length=0
    }
    if(!terrain||flight.aborted)return release
    flight.addEventListener('abort',release,{once:true})
    for(const [i,j] of terrain.near(x,z)){
      const key:AreaKey=`${i}_${j}`,page=world.page(key)
      if(!page?.land||terrain.tiles.has(key)||terrain.pending.has(key)||this.warm.has(key)||this.arrivals.has(page))continue
      const request=new AbortController()
      // A failed preview still goes through normal validation on arrival.
      const image=this.image(world,page,AbortSignal.any([request.signal,this.images.signal])).catch(()=>undefined)
      this.arrivals.set(page,image)
      unused.push(()=>{
        // A tile already loading at the destination owns its image now.
        if(this.arrivals.get(page)!==image)return
        this.arrivals.delete(page)
        request.abort()
        void image.then(t=>t?.dispose())
      })
    }
    return release
  }
  bind(terrain:Terrain){
    const refresh=()=>{terrain.all=new Set(this.world.current()!.keys)}
    refresh()
    this.world.on('ready',()=>{
      refresh()
      // Invalidate even a claim whose image has resolved but whose mesh
      // has yet to attach. A return to the same key must start a new load.
      for(const key of terrain.pending.keys())if(!terrain.all.has(key))terrain.pending.delete(key)
    })
    terrain.image=async k=>{
      const page=this.world.page(k as AreaKey)
      if(!page)throw Error('Uncommitted terrain '+k)
      const existing=this.warm.get(page.key)
      if(existing){this.warm.delete(page.key);return existing}
      const staged=this.arrivals.get(page)
      let image:Texture|undefined
      if(staged){
        this.arrivals.delete(page)
        image=await staged
        if(!image&&this.world.page(page.key)!==page)throw new DOMException('Retired tile','AbortError')
      }
      image??=await this.image(this.world,page,this.images.signal)
      if(this.world.page(page.key)!==page){image.dispose();throw new DOMException('Retired tile','AbortError')}
      return image
    }
    this.terrain=terrain
  }
  terrain?:Terrain
  private last=''
  private pending=''
  private committed=new Set<string>()
  private moving?:Ticket
  private failed=''
  private retryAt=0
  private failures=0
  private lost=false
  private broken=0
  // Only for an area that is missing or damaged. Lost connections recover.
  onError?:(e:unknown)=>void
  private version:string
  private stopped=false
  readonly local?:LocalScene
  constructor(version:string,queries:ArrayBuffer,local?:LocalScene){
    this.local=local
    this.version=version
    this.ground=new LocalGround(queries)
    this.base=new CityTerrain(this.ground,version)
    this.world=this.create()
    this.ground.view=k=>this.world.view(k,this.reads)
  }
  private create(){
    const world=new WorldStreaming(this.version),pages=this.ground.pages
    world.register({id:'ground',layer:'terrain',stage:async(page,signal,local)=>{
      const halo=await readGrid(world,page,signal),{key,data}=halo,view=new GridView(data)
      let image=local.visible?await this.image(world,page,signal):undefined
      try{await this.gate?.(key,signal,image);halo.check()}catch(e){image?.dispose();throw e}
      if(local.visible)halos.set(page,halo)
      let pending=true
      const finish=()=>{
        pending=false
        if(halos.get(page)===halo)halos.delete(page)
      }
      // Publication moves ownership to warm. A terrain load consumes that
      // entry, so a live page must never retain the renderer's texture.
      const drop=()=>{
        finish()
        if(pages.get(key)===view){
          pages.delete(key)
          const unclaimed=this.warm.get(key)
          this.warm.delete(key)
          unclaimed?.dispose()
        }
        const staged=image
        image=undefined
        staged?.dispose()
      }
      return {publish:()=>{
        if(!pending)throw Error('Stale ground '+key)
        halo.check()
        if(this.local?.fault==='terrain')throw Error('Injected terrain fault')
        finish()
        const previous=this.warm.get(key)
        pages.set(key,view)
        if(image){this.warm.set(key,image);image=undefined}
        else this.warm.delete(key)
        previous?.dispose()
      },snapshot:()=>new GridView(data),rollback:drop,dispose:drop}
    }})
    this.local?.register(world)
    return world
  }
  async preview<T>(target:Position,query:()=>T){
    if(!insideWorld(target.x,target.z))return
    const ticket=this.world.prepare(target,'preview')
    try{
      await ticket.staged
      return this.withTicket(ticket,target,query)
    }finally{ticket.cancel()}
  }
  withTicket<T>(ticket:Ticket,target:Position,query:()=>T){
      const old=this.ground.pages,view=new Map<AreaKey,Grid>()
      for(const k of select(target.x,target.z)){
        const tile=ticket.sample(k,'ground') as Grid|undefined
        if(tile)view.set(k,tile)
      }
      this.ground.pages=view
      try{return this.local?this.local.query(view.keys(),target,query):query()}finally{this.ground.pages=old}
  }
  private accept(tag:string){
    this.last=tag
    this.committed=new Set(tag.split(','))
    this.failed=''
    this.retryAt=this.failures=this.broken=0
    this.lost=false
  }
  async arrive(ticket:Ticket,target:Position){
    const tag=select(target.x,target.z).join(',')
    await ticket.commit()
    this.accept(tag)
  }
  gate?:(k:AreaKey,signal:AbortSignal,image?:Texture)=>Promise<void>
  // Before ticking any actor, retain the full collision neighbourhood of
  // the swept body. A delayed strip may still load while the centre is safe.
  supported(p:Position,reach:number){
    if(this.stopped)return false
    for(const x of [p.x-reach,p.x+reach])for(const z of [p.z-reach,p.z+reach]){
      const i=Math.floor(x/256),j=Math.floor(z/256)
      if(!this.committed.has(`${i-2}_${j-2}`)||!this.committed.has(`${i+2}_${j+2}`)){
        if(!this.pending&&this.broken<3&&performance.now()>=this.retryAt)
          void this.move(p,'move',true).catch(e=>{
            if(e.name==='AbortError')return
            this.broken=unreachable(e)?0:this.broken+1
            if(this.broken<3)console.warn('Area retry',e)
            else this.onError?.(e)
          })
        return false
      }
    }
    return true
  }
  async move(target:Position,reason:'move'|'start'|'restore'='move',required=true){
    const tag=select(target.x,target.z).join(',')
    if(this.last===tag){
      this.moving?.cancel()
      return
    }
    if(this.pending===tag&&this.moving)return this.moving.ready.then(()=>{})
    if(!required&&this.failed===tag&&!(this.lost&&performance.now()>=this.retryAt))return
    const ticket=this.world.prepare(target,reason)
    this.moving=ticket;this.pending=tag
    try{
      await ticket.commit()
      if(this.moving===ticket)this.accept(tag)
    }catch(error){
      if(this.moving===ticket){
        this.failed=tag
        if((error as Error).name!=='AbortError'){
          this.lost=unreachable(error)
          this.retryAt=performance.now()+Math.min(15000,1000*2**this.failures++)
        }
      }
      throw error
    }finally{
      if(this.moving===ticket){this.pending='';this.moving=undefined}
    }
  }
  stop(){
    this.stopped=true;this.last=this.pending='';this.moving=undefined;this.committed.clear()
    this.images.abort()
    this.terrain?.clear()
    this.world.stop()
  }
  async adopt(player:Position){
    if(this.stopped){
      this.images=new AbortController()
      this.stopped=false;this.world=this.create()
      await this.move(player,'restore')
      if(this.terrain)this.bind(this.terrain)
      await this.terrain?.loadStart(player.x,player.z,410)
    }
    return this.world
  }
}
export function startTarget(normal:Position,duty:boolean){
  const saved=(name:string)=>{try{return JSON.parse(localStorage.getItem(name)??'null')}catch{return null}}
  const receipt=saved('waterloo.city.1')?.custody
  if(!duty&&receipt&&validReceipt(receipt)&&receipt.remaining>0&&!receipt.escaped)return receipt.pose as Position
  if(duty||location.hash==='#platform5')return {x:162.86,z:-488.18}
  const home=saved('waterloo.households.v1')
  if(home?.phase==='carrying'&&home.position&&insideWorld(home.position.x,home.position.z))return home.position as Position
  if(new URLSearchParams(location.search).has('ion'))return {x:53.933,z:-376.45}
  return normal
}
export async function bootstrap(target:Position){
  const h=await header()
  const temp=new WorldStreaming(h.version)
  const ctrl=new AbortController()
  const [queries,cast,chart]=await Promise.all([temp.payload(h.queries,ctrl.signal),temp.payload(h.cast,ctrl.signal),temp.payload(h.chart,ctrl.signal)])
  const session=new Session(h.version,queries,new LocalScene(consumeJSON(cast)))
  try{await session.chart(chart)}finally{chart.transfer?.(0)}
  await session.move(target,'start')
  return session
}
