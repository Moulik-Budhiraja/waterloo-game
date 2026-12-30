import {action} from './things/localized-text-system/controls.ts'
import * as T from 'three'
import {clamp,lerp,local,smooth,type Pt} from './geo.ts'
import {basketball,basketOffset,diamonds,penaltyMark,practiceHoops,soccer,tennisCourts} from './park-plan.ts'
import type {Room} from './room.ts'
import type {Activity} from './actions.ts'
import type {CampusProps} from './site.ts'
import {fixture} from './park-kit.ts'

const pi=Math.PI,gravity=9.81
type Sport='football'|'basketball'|'baseball'|'tennis'|'volleyball'
type Play={kind:Sport,origin:Pt,yaw:number,range:number,flight:number,side:number}
const gear={
  football:{...action('interaction.sport.penalty'),motion:'kick',radius:.113,reach:.389,height:.113,offset:0},
  basketball:{...action('interaction.sport.free'),motion:'throw',radius:.122,reach:.34,height:1.901,offset:0},
  volleyball:{...action('interaction.sport.volley'),motion:'throw',radius:.106,reach:.373,height:1.893,offset:0},
  baseball:{...action('interaction.sport.hit'),motion:'swing',radius:.043,reach:.52,height:.939,offset:.719},
  tennis:{...action('interaction.sport.tennis'),motion:'swing',radius:.039,reach:.61,height:.946,offset:.741}
} as const
const materials=new Map<Sport,T.MeshLambertMaterial>()
const sphere=new T.SphereGeometry(1,24,16)

function ballMaterial(kind:Sport){
  let material=materials.get(kind)
  if(material)return material
  const w=128,h=64,data=new Uint8Array(w*h*4)
  // Twelve black pentagons centred on the directions of an icosahedron.
  const dirs:T.Vector3[]=[]
  if(kind==='football')for(const x of [-1,1])for(const y of [-1.618,1.618]){
    for(const v of [[0,x,y],[x,y,0],[y,0,x]])dirs.push(new T.Vector3(...v).normalize())
  }
  const p=new T.Vector3()
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=2*pi*(i+.5)/w,v=pi*(1-(j+.5)/h)
    const x=-Math.cos(u)*Math.sin(v),y=Math.cos(v),z=Math.sin(u)*Math.sin(v)
    let color=0xeee8db
    if(kind==='football'){
      p.set(x,y,z)
      let first=-1,second=-1
      for(const d of dirs){
        const dot=p.dot(d)
        if(dot>first){second=first;first=dot}
        else if(dot>second)second=dot
      }
      if(first-second>.191)color=0x172938
      else if(second>.795&&first-second<.018)color=0x969998
    }else if(kind==='basketball'){
      const seam=Math.min(Math.abs(x),Math.abs(y),Math.abs(Math.abs(z)-(.44+.307*y*y)))
      color=seam<.042?0x281c1c:0xd86c2e
    }else if(kind==='volleyball'){
      // Six three-panel groups sewn around a cube. Alternate panel
      // directions at each joint and round them towards the seams.
      const a=[Math.abs(x),Math.abs(y),Math.abs(z)]
      const axis=a.indexOf(Math.max(...a))
      const d=axis===0?y:axis===1?z:x
      const t=d/a[axis]+.138*Math.pow((axis===0?z:axis===1?x:y)/a[axis],2)
      color=Math.abs(t)>.968||Math.abs(Math.abs(t)-.34)<.025?0xc8bba2:
        t<-.34?0x1656aa:t>.34?0xf4c123:0xfff1cc
    }else{
      const seam=Math.abs(z-.47*Math.sin(u*2+.13))
      color=kind==='tennis'?seam<.067?0xfffcdd:0xdce835:seam<.055?0xa4312d:0xeee6d5
    }
    data.set([color>>16,color>>8&255,color&255,255],4*(i+j*w))
  }
  const map=new T.DataTexture(data,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.magFilter=T.LinearFilter
  map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  material=new T.MeshLambertMaterial({map})
  materials.set(kind,material)
  return material
}
export function basketballMesh(){
  const ball=new T.Mesh(sphere,ballMaterial('basketball')),{radius}=gear.basketball
  ball.userData.shared=true
  ball.name='basketball'
  ball.scale.setScalar(radius)
  ball.castShadow=true
  return ball
}
type Spare={at:Pt,put:(on:boolean)=>void}
/** Every practice basketball there is, outdoors and in rooms. Its ball keeps the entry, so it goes when its room does. */
const courtPractice=new Set<WeakRef<Spare>>()
/** The practice balls and prompts inside a level rectangle, put away while a game has the court. */
export function practiceAt(p:{x:number,z:number,yaw:number,length:number,width:number}){
  const spares=[...courtPractice].flatMap(ref=>{const spare=ref.deref();if(!spare)courtPractice.delete(ref);return spare??[]})
  const mine=spares.filter(({at})=>{
    const [u,v]=local(0,0,-p.yaw,at[0]-p.x,at[1]-p.z)
    return Math.abs(u)<=p.length/2&&Math.abs(v)<=p.width/2
  })
  return (on:boolean)=>{for(const m of mine)m.put(on)}
}
export function plays():Play[]{
  const all:Play[]=[]
  for(const side of [-1,1]){
    const c=basketball
    all.push({kind:'basketball',origin:c.at(side*7.79,0),yaw:c.yaw+side*pi*.5,range:basketOffset-7.79,flight:1.082,side})
    for(const f of soccer){
      const d=penaltyMark(f)
      all.push({kind:'football',origin:f.at(side*(f.length*.5-d-.389),0),yaw:f.yaw+side*pi*.5,range:d+1.15,flight:d<9?.666:.785,side})
    }
  }
  for(const {side,origin,rim,aim} of practiceHoops){
    const range=Math.hypot(rim[0]-origin[0],rim[1]-origin[1])
    all.push({kind:'basketball',origin,yaw:aim,range,flight:.941,side})
  }
  for(const [i,d] of diamonds.entries()){
    const yaw=d.direction+pi*.5
    all.push({kind:'baseball',origin:local(...d.home,yaw,-.719,-.52),yaw,range:48.5,flight:2.99,side:i%2===0?1:-1})
  }
  for(const [i,c] of tennisCourts.entries()){
    all.push({kind:'tennis',origin:c.at(-1.25,10.81),yaw:c.yaw+pi,range:19.8,flight:1.233,side:i%2===0?1:-1})
  }
  return all
}
const duration=(kind:Sport)=>kind==='basketball'?4.6:kind==='football'?5.7:5.2

// The first segment is a projectile through a world-space target. On
// impact the net absorbs horizontal momentum. Subsequent bounces lose
// energy and the practice ball returns to its mark.
export function shot(play:Play,t:number,ground:(x:number,z:number)=>number){
  const {kind,origin,yaw,side,flight,range}=play
  const {reach,height,radius:r,offset}=gear[kind]
  const basket=kind==='basketball',kick=kind==='football'
  const lateral=basket?0:kick?side*1.74:side*2.5
  const base=ground(...origin)
  const target=ground(...local(...origin,yaw,lateral,range))+(basket?3.05:kick?1.36:r)
  const start=base+height
  const vy=(target-start)/flight+gravity*flight*.5
  const time=t-.25
  let u:number=offset,v:number=reach,h=start
  if(t<0)h=base+(kind==='baseball'?height:r+.018)
  else if(time<0){
    const pickup=smooth(0,.25,t)
    if(basket||kind==='tennis'||kind==='volleyball')h=base+lerp(r+.018,height,pickup)
  }else if(time<=flight){
    u=lerp(offset,lateral,time/flight)
    v=lerp(reach,range,time/flight)
    h=start+time*(vy-gravity*time*.5)
  }else{
    let dt=time-flight
    let speed=vy-gravity*flight
    const a=target-ground(...local(...origin,yaw,lateral,range))-r
    // Solve each ground impact analytically so low frame rates still
    // place the ball at the same point at the same instant.
    let next=(speed+Math.sqrt(speed*speed+2*gravity*a))/gravity
    const remaining=duration(kind)-flight-.25
    const returning=basket||kick
    const decay=kind==='volleyball'?.268:kind==='tennis'?.72:basket?.693:.46
    const progress=clamp(dt/remaining,0,1)
    const back=1-(1-progress)**1.73
    if(returning){
      u=lateral*(1-back)
      v=lerp(range,reach,back)
    }else if(kind==='volleyball'){
      const roll=1-Math.exp(-dt*4.257)
      u=lateral+side*.228*roll
      v=range+1.512*roll
    }else{
      u=lateral+side*progress
      v=range+(kind==='tennis'?5.19:12.2)*back
    }
    let y=a
    for(let i=0;i<11&&dt>=next&&next>0;i++){
      dt-=next
      speed=(gravity*next-speed)*decay
      next=2*speed/gravity
      y=0
    }
    h=ground(...local(...origin,yaw,u,v))+r+Math.max(0,y+dt*(speed-gravity*dt*.5))
  }
  const [x,z]=local(...origin,yaw,u,v)
  return {x,z,y:Math.max(h,ground(x,z)+r+.013),spin:Math.max(0,time)*(basket?-7.53:12.96)}
}

export function practice(activity:Activity,group:T.Group,play:Play,ground:(x:number,z:number)=>number,
  world:Pt,y:number,facing:number){
  const {kind,yaw}=play,{radius,motion}=gear[kind]
  const ball=new T.Mesh(sphere,ballMaterial(kind))
  ball.userData.shared=true
  ball.name=kind+' ball'
  ball.scale.setScalar(radius)
  ball.castShadow=true
  group.add(ball)
  let t=-1
  const place=()=>{
    const q=shot(play,t,ground)
    ball.position.set(q.x,q.y,q.z)
    ball.rotation.set(q.spin,yaw+.17,q.spin*.23,'YXZ')
  }
  place()
  const prompt=kind==='basketball'&&play.range<4?action('interaction.sport.basket'):gear[kind]
  // Travel clears the player's cooldown, not the ball's flight.
  const returning=kind==='basketball'||kind==='football'
  const available=()=>t<0||!returning&&t>=.25+play.flight
  const point=activity.interact(world[0],y,world[1],prompt.label,()=>{
    if(!available())return
    t=0;place()
  },2.144,motion,facing)
  point.available=available
  point.text=prompt.text
  point.racket=kind==='tennis'
  activity.animate(dt=>{
    if(t<0)return
    t+=dt
    if(t>=duration(kind))t=-1
    place()
  })
  const {radius:near}=point
  const put=(on:boolean)=>{
    t=-1;place()
    ball.visible=on
    // Nothing offers a prompt whose radius is below zero.
    point.radius=on?near:-1
  }
  if(kind==='basketball'){
    const spare:Spare={at:world,put}
    ball.userData.spare=spare
    courtPractice.add(new WeakRef(spare))
  }
}

export function forehand(r:Room,u:number,side:number){
  const origin:Pt=[u-1.25,10.81]
  const play:Play={kind:'tennis',origin,yaw:pi,range:19.8,flight:1.233,side}
  practice(r.activity,r.group,play,()=>0,r.world(...origin),r.y,r.yaw+pi)
}
export function freeThrow(r:Room,side:number){
  const play:Play={kind:'basketball',origin:[side*7.79,0],yaw:side*pi*.5,range:basketOffset-7.79,flight:1.082,side}
  practice(r.activity,r.group,play,()=>0,r.world(...play.origin),r.y,r.yaw+play.yaw)
}
export function parkGames(site:CampusProps){
  const ground=(x:number,z:number)=>site.plan.terrain.at(x,z)
  for(const play of plays()){
    const {kind,origin,yaw}=play,{reach,offset}=gear[kind]
    practice(site,site.group,play,ground,origin,ground(...origin),yaw)
    if(kind==='baseball')fixture(site,local(...origin,yaw,offset,reach),yaw,m=>{
      m.post(0,.054,0,.369,.037,0x252b2b)
      m.post(0,.412,0,.473,.022,0x302e29,8,.032)
      m.post(0,.881,0,.036,.031,0x352f29,8,.038)
    })
  }
}
