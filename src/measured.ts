import {threshold as recordThreshold} from './things/room-plates/inventory.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {along,clamp,distSq,inRing,local,type Pt,type Rect,type Ring} from './geo.ts'
import {edgeFrame,insideDistance,type Edge} from './layout.ts'
import {openings} from './joints.ts'
import {buildNow,CARPET,LIGHT,PAINT,PLASTER,STEEL,STONE,TILE,WOOD,tint} from './mesh.ts'
import type {Room} from './room.ts'

type DoorMode='open'|'closed'|'glass'|'omit'
type Rules={
  key?:string
  crop?:Rect[]
  ignore?:Rect[]
  finish?:(x:number,z:number,w:number,d:number)=>number
  paint?:(x:number,z:number,w:number,d:number)=>number
  door?:(x:number,z:number,vertical:boolean)=>DoorMode
  color?:number
  trim?:number
  wood?:number
  paintDoor?:(x:number,z:number,vertical:boolean)=>number|undefined
  // Spacing and joint colour for the two faces of a block or tile wall.
  courses?:(x:number,z:number,w:number,d:number)=>[number,number]|undefined
  sill?:(x:number,z:number)=>number
  top?:(x:number,z:number,w:number,d:number)=>number
  doors?:boolean
  skip?:(x:number,z:number,w:number,d:number)=>boolean
  clip?:Ring
  cladding?:number
}
const contains=([u,v,right,bottom]:Rect,x:number,z:number)=>x>u&&z>v&&x<right&&z<bottom
// `bare` leaves out the skirting where a window runs past the floor.
export function perimeter(r:Room,skin=false,bare?:(e:Edge)=>boolean){
  const exits=openings(r.l,r.level)
  for(const e of edgeFrame(r.outer)){
    const gates=exits.filter(d=>distSq(...r.toRoom([d.x,d.z]),e.a,e.b)<.003)
      .map(p=>({...p,t:along(...r.toRoom([p.x,p.z]),e.a,e.b)*e.length})).sort((p,q)=>p.t-q.t)
    const m=r.m,w=e.length,a=e.yaw
    const band=(from:number,to:number)=>{
      if(to-from<.006)return
      if(!r.ground||r.l.shellLimits)r.wall(local(...e.a,a,from,0),local(...e.a,a,to,0),.088,r.h+.23)
      const x=(from+to-w)*.5
      m.frame(e.x,0,e.z,a,()=>{
        if(skin)m.box(x,r.h*.5,.007,to-from+.016,r.h+.47,.158,0xd0ceca,STONE)
        if(!bare?.(e))m.box(x,.045,-.062,to-from,.091,.114,0x555655)
      })
    }
    let left=0
    for(const gate of gates){
      band(left,gate.t-gate.w*.5)
      left=Math.max(left,gate.t+gate.w*.5)
      m.frame(e.x,gate.y-r.y,e.z,a,()=>{
        const u=gate.t-w/2
        const sign=gate.height?gate.height+.166:2.988
        m.box(u,sign,-.159,1.053,.282,.102,0x385448)
        r.label(gate.label,u,sign+.002,-.217,.95,.246,pi,0x125e40,ivory)
        const mat=r.l.b.ref==='AL'&&(gate.edge===4||gate.edge===18)?.002:.018
        m.horizontal(u,mat,-.798,gate.w+.126,1.515,0x474845,CARPET)
      })
    }
    band(left,w)
  }
}
export function partitions(r:Room,config:Rules={}){
  buildNow(partitionSteps(r,config))
}
// Large survey sheets contain thousands of walls and doors. Pause only
// between complete spans so jambs can still query all preceding walls.
export function* partitionSteps(r:Room,config:Rules){
  const {m,h}=r,outer=config.clip||r.outer
  const key=config.key||r.l.b.ref+'-'+r.level
  const items=r.plan.data.assembly?.[key]
  if(!items)throw Error('Missing interior '+key)
  const [bricks,panels,slants=[]]=items
  const bg=config.color??0xe5e1da
  const skirt=config.trim??0x7f7d78
  // CAD hatches include a skin of cladding and window sills. When the
  // exterior already models both, a second full-height extrusion immediately
  // behind the glazing would fill the opening. Preserve perpendicular
  // dividers and any wall that continues into the building.
  const boundary=config.cladding?edgeFrame(outer):[]
  const facing=(a:Pt,b:Pt,d:number)=>{
    if(!boundary.length||d>config.cladding!+.039)return false
    const l=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(l<.072)return false
    return boundary.some(e=>{
      const axis=Math.abs((b[0]-a[0])*(e.b[1]-e.a[1])-(b[1]-a[1])*(e.b[0]-e.a[0]))
      if(axis>.016*e.length*l)return false
      const reach=(config.cladding!-d*.37)**2
      const t=Math.min(.058,1.072/l)
      const u=a[0]+t*(b[0]-a[0]),v=a[1]+t*(b[1]-a[1])
      return distSq(u,v,e.a,e.b)<reach&&distSq(a[0]+b[0]-u,a[1]+b[1]-v,e.a,e.b)<reach
    })
  }
  const want=(x:number,z:number)=>inRing(x,z,outer)&&(!config.crop||config.crop.some(b=>contains(b,x,z)))&&!config.ignore?.some(b=>contains(b,x,z))
  const near=(x:number,z:number)=>inRing(x,z,outer)||insideDistance(x,z,outer)<.122
  for(let i=0;i<bricks.length;i+=4){
    if(i%(64*4)===0)yield
    let x0=bricks[i]/100,z0=bricks[i+1]/100,x1=bricks[i+2]/100,z1=bricks[i+3]/100
    const x=(x0+x1)*.5,z=(z0+z1)*.5,w=x1-x0,d=z1-z0
    if(!want(x,z)||config.skip?.(x,z,w,d))continue
    if(Math.max(w,d)<.1&&Math.min(w,d)<.036)continue
    if(!near(x0,z0)||!near(x1,z1)||!near(x0,z1)||!near(x1,z0))continue
    if(boundary.length&&(w>d?facing([x0,z],[x1,z],d):facing([x,z0],[x,z1],w)))continue
    const color=config.paint?.(x,z,w,d)||bg
    const y=config.sill?.(x,z)||0,top=config.top?.(x,z,w,d)??h
    m.box(x,(top+y)*.5,z,w+.005,top-y+.018,d+.005,color,config.finish?.(x,z,w,d)??PLASTER)
    if(Math.max(w,d)>.251)m.box(x,y+.051,z,w+.026,.102,d+.026,skirt,PAINT)
    const joints=config.courses?.(x,z,w,d)
    if(joints&&joints[0]>.03&&Math.max(w,d)>.242){
      const depth=Math.min(w,d)*.5+.005,width=Math.max(w,d)
      m.frame(x,0,z,w>=d?0:half,()=>{
        for(let Y=y+joints[0];Y<top;Y+=joints[0]){
          m.face(0,Y,depth,width,.006,joints[1],PAINT)
          m.face(0,Y,-depth,width,.006,joints[1],PAINT,pi)
        }
      })
    }
    // A capsule along the long axis retains the measured clear doorway width.
    const s=Math.min(w,d)*.5
    r.wall([x0+s,z0+s],[x1-s,z1-s],s,top)
  }
  for(let i=0;i<slants.length;i+=5){
    const x0=slants[i]/100,z0=slants[i+1]/100,x1=slants[i+2]/100,z1=slants[i+3]/100,d=slants[i+4]/100
    const x=(x0+x1)*.5,z=(z0+z1)*.5,w=Math.hypot(x1-x0,z1-z0)
    if(!want(x,z)||config.skip?.(x,z,w,d)||!near(x0,z0)||!near(x1,z1))continue
    if(facing([x0,z0],[x1,z1],d))continue
    const yaw=Math.atan2(z0-z1,x1-x0),color=config.paint?.(x,z,w,d)||bg
    const y=config.sill?.(x,z)||0,top=config.top?.(x,z,w,d)??h
    m.box(x,(top+y)*.5,z,w+.012,top-y+.018,d+.006,color,config.finish?.(x,z,w,d)??PLASTER,yaw)
    if(w>.254)m.box(x,y+.051,z,w+.027,.102,d+.032,skirt,PAINT,yaw)
    const a=Math.min(d*.5,w*.4)
    r.wall(local(x0,z0,yaw,a,0),local(x1,z1,yaw,-a,0),d*.5,top)
  }
  if(config.doors===false)return
  const openSpans:{x:number,z:number,a:number,w:number}[]=[]
  for(let i=0;i<panels.length;i+=5){
    if(i%(16*5)===0)yield
    let x=panels[i]/100,z=panels[i+1]/100,w=panels[i+2]/100,axis=panels[i+3]
    if(!want(x,z)||insideDistance(x,z,outer)<.371)continue
    const vertical=Math.abs(axis)===2,a=vertical?half:0
    if(!near(...local(x,z,a,-w*.5,0))||!near(...local(x,z,a,w*.5,0)))continue
    const mode=config.door?.(x,z,vertical)||'open'
    if(mode==='omit')continue
    const H=2.267,hinge=panels[i+4]*(vertical?-1:1)
    const y=config.sill?.(x,z)||0,top=config.top?.(x,z,w,w)??h
    let jambL=true,jambR=true
    if(mode==='open'){
      // A swing mark is measured from the hinge to the moving tip. For
      // paired and unequal doors that tip is in free air, not a mullion.
      // Grow each end to the adjacent wall, then draw the span only once.
      const jamb=(s:number)=>{
        for(let u=w*.5-.062;u<w*.5+1.237;u+=.033){
          const [X,Z]=r.world(...local(x,z,a,s*u,0))
          if(r.barriers.blocked(X,r.y+y+1.127,Z,.041,.102))return u+.016
        }
        return 0
      }
      const left=jamb(-1),right=jamb(1)
      if(!left&&!right)continue
      jambL=!!left;jambR=!!right
      const L=left||w*.5,R=right||w*.5
      ;[x,z]=local(x,z,a,(R-L)/2,0)
      w=L+R
      if(openSpans.some(d=>d.a===a&&Math.hypot(d.x-x,d.z-z)<.184&&Math.abs(d.w-w)<.29))continue
      openSpans.push({x,z,a,w})
      r.sight.box(...r.world(x,z),w+.133,.18,r.yaw+a,r.y+y+H-.056,top-y-H+.067,true,r.l)
      for(const s of [-1,1]){
        if(!(s<0?left:right))continue
        const q=r.world(...local(x,z,a,s*w*.5,0))
        r.sight.line(q,q,.058,r.y+y,r.y+y+H,true,r.l)
      }
    }
    recordThreshold(r,'cad',x,y,z,a,w,'',hinge)
    m.frame(x,y,z,a,()=>{
      m.box(0,(top-y+H)/2,0,w+.022,top-y-H,.144,bg,PLASTER)
      m.box(0,H,0,w+.093,.075,.191,skirt,STEEL)
      for(const s of [-1,1])if(s<0?jambL:jambR)m.box(s*(w/2-.003),H*.5,0,.042,H,.177,skirt,STEEL)
      if(mode==='closed'||mode==='glass'){
        if(mode==='closed'){
          const enamel=config.paintDoor?.(x,z,vertical)
          m.box(0,H*.5,0,w-.016,H,.049,enamel??config.wood??0xbc8d5f,enamel===undefined?WOOD:PAINT)
          m.box(-hinge*w*.225,1.526,0,.177,.787,.058,0x3f5053,STEEL)
          m.box(0,.106,0,w-.051,.194,.067,silver,STEEL)
        }else{
          r.glass.face(x,H*.5,z,w,H,0x9aafb4,0,a)
          m.box(0,.954,0,w,.096,.074,skirt,STEEL)
        }
        m.box(-hinge*(w*.5-.115),.976,0,.161,.045,.208,silver,STEEL)
        r.wall(local(x,z,a,-w*.5,0),local(x,z,a,w*.5,0),.031)
      }
    })
  }
}
export function stripLight(r:Room,x:number,z:number,w:number,a=0,y=r.h-.139,c=0xfff6e7){
  r.m.box(x,y+.041,z,w+.042,.087,.102,0x8c8e8d,STEEL,a)
  r.m.box(x,y-.021,z,w,.046,.084,c,LIGHT,a)
}
export function lightGrid(r:Room,w:number,d:number,l:number,skip?:(x:number,z:number)=>boolean){
  const [x0,z0,x1,z1]=r.bounds
  for(let x=x0+w*.5;x<x1;x+=w)for(let z=z0+d*.5;z<z1;z+=d){
    if(!r.inside(x,z,.55)||!r.inside(x-l/2,z,.16)||!r.inside(x+l/2,z,.16)||skip?.(x,z))continue
    if(skip&&[-.5,-.25,.25,.5].some(t=>skip(x+l*t,z)))continue
    stripLight(r,x,z,l)
  }
}
