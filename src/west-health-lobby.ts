import {waitingTables} from './things/waiting-room-furniture/rooms.ts'
import {machine as bindMachine} from './things/reach-and-press/surfaces.ts'
import {action as boardAction} from './things/localized-text-system/controls.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import type {Room} from './room.ts'
import {Batch,WOOD,LIGHT,STEEL,STONE,UPHOLSTERY,PLASTER,SLATS} from './mesh.ts'
import {smooth,local,type Ring} from './geo.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {half,pi,iron,cream,trim} from './west-shell.ts'
import {partition} from './west-college.ts'
import {notice,softSeat} from './west-furnish.ts'
import {cup} from './furniture.ts'
import {hsRise} from './west-health-plan.ts'

const walnut=0x655343,white=0xf0f0e9,teal=0x218080,blue=0x266989
const waiting=0x87a77a
const paper=new T.MeshBasicMaterial({vertexColors:true})
const ink=new T.MeshBasicMaterial({color:0x8cfff1,toneMapped:false})
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
// A simple mechanical ticket and a two-digit display. The number only
// changes after the button goes down, alongside the sound of the rollers.
export function dispenser(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.127,0,.531,.151,.432,iron,STEEL)
    m.box(0,.651,0,.168,1.048,.121,trim,STEEL)
    m.box(0,1.254,0,.496,.582,.411,teal,STEEL)
    m.box(0,1.246,.211,.466,.527,.033,0x2e3333,STEEL)
    m.face(0,1.406,.231,.34,.141,0xb3f4ed,LIGHT)
    m.box(0,1.081,.251,.238,.029,.073,0x171921)
    m.box(0,1.063,.325,.213,.022,.204,0xcacbcb,STEEL)
    m.box(0,1.677,0,.583,.253,.157,iron,STEEL)
    r.label('TICKETS',0,1.678,.082,.477,.118,0,iron,cream)
  })
  r.block(x,z,.521,.465,a,1.813)
  const ticket=new Batch(),button=new Batch()
  ticket.box(0,0,0,.142,.006,.142,0xfffdf9)
  ticket.horizontal(0,.005,0,.117,.023,teal)
  ticket.horizontal(0,.005,.028,.092,.006,walnut)
  button.box(0,0,0,.177,.096,.042,0x88d869,LIGHT)
  const slip=ticket.mesh(paper,false),press=button.mesh(paper,false)
  slip.name='HS ticket';press.name='HS button'
  for(const part of [slip,press]){
    r.group.add(part);part.rotation.y=a
    r.cleanup.push(()=>part.geometry.dispose())
  }
  const segments=new T.Group()
  segments.name='HS number'
  segments.position.set(x,1.416,z)
  segments.rotation.y=a
  r.group.add(segments)
  for(const place of [-1,1]){
    for(const [u,v,w,h] of [[0,.043,.042,.007],[.022,.023,.006,.033],[.022,-.023,.006,.033],[0,-.043,.042,.007],
      [-.022,-.023,.006,.033],[-.022,.023,.006,.033],[0,0,.042,.007]]){
      const shape=new T.Mesh(new T.PlaneGeometry(w,h),ink)
      shape.position.set(.041*place+u,v,.24)
      segments.add(shape)
      r.cleanup.push(()=>shape.geometry.dispose())
    }
  }
  const display=(number:number)=>{
    segments.userData.number=number
    segments.children.forEach((part,i)=>{
      const value=i<7?Math.floor(number/10):number%10
      part.visible=digits[value].includes('abcdefg'[i%7])
    })
  }
  const move=(p:T.Mesh,d:number,y:number)=>{
    const [u,v]=local(x,z,a,0,d)
    p.position.set(u,y,v)
  }
  let elapsed=-1,hosted=false
  display(12)
  move(press,.257,1.262)
  slip.visible=false
  const [u,v]=r.world(...local(x,z,a,-.277,.781))
  const machine=r.activity.interact(u,r.y,v,words('west-health-lobby.action.take-a-number'),note=>{
    if(elapsed>=0)return
    hosted=false;elapsed=0
    note(751,.039,.069,.254)
    for(let i=0;i<4;i++)note(186-17*i,.015,.077,.303+i*.098)
    note(997,.024,.104,.834)
  },1.61,'push',r.yaw+a+pi)
  machine.clinic={display}
  bindMachine(r,machine,x,z,a,0,1.262,.278,.177,.096,{
    guard:()=>elapsed<0,
    travel:t=>.031*smooth(.3,.4,t)*(1-smooth(.4,.5,t)),
    effect:note=>{
      const proposed=segments.userData.number%99+1,clinic=machine.clinic!
      const contact=clinic.contact
      clinic.contact=undefined
      const next=contact?.(proposed)??proposed
      if(next===false)return false
      display(next)
      elapsed=.249;hosted=true
      note(751,.039,.069,.005)
      for(let i=0;i<4;i++)note(186-17*i,.015,.077,.054+i*.098)
      note(997,.024,.104,.585)
      return true
    }
  })
  r.activity.animate(dt=>{
    if(elapsed<0)return
    const last=elapsed
    elapsed+=dt
    if(last<.249&&elapsed>=.249){
      const proposed=segments.userData.number%99+1
      const next=machine.clinic?.contact?.(proposed)??proposed
      if(next===false){elapsed=-1;move(press,.257,1.262);return}
      display(next)
    }
    const inOut=hosted?smooth(.249,.349,elapsed)*(1-smooth(.349,.449,elapsed)):smooth(.127,.25,elapsed)*(1-smooth(.336,.465,elapsed))
    move(press,.257-.031*inOut,1.262)
    const f=smooth(.323,.813,elapsed)
    slip.visible=f>0&&elapsed<2.789
    move(slip,.17+f*.201,1.086)
    if(elapsed>=2.789)elapsed=-1
  })
}

export const foyerCut:Ring=[[-6.174,-22.149],[-6.174,-17.347],[-4.372,-17.347],
  [-4.372,-20.423],[-1.468,-20.423],[-1.468,-22.149]]
export const towerCut:Ring=[[-32.254,-11.168],[-32.254,-6.503],[-29.634,-6.503],[-29.634,-11.168]]
export function circulation(r:Room){
  const {m}=r,up=r.level===2,y=up?-hsRise:0,h=hsRise*.5
  // First run perpendicular to the elevator. The second turns toward
  // the cross corridor. Carry the rectangular landing on both floors.
  const o={width:1.601,rise:h,lower:1,steps:6,landing:0,draw:!up,pair:true,edge:white}
  flight(r,{...o,from:[-1.442,-21.287],to:[-4.42,-21.287],y,level:1})
  flight(r,{...o,from:[-5.267,-20.428],to:[-5.267,-17.335],y:y+h,level:2})
  r.stairs.push({bottom:r.world(-6.165,-21.288),top:r.world(-4.411,-21.288),y:r.y+y+h,width:1.747,lower:1,level:1,rise:0,landing:0})
  for(const [a,b,c,d] of [[-6.138,-22.123,-4.416,-22.123],[-6.138,-22.123,-6.138,-20.409]]){
    r.barriers.line(r.world(a,b),r.world(c,d),.081,r.y+y-.017,r.y+y+h+1.168,true,r.l)
  }
  if(!up){
    m.box(-5.289,h-.116,-21.279,1.787,.233,1.754,0xb2a89a,STONE)
    m.box(-5.291,h+.495,-22.109,1.754,1.187,.134,white)
    m.box(-6.125,h+.495,-21.282,.127,1.187,1.725,white)
    for(let j=0;j<16;j++)m.box(-5.831+j*.264,2.172,-22.466,.261,4.344,.136,j%3===0?0x3381ac:blue,STEEL)
    m.box(-3.885,3.569,-22.324,4.254,.057,.062,0xfff2d6,LIGHT)
    partition(r,[-6.335,-22.495],[-6.335,-17.04],walnut,SLATS)
    partition(r,[-6.331,-22.467],[-1.435,-22.467],blue)
  }else{
    guard(r,-3.856,0,-22.156,4.823)
    guard(r,-1.447,0,-21.285,1.743,half)
    guard(r,-2.905,0,-20.429,2.982)
    guard(r,-4.373,0,-18.888,3.121,half)
    guard(r,-6.141,0,-19.753,4.804,half)
  }
  r.elevator(-2.239,-19.027,half,false,[1,2],'Health Services')
  // The second stair is the tall rectangular concrete tower on the west.
  returnStair(r,-30.947,-11.174,pi,1.294,3.304,1.321,hsRise,1)
  if(up)guard(r,-30.302,0,-11.179,1.311)
  else partition(r,[-32.243,-11.172],[-30.936,-11.172])
  r.label('WEST STAIR',-29.072,2.351,-9.339,1.837,.261,half,blue,white)
}

export function reception(r:Room){
  const {m}=r
  r.zone('Campus Wellness reception',-3.29,-26.822,16.011,7.628)
  const x=-5.711,z=-25.166
  // Two heights of the same wraparound millwork. The lowered counter
  // ends at the pale timber that turns back to the stair enclosure.
  const panel=(u:number,v:number,a:number,w:number,h:number)=>{
    m.frame(u,0,v,a,()=>{
      m.box(0,.415,0,w,.806,.853,walnut,SLATS)
      m.box(0,.845,0,w+.062,.056,.924,0xd8c5a6,WOOD)
      m.box(0,(h+.795)*.5,.36,w,h-.799,.118,walnut,WOOD)
      m.box(0,h,.381,w+.064,.056,.378,white,STONE)
      m.box(0,.136,.432,w,.031,.042,0xffe3b7,LIGHT)
    })
    r.block(u,v,w,.976,a,h)
  }
  panel(x,z,-pi,3.959,1.099)
  panel(-2.854,-24.66,-pi*5/6,2.088,1.099)
  panel(-8.568,-24.66,pi*5/6,2.088,.891)
  for(const k of [-1,1]){
    m.frame(x+k*1.211,0,z,pi,()=>{
      m.box(0,1.002,-.178,.061,.327,.057,iron)
      m.box(0,1.281,-.166,.655,.392,.061,iron,STEEL)
      m.face(0,1.289,-.198,.628,.357,0x5a7d87,LIGHT,pi)
      m.box(0,.896,-.344,.396,.052,.121,iron)
      cup(m,.463,.898,-.011)
    })
    r.items.add('chair-black',x+k*1.211,0,z+1.173,pi)
    r.patron('study',x+k*1.211,z+1.173,pi)
  }
  partition(r,[-10.913,-27.208],[-10.913,-18.206],walnut,SLATS)
  partition(r,[-10.913,-17.777],[-6.286,-17.777],walnut,WOOD)
  partition(r,[-6.328,-17.775],[-6.328,-22.469],walnut,SLATS)
  m.box(-5.667,2.783,-23.376,5.111,.577,.116,blue,STEEL)
  for(const d of [-1,1])m.box(-5.667+d*2.276,3.446,-23.366,.026,1.198,.031,iron,STEEL)
  r.label('CAMPUS WELLNESS',-5.667,2.783,-23.443,4.658,.416,pi,blue,white)
  dispenser(r,-2.039,-25.658,-pi*5/6)
  r.carpet(-5.993,-27.933,6.762,1.497,0x77796b)
  // Daylight well above the waiting room. A shallow return across the
  // glass wall follows the stair direction to the lift doors.
  for(let j=0;j<13;j++)m.box(-9.721+j*.612,3.713,-25.483,.074,.357,5.328,0xc0a678,WOOD)
  m.box(-6.043,3.902,-25.707,8.021,.076,5.708,0xfff6e8,LIGHT)
}

export function windowSeats(r:Room){
  const {m}=r,tables=new Batch()
  waitingTables(r,tables)
  // Curved edge of the waiting bay identified as 1401 / 1501 on the
  // first-floor plan. Leave a complete cross-corridor in front.
  r.zone('Clinic waiting area',-.068,-9.242,11.621,5.24)
  const x=-.034,z=-10.932
  const pt=(a:number)=>[x+5.965*Math.sin(a),z+4.746*Math.cos(a)] as [number,number]
  for(let i=0;i<20;i++){
    const a=(i/20-.5)*pi,b=a+pi/20
    partition(r,pt(a),pt(b),i<10?teal:blue,PLASTER)
  }
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const u=k*(.168+j*.244),[X,Z]=pt(u)
      softSeat(r,X-.794*Math.sin(u),Z-.817*Math.cos(u),pi+u,k<0?waiting:0x568699,.78)
    }
    const table=k*4.63
    tables.post(table,.227,-9.433,.457,.276,walnut,12)
    tables.post(table,.486,-9.433,.067,.49,cream,16,.49,WOOD)
    r.block(table,-9.433,.887,.884,0,.566)
    tables.box(table,.537,-9.433,.358,.031,.22,teal,UPHOLSTERY)
  }
  notice(r,-.031,-6.399,2.667,pi,'CAMPUS WELLNESS')
  const [X,Z]=r.world(0,-6.842)
  r.activity.points.add({x:X,y:r.y,z:Z,radius:1.6,...boardAction('city.prompt.read-a-campus-guide'),book:1},X,Z,1.6)
  for(let i=0;i<2;i++)m.post(-2.918+i*5.836,3.479,-9.14,.064,.336,0xfff9e4,12,.336,LIGHT)
}
