import {Matrix4} from 'three'
import {Bounds} from '../../physics.ts'
import type {Car,Mark} from '../../stalls.ts'
import type {Motors} from '../../motors.ts'
import type {Traffic} from '../../traffic.ts'
import {accessMark,paint} from '../../streets-paint.ts'
import {cleared} from '../../edge-stones.ts'
import {trunkRadius,young} from '../../canopy.ts'
import {afterRow,bounds,Grid,local,type Rect} from '../../geo.ts'
import type {Layout} from '../../layout.ts'
import {railPage} from './rail.ts'
import type {CampusProps} from '../../site.ts'
import type {AreaKey} from './index.ts'
import type {Town} from '../../household.ts'
import type {Block,Tree,Assembly} from '../../data.ts'
import type {Crowd,Resident} from '../../crowd.ts'
import type {Woods} from '../../trees.ts'
import type {Stroll} from '../../paths.ts'
import type {WorldStreaming} from './index.ts'

type Walk={path:Stroll,dog?:{chance:number,scale:number,lead:number}}
type RecordRow={id:string,row:number,value:{id:number,file:string}|Tree|Walk|Resident|Assembly|Mark|{id:number}|Parked,offset?:number}
type Parked=Omit<Car,'matrix'|'parking'>&{matrix:number[],key?:string}
type Member={refs:number,row:RecordRow,release?:()=>void}
function index<T>(grid:Grid<T>,item:T,box:Rect,pad:number,order:(t:T)=>number,sorted=false){
  const keys:number[]=[]
  for(let i=Math.floor((box[0]-pad)/grid.size);i<=Math.floor((box[2]+pad)/grid.size);i++)
    for(let j=Math.floor((box[1]-pad)/grid.size);j<=Math.floor((box[3]+pad)/grid.size);j++){
      const k=i*16384+j
      keys.push(k)
      const list=grid.cells.get(k)
      if(!list)grid.cells.set(k,[item])
      else if(sorted){
        const at=afterRow(list,order(item),order)
        if(at===list.length)list.push(item)
        else list.splice(at,0,item)
      }else{
        // Temporary placement queries and moved cars can change the order.
        list.push(item)
        list.sort((a,b)=>order(a)-order(b))
      }
    }
  return ()=>{
    for(const k of keys){
      const list=grid.cells.get(k)!
      const i=list.indexOf(item)
      if(i>=0)list.splice(i,1)
      if(!list.length)grid.cells.delete(k)
    }
  }
}
function walls(target:Bounds,source:Bounds){
  for(const [k,items] of source.grid.cells){
    const list=target.grid.cells.get(k)??[]
    list.push(...items);target.grid.cells.set(k,list)
  }
  return ()=>{
    for(const [k,items] of source.grid.cells){
      const list=target.grid.cells.get(k)
      if(!list)continue
      for(const wall of items){
        const i=list.indexOf(wall)
        if(i>=0)list.splice(i,1)
      }
      if(!list.length)target.grid.cells.delete(k)
    }
  }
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
    for(const member of this.members.values())member.release??=this.attach(member.row)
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
        const at=afterRow(plan.layouts,row,q=>this.blockOrder.get(q)!)
        plan.layouts.splice(at,0,l)
        plan.data.blocks.splice(at,0,block)
        release.push(()=>{
          plan.layouts.splice(plan.layouts.indexOf(l),1)
          plan.data.blocks.splice(plan.data.blocks.indexOf(block),1)
        })
      }
      const temp=Object.assign(Object.create(phy),{raisedParking:false,walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()})
      temp.shells([l])
      if(temp.raisedParking)phy.raisedParking=true
      const drop=[...release,index(site.plan.sceneBlocks!,l,bounds(l.b.p),1,l=>this.blockOrder.get(l)!),walls(phy.walls,temp.walls),walls(phy.headers,temp.headers),walls(phy.outdoor,temp.outdoor)]
      return ()=>{drop.forEach(f=>f());if(temp.raisedParking)phy.raisedParking=false}
    }
    if(id.startsWith('trees:')){
      const tree=value as Tree,[x,z,h]=tree,b=new Bounds()
      if(!cleared(x,z)&&!site.plan.nearEntrance(x,z,.55))b.circle(x,z,trunkRadius(tree),site.plan.terrain.at(x,z)-1,h,true).slender=young(tree)
      const free=this.woods!.attach(tree,offset!,row),drop=walls(phy.outdoor,b)
      site.plan.data.trees.push(tree)
      return ()=>{site.plan.data.trees.splice(site.plan.data.trees.indexOf(tree),1);drop();free()}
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
      const detach=index(map,car,[x,z,x,z],0,c=>this.carOrder.get(c)??Infinity),drop=walls(phy.outdoor,b)
      site.cars.push(car)
      return ()=>{
        site.cars.splice(site.cars.indexOf(car),1)
        if(car.parking&&car.parking.walls!==sides||!map.at(x,z)?.includes(car)){this.moved.add(id);return}
        detach();drop()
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
    c.walks.paths.splice(afterRow(c.walks.paths,row,order),0,path)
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
        const records:RecordRow[]=bytes?JSON.parse(new TextDecoder().decode(bytes)):[]
        // Instanced preview sheets share immutable geometry in local coordinates.
        // The directory supplies the world translation and distinct owner IDs.
        data.set(page,records)
        if(!signal.aborted){
          this.staged.set(page.key,page)
          this.pendingRows.set(page,records)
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
      const held:Member[]=[]
      const release=()=>{
        for(const member of held.splice(0).reverse())if(!--member.refs){
          this.members.delete(member.row.id)
          member.release?.()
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
            m={refs:0,row,release:this.attach(row)}
            this.members.set(row.id,m)
          }
          m.refs++;held.push(m)
        }
      },rollback:release,dispose:release,snapshot:()=>rows.map(r=>(page.namespace??"")+r.id)}
    }})
  }
}
