import {Quaternion,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import type {Handle,PhysicsService} from '../physics-and-ragdoll/service.ts'
import type {Barrier} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Car} from '../../stalls.ts'
import type {ActionPoint,Activity} from '../../actions.ts'
import {distSq} from '../../geo.ts'
import {exterior,windows,type Pane} from '../audio-system/panes.ts'
import type {DamageModel,Surface} from './model.ts'
import type {PartRegistration as Def} from './parts.ts'
import type {Vec} from './body.ts'
import {carPart,faceId,furniture,interior,lines,pane,placedFurniture,roomKey,seats,shell,vehicle} from './catalogue.ts'

type Release=()=>void
type Binding={def:Def,faces:string[],origin:Vec,walls?:Barrier[],seats?:ActionPoint[],project?:(broken:boolean)=>void,clear?:()=>boolean}
const local=([x,y,z]:Vec)=>(p:Vec):Vec=>[p[0]-x,p[1]-y,p[2]-z]
const span=(w:Pane):Vec=>[w.a[0],w.base,w.a[1]]
// Room collision is the owner's actual indexed mesh. Match only authored
// glazing, never an opaque triangle selected by tint or transparency.
function glazing(r:Room){
  const result=r.panes.map(()=>[] as string[])
  if(!r.panes.length)return result
  for(const prop of ['glassLens','lens'] as const){
    const geometry=prop==='lens'?r.body:r.glazing
    if(!geometry?.index)continue
    const indices=geometry.index.array,v=geometry.attributes.position.array
    const lookup=new Map<number,number[]>()
    const cell=(x:number,z:number)=>Math.floor(x)*65536+Math.floor(z)
    for(const [i,{a,b}] of r.panes.entries()){
      const steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)||1
      for(let j=0;j<=steps;j++){
        const k=cell(a[0]+(b[0]-a[0])*j/steps,a[1]+(b[1]-a[1])*j/steps)
        const row=lookup.get(k)??[]
        if(row.at(-1)!==i)row.push(i)
        lookup.set(k,row)
      }
    }
    for(let i=0;i<indices.length;i+=3){
      const first=3*indices[i],possible=lookup.get(cell(v[first],v[first+2]))
      if(!possible)continue
      for(const j of possible){
        const {a,b,base,top}=r.panes[j]
        let match=true
        for(let n=i;n<i+3;n++){
          const u=3*indices[n]
          if(v[u+1]<base-.001||v[u+1]>top+.001||distSq(v[u],v[u+2],a,b)>1e-6){match=false;break}
        }
        if(match){result[j].push('room/'+r.l.b.id+'/'+r.level+'/'+prop+'/'+i);break}
      }
    }
  }
  return result
}

function wallBinding(def:Def,walls:Barrier[],name:string,activity?:Activity):Binding{
  const seats=new Set<ActionPoint>()
  if(activity&&def.kind==='furniture')for(const w of walls)
    for(const q of activity.points.at(...w.a)??[])if(q.seat!==undefined&&Math.abs(q.y-w.base)<1&&
      distSq(q.x,q.z,w.a,w.b)<.48**2)seats.add(q)
  return {def,walls,seats:[...seats],origin:span(walls[0]),faces:walls.map(w=>faceId(name,w,w.r))}
}

export function bindMaterials(ctx:Context,model:DamageModel,solver:PhysicsService){
  if(!ctx.physics?.walls||!ctx.rooms?.rendered)return ()=>{}
  const {physics,rooms,city,player,people}=ctx,drive=city.drive,life=city.life
  const stream=ctx.get<WorldStreaming>('world-streaming')
  const registry=ctx.get<import('../resident-model/index.ts').Residents>('resident-model')
  const bound=new Map<string,Release>(),faces=new Map<string,Surface[]>()
  const disabled=new Map<ActionPoint,Set<string>>()
  const masks=new Map<string,{release:Release,refs:number}>()
  const cleanup:Release[]=[]
  let live=true
  function unoccupied({a,b,base,top}:Pane,r:number){
    if([player,...people.selected].some(p=>p.y<top&&p.y+1.74>base&&distSq(p.x,p.z,a,b)<(.29+r)**2))return false
    const dx=b[0]-a[0],dz=b[1]-a[1],angle=Math.atan2(-dz,dx)/2
    const width=Math.hypot(dx,dz),height=top-base
    if(!(height>0&&Number.isFinite(height)))return false
    return !solver.overlap({kind:'box',half:[width/2+r,height/2,Math.max(.005,r)]},{
      position:[a[0]+dx/2,base+height/2,a[1]+dz/2],orientation:[0,Math.sin(angle),0,Math.cos(angle)]
    },{group:'world',accepts:['car','actor','thrown','solid'],sensors:false}).length
  }
  function bind({def,walls=[],origin,faces:ids,seats=[],project,clear}:Binding){
    const bounds=walls.map(({a,b,base,top,r})=>({a,b,base,top,r}))
    const {key}=def,surface={key,local:local(origin)}
    if(bound.has(key))throw Error('Duplicate material '+key)
    const masked=new Set<string>()
    let removed=false
    function change(broken:boolean){
      if(broken===removed&&(!def.removable||broken===!!masked.size||!ids.length))return
      project?.(broken)
      if(def.removable)for(const wall of walls)wall.breached=broken
      for(const q of seats){
        const set=disabled.get(q)??new Set<string>()
        if(broken){
          set.add(key);disabled.set(q,set)
          if(life.seat?.point===q)life.stand(player)
        }else if(set.delete(key)&&!set.size)disabled.delete(q)
      }
      if(def.removable)for(const id of ids){
        if(masked.has(id)===broken)continue
        const m=masks.get(id)
        if(broken){
          if(m)m.refs++
          else masks.set(id,{release:solver.replaceWorld(id),refs:1})
          masked.add(id)
        }else{
          if(m&&!--m.refs){m.release();masks.delete(id)}
          masked.delete(id)
        }
      }
      removed=broken
    }
    // Preserve damage terms on cabinets saved before casing tags existed.
    if(def.owner==='room'&&def.profile==='metal'&&model.readPart(key)?.profile==='wood')def={...def,profile:'wood'}
    const detach=model.registerPart(def,{
      clear:clear??(()=>bounds.every(w=>unoccupied(w,w.r))),
      project:p=>change(p.broken)
    })
    for(const id of ids){
      const list=faces.get(id)??[]
      list.push(surface);faces.set(id,list)
    }
    const release=()=>{
      if(bound.get(key)!==release)return
      bound.delete(key);detach();change(false)
      for(const id of ids){
        const remaining=faces.get(id)?.filter(s=>s!==surface)
        if(remaining?.length)faces.set(id,remaining)
        else faces.delete(id)
      }
    }
    bound.set(key,release)
    return release
  }
  function room(r:Room){
    const close:Release[]=[]
    r.cleanup.push(()=>{for(const off of close)off()})
    for(const {def,walls} of interior(r))close.push(bind(wallBinding(def,walls,'furniture',r.activity)))
    for(const {def,q} of seats(r))close.push(bind({def,origin:[q.x,q.y,q.z],faces:[],seats:[q]}))
    const triangles=glazing(r)
    const at=new Map(r.panes.map((p,i)=>[p,triangles[i]]))
    for(const [i,parts] of windows(r.panes)){
      const world=parts.map(p=>({a:r.world(...p.a),b:r.world(...p.b),base:r.y+p.base,top:r.y+p.top}))
      close.push(bind({def:pane(roomKey(r),i,'room'),origin:span(world[0]),faces:parts.flatMap(p=>at.get(p)!),
        clear:()=>world.every(p=>unoccupied(p,.005))}))
    }
  }
  const skins=new Map<number,{group:object,close:Release[]}>()
  function architecture(){
    const arch=ctx.sound.architecture
    if(!arch)return
    const keep=new Set<number>()
    for(const [layout,obj] of arch.live){
      const id=layout.b.id,old=skins.get(id)
      keep.add(id)
      if(old?.group===obj.group)continue
      for(const off of old?.close??[])off()
      const close:Release[]=[]
      skins.set(id,{group:obj.group,close})
      for(const [i,parts] of windows(exterior.get(obj.group)??[]))
        close.push(bind({def:pane('shell:'+id+'/0',i,'shell'),origin:span(parts[0]),faces:parts.map(p=>faceId('glass',p,.005)),
          clear:()=>parts.every(p=>unoccupied(p,.005))}))
    }
    for(const [id,row] of skins)if(!keep.has(id)){skins.delete(id);for(const off of row.close)off()}
  }
  const vehicles=new Map<string,Release[]>(),transient=new WeakMap<Handle,string>()
  const parked=new Map<string,Car>()
  function car(id:string){
    if(!vehicles.has(id)){
      const inventory=vehicle(id)
      vehicles.set(id,[model.registerManifest(inventory,inventory.map(({key})=>({key,offscreen:true})))])
    }
    return id
  }
  function vehicleId(h:Handle){
    if(!h.id.startsWith('driver/'))return car(h.id)
    let id=transient.get(h)
    if(!id){
      // The resident registry owns persistent driver spawns. A solver-only
      // vehicle without one gets a serial before its first damage checkpoint.
      const spawn=registry.resolve('city',800000+Number(h.id.slice(7)))
      id=spawn?'spawn/'+spawn:model.newVehicle()
      transient.set(h,id)
    }
    return car(id)
  }
  function operable(c:Car){
    const h=solver.cars?.handle(c),id=h?vehicleId(h):c.parking?.key
    return !id||!model.readPart(carPart(id,'engine'))?.driveDisabled
  }
  function locate(h:Handle,part:string,point:Vec):Surface|undefined{
    if(h.owner==='world'){
      const c=parked.get(h.id)
      if(c?.parking){
        const local=(p:Vec):Vec=>new Vector3(p[0]-c.x,p[1]-c.y,p[2]-c.z).applyAxisAngle(new Vector3(0,1,0),-c.a).toArray()
        return panel(c.parking.key,part,local,point,c.parking.top/2)
      }
      return faces.get(h.id)?.find(s=>model.readPart(s.key)?.cp)
    }
    if(h.owner!=='cars')return
    const state=solver.read(h)
    if(!state)return
    const inverse=new Quaternion().fromArray(state.orientation!).invert()
    const local=(p:Vec):Vec=>new Vector3().fromArray(p).sub(new Vector3().fromArray(state.position)).applyQuaternion(inverse).toArray()
    return panel(vehicleId(h),part,local,point,0)
  }
  function panel(id:string,part:string,local:(p:Vec)=>Vec,point:Vec,offset:number){
    const [x,y,z]=local(point)
    // Only the legacy single chassis needs a zone estimate. Authored
    // components registered to a handle take precedence in model.surface.
    const zone=part==='bumper'?'bumper':y>offset+.15?(Math.abs(z)>1.2?'windscreen':x<0?'left':'right'):
      Math.abs(z)>1.9&&y<offset?'bumper':'panel'
    return {key:carPart(id,zone),local}
  }
  // The registry appends identity pages on demand. Do not fetch the
  // unseen population just to manufacture default condition records.
  let generation=-1,workers=0
  const homes=new Set<string>()
  const world=new Map<string,{first:Barrier,release:Release}>()
  function sync(){
    if(!live)return
    if(life.seat&&disabled.has(life.seat.point))life.stand(player)
    architecture()
    while(workers<city.workers.length){
      const {household}=city.workers[workers++]
      if(homes.has(household))continue
      const home=registry.household(household)
      if(!home)continue
      homes.add(household)
      for(const id of home.vehicles)car('town/'+id)
    }
    const next=stream?.current()?.generation??0
    if(next===generation)return
    generation=next
    const keep=new Set<string>()
    function attach(def:Def,walls:Barrier[],name:string){
      keep.add(def.key)
      const previous=world.get(def.key)
      if(previous?.first===walls[0])return
      previous?.release()
      world.set(def.key,{first:walls[0],release:bind(wallBinding(def,walls,name,physics.streetActivity))})
    }
    for(const name of ['walls','headers'] as const)for(const {def,w} of shell(physics[name],name))attach(def,[w],name)
    const groups=new Map<string,Barrier[]>()
    for(const w of lines(physics.outdoor))if(w.placement){
      const row=groups.get(w.placement)??[]
      row.push(w);groups.set(w.placement,row)
    }
    for(const [key,walls] of groups)attach(furniture(key,'props'),walls,'outdoor')
    for(const [id,row] of world)if(!keep.has(id)){row.release();world.delete(id)}
    parked.clear()
    const cars=new Set<string>()
    for(const row of drive.map.cells.values())for(const c of row)if(c.parking&&!c.parking.key.startsWith('driver/')){
      cars.add(car(c.parking.key))
      for(const w of c.parking.walls)parked.set(faceId('outdoor',w,w.r),c)
    }
    for(const [id,off] of vehicles)if(!id.startsWith('town/')&&!cars.has(id)&&drive.car?.parking?.key!==id){
      for(const f of off)f()
      vehicles.delete(id)
    }
  }
  ctx.onCleanup(()=>{
    live=false
    for(const off of cleanup.reverse())off()
    rooms.rendered.delete(room)
    if(life.usable===usable)life.usable=undefined
    if(drive.operable===operable)drive.operable=undefined
    if(model.locate===locate)model.locate=model.refreshMaterials=undefined
    for(const off of bound.values())off()
    for(const list of vehicles.values())for(const off of list)off()
  })
  function usable(q:ActionPoint){return !disabled.has(q)}
  model.locate=locate
  model.refreshMaterials=sync
  life.usable=usable
  drive.operable=operable
  if(physics.streetActivity)for(const {collection,item,top,frame} of placedFurniture(physics.streetActivity)){
    const {id,barriers,timber,present}=item
    const boards=wallBinding(top,barriers,'outdoor',physics.streetActivity)
    const supports=wallBinding(frame,barriers,'outdoor',physics.streetActivity)
    bind({...boards,project:broken=>{collection.set(id,{timber:timber&&!broken})}})
    bind({...supports,project:broken=>{collection.set(id,{present:present&&!broken})}})
  }
  for(const stack of rooms.live.values())for(const r of stack.layers??[stack])room(r)
  rooms.rendered.add(room)
  if(stream)cleanup.push(stream.on('ready',()=>{queueMicrotask(sync)}))
  sync()
  return sync
}
