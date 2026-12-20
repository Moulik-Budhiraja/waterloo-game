import {animated,socketsByOwner} from './things/night-light-rendering/anchors.ts'
import {literal,ref} from './things/localized-text-system/index.ts'
import {fixed,english,phrase,copy} from './things/localized-text-system/screen.ts'
import {display} from './things/localized-text-system/displays.ts'
import * as T from 'three'
import {Batch,LIGHT,STEEL,STONE,type V} from './mesh.ts'
import {local,clamp,smooth,type Pt} from './geo.ts'
import {crossings,platforms,type Track} from './rail-line.ts'
import type {Physics} from './physics.ts'
import type {Graphics} from './graphics.ts'
import {approach,crossingGrade} from './approach.ts'

const black=0x1d2123,silver=0xa9b1b1,red=0xb32724,white=0xf5f0de
type Gate={x:number,z:number,y:number,a:number,span:number,road:boolean,existing:boolean}
export function gatePositions(physics:Physics,tracks:Track[],index:number):Gate[]{
  const crossing=crossings[index],{x,z,width,skew,stairs,road,oneSide}=crossing
  if(crossing.signals)return []
  const [s,n]=[true,false].map(south=>{
    const track=tracks.find(t=>t.south===south)!
    return track.sample(track.nearest(x,z))
  })
  const axis=Math.atan2(s.x-n.x,s.z-n.z)
  const sides=oneSide?[1]:[1,-1]
  return sides.map(side=>{
    // The pair at the engineering stair is part of the cast concrete landing.
    const eng=physics.plan.engineering
    if(stairs&&eng){
      const u=approach.center+side*(approach.half+.118),v=side>0?93.379:109.413
      const [gx,gz]=local(...eng.origin,eng.yaw,u,v)
      return {x:gx,z:gz,y:crossingGrade(v),a:eng.yaw+(side>0?0:Math.PI),span:7.77,road:false,existing:true}
    }
    const v=side*(Math.hypot(s.x-n.x,s.z-n.z)*.5+3.885)
    const u=side*((road||width)*.5+.465)+v*skew
    const [gx,gz]=local(x,z,axis,u,v)
    const a=axis+(side>0?0:Math.PI)
    return {x:gx,z:gz,y:physics.plan.terrain.at(gx,gz),a,road:!!road,span:road?road*.5+.3:width+.412,existing:false}
  })
}
function crossbuck(m:Batch,x:number,y:number,z:number){
  for(const k of [-1,1]){
    const point=(t:number,v:number):V=>[x+t,y+t*k,z+v+k*.023]
    m.tube(point(-.464,0),point(.464,0),.145,.145,red,4)
    m.tube(point(-.425,.046),point(.425,.046),.106,.106,white,4)
  }
}
function head(m:Batch,x:number,y:number,z:number){
  for(const k of [-1,1]){
    const u=x+k*.313
    m.tube([u,y,z],[u,y,z+.116],.276,.278,black,14)
    m.tube([u,y,z+.117],[u,y,z+.133],.211,.206,silver,14)
    m.tube([u,y,z+.135],[u,y,z+.149],.169,.161,0x381815,14)
    // Rain hood over the lens.
    for(let j=0;j<6;j++){
      const p=(angle:number,t:number):V=>[u+.182*Math.cos(angle),y+.182*Math.sin(angle),z+t]
      const a=j*Math.PI/6,b=(j+1)*Math.PI/6
      m.quad(p(a,.12),p(b,.12),p(b,.339),p(a,.339),black)
    }
  }
}
function tower(m:Batch,g:Gate){
  if(g.existing)return
  m.frame(g.x,g.y,g.z,g.a,()=>{
    const h=g.road?7.119:4.92
    m.post(0,-.249,0,.366,g.road?.396:.243,0xb1b0a6,12,undefined,STONE)
    m.post(0,.042,0,h,g.road?.182:.08,silver,12,g.road?.166:.067,STEEL)
    m.post(0,.118,0,.057,g.road?.278:.168,0x6c7578,10)
    m.box(0,1.131,.207,.516,.641,.379,0x889597,STEEL)
    m.box(0,1.14,.401,.473,.556,.029,silver,STEEL)
    m.tube([0,1.206,.331],[0,1.206,.577],.165,.165,0x586061,9)
    m.post(0,h+.018,0,.134,.135,iron,9,.121,STEEL)
    crossbuck(m,0,4.09,.205)
    head(m,0,3.031,.203)
    if(!g.road)return
    const l=g.span*.826
    for(const s of [-.153,.153]){
      for(const y of [5.848,6.676,7.022])m.tube([0,y,s],[-l,y,s],.053,.053,silver,6,STEEL)
      for(let i=0,n=Math.ceil(l/.807);i<=n;i++){
        const u=-l*i/n
        m.tube([u,5.855,s],[u,7.015,s],.034,.034,silver,6,STEEL)
        if(i<n)m.tube([u,5.855,s],[u-l/n,6.657,s],.028,.028,silver,5,STEEL)
      }
    }
    m.box(-l*.5,5.818,0,l,.121,.426,silver,STEEL)
    crossbuck(m,-l+1.959,6.354,.323)
    head(m,-l+.752,6.262,.289)
  })
}
const iron=0x414a4c
function arm(g:Gate){
  const m=new Batch(),length=g.span,n=Math.ceil(length/.565)
  for(let j=0;j<n;j++){
    const x=-length*(j+.5)/n
    m.box(x,0,0,length/n+.002,.115,.079,j%2===0?white:red)
    if(j===n-2||j===Math.floor(n*.46))m.box(x,.095,0,.086,.121,.095,0xc8291d,LIGHT)
  }
  m.box(.298,0,0,.78,.162,.097,0x969d9f,STEEL)
  m.box(.607,0,0,.335,.337,.162,iron)
  m.tube([0,0,-.162],[0,0,.088],.111,.111,silver,9,STEEL)
  return m
}
export class CrossingLights {
  root=new T.Group()
  gates:Gate[]
  joints:T.Mesh[]=[]
  lights:T.Mesh[]=[]
  alarm=false
  progress=0
  time=0
  ready=false
  constructor(world:Physics,tracks:Track[],index:number){
    socketsByOwner.set(this.root,String(index))
    this.gates=gatePositions(world,tracks,index)
    for(const g of this.gates)if(!g.existing)world.outdoor.circle(g.x,g.z,g.road?.213:.129,g.y-.22,7)
  }
  fit(gfx:Graphics){
    this.ready=true
    const m=new Batch(),lamps=[new Batch(),new Batch()]
    for(const g of this.gates){
      tower(m,g)
      const mesh=arm(g).mesh(gfx.walls)
      const [x,z]=local(g.x,g.z,g.a,0,g.existing?.23:.555)
      mesh.position.set(x,g.y+1.206,z)
      mesh.rotation.order='YXZ';mesh.rotation.y=g.a
      animated.set(mesh,'crossing')
      this.joints.push(mesh)
      this.root.add(mesh)
      for(const [i,lights] of lamps.entries()){
        const k=i*2-1
        const lens=(x:number,y:number,z:number)=>{
          lights.sockets.push(lights.kinds.length,28)
          lights.tube([x,y,z],[x,y,z+.018],.137,.135,0xff2c18,14)
        }
        lights.frame(g.x,g.y,g.z,g.a,()=>{
          if(g.existing)lens(k*.275,3.198,-.212)
          else lens(k*.313,3.031,.355)
          if(g.road)lens(-g.span*.826+.752+k*.313,6.262,.443)
        })
      }
    }
    if(m.indices.length)this.root.add(m.mesh(gfx.walls))
    const lights=new T.MeshBasicMaterial({vertexColors:true})
    for(const b of lamps){
      const mesh=b.mesh(lights,false)
      this.root.add(mesh)
      animated.set(mesh,'crossing')
      this.lights.push(mesh)
    }
  }
  update(dt:number,gfx:Graphics,alarm:boolean,near:boolean){
    this.alarm=alarm
    this.time+=dt
    this.progress=dt===0?+alarm:clamp(this.progress+dt*(alarm?.39:-.44),0,1)
    this.root.visible=near
    if((!near&&!this.ready)||!this.gates.length)return
    if(!this.ready)this.fit(gfx)
    for(const arm of this.joints)arm.rotation.z=-1.524*(1-smooth(.09,.986,this.progress))
    for(const [i,lamp] of this.lights.entries())lamp.visible=(alarm||this.progress>.04)&&(Math.floor(this.time*2.55)%2===i)
  }
}

// Each direction has its own ETA pair. Keep waiting and alighting
// passengers informed as a tram stops, opens and closes its doors.
type Arrival={path:{south:boolean},state:{open:number,wait:number},arrival(index:number):number}
export function nextArrivals(trains:Arrival[],index:number,south:boolean){
  return arrivalFacts(trains,index,south).map(arrivalField).map(english)
}
function arrivalFacts(trains:Arrival[],index:number,south:boolean){
  return trains.filter(t=>t.path.south===south)
    .map(t=>({seconds:t.arrival(index),state:t.state}))
    .sort((a,b)=>a.seconds-b.seconds).slice(0,2)
    .map(({seconds,state})=>{
      if(!Number.isFinite(seconds))return 'display.transit.ended' as const
      if(seconds===0&&state.open>.8)return 'display.transit.boarding' as const
      if(seconds===0&&state.wait>2)return 'display.transit.departing' as const
      return seconds<13?'display.transit.due' as const:Math.ceil(seconds/60)
    })
}
function arrivalField(value:ReturnType<typeof arrivalFacts>[number]){
  return typeof value==='number'?ref('display.transit.wait',{count:value}):fixed(value)
}

export function departures(index:number){
  if(typeof document==='undefined')return
  const s=platforms[index],unit=new T.Group()
  unit.position.set(s.cx,0,s.cz)
  unit.rotation.y=s.theta
  const plane=new T.PlaneGeometry(s.screen.width-.023,s.screen.height-.017)
  const panels=s.displays.map(({south,u,v,h,id})=>{
    const screen=document.createElement('canvas')
    screen.width=512;screen.height=116
    const ctx=screen.getContext('2d')!
    const tex=new T.CanvasTexture(screen)
    tex.colorSpace=T.SRGBColorSpace
    tex.anisotropy=4
    const material=new T.MeshBasicMaterial({map:tex})
    for(const k of [-1,1]){
      const board=new T.Mesh(plane,material)
      board.rotation.y=k*Math.PI/2
      board.position.set(u+k*(s.screen.depth*.5+.005),s.deck(u)+h,v)
      unit.add(board)
    }
    let last=''
    let rows:ReturnType<typeof arrivalField>[]=[]
    display(tex,draw)
    function draw(){
      ctx.fillStyle='#141517';ctx.fillRect(0,0,512,116)
      ctx.font='bold 23px sans-serif'
      ctx.fillStyle='#c7cdd2'
      ctx.textAlign='left'
      ctx.fillText(phrase(ref('display.transit.header',{id:literal(String(id))})),9,23)
      ctx.font='bold 31px monospace'
      ctx.fillStyle='#ffab48'
      rows.forEach((text,i)=>{
        ctx.textAlign='left'
        ctx.fillText(copy(south?'display.transit.south':'display.transit.north'),9,60+i*42)
        ctx.textAlign='right'
        ctx.fillText(phrase(text),501,60+i*42)
      })
      ctx.fillStyle='rgba(30,8,0,.32)'
      for(let y=26;y<116;y+=4)ctx.fillRect(0,y,512,1)
      tex.needsUpdate=true
    }
    return (trains:Arrival[])=>{
      const next=arrivalFacts(trains,index,south),key=next.join()
      if(last===key)return
      last=key;rows=next.map(arrivalField);draw()
    }
  })
  return {unit,paint:(trains:Arrival[])=>{for(const panel of panels)panel(trains)}}
}
