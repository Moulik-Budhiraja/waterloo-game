import {rigidContents,roomShell} from './things/level-of-detail/occlusion.ts'
import {support} from './things/restaurant-seating/groups.ts'
import {callButtons} from './things/reach-and-press/surfaces.ts'
import {buildings} from './things/night-light-rendering/anchors.ts'
import {threshold,record as recordSign,separate as separateSigns} from './things/room-plates/inventory.ts'
import {clinicPublic,clinicInside,clinicCeiling} from './eye-clinic-plan.ts'
import {optometry,optWalkPlate,optSection} from './optometry-plan.ts'
import {environment,envWalkPlate,envSection} from './environment-plan.ts'
import {pasPlate} from './psychology-plan.ts'
import {mlPlate} from './languages-plan.ts'
import {bookcase} from './field-guides.ts'
import {bay,doors as bayDoors,hallSpans,isHall} from './south-campus-hall.ts'
import type {CameraMesh} from './camera-mesh.ts'
import {engOrigin,engYaw,engOutline,engineeringMapped} from './eng-plan.ts'
import {sixMapped,sixFloor,sixRise} from './eng-six-plan.ts'
import {eastSection,eastLevel,eastOutline} from './eng-east-plan.ts'
import {Activity,type Product,type ActionPoint} from './actions.ts'
import {gates} from './links.ts'
import * as T from 'three'
import {Bounds,type Flight} from './physics.ts'
import {Batch,GLASS,LIGHT,WOOD,BOARD,STONE,TILE,PANEL,PLASTER,STEEL,CARPET,UPHOLSTERY,SLATS,span,tint,type Color} from './mesh.ts'
import {local,inRing,bounds,boxRing,clamp,distSq,segments,random,type Pt,type Ring,type Rect} from './geo.ts'
import {footprint,insideDistance,edgeFrame,strips,type Edge,type Layout,type Plan} from './layout.ts'
import {piUpper,piRing} from './perimeter-plan.ts'
import {storyHeight,stopHeight,storeys,entranceLevel} from './levels.ts'
export {storeys,entranceLevel} from './levels.ts'
import type {Graphics} from './graphics.ts'
import {Furnishings,pi,half,ink,ivory,oak,mahogany,silver,amber,teal,red} from './furniture.ts'

export type Elevator={
  name:string,x:number,z:number,angle:number,stops:number[],home:number
  // A through-car can open on the other side at a different set of levels.
  peer?:{owner:Layout,stops:number[]}
}
export function liftCallAvailable(room:Room,lift:Elevator,index:number,count:number){
  if(count===1)return true
  const up=index%2===1
  if(lift.stops.some(n=>up?n>room.level:n<room.level))return true
  // The other side of a through-car can use staggered floor numbers.
  const peer=lift.peer
  return !!peer&&peer.stops.some(n=>{
    const y=stopHeight(peer.owner,n)+peer.owner.b.base+.025
    return up?y>room.y:y<room.y
  })
}
export type Linework=[number,number,number,number,number]
export type Zone={name:string,p:Pt,w:number,d:number,a:number}
type Furnished={p:Pt,a:number,w:number,d:number}
type Decor={pickup?:boolean,biryaniTill?:boolean,type:string,p:Pt,a:number,base:number}
const inset=.055
const onFloor=(p:Pt,a:Pt,yaw:number)=>local(0,0,-yaw,p[0]-a[0],p[1]-a[1])
// The centre and eight perimeter samples can all lie inside a room even when
// a narrow recess or column cuts through a proposed bank of furniture.
function cutsFootprint(ring:Ring,p:Pt,yaw:number,f:number,t:number){
  if(!ring.length)return false
  let [x,z]=onFloor(ring[ring.length-1],p,yaw)
  for(const end of ring){
    const [u,v]=onFloor(end,p,yaw)
    if(Math.min(x,u)<f&&Math.max(x,u)>-f&&Math.min(z,v)<t&&Math.max(z,v)>-t&&
      Math.abs(x*v-z*u)<=f*Math.abs(v-z)+t*Math.abs(u-x))return true
    x=u;z=v
  }
  return false
}
import {Envelope,type Drawn} from './things/audio-system/panes.ts'
export class Room {
  l:Layout;gfx:Graphics;plan:Plan
  repair?:import('./repairs.ts').Phase|'alarm'
  fitted=false
  panes:Drawn[]=[]
  m:Batch
  glass:Batch=new Envelope(this.panes,true)
  items=new Furnishings()
  group=new T.Group()
  cleanup:(()=>void)[]=[]
  release=()=>{}
  ready:Promise<void>=Promise.resolve()
  barriers=new Bounds()
  sight=new Bounds()
  level:number
  y:number;h:number
  headroom=(x:number,z:number,feet=0)=>this.h
  // Set where a lowered ceiling changes within one floor. The camera then
  // reads the height over each point of its arm, not just over the player.
  soffits=false
  holdInside?:(x:number,z:number)=>boolean
  decks:((u:number,v:number)=>number|undefined)[]=[]
  origin:Pt
  yaw:number
  outer:Ring
  // Detached plates on the same storey can have separate stairs.
  annexes?:Ring[]
  bounds:Rect
  holes:Ring[]
  marks:Linework[]=[]
  zones:Zone[]=[]
  entrances:Pt[]=[]
  reserved:Furnished[]=[]
  corridors:Pt[]=[]
  lift?:Elevator
  elevators:Elevator[]=[]
  body?:T.BufferGeometry
  glazing?:T.BufferGeometry
  glassLens?:CameraMesh
  lens?:CameraMesh
  floorVoids:Ring[]=[]
  layers?:Room[]
  setVisible(value:boolean){
    if(this.layers)for(const r of this.layers){
      // Only the library stairs expose the lower stack room. Its shelves
      // need not cast or draw through an entire upper floor of DC.
      const hidden=this.l.b.ref==='DC'&&Math.min(this.level,r.level)===0&&Math.max(this.level,r.level)>1
      const distant=this.l.b.ref==='LIB'&&Math.abs(r.level-this.level)>1||this.l.b.ref==='QNC'&&r.level===0&&this.level>2||this.l.b.ref==='MC'&&Math.abs(r.level-this.level)>1&&!(this.ground&&r.level===3)
      r.group.visible=value&&!hidden&&!distant
    }
    else this.group.visible=value
  }
  rnd:()=>number
  ground:boolean
  activity=new Activity()
  // Surface registration also lets the survey check the view from actual seats.
  screens:{x:number,z:number,y:number,a:number,w:number,h:number,owner?:string}[]=[]
  chairOwners=new WeakMap<T.Matrix4,string>()
  counter(label:Parameters<Activity['serve']>[3],x:number,z:number,product:Product|'refill',y=0){
    const p=this.world(x,z)
    return this.activity.serve(p[0],this.y+y,p[1],label,product)
  }
  private rowSeats?:{x:number,z:number,a:number,y:number,visitor?:string}[]
  // A bank of fixed chairs is entered at the aisle. Keep groups of
  // students together, leaving empty seats connected to a row end.
  row(draw:()=>void,aisle?:Pt,{bend=false,radius}:{bend?:boolean,radius?:number}={}){
    if(this.rowSeats)throw Error('Nested seating rows')
    const all:NonNullable<Room['rowSeats']>=[]
    this.rowSeats=all
    try{draw()}finally{this.rowSeats=undefined}
    // Plotter strokes may run in either direction, and often alternate
    // between desks when rows are imported from a furniture layer.
    if(all.length>1){
      const c=Math.cos(all[0].a),s=Math.sin(all[0].a)
      all.sort((a,b)=>(b.x-a.x)*c-(b.z-a.z)*s)
    }
    let start=0
    while(start<all.length){
      let end=start+1
      for(;end<all.length;end++){
        const u=all[end-1],v=all[end]
        const d=Math.hypot(u.x-v.x,u.z-v.z)
        // At a mitred desk the gap follows the bisector of the two
        // facing directions. Measuring against just the first seat can
        // cut off the wing depending on which end was plotted first.
        const turn=Math.atan2(Math.sin(v.a-u.a),Math.cos(v.a-u.a))
        const corner=bend&&Math.abs(turn)>.12
        const a=corner?u.a+turn*.5:u.a
        const front=(v.x-u.x)*Math.sin(a)+(v.z-u.z)*Math.cos(a)
        if(d>(corner?1.211:1.119)||d<.358||Math.abs(front)>.295||Math.abs(u.y-v.y)>.057||Math.cos(turn)<.864)break
      }
      const row=all.slice(start,end),visitors=row.filter(t=>t.visitor)
      const gap=row.length-visitors.length
      let first=visitors.length?Math.round(gap*.5):0
      // Use the original seat as the group's centre where possible.
      if(visitors.length)first=clamp(row.indexOf(visitors[0]),gap>=2?1:0,gap>=2?gap-1:gap)
      if(aisle){
        const dist=(v:typeof row[number])=>Math.hypot(v.x-aisle[0],v.z-aisle[1])
        first=dist(row[0])<dist(row[row.length-1])?gap:0
      }
      let previous:ActionPoint|undefined
      for(const [j,{x,z,y,a}] of row.entries()){
        const who=visitors[j-first]?.visitor
        if(who){
          this.patron(who,x,z,a,y)
          previous=undefined
        }else{
          const seat=this.seat(x,z,a,y)!
          if(radius!==undefined)seat.radius=radius
          if(previous){
            const side=(seat.x-previous.x)*Math.cos(seat.seat!)-(seat.z-previous.z)*Math.sin(seat.seat!)
            if(side>0){previous.left=seat;seat.right=previous}
            else {previous.right=seat;seat.left=previous}
          }
          previous=seat
        }
      }
      start=end
    }
  }
  seat(x:number,z:number,a=0,y=0){
    if(this.rowSeats){this.rowSeats.push({x,z,a,y});return}
    const p=this.world(x,z)
    const point=this.activity.seat(p[0],this.y+y,p[1],a+this.yaw)
    support(this,{point})
    return point
  }
  patrons:Decor[]=[]
  stairs:Flight[]=[]
  joined?:Room
  constructor(l:Layout,plan:Plan,gfx:Graphics,floor=entranceLevel(l)) {
    this.l=l;this.plan=plan;this.gfx=gfx;this.level=floor
    const b=l.b,ref=b.ref
    this.m=new Envelope(this.panes,false,true)
    this.ground=floor===entranceLevel(l)
    this.origin=l.origin
    this.y=stopHeight(l,floor)+b.base+.025
    this.yaw=l.yaw+(l.yaw<-2&&!b.shop?pi:0)
    this.h=this.ground?storyHeight(b)-.08:clamp(stopHeight(l,floor+1)-stopHeight(l,floor)-.155,2.85,4.13)
    if(ref==='LIB'&&floor===3)this.h=3.52
    if(ref==='LIB'&&floor>5)this.h=3.78
    if(this.ground&&['CIF','FH','PAC'].includes(ref||''))this.h=b.h-.39
    if(this.ground&&ref==='SLC')this.h=9.98
    if(this.ground&&ref==='EIT')this.h=6.74
    if(this.ground&&ref==='DC')this.h=7.86
    if(ref==='PSE'||ref==='E5'){
      const axis=ref==='PSE'?l:l.adjoins
      if(engineeringMapped(l)){this.origin=engOrigin;this.yaw=engYaw}
      else if(axis){this.origin=axis.origin;this.yaw=axis.yaw}
      this.h=floor===7?(engineeringMapped(l)?3.434:6.71):floor===1?4.205:4.155
    }
    this.rnd=random(l.b.id*15+floor)
    this.outer=(ref==='MC'&&floor>=5?b.survey!:b.p).map(p=>this.toRoom(p))
    this.holes=(l.b.holes||[]).map(r=>r.map(p=>this.toRoom(p)))
    if(sixMapped(l)){
      this.h=sixRise-.259
      if(floor>1)this.outer=sixFloor.slice()
    }
    const wing=eastSection(b)
    if(wing){
      this.h=eastLevel(wing,floor+1)-eastLevel(wing,floor)-.205
      this.outer=eastOutline(wing,floor,b).slice()
    }
    if(engineeringMapped(l))this.outer=engOutline(ref==='PSE',floor).slice()
    else if(ref==='E5'&&floor>=3) {
      const cut=this.outer[4][0]
      this.outer[2]=[cut-.034,this.outer[2][1]]
      this.outer[3]=[cut-.04,this.outer[4][1]]
    }
    if(ref==='ML')this.outer=mlPlate(floor)
    if(ref==='PAS')this.outer=pasPlate(floor)
    if(ref==='PI'&&floor===2){this.outer=piRing(piUpper).reverse();this.holes=[]}
    if(optometry(b)){
      this.outer=optWalkPlate(floor)
      this.h=optSection[floor]-optSection[floor-1]-.201
    }
    if(environment(b)){
      this.outer=envWalkPlate(b.ref,floor)
      this.h=envSection[b.ref][floor]-envSection[b.ref][floor-1]-.201
      this.holes=[]
    }
    if(ref==='LIB'&&floor>3){this.outer=boxRing(0,0,32.51,33.02,0).reverse();this.holes=[]}
    if(ref==='DC'&&floor===0){this.outer=boxRing(22.14,.23,66.2,65.65,0).reverse();this.holes=[]}
    if(clinicPublic(b)){this.outer=clinicInside.slice();this.h=clinicCeiling}
    this.bounds=bounds(this.outer)
    // Keep the lens clear of solid joinery and partitions, including the parts
    // above walking height. Player clearance still uses the simpler barriers.
    if(b.shop)this.m.onSolid=([x,y,z],w,h,d,a)=>{
      if(y-h*.5>Math.min(4,this.h-.135))return
      this.sight.box(...this.world(x,z),w,d,a+this.yaw,this.y+y-h*.5,h,true,this.l)
    }
    for(const d of this.ground?l.doors:gates(l,this.level)){
      const p=this.toRoom([d.x,d.z])
      const a=d.yaw-this.yaw
      this.entrances.push(p)
      for(let v=.1;v<3.9;v+=.72)this.corridors.push(local(...p,a,0,-v))
    }
  }
  toRoom(p:Pt){return onFloor(p,this.origin,this.yaw)}
  world(x:number,z:number){return local(...this.origin,this.yaw,x,z)}
  inside(x:number,z:number,pad=0){
    const boundary=inRing(x,z,this.outer)?this.outer:this.annexes?.find(p=>inRing(x,z,p))
    if(!boundary||this.holes.some(h=>inRing(x,z,h)))return false
    if(!pad)return true
    return insideDistance(x,z,boundary)>pad&&!this.holes.some(h=>insideDistance(x,z,h)<pad)
  }
  fits(x:number,z:number,w:number,d:number,a=0,pad=.15,strict=true){
    if(!this.inside(x,z))return false
    const f=w/2+pad,t=d/2+pad
    for(const [u,v] of [[-f,-t],[-f,t],[f,-t],[f,t],[0,t],[0,-t],[f,0],[-f,0]])if(!this.inside(...local(x,z,a,u,v)))return false
    if(strict){
      if((!this.annexes?.length&&cutsFootprint(this.outer,[x,z],a,f,t))||
          this.holes.some(h=>cutsFootprint(h,[x,z],a,f,t)))return false
      for(const p of this.corridors){
        const [u,v]=onFloor(p,[x,z],a)
        if(Math.abs(u)<f+1.14&&Math.abs(v)<t+1.14)return false
      }
      for(const box of this.reserved) {
        const [u,v]=onFloor(box.p,[x,z],a)
        const c=Math.abs(Math.cos(a-box.a)),s=Math.abs(Math.sin(a-box.a))
        if(Math.abs(u)<f+.5*(c*box.w+s*box.d)&&Math.abs(v)<t+.5*(s*box.w+c*box.d))return false
      }
    }
    return true
  }
  reserve(x:number,z:number,w:number,d:number,a=0){this.reserved.push({p:[x,z],a,w,d})}
  zone(name:string,x:number,z:number,w:number,d:number,a=0){this.zones.push({name,p:[x,z],w,d,a})}
  at(x:number,z:number){
    const p=this.toRoom([x,z])
    return this.zones.find(q=>{
      const [u,v]=onFloor(p,q.p,q.a)
      return Math.abs(u)<q.w/2&&Math.abs(v)<q.d/2
    })?.name
  }
  render(glass:T.Material){
    const {m,group}=this
    buildings.set(group,this.l.b.id)
    group.position.set(this.origin[0],this.y,this.origin[1]);group.rotation.y=this.yaw
    const light=this.gfx.lights.acquire(this)
    const material=this.gfx.material(undefined,light)
    this.gfx.surfaceStage?.interior(material,'room/'+this.l.b.id+'/'+this.level)
    this.ready=light.ready
    this.release=()=>{material.dispose();light.release()}
    separateSigns(this,material)
    if(m.indices.length){
      const mesh=m.mesh(material,true)
      roomShell(mesh)
      this.body=mesh.geometry;group.add(mesh)
    }
    if(this.glass.indices.length){
      const windows=this.glass.mesh(glass,false)
      rigidContents(windows)
      this.glazing=windows.geometry;group.add(windows)
    }
    this.items.populate(group,material)
    this.m=new Batch();this.glass=new Batch();this.items=new Furnishings()
    return group
  }
  wall(a:Pt,b:Pt,r=.08,height=this.h,camera=true,name?:string) {
    const c=this.world(...a),d=this.world(...b)
    this.barriers.line(c,d,r,this.y-.3,this.y+height,camera,this.l,undefined,undefined,name)
    this.marks.push([...c,...d,height])
  }
  block(x:number,z:number,w:number,d:number,a=0,h=1.06,camera=h>1.17){
    const p=this.world(x,z)
    this.barriers.box(...p,w,d,a+this.yaw,this.y-.21,h+.21,camera,this.l)
    if(h>1.46||w>1.14){
      const s=w>d?w:d
      const angle=w>d?this.yaw+a:this.yaw+a+half
      this.marks.push([...local(...p,angle,-s/2,0),...local(...p,angle,s/2,0),Math.min(h,2.27)])
    }
  }
  prop(name:string,x:number,z:number,a=0,y=0,s=1,owner?:string,auto=true){
    const matrix=this.items.add(name,x,y,z,a,s)
    if(owner)this.chairOwners.set(matrix,owner)
    if(name.startsWith('chair-')||name==='al-seat'||name==='al-tablet'||name==='auditorium'||name==='swivel'||name.startsWith('dc-swivel')||name.startsWith('pas-')||name==='m3-chair'){
      const left=this.world(...local(x,z,a,-.207*s,-.199*s)),right=this.world(...local(x,z,a,.207*s,-.199*s))
      this.sight.line(left,right,.038,this.y+y+.336*s,this.y+y+.988*s,true,this.l)
    }
    if(!auto||y>.01||s!==1)return
    const chance=random(this.l.b.id*73+Math.floor(223.84*x+109.7*z)+this.level*31)()
    if(name==='workstation'||name==='carrel'||name==='hood'){
      const seat=local(x,z,a,0,name==='carrel'?.575:.64)
      if(chance<.26)this.patron('study',...seat,a+pi)
      else this.seat(...seat,a+pi)
    }else if(name.startsWith('sofa-')||name.startsWith('seat-')){
      if(chance<.33)this.patron('seated',...local(x,z,a,name.startsWith('sofa-')?chance<.16?.295:-.295:0,.151),a)
      else this.seat(...local(x,z,a,0,.118),a)
    }else if(name.startsWith('chair-')&&name!=='chair-grey'){
      if(chance<(this.l.b.shop?.146:.111))this.patron(this.l.b.shop?'dining':'study',x,z,a)
      else this.seat(x,z,a)
    }
  }
  patron(type:string,x:number,z:number,a:number,y=0){
    if(this.rowSeats&&(type==='seated'||type==='study')){
      this.rowSeats.push({x,z,a,y,visitor:type})
      return
    }
    const p=this.world(x,z)
    this.patrons.push({type,p,a:this.yaw+a,base:this.y+y})
    support(this,{x:p[0],y:this.y+y,z:p[1],angle:this.yaw+a})
  }
  plate(name:string,x:number,y:number,z:number,a=0,bg=ink,fg=ivory){
    const sign=recordSign(this,'plate',name,x,y,z,a,bg,fg)
    const w=Math.min(.325,.114+name.length*.017),h=.122
    this.m.frame(x,y,z,a,()=>{
      this.m.box(0,0,.007,w,h,.014,0x45484a)
      this.m.box(0,0,.016,w-.008,h-.008,.005,bg)
      this.gfx.poster.sign(this.m,name,0,0,.019,w-.028,.069,0,bg,fg,'plain','')
    })
    sign.end=this.m.indices.length
  }
  label(name:string,x:number,y:number,z:number,w:number,h:number,a=0,bg=ink,fg=ivory,type='plain',sub='') {
    const sign=recordSign(this,'label',name,x,y,z,a,bg,fg,w)
    if(type==='plain'&&w>.41&&/^(?:[A-Z][A-Z0-9]{0,5} )?\d{3,5}[A-Z]?$/i.test(name)){
      this.plate(name,x,y,z,a,bg,fg)
      return
    }
    this.gfx.poster.sign(this.m,name,x,y,z,w,h,a,bg,fg,type,sub)
    sign.end=this.m.indices.length
  }
  plant(x:number,z:number,tall=true,s=1){
    this.prop(tall?'green':'pot',x,z,this.rnd()*pi,0,s)
    this.barriers.circle(...this.world(x,z),.255*s,this.y-.1,.69,false)
  }
  lamp(x:number,z:number,color=0xffebbd,r=.34,y=this.h-.96) {
    const b=this.m
    b.post(x,y,z,this.h-y,.014,ink,6)
    b.post(x,y-.14,z,.249,r,0x323432,14,r)
    b.post(x,y-.15,z,.232,r+.006,color,14,r+.006,LIGHT)
    b.post(x,y+.07,z,.04,r+.012,ink,14)
  }
  column(x:number,z:number,color=0xb3aca2,w=.33,round=false){
    const {m,h}=this
    if(round){
      m.post(x,0,z,h,w,color,16,w,STONE)
      m.post(x,0,z,.25,w+.035,ink,16)
      m.post(x,h-.13,z,.13,w+.08,silver,16,w+.09,STEEL)
    }else{
      m.box(x,h/2,z,w,h,w,color,STONE)
      m.box(x,.09,z,w+.042,.18,w+.042,ink)
      m.box(x,h-.16,z,w+.31,.32,w+.31,color,STONE)
    }
    this.barriers.circle(...this.world(x,z),w*(round?.96:.57),this.y-.1,h+.12)
  }
  carpet(x:number,z:number,w:number,d:number,c=0x4f5961,a=0,kind=CARPET,y=.013){
    const contained=this.floorVoids.filter(r=>r.every(([X,Z])=>{
      const [u,v]=local(0,0,-a,X-x,Z-z)
      return Math.abs(u)<w/2&&Math.abs(v)<d/2
    }))
    if(contained.length)this.m.slab(boxRing(x,z,w,d,a),y,c,kind,contained,false,a)
    else this.m.horizontal(x,y,z,w,d,c,kind,a)
  }
  shelf(x:number,z:number,count:number,a=0,type='stack',sides?:number[]){
    for(let i=0;i<count;i++)this.prop(type,...local(x,z,a,(i-(count-1)*.5)*1.2,0),a)
    this.block(x,z,1.2*count,.603,a,type==='lowStack'?1.04:2.26)
    if(type==='stack'&&(this.l.b.ref==='DC'||this.l.b.ref==='MC'))bookcase(this,x,z,a,1.2*count,.603,sides)
  }
  pod(x:number,z:number,a=0){
    this.prop('deskPod',x,z,a)
    this.block(x,z,2.26,1.86,a,.97,false)
  }
  bench(name:string,x:number,z:number,a=0){
    this.prop(name,x,z,a)
    const dims=name==='carrel'?[1.03,1.17,1.29]:name==='workstation'?[1.31,1.25,1.26]:name.startsWith('vend')||name==='drinks'?[1.09,.82,1.93]:name.startsWith('seat')?[.92,.85,.89]:[1.63,.86,.97]
    this.block(x,z,dims[0],dims[1],a,dims[2],dims[2]>1.5)
  }
  divider(x:number,z:number,w:number,a=0,c=ivory,door=NaN,window=false,height=this.h,caption=''){
    const m=this.m,th=.14,wide=1.55
    if(w<=.05)return
    const strips=Number.isNaN(door)?[[-w/2,w/2]]:[[-w/2,door-wide/2],[door+wide/2,w/2]]
    m.frame(x,0,z,a,()=>{
      for(const [left,right] of strips){
        const d=right-left,u=(left+right)/2
        if(d<.014)continue
        if(window&&d>.77){
          m.box(u,.36,0,d,.72,th,c,PLASTER)
          m.box(u,(height+2.54)/2,0,d,height-2.54,th,c,PLASTER)
          for(const y of [.708,2.533])m.box(u,y,0,d,.076,.19,ink)
          const n=Math.max(1,Math.round(d/1.58))
          for(let j=0;j<=n;j++)m.box(left+j*d/n,1.616,0,.045,1.84,.097,ink)
          this.glass.face(...m.world(u,1.62,0),d,1.81,0xbfd4db,0,a)
          m.box(u,1.21,0,d,.086,.031,silver)
        }else m.box(u,height/2,0,d,height,th,c,PLASTER)
        m.box(u,.065,0,d,.13,.176,0x4b4744)
        m.box(u,height-.093,0,d,.171,.163,tint(c,.71))
        this.wall(local(x,z,a,left,0),local(x,z,a,right,0),.074,height)
      }
      if(!Number.isNaN(door)){
        m.box(door,(height+2.39)/2,0,wide,height-2.39,.145,c,PLASTER)
        m.box(door,2.396,0,wide+.09,.109,.164,ink)
        for(const j of [-1,1])m.box(door+j*wide/2,1.18,0,.065,2.36,.191,ink)
        threshold(this,'divider',door,0,0,0,wide,caption)
        if(caption){
          recordSign(this,'divider',caption,door,0,0,0)
          const side=door<=0?1:-1
          if(!window&&w/2+Math.abs(door)>1.24)this.plate(caption,door+side*1.013,1.513,.07)
          else this.plate(caption,door,2.525,.073)
        }
      }
    })
  }
  // A lift at a stable point on each floor keeps the exit legible on return.
  elevator(x:number,z:number,a=0,twin=false,stops=storeys(this.l),name="",approach=1.41,offset=0,
    panel:{x?:number,depth?:number}={}){
    const {m,h}=this,n=twin?2:1,w=twin?5.6:2.72
    const p=local(x,z,a,offset,approach)
    const world=this.world(...p)
    const elevator={name,x:world[0],z:world[1],angle:a+this.yaw,stops,home:entranceLevel(this.l)}
    this.elevators.push(elevator)
    this.lift??=elevator
    this.block(...local(x,z,a,0,-1.1),w,2.23,a,h)
    this.reserve(...local(x,z,a,0,.75),w+.6,6.27,a)
    m.frame(x,0,z,a,()=>{
      m.box(0,h/2,-1.12,w,h,2.23,0xb7a68c,STONE)
      for(let i=0;i<n;i++){
        const u=(i-.5*(n-1))*w/n+offset
        // Both cars share one approach. Fit the panels on the inner jambs,
        // ahead of the steel trim or the surrounding hall partition.
        const factor=offset?.673:1,depth=panel.depth??.17
        const button=u+(panel.x??(i||offset>0?-1:1)*1.043*factor)
        m.box(u,1.18,.025,1.783*factor,2.36,.137,ink)
        for(const dir of [-1,1]){
          m.box(u+dir*.393*factor,1.15,.103,.776*factor,2.298,.039,0xa4a9ac,STEEL)
          m.box(u+dir*.825*factor,1.189,.106,.081,2.378,.115,0x63666b,STEEL)
        }
        m.box(u,2.366,.088,1.748*factor,.096,.154,silver,STEEL)
        // The stone face is at -.005. Run the back into it so the sign is fixed.
        m.box(u,2.585,.0545,.53,.224,.139,ink)
        this.label(this.l.b.ref==='STC'&&this.level<1?this.level<0?'B':'MB':String(this.level).padStart(2,'0'),u,2.58,.136,.311,.209,0,0x091711,0xffbb52)
        callButtons(this,elevator,x,z,a,button,depth,[1.089,1.186],.062,.06)
        m.box(button,1.141,depth/2-.006,.163,.46,depth,ink)
        m.face(button,1.186,depth,.062,.06,0xedbc41,LIGHT)
        m.face(button,1.089,depth,.062,.06,ivory,LIGHT)
      }
      m.box(0,2.926,.14,w,.39,.33,ink)
      this.label('ELEVATORS',0,2.936,.315,2.164,.342,0,ink,0xffdf78)
    })
  }
  entranceEdge(e:Edge){
    const [x,z]=this.world(...e.a)
    for(const w of this.l.edges){
      if(Math.hypot(w.a[0]-x,w.a[1]-z)>.02)continue
      if(this.ground&&w.door)return w
      if(w.upperLink?.level===this.level)return {...w,door:w.upperLink,link:w.upperLink}
      if(w.common&&this.l.sharedFloor===this.level)return w
      if(w.link?.level===this.level)return {...w,door:w.link}
    }
    return undefined
  }
  shell(){
    const {l,m,h,ground,outer,yaw}=this,ref=l.b.ref
    const shop=!!l.b.shop,library=ref==='LIB',lab=ref==='DC'
    const warehouse=['PAC','CIF','FH'].includes(ref||'')
    const tiled=ground&&!shop&&!library&&!lab
    const floor=warehouse?BOARD:tiled||shop?TILE:CARPET
    const color=warehouse?0xd69e59:shop?[0xa18d7b,0x9a9893,0xb09d86,0x7c7873][l.b.id%4]:tiled?0xccbda8:library?0x6f635a:lab?0x625b5a:0x687780
    m.slab(outer,0,color,floor,this.holes)
    m.slab(outer,h,shop?0x797572:0xc8c6bb,shop?SLATS:PANEL,this.holes,true)
    for(const e of edgeFrame(outer)){
      const withDoor=this.entranceEdge(e)
      const w=e.length,door=withDoor?.door
      const openShop=shop&&door
      if(!ground)for(const [u,v] of strips(withDoor||e))this.wall(local(...e.a,e.yaw,u,0),local(...e.a,e.yaw,v,0),.145,h+.12)
      m.frame(e.x,0,e.z,e.yaw,()=>{
        if(openShop){
          m.box(0,h-.302,0,w,.624,.2,0x463b35,WOOD)
          return
        }
        const glazed=library||lab||['SLC','PSE','E5','E6','QNC','STC','EV3','HH','HLTH','M3'].includes(ref||'')
        const y=glazed?Math.min(1.963,h/2):1.805
        const wh=glazed?Math.min(2.94,h-.91):Math.min(1.61,h-1.1)
        const spans=ground&&isHall(l.b)?hallSpans(this.world(...e.a),this.world(...e.b)):undefined
        if(spans&&!spans[0][0]&&spans[0][1]===bay.w)m.frame(bay.door-w/2,0,-.06,pi,()=>bayDoors(m,1.42,2.14,.6))
        for(const [u,v] of spans??strips(withDoor||e)){
          const right=v-w/2,left=u-w/2,d=right-left,at=(left+right)/2
          const plaster=shop?0xd3bca1:library?0xe3ded4:0xdbd9d2
          if(d<.01)continue
          const solid=shop||d<1.52||!!spans&&v===bay.w||this.level<1||withDoor?.party
          if(solid){
            m.face(at,h/2,-.025,d,h,plaster,PLASTER,pi,undefined,.58,.86)
          }else{
            m.face(at,(y-wh/2)*.5,-.035,d,y-wh/2,plaster,PLASTER,pi)
            const top=y+wh/2
            m.face(at,top+(h-top)/2,-.035,d,h-top,plaster,PLASTER,pi)
            const count=Math.max(1,Math.round(d/(glazed?4.53:4.2))),step=d/count,ww=step*(glazed?.917:.61)
            for(let i=0;i<count;i++){
              const mid=left+(i+.5)*step
              for(const s of [-1,1]){
                m.face(mid+s*(step+ww)/4,y,-.035,(step-ww)/2+.022,wh,plaster,PLASTER,pi)
                m.box(mid+s*ww/2,y,-.062,.08,wh,.102,0x434d51)
                m.box(mid,y+s*wh*.5,-.097,ww,.082,.118,ink)
              }
              m.box(mid,y-wh/2-.054,-.156,ww+.12,.104,.291,library?oak:ivory,library?WOOD:STONE)
              if(glazed)m.box(mid,y,-.056,.042,wh,.071,0x626364)
              if(ground){
                this.glass.face(...m.world(mid,y,-.025),ww,wh,0xbdccbf,0,e.yaw+pi)
              }else{
                m.face(mid,y,-.019,ww,wh,0x879bad,GLASS,pi)
              }
            }
          }
          if(!spans||v!==bay.w)m.box(at,.077,-.049,isHall(l.b)&&!spans?d-.2:d,.154,.087,ink)
        }
        if(door){
          const mid=door.t-w/2
          m.face(mid,(h+2.77)/2,-.018,door.w,h-2.77,0xd4cdbe,PLASTER,pi)
          m.box(mid,2.973,-.167,1.21,.37,.151,0x235143)
          this.label(ground?'EXIT':withDoor?.link?.label||'EXIT',mid,2.973,-.246,1.075,.31,pi,0x126445,0xffffff)
          m.horizontal(mid,.018,-1.01,door.w+.57,1.98,0x37363a,CARPET)
        }
        m.box(0,h-.15,-.11,w,.272,.226,shop?mahogany:0xbab6aa,shop?WOOD:PLASTER)
      })
    }
    for(const hole of this.holes)for(const [a,b,w,angle] of segments(hole,true)){
      m.box((a[0]+b[0])/2,h/2,(a[1]+b[1])/2,w,h,.159,ivory,PLASTER,angle)
      if(!ground)this.wall(a,b)
    }
    const [x1,z1,x2,z2]=this.bounds
    const dist=shop?2.7:warehouse?6.8:4.82
    for(let x=x1+dist/2;x<x2;x+=dist)for(let z=z1+dist/2;z<z2;z+=dist){
      if(!this.inside(x,z,.81))continue
      if(shop){
        m.post(x,h-.136,z,.192,.122,ink,10)
        m.post(x,h-.148,z,.024,.104,0xffd898,10,.103,LIGHT)
      }else{
        m.box(x,h-.047,z,1.31,.079,.624,0x807c75)
        m.box(x,h-.089,z,1.22,.039,.54,0xffefd5,LIGHT)
      }
    }
  }
}
