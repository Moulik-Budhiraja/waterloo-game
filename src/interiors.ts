import {bindCounters} from './things/checkout-counters-and-tills/view.ts'
import {counters} from './things/reach-and-press/surfaces.ts'
import {localLabel,roomCaption} from './things/campus-building-registry/presentation.ts'
import {barricade,kitchenFire} from './repairs.ts'
import {clinicPublic} from './eye-clinic-plan.ts'
import {ecThree} from './ec-three-plan.ts'
import {ecThreeRoom} from './ec-three.ts'
import {clinicInterior} from './eye-clinic.ts'
import {m3Place} from './m3-plan.ts'
import {mathThree} from './m3-hall.ts'
import {optometry} from './optometry-plan.ts'
import {optRoom} from './optometry.ts'
import {wmrcPublic} from './city-wmrc-plan.ts'
import {wmrcRoom} from './city-wmrc-room.ts'
import {galleryPublic} from './city-gallery-plan.ts'
import {galleryInterior} from './city-gallery-room.ts'
import {engineeringSouthInterior} from './eng-south-interior.ts'
import {engineeringThreeInterior} from './eng-three.ts'
import {integratedManufacturing} from './eng-cim.ts'
import {engineeringTwoInterior} from './eng-two.ts'
import {physicsBuilding} from './eng-physics.ts'
import {scienceRoom} from './science.ts'
import {earthChemistry} from './eng-sciences.ts'
import {deckFrame,fork} from './terrace.ts'
import {enteringJoint} from './joints.ts'
import {threshold} from './west-openings.ts'
import {westInterior} from './west-campus.ts'
import {revPublic} from './city-rev-plan.ts'
import {revInterior} from './city-rev-room.ts'
import {mkvInterior} from './city-mkv-room.ts'
import {westLevels,villageLanding} from './west-plan.ts'
import {shopInterior} from './shops.ts'
import {clubPlace,clubInterior} from './park-clubs.ts'
import {healthPlace} from './health-plan.ts'
import {health} from './health.ts'
import {porter} from './porter.ts'
import {coutts} from './coutts.ts'
import {environment} from './environment-plan.ts'
import {environmentRoom} from './environment.ts'
import {psychology} from './psychology.ts'
import {languages} from './languages.ts'
import {artsRoom} from './arts.ts'
import {quantum} from './quantum.ts'
import {mathInterior} from './math.ts'
import {davis} from './davis.ts'
import {dcPlace} from './davis-plan.ts'
import {slc} from './slc.ts'
import {pac} from './pac.ts'
import {slcPublic,adjoiningLevel} from './union-plan.ts'
import {icefield} from './icefield.ts'
import {fieldHouse} from './field-house.ts'
import {deckProgress,portalDepth,gates,type Passage} from './links.ts'
import {pearl,five} from './eng-inside.ts'
import {engineeringSix} from './eng-six.ts'
import {eastSection} from './eng-east-plan.ts'
import {earthScience} from './eng-earth.ts'
import {sixMapped} from './eng-six-plan.ts'
import * as T from 'three'
import {local,lerp,clamp} from './geo.ts'
import type {Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {Chase} from './camera.ts'
import {viewCast} from './camera-mesh.ts'
import {Bounds,stairProgress,type Physics,type Walker} from './physics.ts'
import {buildNow,buildSlice,clearGroup} from './mesh.ts'
import {Room,storeys,entranceLevel} from './room.ts'
import {academic} from './campus.ts'

import {instituteRoom} from './perimeter.ts'
import {enterprise} from './eng-enterprise.ts'
export function buildInterior(r:Room){return buildNow(floorPlan(r))}
function* floorPlan(r:Room){
  const result=yield* buildRooms(r)
  bindCounters(r)
  counters(r)
  return result
}
function* buildRooms(r:Room){
  if(ecThree(r.l.b))return ecThreeRoom(r)
  if(r.l.b.ref==='EC5'&&r.plan.data.assembly?.['EC5-1'])return enterprise(r)
  if(r.l.b.ref==='PI')return instituteRoom(r)
  if(wmrcPublic(r.l.b))return wmrcRoom(r)
  if(clinicPublic(r.l.b))return clinicInterior(r)
  if(galleryPublic(r.l.b))return galleryInterior(r)
  if(revPublic(r.l.b))return revInterior(r)
  if(r.l.b.ref==='MKV')return mkvInterior(r)
  if(scienceRoom(r))return
  if(m3Place(r.l.b))return mathThree(r)
  if(optometry(r.l.b))return optRoom(r)
  if(environmentRoom(r))return
  if(westInterior(r))return
  if(clubPlace(r.l.b.id))return clubInterior(r)
  if(r.l.b.shop)return yield* shopInterior(r)
  if(r.l.b.ref==='PSE')return pearl(r)
  if(r.l.b.ref==='E5')return yield* five(r)
  if(sixMapped(r.l))return engineeringSix(r)
  if(r.l.b.ref==='EIT'&&eastSection(r.l.b))return earthScience(r)
  if(r.l.b.ref==='ESC'&&eastSection(r.l.b))return earthChemistry(r)
  if(r.l.b.ref==='PHY'&&eastSection(r.l.b))return physicsBuilding(r)
  if((r.l.b.ref==='CPH'||r.l.b.ref==='DWE')&&eastSection(r.l.b))return engineeringSouthInterior(r)
  if(r.l.b.ref==='E2'&&eastSection(r.l.b))return engineeringTwoInterior(r)
  if(r.l.b.ref==='E3'&&eastSection(r.l.b))return yield* engineeringThreeInterior(r)
  if(r.l.b.ref==='CIM'&&eastSection(r.l.b))return integratedManufacturing(r)
  if(r.l.b.ref==='FH')return fieldHouse(r)
  if(r.l.b.ref==='CIF')return icefield(r)
  if(r.l.b.ref==='SLC')return slc(r)
  if(r.l.b.ref==='PAC')return pac(r)
  if(healthPlace(r.l.b.ref))return health(r)
  if(r.l.b.ref==='PAS')return psychology(r)
  if(r.l.b.ref==='ML')return languages(r)
  if(r.l.b.ref==='AL')return artsRoom(r)
  if(r.l.b.ref==='LIB')return porter(r)
  if(r.l.b.ref==='RCH')return coutts(r)
  if(r.l.b.ref==='QNC')return quantum(r)
  if(r.l.b.ref==='MC')return mathInterior(r)
  if(dcPlace(r.l.b.ref))return davis(r)
  r.shell()
  academic(r)
}
export function fullStack(l:Layout){
  const ref=l.b.ref
  if((l.b.publicLevels??1)>1)return true
  if(m3Place(l.b)||optometry(l.b)||eastSection(l.b)||ref==='EC5')return true
  return !!westLevels(l.b.id)||slcPublic(ref)||dcPlace(ref)||ref==='MC'||healthPlace(ref)||ref==='QNC'||ref==='AL'||ref==='RCH'||ref==='LIB'||ref==='ML'||ref==='PAS'||environment(l.b)
}
export class Interiors {
  group=new T.Group()
  glass=new T.MeshPhongMaterial({color:0x92afb8,transparent:true,opacity:.206,specular:0xf4efe5,shininess:80,side:T.DoubleSide,depthWrite:false})
  repair?:()=>Room['repair']
  fitted?:()=>boolean
  readonly rendered=new Set<(room:Room)=>void>()
  live=new Map<Layout,Room>()
  active?:Room
  detailRooms=new Set<Layout>()
  private openings=new Set<Layout>()
  private assembling?:{l:Layout,levels:number[],built:Room[],work?:Generator<void,Room>}
  private recentViews=new WeakMap<Room,{until:number,x:number,z:number}>()
  nextScan=0
  blank=new Bounds()
  phys:Physics;gfx:Graphics
  mobile:boolean
  constructor(phys:Physics,gfx:Graphics,mobile=false){this.phys=phys;this.gfx=gfx;this.mobile=mobile}
  // A turn can bring a distant glazed opening back into view immediately.
  // Keep its room available with the exterior, independently of visibility.
  retainOpening(l:Layout,level:number){
    if(!this.live.has(l))this.load(l,level).setVisible(false)
    this.openings.add(l)
    return ()=>this.openings.delete(l)
  }
  private *floor(l:Layout,level:number){
    const r=new Room(l,this.phys.plan,this.gfx,level)
    if(l.b.id===2100280112){r.repair=this.repair?.();r.fitted=!!this.fitted?.()}
    yield* floorPlan(r)
    const builder=r.m
    r.render(this.glass)
    if(r.m!==builder)builder.discardVertices()
    return r
  }
  // Keep the stack off the scene until every floor is ready. A doorway,
  // arrival or other immediate request can finish it synchronously in load.
  private advance(){
    const task=this.assembling
    if(!task)return
    const {l,levels,built}=task
    const work=task.work??=this.floor(l,levels[built.length])
    // The machine shop floor alone has over a thousand partition spans.
    // Yield between batches and keep partial floors out of the scene.
    const result=buildSlice(work,performance.now()+2.5)
    if(!result.done)return
    task.work=undefined
    built.push(result.value)
    if(built.length===levels.length)this.load(l).setVisible(false)
  }
  load(l:Layout,level?:number):Room
  load(l:Layout,level:undefined,background:boolean):Room|undefined
  load(l:Layout,level=entranceLevel(l),background=false) {
    const room=this.live.get(l)
    if(room?.level===level)return room
    // Keep preparation inside the loader. Physics-only worlds supply their
    // own rooms and never need to assemble graphics for an approaching door.
    if(background&&!room){
      if(this.assembling?.l===l)return
      if(!this.assembling){
        const levels=fullStack(l)?[level,...storeys(l).filter(n=>n!==level)]:[level]
        this.assembling={l,levels,built:[]}
        this.advance()
        return this.live.get(l)
      }
    }
    const stacked=room?.layers?.find(q=>q.level===level)
    if(stacked){
      this.live.set(l,stacked)
      return stacked
    }
    if(room)this.unload(room)
    const prepared=this.assembling?.l===l?this.assembling:undefined
    if(prepared){
      this.assembling=undefined
      if(prepared.work)prepared.built.push(buildNow(prepared.work))
    }
    const make=(floor:number)=>{
      const r=prepared?.built.find(q=>q.level===floor)??buildNow(this.floor(l,floor))
      this.group.add(r.group)
      for(const onRender of this.rendered)onRender(r)
      if(r.repair==='alarm'||r.repair==='fire')kitchenFire(r)
      if(r.repair&&['secured','offer','contractor'].includes(r.repair))barricade(r)
      return r
    }
    const r=make(level)
    if(fullStack(l)){
      // These spaces have open galleries and a view down into the atrium.
      // Keep the floors in place as the active map and physics change levels.
      const layers=[r,...storeys(l).filter(n=>n!==level).map(make)]
      for(const q of layers)q.layers=layers
    }
    this.live.set(l,r)
    return r
  }
  unload(r:Room) {
    this.live.delete(r.l)
    this.release(r.layers||[r])
  }
  private release(rooms:Room[]){
    for(const q of rooms){
      if(q.joined)q.joined.joined=undefined
      q.joined=undefined
      q.layers=undefined
      for(const free of q.cleanup.splice(0))free()
      q.release()
      clearGroup(q.group)
    }
  }
  animate(dt:number,p:Walker){
    const r=this.active
    if(!r)return
    for(const q of r.layers||[r])q.activity.tick(dt,p)
    if(!r.l.joints?.length)return
    // Paired leaves on a threshold must keep moving after the person
    // crosses it. Several nearby vestibules can share one room.
    const seen=new Set(r.layers||[r])
    for(const j of r.l.joints){
      if(j.level!==r.level||(j.x-p.x)**2+(j.z-p.z)**2>36)continue
      const q=this.live.get(j.peer)
      if(!q||q.level!==j.to||!q.group.visible||seen.has(q))continue
      seen.add(q)
      q.activity.tick(dt,p)
    }
  }
  enter(room?:Room){
    const last=this.active
    this.phys.passage=undefined
    const peer=room?.l.adjoins,across=room&&adjoiningLevel(room.l.b.ref,room.level)
    if(peer&&room&&across!==undefined&&(room.l.sharedFloor===undefined||room.l.sharedFloor===room.level)&&storeys(peer).includes(across)){
      room.joined=this.load(peer,across)
      room.joined.joined=room
      room.joined.setVisible(true)
    }
    this.active=room
    this.phys.current=room?.l
    this.phys.exits=room?gates(room.l,room.level):[]
    this.phys.furniture=room?.barriers||this.blank
    this.phys.sight=room?.sight
    this.phys.viewCast=room?(x,y,z,u,v,w)=>{
      let t=Math.min(viewCast(room,x,y,z,u,v,w),this.phys.shellCast?.(room.l,x,y,z,u,v,w)??1)
      // At a joint the walker can already be in the next building while
      // the camera is still on the previous stair or landing.
      for(const j of room.l.joints||[]){
        if(j.level!==room.level||(j.x-x)**2+(j.z-z)**2>42.25)continue
        const peer=this.live.get(j.peer)
        if(!peer||peer.level!==j.to||peer===room.joined)continue
        t=Math.min(t,viewCast(peer,x,y,z,u,v,w))
      }
      return t
    }:undefined
    this.phys.ceiling=room?room.y+room.h:Infinity
    this.phys.soffit=room?.soffits?(x,z,feet)=>room.y+room.headroom(...room.toRoom([x,z]),feet-room.y):undefined
    this.phys.elevation=room?room.y-room.l.b.base:0
    this.phys.upper=room&&(!room.ground||room.joined&&!healthPlace(room.l.b.ref))?room.y:undefined
    this.phys.interiorHeight=room?.decks.length?(x,z)=>{
      const [u,v]=room.toRoom([x,z])
      for(const deck of room.decks){
        const y=deck(u,v)
        if(y!==undefined)return room.y+y
      }
    }:undefined
    this.phys.stairs=room?.stairs||[]
    this.phys.walkY=room?.y??0
    if(last?.joined&&!room){
      const peer=last.joined
      if(!peer.ground)this.unload(peer)
      if(!last.ground&&this.live.get(last.l)===last)this.unload(last)
    }
  }
  reset(){
    const last=this.active
    this.enter()
    if(last&&!last.ground&&this.live.get(last.l)===last)this.unload(last)
    this.nextScan=0
  }
  liftAt(p:Walker,only?:NonNullable<Interiors["active"]>["lift"]){
    // The call position is already in the hallway. Don't take the
    // action key away from a reader in the next aisle or side room.
    const room=this.active
    if(!room)return
    let nearest:typeof room.lift,range=1.82
    for(const lift of room.elevators){
      if(only&&only!==lift)continue
      const d=Math.hypot(p.x-lift.x,p.z-lift.z)
      if(d>=range||!this.liftPath(p.x,p.z,p.y,lift.x,lift.z))continue
      nearest=lift;range=d
    }
    return nearest
  }
  private liftPath(x:number,z:number,y:number,u:number,v:number){
    const n=Math.ceil(Math.hypot(u-x,v-z)/.111)
    for(let i=1;i<n;i++){
      if(this.phys.blocked(x+(u-x)*i/n,y+1.127,z+(v-z)*i/n,.062,.184,true))return false
    }
    return true
  }
  onLiftTransfer?:()=>void
  selectedLift?:NonNullable<Interiors["active"]>["lift"]
  liftAvailable(p:Walker){return !!this.liftAt(p)}
  choose(level:number,p:Walker,chase:Chase,otherSide=false){
    const from=this.liftAt(p,this.selectedLift)
    if(!this.active||!from)return
    const side=otherSide?from.peer:from
    if(!side?.stops.includes(level))return
    if(!otherSide&&this.active.level===level)return
    const room=this.load('owner' in side?side.owner:this.active.l,level)
    this.enter(room)
    // Distinct banks can share a display name across floors.
    let dest:typeof room.lift,nearest=Infinity
    for(const lift of room.elevators){
      if(lift.name!==from.name)continue
      const distance=Math.hypot(lift.x-from.x,lift.z-from.z)
      if(distance<nearest){dest=lift;nearest=distance}
    }
    if(!dest)throw Error('Missing return elevator')
    const {x,z,angle}=dest
    const [u,v]=local(x,z,angle,0,1.59)
    const y=this.phys.interiorHeight?.(u,v)??room.y
    const clear=!this.phys.blocked(u,y+.14,v)&&room.inside(...room.toRoom([u,v]),.7)&&this.liftPath(x,z,y,u,v)
    p.teleport(clear?u:x,clear?y:this.phys.interiorHeight?.(x,z)??room.y,clear?v:z,angle+Math.PI)
    chase.place(angle+Math.PI,.186)
    this.onLiftTransfer?.()
    this.nextScan=0
  }
  crossing(p:Walker) {
    const r=this.active,{phys}=this
    const {x,z}=p
    const terrace=phys.plan.terrace
    if(terrace&&x> -73&&x< -56&&z>217&&z<234){
      const [u,v]=deckFrame(terrace).uv(x,z)
      if(v>=fork[0]&&v<=fork[1]){
        const edge=u+terrace.width/2
        if(phys.passage===terrace&&edge<-.001){
          this.enter()
          this.nextScan=0
          return false
        }
        if(!r&&!phys.passage&&edge>=-.001&&edge<.241&&Math.abs(p.y-deckProgress(terrace,x,z).y)<1.68){
          for(const end of terrace.ends)this.load(end.owner,end.level).setVisible(true)
          phys.passage=terrace
        }
      }
    }
    if(!phys.passage&&r){
      for(const path of phys.plan.paths){
        const e=path.ends.find(port=>port.owner===r.l&&port.level===r.level)
        if(!e)continue
        const [u,v]=portalDepth(e,x,z)
        if(Math.abs(u)>e.w*.5||v< -6||v>.34)continue
        const other=path.ends.find(t=>t!==e)!
        const far=this.load(other.owner,other.level)
        far.setVisible(true)
        if(v<0)continue
        phys.passage=path
        phys.stairs=[];phys.furniture=this.blank;phys.sight=undefined;phys.viewCast=undefined;phys.soffit=undefined
        break
      }
    }
    if(!phys.passage)return false
    const path=phys.passage
    const {y}=deckProgress(path,x,z)
    phys.ceiling=path===terrace?Infinity:y+3.01
    for(const e of path.ends){
      const [u,v]=portalDepth(e,x,z)
      if(Math.abs(u)>e.w*.5+.131||v>=0||v<-.63)continue
      this.enter(this.load(e.owner,e.level))
      this.nextScan=0
      return false
    }
    return true
  }
  scan(p:Walker,snap=false){
    const {plan}=this.phys,x=p.x,z=p.z
    if(this.crossing(p))return
    const here=plan.at(x,z)
    const last=this.active
    let next=last&&!last.ground?last.l:here
    if(last?.holdInside?.(...last.toRoom([x,z])))next=last.l
    const joint=last?.l.joints&&enteringJoint(last.l,last.level,x,p.y,z)
    const port=threshold(here||last?.l,x,z)
    if(!here&&port&&last?.level===port.level)next=undefined
    const terrace=villageLanding(x,z)!==undefined
    const entering=!last&&here?.b.ref==='V1'&&terrace
    if(last?.l.b.ref==='V1'&&last.level===2&&!here&&terrace)next=undefined
    if(last?.joined){
      if(here===last.joined.l)next=here
      // Separate source polygons can differ by several millimetres at a joint.
      if(!here&&(last.l.b.ref==='PSE'||last.l.b.ref==='E5')){
        const [u,v]=last.toRoom([x,z])
        if(Math.abs(v-34.775)<.06&&u>-38.83&&u<27.68)next=last.l
      }
    }
    if(joint)this.enter(this.load(joint.peer,joint.to))
    else if(next?.b.visit){
      if(last?.l!==next)this.enter(last?.joined?.l===next?last.joined:this.load(next,port?.level??(entering?2:entranceLevel(next))))
    }else if(this.active)this.enter()
    if(this.active){
      const r=this.active
      this.phys.ceiling=r.y+r.headroom(...r.toRoom([x,z]),p.y-r.y)
    }
    if(this.active?.stairs.length){
      const here=this.phys.flightAt(x,z,p.y)
      if(here){
        const {stair,t}=here
        const floor=stair.level??(t>.5?stair.upper??stair.lower+1:stair.lower)
        if(this.active.level!==floor){
          this.enter(this.load(this.active.l,floor))
          this.phys.walkY=p.y
        }
      }
      const r=this.active,[u,v]=r.toRoom([x,z])
      const hall=r.l.b.ref==='PSE'?v>22.3&&v<34.72&&u<25.1&&u>-33.1:r.l.b.ref==='E5'&&u>-5.5&&u<4.5&&v>39
      this.phys.ceiling=hall?r.y+12:r.y+r.headroom(u,v,p.y-r.y)
    }
    if(!snap&&p.elapsed<this.nextScan)this.advance()
    else{
      this.nextScan=p.elapsed+.13
      const start=performance.now()
      const nearby=new Set((plan.sceneBlocks??plan.blocks).around(x,z,this.mobile?96:116))
      const ranges=new Map<Layout,number>()
      const glazed=(l:Layout)=>!!(l.b.ref==='PI'||clinicPublic(l.b)||galleryPublic(l.b)||l.b.shop||!!westLevels(l.b.id)||dcPlace(l.b.ref)||healthPlace(l.b.ref)||l.b.ref==='QNC'||l.b.ref==='AL'||l.b.ref==='RCH'||l.b.ref==='LIB'||l.b.ref==='ML'||m3Place(l.b)||l.b.ref==='PAS'||environment(l.b))
      const reach=(l:Layout)=>glazed(l)?(this.mobile?60:74):(this.mobile?32:42)
      // A single run along a shopfront can reveal several complete kitchens.
      // Reserve extra distance only on the local street. A shop seen
      // through distant glass uses the bounded turn-back cache below.
      const reserve=(l:Layout)=>!snap&&l.b.shop&&nearby.has(l)?(this.mobile?24:40):13
      const range=(l:Layout)=>{
        const cached=ranges.get(l)
        if(cached!==undefined)return cached
        const d=Math.min(...l.doors.map(d=>Math.hypot(x-d.x,z-d.z)),...l.outlets?.map(d=>Math.hypot(x-d.x,z-d.z))||[])
        ranges.set(l,d)
        return d
      }
      if(this.assembling){
        const {l,built}=this.assembling
        if(!nearby.has(l)||range(l)>=reach(l)){
          this.assembling=undefined
          this.release(built)
        }
      }
      const joins=this.active?.l.joints?.filter(j=>j.level===this.active?.level&&Math.hypot(j.x-x,j.z-z)<10.5)
      if(joins)for(const j of joins)if(j.peer!==this.active?.l)this.load(j.peer,j.to)
      const adjacent=(l:Layout,r:Room)=>joins?.some(j=>j.peer===l&&j.to===r.level)||plan.paths.some(path=>{
        const from=path.ends.find(e=>e.owner===this.active?.l&&e.level===this.active?.level)
        return from&&Math.hypot(from.x-x,from.z-z)<9&&path.ends.some(e=>e.owner===l&&e.level===r.level)
      })
      // A turn in the plaza can hide fourteen window views, including the
      // opening into Pearl Sullivan. Allow one turn to look back before
      // rebuilding a distant room. Visibility and entrance ranges stay put.
      const outside=!snap&&!this.active&&!this.phys.passage
      if(!outside)this.recentViews=new WeakMap()
      let retained=0
      for(const [l,r] of this.live){
        if(this.openings.has(l))continue
        if(this.detailRooms.has(l)){
          const throughGlass=l.b.shop&&r.ground&&!r.layers||l.b.ref==='PSE'&&r.level===1
          if(outside&&throughGlass&&!r.joined)this.recentViews.set(r,{until:p.elapsed+3.25,x,z})
          continue
        }
        if(r===this.active||r===this.active?.joined||adjacent(l,r))continue
        const d=range(l),far=d>reach(l)+reserve(l)
        if((!r.ground&&!r.layers)||!nearby.has(l)||far){
          const view=this.recentViews.get(r)
          // The Quad overlooks Pearl Sullivan's atrium hundreds of metres
          // from its nearest door. Its surveyed opening can still bring the
          // same floor back into view on the next turn.
          if(far&&view&&!r.joined&&retained<14&&(d<137||l.b.ref==='PSE'&&r.level===1)&&
            p.elapsed<view.until&&(view.x-x)**2+(view.z-z)**2<16){
            retained++
            continue
          }
          this.unload(r)
        }
      }
      // Retain previously visited rooms on a short turn. Building the
      // whole retention band on arrival would also publish distant lamps.
      const queue=Array.from(nearby).filter(l=>l.b.visit&&!this.live.has(l)).map(l=>({l,d:range(l)})).filter(({l,d})=>d<reach(l))
      queue.sort((a,b)=>a.d-b.d)
      for(const {l,d} of queue){
        if(!snap&&d>6&&performance.now()-start>(this.mobile?2.4:3.6))break
        // The last three metres before visibility give us several frames
        // to assemble an atrium or furnish a shop without hiding details.
        this.load(l,undefined,!snap&&d>=reach(l)-3)
      }
      for(const [l,r] of this.live){
        r.setVisible(this.detailRooms.has(l)||adjacent(l,r)||r===this.active||r===this.active?.joined||!this.active&&range(l)<reach(l)-3)
      }
    }
    if(this.active)this.active.setVisible(true)
  }
  title(p:Walker,describe?:(name:string,level:number)=>void) {
    if(this.phys.passage)return this.phys.passage.line.name
    const room=this.active
    if(!room)return
    const b=room.l.b
    const zone=room.at(p.x,p.z)
    const name=localLabel(this.phys.plan,b)?.short??b.name??'Waterloo'
    if(!zone&&!b.shop&&!room.ground)describe?.(name,room.level)
    return (zone&&roomCaption(b,zone))||b.shop||name+(room.ground?'':' · '+(room.level>0?'Floor '+room.level:'Lower level'))
  }
}
