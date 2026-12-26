import type {Startup} from '../performance-budget/index.ts'
import {bridge} from '../game-clock/thing.ts'
import * as T from 'three'
import {roomResponses} from '../../lighting.ts'
import {Grid,smooth} from '../../geo.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import {links} from '../game-clock/live.ts'
import {circuit,receiver,releaseCircuit} from './material.ts'
import {anchors,animated,buildings,lampRevision,socketsByOwner} from './anchors.ts'
import {hue,junctions,signalOn,sockets,type Signal} from './surfaces.ts'
import {Sockets,lens,head,movingSource,animatedEvidence as evidence} from './vehicles.ts'
import {source,world,type Fixture,type Source} from './photometry.ts'
import type {registry} from './index.ts'
import type {Rendering} from './renderer.ts'
import type {Obstacle} from './occlusion.ts'
import {exterior,type Pane} from '../audio-system/panes.ts'

export const presentations=new WeakMap<object,()=>void>()
/** The lamps of each bound room that hang above its recorded height, as in a gym. */
export const halls=new WeakMap<Room,readonly Fixture[]>()
type Lamp=T.Mesh|T.Points
const crossing=Object.freeze([1,.025,.009] as const)

// Keep the registered lamps in scene order. Verify child identity as
// well as count, since reparenting and direct replacements need not grow
// the tree. Check mesh geometry even if the tree has stayed the same.
function lampList(){
  const nodes:T.Object3D[]=[],sizes:number[]=[],children:T.Object3D[]=[]
  const meshes:T.Mesh[]=[],geometry:T.BufferGeometry[]=[],lamps:Lamp[]=[]
  let revision=-1
  function clear(){
    nodes.length=sizes.length=children.length=meshes.length=geometry.length=lamps.length=0
    revision=-1
  }
  function current(scene:T.Scene){
    if(nodes[0]!==scene||revision!==lampRevision)return false
    let n=0
    for(let i=0;i<nodes.length;i++){
      const group=nodes[i].children
      if(group.length!==sizes[i])return false
      for(let j=0;j<group.length;j++)if(group[j]!==children[n++])return false
    }
    for(let i=0;i<meshes.length;i++){
      const next=meshes[i].geometry
      if(next===geometry[i])continue
      if(anchors.has(next)!==anchors.has(geometry[i]))return false
      geometry[i]=next
    }
    return true
  }
  function scan(scene:T.Scene){
    if(current(scene))return lamps
    let version=lampRevision,n=0,c=0,m=0,l=0
    scene.traverse(o=>{
      if(o.traverse!==T.Object3D.prototype.traverse)version=-1
      nodes[n]=o
      const list=o.children
      sizes[n++]=list.length
      for(let i=0;i<list.length;i++)children[c++]=list[i]
      if(o instanceof T.Mesh&&!(o instanceof T.InstancedMesh)){
        meshes[m]=o
        geometry[m++]=o.geometry
        if(animated.has(o)||anchors.has(o.geometry))lamps[l++]=o
      }else if((o instanceof T.Mesh||o instanceof T.Points)&&animated.has(o))lamps[l++]=o
    })
    nodes.length=sizes.length=n
    children.length=c
    meshes.length=geometry.length=m
    lamps.length=l
    revision=version
    return lamps
  }
  return {scan,clear}
}
function contains(group:T.Object3D,o:T.Object3D){
  for(let p:T.Object3D|null=o;p;p=p.parent)if(p===group)return true
  return false
}
function visible(o:T.Object3D){
  for(let p:T.Object3D|null=o;p;p=p.parent)if(!p.visible)return false
  return true
}

function effects(o:Lamp,rows:Fixture[]){
  const kind=animated.get(o)
  if(!kind||kind==='spill')return
  o.updateWorldMatrix(true,false)
  const {geometry:g,matrixWorld:m}=o
  const pos=g.getAttribute('position')
  const at=(i:number)=>new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m)
  const base={inferred:true,world,level:0,evidence,gate:'owner'} as const
  if(kind==='spray'){
    const {clock,burst,enabled}=(o.material as T.ShaderMaterial).uniforms
    const nozzle=g.getAttribute('nozzle'),effect=g.getAttribute('effect')
    for(let i=0;i<nozzle.count;){
      const j=nozzle.getX(i),type=effect.getY(i),id='spray/'+j
      const phase=clock.value*.923+j*.157
      const c=(n:number)=>.576+.425*Math.cos(n+phase)
      rows.push({...base,id,key:id,face:'spray',position:at(i),candela:10,rangeM:3,kind:'point',
        gate:'automatic',linearRGB:hue(c(.21),c(2.78),c(4.391)),dimmer:type===3||type===1?
          Math.min(1,enabled.value*(.53+.418*burst.value)):1})
      do{i++}while(i<nozzle.count&&nozzle.getX(i)===j)
    }
    return
  }
  const mat=o.material as T.MeshStandardMaterial
  const col=kind==='cycle'?mat.emissive:mat.color
  const rgb=hue(col.r,col.g,col.b)
  if(kind==='cycle'){
    if(!g.boundingBox)g.computeBoundingBox()
    const p=g.boundingBox!.getCenter(new T.Vector3()).applyMatrix4(m)
    const id='cycle/'+socketsByOwner.get(o),dimmer=Math.min(1,Math.max(col.r,col.g,col.b))
    if(o.name.endsWith('Light')){
      const axis=new T.Vector3(0,-.087,-.996).transformDirection(m)
      const {kelvin,...socket}=head(id,p,axis,false,dimmer)
      rows.push({...socket,face:'cycle',linearRGB:rgb})
    }else rows.push(lens(id,p,'cycle',rgb,dimmer))
  }else if(kind==='stage'){
    const id='stage/'+o.parent!.children.indexOf(o)
    const p=new T.Vector3(0,2.3185,0).applyMatrix4(m)
    rows.push({...base,id,key:id,face:'stage',kind:'spot',axis:{x:0,y:-1,z:0},inner:9,outer:15,
      position:p,candela:600,linearRGB:rgb,rangeM:20,enabled:o.parent!.visible,dimmer:Math.min(1,mat.opacity/.039)})
  }else if(kind==='neon'){
    // Eight equal sections of each bent tube share the circuit's 40 cd.
    for(let i=0;i<8;i++){
      const circuit='gallery/'+o.name,id=circuit+'/'+i
      rows.push({...base,id,key:id,circuit,face:'neon',kind:'point',position:at(Math.floor((i+.5)*pos.count/8)),
        candela:5,linearRGB:rgb,rangeM:5,halo:false})
    }
  }else{
    const starts=anchors.get(g)??[],sample=new T.Vector3()
    if(!starts.length)return
    const root='crossing/'+socketsByOwner.get(o.parent!)+'/'+o.parent!.children.indexOf(o)+'/'
    for(let i=0;i<starts.length;i+=2){
      const index=starts[i],n=starts[i+1],p=new T.Vector3()
      for(let j=0;j<n;j++)p.add(sample.fromBufferAttribute(pos,index+j).applyMatrix4(m))
      const on=o.visible&&(n!==24||o.rotation.z> -1.51)
      rows.push(lens(root+i,p.multiplyScalar(1/n),n===24?'bulb':'signal',crossing,+on))
    }
  }
}

function blockers(ctx:Context){
  const walls=new Set<Obstacle>(),phys=ctx.physics
  for(const group of [phys.closure,phys.coach,phys.vehicles,phys.parcels]){
    if(group)for(const cell of group.grid.cells.values())for(const w of cell)walls.add(w)
  }
  for(const p of [ctx.player,...ctx.people.selected]){
    const a:[number,number]=[p.x,p.z]
    walls.add({a,b:a,r:.21,base:p.y,top:p.y+1.72,camera:false})
  }
  return [...walls]
}

export function collect(ctx:Context,host:ReturnType<typeof registry>,scene:Rendering,replay?:Startup){
  const transit=links.get(ctx.city)?.transit
  const road=ctx.city.motors.beams,rail=transit?.beams
  const surfaces=host.service.register('surfaces')
  const survey=new Grid<number[]>(2)
  for(const [x,y,z] of ctx.gfx.air.fittings)survey.add([x,y,z],x,z,.6)
  const roadSockets=new Sockets(ctx.ground),railSockets=new Sockets()
  const area=scene.values.nightArea.value.clone()
  const lamps=lampList()
  const spills=new Map<Lamp,boolean>()
  const circuits=new Map<T.Material,string>()
  let loaded:Fixture[]=[],signals:Signal[]=[],revision=0,signature:number[]|undefined,isolated=false
  let choices:(readonly [Source,Source])[]=[]
  let moving:Source[]=[]
  let uniqueKeys:string[]=[]
  const faults=new Set<string>()
  // Road lenses have fixed geometry. Their two possible values are shared
  // across ticks and views until the road owner supplies a new mounting.
  const phases=new WeakMap<Signal,readonly [Source,Source]>()
  const rooms=new Map<T.Object3D,Room>()
  function refresh(){
    const fixed:T.Mesh[]=[],effectsNow:Lamp[]=[],mobile:T.Mesh[]=[]
    const cx=Math.round(ctx.player.x/64)*64,cz=Math.round(ctx.player.z/64)*64
    const near=(p:T.Vector3)=>Math.abs(p.x-cx)<=144&&Math.abs(p.z-cz)<=144
    const components:number[]=[cx,cz]
    for(const o of lamps.scan(ctx.scene)){
      const kind=animated.get(o)
      if(kind){
        if(kind==='spill'){
          if(!spills.has(o))spills.set(o,o.visible)
          if(replay)replay.deliver('spill',o.uuid,()=>{o.visible=false})
          else o.visible=false
        }else effectsNow.push(o)
        continue
      }
      if(!(o instanceof T.Mesh))continue
      let mounted=false
      for(let p:T.Object3D|null=o;p;p=p.parent)if(p===transit?.group||animated.get(p)==='coach'){
        mounted=true
        break
      }
      if(mounted){
        if(visible(o))mobile.push(o)
      }else{
        components.push(o.geometry.id)
        fixed.push(o)
      }
    }
    if(!signature||signature.length!==components.length||signature.some((id,i)=>id!==components[i])){
      const next=new Map<string,Fixture>(),heads:Signal[]=[]
      const panes=new Map<number,Pane[]>()
      rooms.clear()
      for(const base of ctx.rooms.live.values())for(const r of base.layers??[base])rooms.set(r.group,r)
      for(const o of fixed){
        let building=0,room:Room|undefined
        for(let p:T.Object3D|null=o;p;p=p.parent)if(buildings.has(p)){
          building=buildings.get(p)!;room=rooms.get(p)
          if(exterior.has(p))panes.set(building,exterior.get(p)!)
          break
        }
        o.updateWorldMatrix(true,false)
        const glazing=(o.material as T.Material).transparent
        const result=sockets(o,{building,level:room?.level??0,room:!!room,glazing},near)
        heads.push(...result.signals)
        for(const row of result.records){
          const {x,y,z}=row.position
          if(!room&&(row.face==='bulb'||row.face==='lamp')&&survey.at(x,z)?.some(([a,b,c])=>Math.hypot(x-a,y-b,z-c)<.53))continue
          next.set(row.id,row)
        }
      }
      // Room lamps only replace the exterior light of their own windows.
      // Avoid scanning and copying the whole district for each pane.
      const byCircuit=new Map<string,Fixture[]>()
      for(const row of next.values()){
        if(!row.circuit||row.face!=='bulb'&&row.face!=='window')continue
        let entries=byCircuit.get(row.circuit)
        if(!entries)byCircuit.set(row.circuit,entries=[])
        entries.push(row)
      }
      for(const r of rooms.values()){
        const circuit='room/'+r.l.b.id+'/'+r.level,size=roomResponses.get(r)
        const lamps=byCircuit.get(circuit)?.filter(l=>l.face==='bulb')??[]
        if(size&&replay)replay.deliver('room',[r.l.b.id,r.level,+!!lamps.length],()=>{size.w=+!!lamps.length})
        else if(size)size.w=+!!lamps.length
        halls.set(r,lamps.filter(l=>l.position.y>r.y+r.h))
        if(!lamps.length)continue
        for(const s of byCircuit.get('exterior/'+r.l.b.id)??[])if(s.face==='window'&&
          s.position.y>=r.y&&s.position.y<r.y+r.h&&
          lamps.some(l=>Math.hypot(l.position.x-s.position.x,l.position.y-s.position.y,l.position.z-s.position.z)<l.rangeM))
          next.delete(s.id)
      }
      const list=[...next.values()]
      scene.optics.reset(panes,rooms.values())
      surfaces.replace(++revision,list)
      loaded=list
      signals=[...heads,...junctions.get(ctx.physics)?.values()??[]]
      choices=[]
      signature=components
      scene.values.nightArea.value.set(cx-128,cz-128,cx+128,cz+128)
    }
    const rows:Fixture[]=roadSockets.rows.slice()
    for(const row of railSockets.rows)rows.push(row)
    const alive=new Set<T.Material>()
    for(const o of effectsNow){
      const k=animated.get(o),m=o.material as T.Material,start=rows.length
      effects(o,rows)
      if(k==='crossing'&&m instanceof T.MeshBasicMaterial)receiver(ctx.gfx.air,m,'crossing')
      if((k==='neon'||k==='stage'||k==='cycle')&&rows.length>start){
        const key=rows[start].key
        alive.add(m)
        if(circuits.get(m)!==key){
          circuit(m,k,()=>host.face(key))
          circuits.set(m,key)
        }
      }
    }
    for(const m of circuits.keys())if(!alive.has(m)){releaseCircuit(m);circuits.delete(m)}
    const on=smooth(.12,.65,ctx.gfx.air.twilight.value)
    const daytime=.42+.21*ctx.gfx.air.wetness.value
    const distance=new T.Vector3()
    for(const o of mobile){
      o.updateWorldMatrix(true,false)
      const {records}=sockets(o,{building:o.id,level:0,room:false,glazing:false},()=>true)
      // The owning train is on this mesh's parent chain. Searching every
      // train subtree per lamp also walks all the unrelated body geometry.
      const train=transit?.trains.findIndex(t=>contains(t.group,o))??-1
      let path=''
      for(let p:T.Object3D=o;p.parent&&p!==transit?.trains[train]?.group&&animated.get(p)!=='coach';p=p.parent)
        path='/'+p.parent.children.indexOf(p)+path
      const root=(train<0?'coach':'train/'+train)+path+'/'
      for(let i=0;i<records.length;i++){
        const row=records[i]
        if(row.face==='head'&&railSockets.rows.some(s=>distance.copy(s.position).distanceTo(row.position)<1))continue
        const id=root+i
        const early=row.face==='head'?daytime:0
        const dimmer=row.face==='head'||row.face==='tail'?on+(1-on)*early/2.53:row.dimmer??1
        row.id=row.key=id
        row.gate='owner'
        row.dimmer=dimmer
        rows.push(row)
      }
    }
    // A change in the key sequence can introduce duplicate lamps. The
    // first key owns the slot and the last record provides its value.
    let unique=rows
    if(uniqueKeys.length!==rows.length||rows.some((row,i)=>row.key!==uniqueKeys[i])){
      const byKey=new Map<string,Fixture>()
      for(const row of rows)byKey.set(row.key,row)
      if(byKey.size===rows.length)uniqueKeys=[...byKey.keys()]
      else unique=[...byKey.values()]
    }
    if(choices.length!==signals.length)choices=signals.map(signal=>{
      let pair=phases.get(signal)
      if(!pair){
        pair=[source('motion',{...signal.row,enabled:false},1),source('motion',signal.row,1)]
        phases.set(signal,pair)
      }
      return pair
    })
    const staged=new Array<Source>(signals.length+unique.length)
    for(let i=0;i<signals.length;i++){
      staged[i]=choices[i][+signalOn(signals[i],ctx.gfx.time.value,ctx.gfx.junctionLens.value)]
    }
    for(let i=0;i<unique.length;i++){
      const row=unique[i]
      try{staged[signals.length+i]=movingSource(row);if(faults.size)faults.delete(row.id)}
      catch(error){
        if(!faults.has(row.id))console.warn('Invalid moving light',row.id,error)
        faults.add(row.id)
        return
      }
    }
    scene.obstacles(blockers(ctx))
    host.motion(staged)
    moving=staged
    for(const [o,prior] of spills)if(!contains(ctx.scene,o)){o.visible=prior;spills.delete(o)}
  }
  return {
    attach(){
      if(road)road.shared=roadSockets
      if(rail)rail.shared=railSockets
      for(const b of [road,rail])if(b){b.mesh.visible=false;b.mesh.geometry.setDrawRange(0,0)}
      signature=undefined
    },
    detach(){
      if(road)road.shared=undefined
      if(rail)rail.shared=undefined
      for(const [o,prior] of spills)o.visible=prior
      spills.clear()
      lamps.clear()
      uniqueKeys=[]
      for(const m of circuits.keys())releaseCircuit(m)
      circuits.clear()
      for(const r of rooms.values()){const size=roomResponses.get(r);if(size)size.w=0}
      rooms.clear()
    },
    isolate(only:boolean){
      if(only===isolated)return
      if(only){
        area.copy(scene.values.nightArea.value)
        scene.values.nightArea.value.set(-1e8,-1e8,1e8,1e8)
      }else scene.values.nightArea.value.copy(area)
      surfaces.replace(++revision,only?[]:loaded)
      host.motion(only?[]:moving)
      isolated=only
    },
    refresh(){if(!isolated)refresh()},
    converted:()=>[...rooms.values()].filter(r=>roomResponses.get(r)?.w).length,
    cancelPreview:()=>bridge(ctx.city)?.cancel(),
    road
  }
}
