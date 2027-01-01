import {Matrix4} from 'three'
import {Bounds,Outline,type Barrier} from '../../physics.ts'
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
import {consumeJSON} from './input.ts'
import {hydrantShape,solid} from '../street-prop-instancing/shape.ts'

type Walk={path:Stroll,dog?:{chance:number,scale:number,lead:number}}
type RecordRow={id:string,row:number,value:{id:number,file:string}|Tree|Walk|Resident|Assembly|Mark|{id:number}|Parked|Fixture,offset?:number}
// A street fixture that a feature draws in shared batches.
export type Fixture={family:string,p:[number,number,number],a:number,code?:string|null}
export type FixtureRow=Omit<RecordRow,'value'>&{value:Fixture}
type Parked=Omit<Car,'matrix'|'parking'>&{matrix:number[],key?:string}
type Binding=(()=>void)|ReturnType<typeof index>
type Member={id:string,refs:number,row?:RecordRow,release?:Binding}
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
  // One shared removal routine is enough for every indexed road and path.
  return {grid,item,left,right,top,bottom}
}
function removeBinding(binding:Binding){
  if(typeof binding==='function')return binding()
  const {grid,item,left,right,top,bottom}=binding
  for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++)remove(grid,i*16384+j,item)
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
// A trunk and a parked vehicle each have their own segment numbering.
// Record their original occupied cells, even if a vehicle moves later.
export function publishObstacle(target:Bounds,items:Barrier[]){
  // Each wall stores the first key and the offsets to the last column and row.
  const refs=new Array<number|Barrier>(items.length*4)
  const size=Bounds.cellSize,cells=target.grid.cells
  let n=0
  for(const wall of items){
    const {a,b,r}=wall,pad=r+Bounds.margin
    const left=Math.floor((Math.min(a[0],b[0])-pad)/size)
    const right=Math.floor((Math.max(a[0],b[0])+pad)/size)
    const top=Math.floor((Math.min(a[1],b[1])-pad)/size)
    const bottom=Math.floor((Math.max(a[1],b[1])+pad)/size)
    const first=left*16384+top,dx=(right-left)*16384,dz=bottom-top
    refs[n++]=wall
    refs[n++]=first
    refs[n++]=dx
    refs[n++]=dz
    for(let i=0;i<=dx;i+=16384)for(let j=0;j<=dz;j++){
      const key=first+i+j,list=cells.get(key)
      if(list)list.push(wall)
      else cells.set(key,[wall])
    }
  }
  return refs
}
export function dropObstacle(target:Bounds,refs:ReturnType<typeof publishObstacle>){
  for(let i=0;i<refs.length;i+=4){
    const wall=refs[i] as Barrier,first=refs[i+1] as number
    const dx=refs[i+2] as number,dz=refs[i+3] as number
    for(let x=0;x<=dx;x+=16384)for(let j=0;j<=dz;j++)remove(target.grid,first+x+j,wall)
  }
}
function walls(target:Bounds,source:Bounds){
  const refs=publishWalls(target,source)
  return ()=>dropWalls(target,refs)
}
// Keep the draw callback independent of the decoded record and its owner.
function marking(site:CampusProps,mark:Mark){
  const ground=site.plan.terrain
  if('line' in mark){
    const [a,b,width,color]=mark.line
    return site.addOwned(mark.x,mark.z,m=>paint(m,ground,a,b,width,color))
  }
  const [x,z,yaw]=mark.access
  return site.addOwned(mark.x,mark.z,m=>accessMark(m,ground,x,z,yaw))
}
// A room or light can hold up publication. Keep only the rows needed by
// each layer and preserve their original order, including for pin searches.
function groupRows(records:RecordRow[]){
  const shells:RecordRow[]=[],props:RecordRow[]=[],rooms:RecordRow[]=[],people:RecordRow[]=[]
  const lights:RecordRow[]=[],obstacles:RecordRow[]=[],fixtures:FixtureRow[]=[]
  for(const row of records){
    const id=row.id
    if(id.startsWith('blocks:')){shells.push(row);obstacles.push(row)}
    else if(id.startsWith('trees:')||id.startsWith('parked:')){props.push(row);obstacles.push(row)}
    else if(/^(marking|scatter|streetSpan|roadSegment):/.test(id))props.push(row)
    else if(id.startsWith('assembly:'))rooms.push(row)
    else if(id.startsWith('lights:'))lights.push(row)
    else if(/^(walk|seat):/.test(id))people.push(row)
    else if((id.startsWith('posts:')||id==='university-west-drain')&&'family' in row.value){
      fixtures.push(row as FixtureRow);obstacles.push(row)
    }
  }
  return {shells,props,rooms,people,lights,obstacles,fixtures}
}
export class LocalScene {
  readonly town:Town&{riderStart:number,routeLimit:number}
  readonly assembly:Record<string,Assembly>={}
  private staged=new Map<AreaKey,object>()
  // A feature can register after these pages are live. Keep just its own
  // few rows with the page, so that nothing has to fetch the payload again.
  private fixtures=new WeakMap<object,readonly FixtureRow[]>()
  fixtureRows(page:object){
    const rows=this.fixtures.get(page)
    if(!rows)throw Error('Unread fixture rows')
    return rows
  }
  private pendingRows=new WeakMap<object,RecordRow[]>()
  // The synchronous pin search may look 110 m away from the chosen point.
  // Add only unpublished obstacles, then unwind before any observer can run.
  query<T>(keys:Iterable<AreaKey>,target:{x:number,z:number},read:()=>T){
    if(!this.site)return read()
    const phy=this.site.physics,plan=phy.plan,seen=new Set<string>(),undo:Binding[]=[]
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
        }else if('family' in r.value&&r.value.family==='hydrant')publishObstacle(temp.outdoor,[solid(hydrantShape,r.value.p)])
      }
      undo.push(walls(phy.walls,temp.walls),walls(phy.outdoor,temp.outdoor))
      return read()
    }finally{for(const drop of undo.reverse())removeBinding(drop)}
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
  private tree(tree:Tree,offset:number,row:number){
    const site=this.site!,outdoor=site.physics.outdoor
    const [x,z,h]=tree
    const wall=!cleared(x,z)&&!site.plan.nearEntrance(x,z,.55)
      ?new Outline().circle(x,z,trunkRadius(tree),site.plan.terrain.at(x,z)-1,h,true):undefined
    if(wall)wall.slender=young(tree)
    const free=this.woods!.attach(tree,offset,row),refs=wall&&publishObstacle(outdoor,[wall])
    site.plan.data.trees.push(tree)
    return ()=>{
      site.plan.data.trees.splice(site.plan.data.trees.indexOf(tree),1)
      if(refs)dropObstacle(outdoor,refs)
      free()
    }
  }
  private carRank=(c:Car)=>this.carOrder.get(c)??Infinity
  private placeCar(list:Car[],row:number){
    // A driver can put an existing car back at the end of a cell.
    // Check for that case before using the stable insertion fast path.
    let previous=-Infinity
    for(let i=0;i<list.length-1;i++){
      const rank=this.carRank(list[i])
      if(rank<previous){list.sort(compareBy(this.carRank));return}
      previous=rank
    }
    if(previous>row)placeLast(list,this.carRank)
  }
  private parked(id:string,value:Parked,row:number){
    if(this.moved.has(id))return
    const site=this.site!,outdoor=site.physics.outdoor
    const {x,y,z,a,body,coat,matrix,key}=value
    const half=[.907,.965,.88,.92][body],len=[2.368,2.412,2.145,2.313][body],top=[1.493,1.812,1.603,1.462][body]
    const b=new Outline(),box=b.box(x,z,2*half,2*len,a,y-.19,top+.216)
    const centre=b.line(local(x,z,a,0,-len+half),local(x,z,a,0,len-half),half,y-.19,y+top+.026)
    const sides=[box[0],box[1],box[2],box[3],centre]
    const car:Car={x,y,z,a,body,coat,matrix:new Matrix4().fromArray(matrix),parking:key?{key,half,len,top,walls:sides}:undefined}
    this.carOrder.set(car,row)
    const map=this.motors!.map,cell=map.key(x,z)
    map.add(car,x,z)
    const list=map.cells.get(cell)!
    if(list.length>1)this.placeCar(list,row)
    const refs=publishObstacle(outdoor,sides)
    site.cars.push(car)
    return ()=>{
      site.cars.splice(site.cars.indexOf(car),1)
      if(car.parking&&car.parking.walls!==sides||!map.at(x,z)?.includes(car)){this.moved.add(id);return}
      remove(map,cell,car);dropObstacle(outdoor,refs)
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
      const release:Binding[]=[]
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
      const raised=temp.raisedParking
      if(raised)phy.raisedParking=true
      const drop=[...release,index(site.plan.sceneBlocks!,l,bounds(l.b.p),1,l=>this.blockOrder.get(l)!),walls(phy.walls,temp.walls),walls(phy.headers,temp.headers),walls(phy.outdoor,temp.outdoor)]
      return ()=>{drop.forEach(removeBinding);if(raised)phy.raisedParking=false}
    }
    if(id.startsWith('trees:'))return this.tree(value as Tree,offset!,row)
    if(id.startsWith('parked:'))return this.parked(id,value as Parked,row)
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
    if(id.startsWith('marking:'))return marking(site,value as Mark)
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
      removeBinding(drop)
    }
  }
  hold?:(phase:string,key:AreaKey,signal:AbortSignal)=>Promise<void>
  fault?:string
  register(world:WorldStreaming){
    this.world=world
    world.on('ready',()=>this.traffic?.transfer(world.current()!.keys))
    const layers=['shells','props','rooms','people'] as const
    const data=new WeakMap<object,ReturnType<typeof groupRows>>()
    world.register({id:'rail',layer:'props',stage:({key})=>{
      const bed=this.site&&railPage(this.site,key)
      let live=false
      const release=()=>{
        if(live){this.rails.get(key)?.dispose();this.rails.delete(key);live=false}
        else bed?.dispose()
      }
      return {publish:()=>{bed?.publish();this.rails.set(key,bed);live=true},rollback:release,dispose:release,snapshot:()=>key}
    }})
    for(const layer of layers)world.register({id:layer,layer,stage:async(page,signal,local)=>{
      if(layer==='shells'){
        const bytes=page.records&&await world.payload(page.records,signal)
        const records:RecordRow[]=bytes?consumeJSON(bytes):[]
        await this.hold?.('records',page.key,signal)
        // Instanced preview sheets share immutable geometry in local coordinates.
        // The directory supplies the world translation and distinct owner IDs.
        const groups=groupRows(records)
        data.set(page,groups)
        this.fixtures.set(page,groups.fixtures)
        if(!signal.aborted){
          this.staged.set(page.key,page)
          this.pendingRows.set(page,groups.obstacles)
          local.onCleanup(()=>{if(this.staged.get(page.key)===page)this.staged.delete(page.key);this.pendingRows.delete(page)})
        }
        local.onCleanup(()=>data.delete(page))
      }
      const records=data.get(page)!
      const rows=records[layer]
      if(layer==='rooms'&&local.target&&this.site){
        const target=local.target
        if(rows.length)await this.hold?.('assembly',page.key,signal)
        const ready:Promise<void>[]=[]
        for(const row of records.lights){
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
            if(member.release)removeBinding(member.release)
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
