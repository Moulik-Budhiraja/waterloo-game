import {Matrix4} from 'three'
import {Bounds,type Barrier} from '../../physics.ts'
import type {Car,Mark} from '../../stalls.ts'
import type {Motors} from '../../motors.ts'
import type {Traffic} from '../../traffic.ts'
import {accessMark,paint} from '../../streets-paint.ts'
import {cleared} from '../../edge-stones.ts'
import {trunkRadius,young} from '../../canopy.ts'
import {local} from '../../geo.ts'
import type {Layout} from '../../layout.ts'
import {railPage} from './rail.ts'
import type {CampusProps} from '../../site.ts'
import type {AreaKey} from './index.ts'
import type {Town} from '../../household.ts'
import type {Block,Tree,Assembly} from '../../data.ts'
import type {Crowd,Resident} from '../../crowd.ts'
import type {Woods} from '../../trees.ts'
import type {Stroll} from '../../paths.ts'
import {bounds,Grid,type Rect} from '../../geo.ts'
import type {WorldStreaming} from './index.ts'
import {consumeJSON} from './input.ts'

type Walk={path:Stroll,dog?:{chance:number,scale:number,lead:number}}
type RecordRow={id:string,row:number,value:{id:number,file:string}|Tree|Walk|Resident|Assembly|Mark|{id:number}|Parked,offset?:number}
type Parked=Omit<Car,'matrix'|'parking'>&{matrix:number[],key?:string}
type Member={id:string,refs:number,row?:RecordRow,release?:()=>void}
function remove<T>(grid:Grid<T>,key:number,item:T){
  const list=grid.cells.get(key)
  if(!list)return
  const i=list.indexOf(item)
  if(i>=0)list.splice(i,1)
  if(!list.length)grid.cells.delete(key)
}
// Walks and road segments have a single writer. Insert after any ties,
// just like a stable sort, without sorting every resident again.
function placeLast<T>(list:T[],order:(t:T)=>number){
  const last=list.length-1
  if(last<1)return
  const item=list[last],rank=order(item)
  if(order(list[last-1])<=rank)return
  let lo=0,hi=last-1
  while(lo<hi){
    const mid=(lo+hi)>>>1
    if(order(list[mid])<=rank)lo=mid+1
    else hi=mid
  }
  list.copyWithin(lo+1,lo,last)
  list[lo]=item
}
function compareBy<T>(order:(t:T)=>number){return (a:T,b:T)=>order(a)-order(b)}
function index<T>(grid:Grid<T>,item:T,box:Rect,pad:number,order:(t:T)=>number,ordered=false){
  grid.addBox(item,box,pad)
  const left=Math.floor((box[0]-pad)/grid.size),right=Math.floor((box[2]+pad)/grid.size)
  const top=Math.floor((box[1]-pad)/grid.size),bottom=Math.floor((box[3]+pad)/grid.size)
  const compare=ordered?undefined:compareBy(order)
  for(let i=left;i<=right;i++)
    for(let j=top;j<=bottom;j++){
      const list=grid.cells.get(i*16384+j)!
      if(ordered)placeLast(list,order)
      else if(list.length>1)list.sort(compare)
    }
  return ()=>{
    for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++)remove(grid,i*16384+j,item)
  }
}
// Transfer the private grid's lists into empty cells. Keep the original
// memberships separately because a car can move or replace its walls.
function publishWalls(target:Bounds,source:Bounds){
  let count=0
  for(const items of source.grid.cells.values())count+=items.length
  if(!count)return
  const refs=new Array<number|Barrier>(count*2)
  let i=0
  for(const [k,items] of source.grid.cells){
    const list=target.grid.cells.get(k)
    if(list)list.push(...items)
    else target.grid.cells.set(k,items)
    for(const item of items){
      refs[i++]=k
      refs[i++]=item
    }
  }
  return refs
}
function dropWalls(target:Bounds,refs:ReturnType<typeof publishWalls>){
  if(refs)for(let i=0;i<refs.length;i+=2)remove(target.grid,refs[i] as number,refs[i+1] as Barrier)
}
function walls(target:Bounds,source:Bounds){
  const refs=publishWalls(target,source)
  return ()=>dropWalls(target,refs)
}
export class LocalScene {
  readonly town:Town&{riderStart:number,routeLimit:number}
  readonly assembly:Record<string,Assembly>={}
  private staged=new Map<AreaKey,object>()
  private pendingRows=new WeakMap<object,RecordRow[]>()
  // The synchronous pin search may look 110 m away from the chosen point.
  // Add only unpublished obstacles, then unwind before any observer can run.
  query<T>(keys:Iterable<AreaKey>,target:{x:number,z:number},read:()=>T){
    if(!this.site)return read()
    const phy=this.site.physics,plan=phy.plan,seen=new Set<string>(),undo:(()=>void)[]=[]
    const temp=Object.assign(Object.create(phy),{raisedParking:false,walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()})
    try{
      for(const k of keys)for(const r of this.pendingRows.get(this.staged.get(k)!)??[]){
        if(seen.has(r.id)||this.members.has(r.id))continue
        seen.add(r.id)
        if(r.id.startsWith('blocks:')){
          const b=r.value as Block,l=this.layouts.get(b.id)??plan.layout(b)
          if(!l)continue
          if(!this.layouts.has(b.id))undo.push(index(plan.blocks,l,bounds(b.p),1,v=>this.blockOrder.get(v)??r.row))
          temp.shells([l])
        }else if(r.id.startsWith('trees:')){
          const t=r.value as Tree,[x,z,h]=t
          if(Math.hypot(x-target.x,z-target.z)<115&&!cleared(x,z)&&!plan.nearEntrance(x,z,.55))
            temp.outdoor.circle(x,z,trunkRadius(t),plan.terrain.at(x,z)-1,h,true).slender=young(t)
        }else if(r.id.startsWith('parked:')&&!this.moved.has(r.id)){
          const {x,z,a,y,body}=r.value as Parked
          const half=[.907,.965,.88,.92][body],len=[2.368,2.412,2.145,2.313][body],top=[1.493,1.812,1.603,1.462][body]
          temp.outdoor.box(x,z,2*half,2*len,a,y-.19,top+.216)
          temp.outdoor.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026)
        }
      }
      undo.push(walls(phy.walls,temp.walls),walls(phy.outdoor,temp.outdoor))
      return read()
    }finally{for(const drop of undo.reverse())drop()}
  }
  private members=new Map<string,Member>()
  private crowd?:Crowd
  private woods?:Woods
  private order=new WeakMap<Stroll,number>()
  private delays=new Map<number,number>()
  private snapshots=new Map<number,{revision:number,time:number,absent:boolean}>()
  revise(tag:number,revision:number,time:number,absent:boolean){
    const prior=this.snapshots.get(tag)
    if(!Number.isSafeInteger(revision)||!Number.isFinite(time)||revision<=(prior?.revision??0))return false
    this.snapshots.set(tag,{revision,time,absent})
    const route=this.crowd?.walks.paths.find(r=>r.tag===tag)
    if(route){route.time=time;route.absent=absent}
    return true
  }
  constructor(town:Town&{riderStart:number,routeLimit:number}){this.town=town}
  private site?:CampusProps
  private rails=new Map<AreaKey,ReturnType<typeof railPage>|undefined>()
  private world?:WorldStreaming
  private traffic?:Traffic
  private motors?:Motors
  private layouts=new Map<number,Layout>()
  fixed=new Map<number,number>()
  private blockOrder=new WeakMap<Layout,number>()
  private moved=new Set<string>()
  private carOrder=new WeakMap<Car,number>()
  bind(crowd:Crowd,woods:Woods,site:CampusProps,motors:Motors,traffic:Traffic){
    this.traffic=traffic
    traffic.transfer(this.world!.current()!.keys)
    this.motors=motors
    site.plan.sceneBlocks=new Grid(site.plan.blocks.size)
    for(const [i,l] of site.plan.layouts.entries()){
      this.layouts.set(l.b.id,l)
      this.blockOrder.set(l,this.fixed.get(l.b.id)??i)
    }
    this.site=site
    for(const k of this.rails.keys()){
      const bed=railPage(site,k)
      bed.publish();this.rails.set(k,bed)
    }
    this.crowd=crowd;this.woods=woods
    for(const member of this.members.values())if(member.row){
      member.release=this.attach(member.row)
      if(member.release)member.row=undefined
    }
  }
  private attach({id,row,value,offset}:RecordRow){
    if(id.startsWith('assembly:')){
      const name=id.slice(9)
      this.assembly[name]=value as Assembly
      return ()=>{delete this.assembly[name]}
    }
    const c=this.crowd
    if(!c)return
    const site=this.site!,phy=site.physics
    if(id.startsWith('roadSegment:')){
      const {lane,i}=value as unknown as {lane:number,i:number}
      const road=this.traffic!.lanes[lane]
      return index(this.traffic!.routes,{lane:road,i},bounds(road.line.p.slice(i,i+2)),1.45,q=>q.lane.index*1000000+q.i,true)
    }
    if(id.startsWith('blocks:')){
      const block=value as Block,plan=site.plan
      const fixed=this.layouts.get(block.id)
      const l=fixed??plan.layout(block)
      if(!l)return
      const release: (()=>void)[]=[]
      if(!fixed){
        this.blockOrder.set(l,row)
        release.push(index(plan.blocks,l,bounds(block.p),1,q=>this.blockOrder.get(q)!))
        const i=plan.layouts.findIndex(q=>this.blockOrder.get(q)!>row)
        const at=i<0?plan.layouts.length:i
        plan.layouts.splice(at,0,l)
        plan.data.blocks.splice(at,0,block)
        release.push(()=>{
          plan.layouts.splice(plan.layouts.indexOf(l),1)
          plan.data.blocks.splice(plan.data.blocks.indexOf(block),1)
        })
      }
      const temp=Object.assign(Object.create(phy),{raisedParking:false,walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()})
      temp.shells([l])
      const raised=temp.raisedParking
      if(raised)phy.raisedParking=true
      const drop=[...release,index(site.plan.sceneBlocks!,l,bounds(l.b.p),1,l=>this.blockOrder.get(l)!),walls(phy.walls,temp.walls),walls(phy.headers,temp.headers),walls(phy.outdoor,temp.outdoor)]
      return ()=>{drop.forEach(f=>f());if(raised)phy.raisedParking=false}
    }
    if(id.startsWith('trees:')){
      const tree=value as Tree,[x,z,h]=tree,b=new Bounds()
      if(!cleared(x,z)&&!site.plan.nearEntrance(x,z,.55))b.circle(x,z,trunkRadius(tree),site.plan.terrain.at(x,z)-1,h,true).slender=young(tree)
      const outdoor=phy.outdoor,free=this.woods!.attach(tree,offset!,row),refs=publishWalls(outdoor,b)
      site.plan.data.trees.push(tree)
      return ()=>{site.plan.data.trees.splice(site.plan.data.trees.indexOf(tree),1);dropWalls(outdoor,refs);free()}
    }
    if(id.startsWith('parked:')){
      if(this.moved.has(id))return
      const {x,y,z,a,body,coat,matrix,key}=value as Parked
      const half=[.907,.965,.88,.92][body],len=[2.368,2.412,2.145,2.313][body],top=[1.493,1.812,1.603,1.462][body]
      const b=new Bounds(),sides=b.box(x,z,2*half,2*len,a,y-.19,top+.216)
      sides.push(b.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026))
      const car:Car={x,y,z,a,body,coat,matrix:new Matrix4().fromArray(matrix),parking:key?{key,half,len,top,walls:sides}:undefined}
      this.carOrder.set(car,row)
      const map=this.motors!.map
      const outdoor=phy.outdoor,detach=index(map,car,[x,z,x,z],0,c=>this.carOrder.get(c)??Infinity),refs=publishWalls(outdoor,b)
      site.cars.push(car)
      return ()=>{
        site.cars.splice(site.cars.indexOf(car),1)
        if(car.parking&&car.parking.walls!==sides||!map.at(x,z)?.includes(car)){this.moved.add(id);return}
        detach();dropWalls(outdoor,refs)
      }
    }
    if(id.startsWith('streetSpan:')){
      const span=value as unknown as import('../../site.ts').StreetSpan
      const part=railPage(site,'0_0',s=>s.streetSpan(span))
      part.publish()
      return part.dispose
    }
    if(id.startsWith('scatter:')){
      const {p,y,umbrella}=value as unknown as {p:import('../../data.ts').Prop,y:number,umbrella:boolean}
      if(p[2]==='lamp')return
      const prop=railPage(site,'0_0',s=>s.placement(p,y,umbrella))
      prop.publish()
      return prop.dispose
    }
    if(id.startsWith('marking:')){
      const mark=value as Mark,{x,z}=mark,ground=site.plan.terrain
      return site.addOwned(x,z,m=>{'line' in mark?paint(m,ground,...mark.line):accessMark(m,ground,...mark.access)})
    }
    const {identity:{k,slot}}=value as unknown as {identity:{k:string,slot:number}}
    if(id.startsWith('seat:')){
      c.residentRole?.((value as Resident).id,'seat',k,slot)
      const seat=value as Resident,{x,z}=seat
      return index(c.seats,seat,[x,z,x,z],84,s=>s.id)
    }
    const {path,dog}=value as Walk,initial=path.time
    c.residentRole?.(path.tag,'walk',k,slot)
    const snapshot=this.snapshots.get(path.tag)
    path.time=snapshot?.time??this.delays.get(path.tag)??initial
    path.absent=snapshot?.absent
    this.order.set(path,row)
    const order=(p:Stroll)=>this.order.get(p)!
    c.walks.paths.push(path)
    placeLast(c.walks.paths,order)
    const drop=index(c.walks.grid,path,bounds(path.path),112,order,true)
    if(dog)c.dogs.routes.set(path,dog)
    return ()=>{
      if(path.time!==initial)this.delays.set(path.tag,path.time)
      c.dogs.routes.delete(path)
      c.walks.paths.splice(c.walks.paths.indexOf(path),1)
      drop()
    }
  }
  hold?:(phase:string,key:AreaKey,signal:AbortSignal)=>Promise<void>
  fault?:string
  register(world:WorldStreaming){
    this.world=world
    world.on('ready',()=>this.traffic?.transfer(world.current()!.keys))
    const data=new WeakMap<object,RecordRow[]>()
    const layers=[
      ['shells',/^blocks:/],
      ['props',/^(trees|parked|marking|scatter|streetSpan|roadSegment):/],
      ['rooms',/^assembly:/],
      ['people',/^(walk|seat):/]
    ] as const
    world.register({id:'rail',layer:'props',stage:({key})=>{
      const bed=this.site&&railPage(this.site,key)
      let live=false
      const release=()=>{
        if(live){this.rails.get(key)?.dispose();this.rails.delete(key);live=false}
        else bed?.dispose()
      }
      return {publish:()=>{bed?.publish();this.rails.set(key,bed);live=true},rollback:release,dispose:release,snapshot:()=>key}
    }})
    for(const [layer,filter] of layers)world.register({id:layer,layer,stage:async(page,signal,local)=>{
      if(layer==='shells'){
        const bytes=page.records&&await world.payload(page.records,signal)
        const records:RecordRow[]=bytes?consumeJSON(bytes):[]
        // Instanced preview sheets share immutable geometry in local coordinates.
        // The directory supplies the world translation and distinct owner IDs.
        data.set(page,records)
        if(!signal.aborted){
          this.staged.set(page.key,page)
          this.pendingRows.set(page,records.filter(r=>/^(blocks|trees|parked):/.test(r.id)))
          local.onCleanup(()=>{if(this.staged.get(page.key)===page)this.staged.delete(page.key);this.pendingRows.delete(page)})
        }
        local.onCleanup(()=>data.delete(page))
      }
      const records=data.get(page)!
      const rows=records.filter(r=>filter.test(r.id))
      if(layer==='rooms'&&local.target&&this.site){
        const target=local.target
        if(rows.length)await this.hold?.('assembly',page.key,signal)
        const ready:Promise<void>[]=[]
        for(const row of records)if(row.id.startsWith('lights:')){
          const {id,file}=row.value as {id:number,file:string}
          const l=this.layouts.get(id)
          if(!l||!l.doors.some(d=>Math.hypot(d.x-target.x,d.z-target.z)<90))continue
          const handle=this.site.gfx.lights.reserve(file.replace(/\.webp$/,''))
          local.onCleanup(handle.release)
          ready.push(handle.ready)
        }
        await Promise.all(ready)
        if(ready.length)await this.hold?.('light',page.key,signal)
      }
      if(layer==='people')data.delete(page)
      // A page only needs the shared members after publication. Drop the
      // decoded records, including duplicate payloads from neighbouring pages.
      const held:Member[]=[]
      let attached=0
      const release=()=>{
        while(attached){
          const member=held[--attached]
          if(!--member.refs){
            this.members.delete(member.id)
            member.release?.()
            member.release=member.row=undefined
          }
        }
      }
      return {publish:()=>{
        if(layer==='shells'&&this.staged.get(page.key)===page){
          this.staged.delete(page.key);this.pendingRows.delete(page)
        }
        if(this.fault===layer)throw Error('Injected '+layer+' fault')
        for(const row of rows){
          let m=this.members.get(row.id)
          if(!m){
            const release=this.attach(row)
            m={refs:0,id:row.id,row:release?undefined:row,release}
            this.members.set(row.id,m)
          }
          m.refs++;held[attached++]=m
        }
        rows.length=0
      },rollback:release,dispose:release,snapshot:()=>(rows.length?rows:held).map(r=>(page.namespace??"")+r.id)}
    }})
  }
}
