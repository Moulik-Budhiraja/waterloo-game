import {fixed} from './things/door-handling/mounts.ts'
import {villaRows,villaEntries} from './west-villa-plan.ts'
import {clamp,distSq,local} from './geo.ts'
import {BRICK,GLASS,ROOF,SLATS,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import type {Block} from './data.ts'
import type {Plan,Edge} from './layout.ts'
import type {Graphics} from './graphics.ts'
import {addressPlate} from './city-entries.ts'
import type {Wall} from './city-facades.ts'
import {HOUSE_BAY,BRICK_BAY} from './city-windows.ts'

export const homes=new Set(['home','garage','terrace','courtyards'])
const anodized=0x696e6c,sill=0xbbb4a5,cream=0xdad4c7,black=0x282e30
function garageDoor(m:Batch,w:number,detail:number,id:number,side:number){
  if(w<1.72)return
  const mahogany=id===220675428
  const door=mahogany?0x8f4d28:id===220675423?0x573d3f:
    [0xe0d8c7,0xeae6db,0xcec8b9,0x4c4741,0xb9a997,0x765444][Math.abs(id)%6]
  const edge=mahogany?black:id===220675423?0x362c2c:0x7c766c
  m.box(0,1.06,.036,w,2.32,.092,black)
  m.face(0,1.07,.095,w-.154,2.176,door,mahogany?WOOD:0)
  if(detail<2)return
  for(let j=0;j<4;j++)m.box(0,.42+j*.43,.105,w-.129,.019,.018,edge)
  if(mahogany){
    for(let j=0;j<4;j++){
      const y=.264+j*.493,x=side*w*.238
      m.face(x,y,.121,w*.377,.345,black)
      m.face(x,y,.129,w*.349,.289,0x6c8391,GLASS)
    }
  }else{
    const glazed=id!==220675423&&(id%7===0||id%11===1)
    const panels=Math.max(2,Math.round(w/.768))
    for(let i=0;i<panels;i++){
      const x=w*((i+.5)/panels-.5)
      if(glazed){
        m.face(x,1.923,.124,w/panels*.804,.318,edge)
        m.face(x,1.923,.132,w/panels*.722,.245,0x637c8a,GLASS)
      }
      for(let j=0;j<4;j++)m.box(x,.229+j*.423,.106,w/panels*.818,.29,.033,door)
    }
  }
  for(const k of [-1,1])m.box(k*(w-.056)*.5,1.183,.122,.089,2.381,.096,cream)
  m.box(0,2.346,.113,w+.048,.102,.124,cream)
  m.box(0,.827,.137,.24,.04,.054,black,STEEL)
}
function homeDoor(f:Wall,w:number){
  const {m,id,detail}=f
  const court=f.style==='courtyards'
  const paint=court?0x245348:id===220675428?0x8b4927:id===220675423?0x443632:
    [0x75503a,0x384447,0x733930,0x344b57,0x404d3c][Math.abs(id)%5]
  m.box(0,.994,.058,w,2.332,.122,court?0x664638:cream)
  m.face(0,1.061,.125,w-.168,2.12,paint)
  if(detail!==2)return
  fixed(m,id,f.yaw,w,false,court)
  if(court){
    for(const k of [-1,1]){
      m.box(k*w*.202,1.674,.144,w*.284,.554,.052,0x24463b)
      m.box(k*w*.202,.965,.144,w*.284,.554,.052,0x24463b)
      m.box(k*w*.202,.357,.144,w*.284,.447,.052,0x24463b)
    }
    m.box(w*.315,.99,.174,.061,.109,.088,0xb0a060,STEEL)
  }else{
    if(id===220675428){
      m.face(0,1.36,.148,w*.712,.936,paint,WOOD)
    }else{
      m.box(0,1.58,.149,w*.576,.737,.065,cream)
      m.face(0,1.582,.186,w*.497,.667,0x64767d,GLASS)
      m.box(0,1.58,.191,.026,.684,.021,cream)
      m.box(0,1.58,.191,w*.494,.027,.021,cream)
    }
    for(const s of [-1,1])m.box(w*.201*s,.63,.141,w*.297,.96,.048,paint)
    m.box(w*.315,.991,.173,.066,.125,.088,0x999080,STEEL)
  }
  m.box(0,.018,.144,w+.077,.083,.289,sill,STONE)
  const canopy=Math.min(2.005,w+.51)
  m.box(0,2.326,.332,canopy,.145,.719,court?0x896b54:0x6c6a64)
  m.box(0,2.247,.304,canopy-.081,.076,.673,cream)
  if(canopy+.635<f.w){
    m.box(-w*.73,1.159,.073,.292,.25,.152,black)
    m.box(-w*.73,1.287,.085,.356,.054,.17,0x55524b)
    m.box(w*.683,1.839,.084,.171,.321,.142,black)
    m.box(w*.683,1.85,.141,.121,.229,.088,0xd8c692)
  }
}

type Door={x:number,w:number,garage:boolean}
export function homeEntries(b:Block,e:Edge){
  const villas=villaRows.get(b.id)
  if(villas&&b.name==='Garden Villas')return villaEntries(villas,e)
  const c=b.city,front=c?.front,w=e.length,doors:Door[]=[]
  if(c?.garage){
    const [x,z,width]=c.garage
    if(distSq(x,z,e.a,e.b)<.022){
      const centre=local(0,0,-e.yaw,x-e.x,z-e.z)[0]
      if(width>5.07){
        for(const side of [-1,1])doors.push({x:centre+side*(width+.22)*.25,w:width*.5-.11,garage:true})
      }else doors.push({x:centre,w:width,garage:true})
    }
  }
  if(!c||w<1.65||!front||distSq(...front,e.a,e.b)>.022)return doors
  const garage=c.style==='garage'&&b.kind!=='shed'
  const count=garage&&w>5.67?Math.max(2,Math.round(w/3.58)):
    c.style==='terrace'&&w>12?Math.max(2,Math.round(w/7.7)):1
  const width=Math.min(w/count-.42,garage?2.799:1.148)
  const margin=Math.max(0,w*.5-width*.5-.417)
  const target=local(0,0,-e.yaw,front[0]-e.x,front[1]-e.z)[0]
  for(let j=0;j<count;j++){
    const x=count>1?(j+.5-count*.5)*w/count:clamp(target,-margin,margin)
    doors.push({x,w:width,garage})
  }
  return doors.sort((a,b)=>a.x-b.x)
}

// Keep ground-floor window bays in the actual clear spans between the
// doors. This matters on a townhouse, where several openings share a wall.
export function clearSpans(w:number,doors:Door[]){
  const spans:[number,number][]=[]
  let a=-w*.5
  for(const door of doors){
    const h=door.w*.5+.319
    if(door.x-h>a)spans.push([a,door.x-h])
    a=door.x+h
  }
  if(a<w*.5)spans.push([a,w*.5])
  return spans
}

function windows(f:Wall,plan:Plan|undefined,e:Edge,frame:[number,number],y:number,h:number,j:number,side:boolean){
  const [a,b]=frame,{w,m,detail,style,id}=f
  const size=b-a,x=(b+a)*.5
  if(size<.003||h<.025)return
  const court=style==='courtyards',terrace=style==='terrace'
  const wall=side?(court?0xd1cabc:id===220675423?0xddd8c8:id===220675428?0x767d80:
    [0xc6bca9,0xd1cdbd,0xa4a39d,0xb8baae,0xaeaca3][Math.abs(id)%5]):f.wall
  const pitch=court?3.56:terrace?3.42:3.89
  const blind=w<2.79||!court&&w<6.33&&f.seed%5===1||size<2.021
  if(blind){
    m.face(x,y+h*.5,0,size,h,wall,side?SLATS:BRICK)
    return
  }
  const n=Math.max(1,Math.round(size/pitch)),step=size/n
  const kind=terrace&&!side?BRICK_BAY:HOUSE_BAY
  const u=f.seed+Math.round(x*1.66),v=f.seed+j-(side?1024:0)
  m.face(x,y+h*.5,0,size,h,wall,kind,0,[u,v,u+n,v+1],.83,.987)
  if(detail<2)return
  const pane=step*(kind===BRICK_BAY?.536:.457),hh=h*(kind===BRICK_BAY?.506:.473)
  for(let i=0;i<n;i++){
    const u=a+step*(i+.5),cy=y+h*.57
    if(plan?.at(...local(e.x,e.z,e.yaw,u,.4)))continue
    const stone=court?0xc0ad92:sill
    m.box(u,cy-hh*.5-.042,.047,pane+.174,.096,.167,stone,STONE)
    if(court||side){
      m.box(u,cy+hh*.5+.027,.039,pane+.144,.089,.108,cream)
      for(const s of [-1,1])m.box(u+s*(pane*.5+.022),cy,.028,.072,hh+.094,.095,cream)
      if(court){
        for(const k of [-1,1]){
          m.box(u+pane*k*.25,cy,.014,.019,hh,.041,cream)
          m.box(u,cy+hh*k*.29,.014,pane,.019,.041,cream)
        }
      }else if(step>2.37&&id%5!==0){
        const shutters=id===220675423?0x885852:id===220675428?0x9c5a30:[0x39494a,0x724440,0x30485c,0x4a4745][Math.abs(id)%4]
        const width=Math.min(.341,step*.109)
        for(const k of [-1,1]){
          const q=u+k*(pane+width+.159)*.5
          m.box(q,cy,.061,width,hh+.083,.086,shutters,SLATS)
          m.box(q,cy,.111,width,.065,.026,shutters)
        }
      }
    }else{
      if(id%4===2&&w>5.7)for(const s of [-1,1])
        m.box(u+s*(pane*.5+.164),cy,.05,.237,hh+.086,.091,0x3e4a4b,SLATS)
      if(id%3===0)m.box(u,cy+hh*.5+.076,.032,pane+.145,.131,.12,0x9d6c50,BRICK)
    }
  }
}

export function homeFacade(f:Wall,e:Edge,b:Block,plan?:Plan,inside=false,gfx?:Graphics){
  const {m,w,style,levels,hi,detail}=f
  const court=style==='courtyards',garage=style==='garage'
  const doors=inside?[]:homeEntries(b,e)
  const grade=(u:number)=>plan?plan.terrain.at(...local(e.x,e.z,e.yaw,u,.216))-b.base:0
  const front=b.city?.front
  const street=plan&&front?plan.terrain.at(...front)-b.base:0
  const basement=garage?.07:court?.183:.216
  // Private homes on the west slope can have a walkout basement.
  // Align the window row with its landing and retain the measured ridge.
  const floor=clamp(street,-1.212,Math.max(0,hi-levels*2.427))+basement
  m.face(0,(floor-5.62)*.5,0,w,floor+5.62,0x887f74,STONE,0,undefined,.53,.931)
  if(garage||w<1.6){
    m.face(0,(hi+floor)*.5,0,w,hi-floor,f.wall,BRICK,0,undefined,.86,.98)
  }else{
    const h=(hi-floor)/levels,side=court||levels===2&&b.kind==='house'&&(!!b.city?.wing||b.id%5<2)
    for(let j=0;j<levels;j++){
      const y=floor+j*h
      if(j===0&&doors.length){
        const spans=clearSpans(w,doors)
        let u=-w*.5
        for(const span of spans){
          if(span[0]>u+.004)m.face((u+span[0])*.5,y+h*.5,0,span[0]-u,h,f.wall,BRICK)
          windows(f,plan,e,span,y,h,j,false)
          u=span[1]
        }
        if(w*.5>u+.004)m.face((u+w*.5)*.5,y+h*.5,0,w*.5-u,h,f.wall,BRICK)
      }else windows(f,plan,e,[-w*.5,w*.5],y,h,j,j>0&&side)
    }
    if(detail&&side){
      m.box(0,floor+h,.049,w+.019,.168,.149,cream)
      for(const s of [-1,1])m.box(s*(w*.5-.057),hi-h*.5,.049,.112,h,.117,cream)
      // A lower wing can have the same number of window rows as the
      // main house. Its porch still has to clear the actual threshold.
      const cap=doors.reduce((y,d)=>Math.max(y,grade(d.x)+2.782),floor+h+.27)
      if(!court&&w>3.94&&doors.some(d=>!d.garage)&&b.city?.wing&&cap<hi-.117){
        const width=w+.398,edge=cap-.319
        m.quad([-width/2,cap,.028],[-width/2,edge,1.118],[width/2,edge,1.118],[width/2,cap,.028],b.city.roof,ROOF)
        m.box(0,edge-.052,1.085,width,.146,.152,b.id===220675428?0x905634:cream)
        m.box(0,edge-.113,.576,width-.046,.049,1.051,cream)
        for(const sign of [-1,1]){
          const x=sign*width*.5
          m.quad([x,edge-.126,.026],[x,edge-.126,1.123],[x,edge,1.123],[x,cap,.026],cream)
          m.box(sign*(width*.5-.347),edge-.22,.391,.109,.157,.783,cream)
        }
      }
    }
    if(detail===2&&w>4.1&&(court||f.seed%3===0)&&doors.every(d=>Math.abs(d.x-w*.46)>1.27)){
      const u=w*.5-.209,y=clamp(grade(u),-2,2)
      m.box(u,(hi+y)*.5,.093,.098,hi-y,.139,cream)
      m.box(u,y+.121,.133,.104,.248,.161,anodized)
    }
  }
  if(!detail||!plan)return
  for(const d of doors){
    if(plan.at(...local(e.x,e.z,e.yaw,d.x,.57)))continue
    const dy=clamp(grade(d.x),-3.1,2.3)
    m.frame(d.x,dy,0,0,()=>{
      if(d.garage)garageDoor(m,d.w,detail,b.id,Math.sign(d.x))
      else{
        homeDoor(f,d.w)
        if(detail===2&&b.city?.number&&gfx)addressPlate(m,gfx,b.city.number)
      }
    })
  }
}
