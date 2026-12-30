import type {Room} from './room.ts'
import {local,type Pt} from './geo.ts'
import {LIGHT,PAINT,STEEL,STONE,WOOD,type V} from './mesh.ts'
import {silver} from './furniture.ts'

export function guard(r:Room,x:number,y:number,z:number,w:number,a=0,body=0,bottom=.26,physical=true){
  const {m}=r
  m.frame(x,y,z,a,()=>{
    m.box(0,.055,0,w,.106,.081,0x505456,STEEL)
    m.box(0,1.148,0,w,.049,.049,0x9fa5a5,STEEL)
    if(body)m.box(0,.59,0,w,1.115,bottom,body,PAINT)
    else{
      r.glass.face(x,y+.588,z,w,1.082,0x92acb5,0,a)
      const n=Math.ceil(w/1.5)
      for(let i=0;i<=n;i++){
        m.box(i*w/n-w/2,.572,0,.021,1.124,.039,0x8f9799,STEEL)
      }
    }
  })
  if(physical&&Math.abs(y)<.07)r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.052,1.16,true)
}

type FlightOptions={
  from:Pt,to:Pt,width:number,lower:number,upper?:number,y:number,rise:number,landing?:number,
  openRail?:number,draw?:boolean,edge?:number,steps?:number,firstSteps?:number,openRisers?:boolean,brushed?:boolean,level?:number,timber?:boolean,pair?:boolean,glazed?:boolean,clearUnder?:boolean
}
// A continuous movement surface follows the two stepped runs and the level
// half-landing. Bind it on both floors so walking back down follows the same path.
export function flight(r:Room,o:FlightOptions){
  const {from,to,width,lower,y,rise,landing=1.54,edge=0xc92435,steps=13,brushed=false}=o
  const length=Math.hypot(to[0]-from[0],to[1]-from[1])
  const a=Math.atan2(from[1]-to[1],to[0]-from[0])
  // The plan can show a different tread count on the run arriving at the
  // upper door. Keep both walking slopes and the drawn landing in register.
  const first=o.firstSteps??steps,total=first+steps,split=first/total
  const tread=(length-landing)/total,riser=rise/total,halfW=width*.5
  const m=r.m,active=o.pair||o.level===undefined?r.level===lower||r.level===(o.upper??lower+1):r.level===o.level
  if(active){
    r.stairs.push({bottom:r.world(...from),top:r.world(...to),width,entryRiser:riser,lower,upper:o.upper,y:y+r.y,rise,landing,split,level:o.level})
    for(const s of [-1,1]){
      const left=local(...from,a,0,s*halfW),right=local(...to,a,0,s*halfW)
      // An entrance can lead beneath the high end of the first run. A
      // single floor-to-handrail barrier would also fence off the entrance.
      if(o.clearUnder&&!landing){
        for(let j=0;j<total;j++){
          const at=(k:number)=>r.world(...local(...left,a,k*tread,0))
          r.barriers.line(at(j),at(j+1),.079,r.y+y+j*riser-.208,r.y+y+(j+1)*riser+1.22,true,r.l)
        }
      }else r.barriers.line(r.world(...left),r.world(...right),.079,r.y+y-.21,r.y+y+rise+1.22,true,r.l)
      r.marks.push([...r.world(...left),...r.world(...right),1.121])
    }
  }
  if(o.draw===false)return
  m.frame(from[0],y,from[1],a,()=>{
    const silverBar=0xbec2c5,side=brushed?.124:.152
    const e=halfW+.037
    if(landing>0)m.box(first*tread+landing*.5,rise*split-.145,0,landing+.038,.29,width,0xa7a7a4,STONE)
    for(const j of [0,1]){
      const count=j?steps:first,run=tread*count
      const x0=j*(first*tread+landing),y0=j*rise*split
      for(let i=0;i<count;i++) {
        const x=x0+i*tread,h=y0+(i+1)*riser
        const thickness=o.openRisers?.062:riser*1.44
        m.box(x+tread*.5,h-thickness*.5,0,tread+.016,thickness,width-.072,o.timber?0xb87b47:0xa6a5a4,o.timber?WOOD:STONE)
        m.box(x+.024,h-.009,0,.058,.021,width-.181,o.timber?0x804921:0x57585b,o.timber?WOOD:STEEL)
        if(!o.openRisers)m.box(x-.012,h-riser*.616,0,.019,.049,width-.15,o.timber?0xb57540:brushed?0xffede3:0xd3d8d5,o.timber?WOOD:brushed?LIGHT:STEEL)
        for(const s of [-1,1])m.box(x+tread*.5,h+.002,s*(halfW-.097),tread+.007,.013,.046,0xfff4d9,LIGHT)
      }
      if(!o.openRisers)m.quad([x0,y0-.216,-halfW],[x0+run,y0+count*riser-.216,-halfW],[x0+run,y0+count*riser-.216,halfW],[x0,y0-.216,halfW],edge,PAINT)
    }
    const cuts=[[0,0],[first*tread,rise*split],[first*tread+landing,rise*split],[length,rise]]
    for(const dir of [-1,1]) {
      const z=e*dir
      for(let j=0;j<3;j++){
        if(j===1&&!landing)continue
        const [x0,h]=cuts[j],[x1,h1]=cuts[j+1]
        const outer=z+side*.5*dir,inner=z-side*.5*dir
        const face=(v:number,b:number,top:number,sign:number,color:number,kind=PAINT)=>{
          const p:V[]=[[x0,h+b,v],[x1,h1+b,v],[x1,h1+top,v],[x0,h+top,v]]
          if(sign<0)p.reverse()
          m.quad(p[0],p[1],p[2],p[3],color,kind)
        }
        if(o.glazed){
          face(outer,-.273,.03,dir,edge)
          face(inner,-.273,.03,-dir,edge)
          r.glass.quad(m.world(x0,h-.041,z),m.world(x1,h1-.041,z),m.world(x1,h1+1.129,z),m.world(x0,h+1.129,z),0x274283,0)
          m.rail([x0,h+1.121,z],[x1,h1+1.121,z],.025,.025,silver,7,STEEL)
          const n=Math.ceil((x1-x0)/1.527)
          for(let k=0;k<=n;k++){
            const d=k/n,x=x0+(x1-x0)*d,Y=h+(h1-h)*d
            m.box(x,Y+.571,z,.022,1.121,.041,edge,STEEL)
          }
          continue
        }
        if(o.openRail){
          face(outer,-.294,.047,dir,edge)
          face(inner,-.294,.047,-dir,edge)
          const u=z-side*.54,v=z+side*.54
          m.quad([x0,h+.047,v],[x1,h1+.047,v],[x1,h1+.047,u],[x0,h+.047,u],edge,PAINT)
          m.quad([x0,h-.294,u],[x1,h1-.294,u],[x1,h1-.294,v],[x0,h-.294,v],edge,PAINT)
          for(const l of [.171,1.014,1.119]) {
            const rr=l>1.1?.044:.019
            m.rail([x0,h+l,z],[x1,h1+l,z],rr,rr,l>1.1?o.openRail:0x282d34,7,PAINT)
          }
          const n=Math.ceil((x1-x0)/.153)
          for(let k=0;k<=n;k++){
            const dx=k/n,x=x0+(x1-x0)*dx,H=h+(h1-h)*dx
            const thick=k%8===0||k===n
            m.box(x,H+.546,z,thick?.042:.019,1.104,thick?.042:.019,thick?o.openRail:0x2d3234,PAINT)
          }
          continue
        }
        face(outer,-.294,1.114,dir,edge,o.timber?WOOD:PAINT)
        face(inner,-.294,1.114,-dir,edge,o.timber?WOOD:PAINT)
        const right=z+side*.5,left=z-side*.5
        m.quad([x0,h+1.114,right],[x1,h1+1.114,right],[x1,h1+1.114,left],[x0,h+1.114,left],edge,PAINT)
        m.quad([x0,h-.294,left],[x1,h1-.294,left],[x1,h1-.294,right],[x0,h-.294,right],edge,PAINT)
        m.rail([x0,h+.945,inner-dir*.081],[x1,h1+.945,inner-dir*.081],.024,.024,o.timber?0xffdc99:silverBar,9,o.timber?LIGHT:STEEL)
        const n=Math.ceil((x1-x0)/1.7)
        for(let i=0;i<n;i++){
          const x=x0+(x1-x0)*(i+.5)/n,y=h+(h1-h)*(i+.5)/n
          m.rail([x,y+.941,inner-dir*.081],[x,y+.854,inner],.013,.013,silver,5,STEEL)
          if(o.timber)continue
          const v=x0+(x1-x0)*i/n,H=h+(h1-h)*i/n
          m.box(v,H+.413,outer,.009,1.381,.019,brushed?0xfffcf8:0x8b2733,brushed?LIGHT:0)
        }
      }
      for(const j of [0,1]){
        const h=rise*j,x=length*j
        if(o.openRail||o.glazed)continue
        m.box(x,h+.41,z,.037,1.407,side,edge,PAINT)
        m.rail([x,h+.948,z-dir*.148],[x+(2*j-1)*.238,h+.948,z-dir*.148],.026,.026,silverBar,8,STEEL)
      }
    }
  })
}

// On other levels, close off the mouths of a stair void with a rail.
export function stopAtEnd(r:Room,pt:Pt,width:number,a:number,height=1.15){
  r.wall(local(...pt,a,-width*.5,0),local(...pt,a,width*.5,0),.062,height,true)
}

// A folded stair, with the turn on an intermediate slab. Switch the active
// floor at the start of each run. Both directions share the same landing.
export function returnStair(r:Room,x:number,z:number,a:number,width:number,run:number,landing:number,rise:number,lower:number,timber=false,mirror=1,rearOpening=0,clearBelow=false,treads?:number) {
  if(r.level!==lower&&r.level!==lower+1)return
  const upper=r.level>lower,y=upper?-rise:0,m=r.m
  const p=(u:number,v:number)=>local(x,z,a,u,v)
  const depth=rise*.5
  const o={width:width-.135,lower,landing:0,firstSteps:treads?Math.ceil(treads/2):undefined,
    steps:treads?Math.floor(treads/2):Math.round(rise/.72),edge:timber?0xaa7146:0x8b9292,
    timber,draw:!upper,pair:true,rise:depth}
  const k=width*.5*mirror
  flight(r,{...o,from:p(-k,0),to:p(-k,-run),level:lower,y})
  flight(r,{...o,from:p(k,-run),to:p(k,0),level:lower+1,y:y+depth})
  r.stairs.push({bottom:r.world(...p(0,-run+.008)),top:r.world(...p(0,-run-landing)),width:width*2+.03,lower,
    level:r.level,y:r.y+y+depth,rise:0,landing:0})
  const barrier=(u:number,v:number,U:number,V:number)=>{
    const p0=r.world(...p(u,v)),p1=r.world(...p(U,V))
    const bottom=clearBelow&&u!==U?depth-.184:-.2
    const radius=width<1.2&&u===U?.049:.071
    r.barriers.line(p0,p1,radius,r.y+y+bottom,r.y+y+rise+1.226,true,r.l)
    r.marks.push([...p0,...p1,1.139])
  }
  for(const s of [-1,1])barrier(width*s,-run,width*s,-run-landing)
  if(rearOpening>0)for(const s of [-1,1])barrier(s*rearOpening*.5,-run-landing,s*width,-run-landing)
  else barrier(-width,-run-landing,width,-run-landing)
  if(upper)return
  m.frame(x,y+depth,z,a,()=>{
    m.box(0,-.137,-run-landing/2,2*width+.037,.274,landing+.009,timber?0xab703d:0x8e8b86,timber?WOOD:STONE)
    const col=timber?0xa46d41:0x989994,mat=timber?WOOD:STEEL
    for(const s of [-1,1]){
      m.box(width*s,.427,-run-landing/2,.143,1.393,landing,col,mat)
      m.box((width-.085)*s,.963,-run-landing/2,.039,.041,landing,0xffe6b4,LIGHT)
    }
    const length=rearOpening>0?width-rearOpening/2+.07:2*width+.14
    for(const x of rearOpening>0?[-1,1]:[0]){
      const u=x*(width+.07-length/2)
      m.box(u,.427,-run-landing,length,1.393,.147,col,mat)
      m.box(u,.963,-run-landing+.084,length-(rearOpening>0?.164:.312),.041,.039,0xffdf9e,LIGHT)
    }
  })
}

// A fan of tapered treads between two landings. Keep the arc in room
// coordinates for the slab, and transform it only once for physics.
export type RadialStair={
  x:number,z:number,start:number,sweep:number,radius:number,width:number,
  rise:number,lower:number,steps:number,side?:number,openOuter?:boolean
}
function radial(q:RadialStair,i:number,offset=0):Pt{
  const a=q.start+q.sweep*i/q.steps,d=q.radius+offset
  return [q.x+Math.cos(a)*d,q.z+Math.sin(a)*d]
}
export function radialCut(q:RadialStair){
  const edge=(s:number)=>Array.from({length:q.steps+1},(_,i)=>radial(q,i,s*(q.width*.5+.051)))
  return [...edge(-1),...edge(1).reverse()]
}
export function radialStair(r:Room,q:RadialStair){
  const {width,rise,lower,steps,start,sweep,radius}=q
  if(r.level!==lower&&r.level!==lower+1)return
  const {m}=r,y=r.level===lower?0:-rise,rr=width/2
  const position=(j:number,a:number)=>radial(q,j,a)
  const base=r.y+y,t=rise/steps
  r.stairs.push({bottom:r.world(...position(0,0)),top:r.world(...position(steps,0)),width,
    lower,y:base,rise,landing:0,arc:{center:r.world(q.x,q.z),start:start-r.yaw,sweep,radius}})
  for(let i=0;i<steps;i++){
    const Y=t*(i+1)
    const rect=(p:number,u:number,d=rr)=>[position(p,-d),position(p,d),position(u,d),position(u,-d)]
    if(r.level===lower){
      const ring=rect(i,i+1,rr+.024)
      m.slab(ring,Y,0xb2a898,STONE)
      m.slab(rect(i,i+.13,rr-.081),Y+.003,0x675d52,STEEL)
      const [[x,z],[u,v]]=ring
      m.quad([x,Y,z],[u,Y,v],[u,Y-t-.021,v],[x,Y-t-.021,z],0x91877a,STONE)
      m.slab(ring,Y-.26,0xd7d2c5,PAINT,[],true)
    }
    for(const s of [-1,1]){
      const p=position(i,s*(rr+.049)),q2=position(i+1,s*(rr+.049))
      const P=r.world(...p),Q=r.world(...q2)
      const exposed=s>0&&q.openOuter
      r.barriers.line(P,Q,.075,base-.133,base+(exposed?Y+1.115:rise+2.908),!exposed,r.l)
      r.marks.push([...P,...Q,exposed?1.112:2.54])
      if(r.level!==lower)continue
      const a=Math.atan2(p[1]-q2[1],q2[0]-p[0])
      if(exposed){
        m.quad([p[0],Y-t+.78,p[1]],[q2[0],Y+.78,q2[1]],[q2[0],Y-.26,q2[1]],[p[0],Y-t-.26,p[1]],q.side??0xc8c4bc,STONE)
        const [x,z]=position(i,rr-.03),[u,v]=position(i+1,rr-.03)
        m.quad([u,Y+.772,v],[x,Y-t+.772,z],[x,Y-t-.173,z],[u,Y-.173,v],q.side??0xc8c4bc,STONE)
        m.tube([p[0],Y-t+.778,p[1]],[q2[0],Y+.778,q2[1]],.049,.049,0xd2cabc,7,STONE)
        m.rail([x,Y-t+.967,z],[u,Y+.967,v],.032,.032,silver,7,STEEL)
        if(i%2===0)m.rail([x,Y-t+.689,z],[x,Y-t+.968,z],.018,.018,silver,6,STEEL)
        continue
      }
      m.box((p[0]+q2[0])*.5,rise*.5+1.32,(p[1]+q2[1])*.5,
        Math.hypot(p[0]-q2[0],p[1]-q2[1])+.022,rise+2.67,.141,q.side??0xe1dace,PAINT,a)
      const [X,Z]=position(i,s*(rr-.117)),[U,V]=position(i+1,s*(rr-.117))
      m.rail([X,Y+.926-t,Z],[U,Y+.926,V],.033,.033,0xa58c66,8,STEEL)
      if(i%3===0)m.rail([X,Y+.886-t,Z],[p[0],Y+.798-t,p[1]],.021,.021,silver,6,STEEL)
      if(i%4===1){
        const [L,H]=position(i+.5,s*(rr-.035))
        m.box(L,Y+.269,H,.142,.053,.038,0xffe4b7,LIGHT,a)
      }
    }
  }
  // Only the appropriate end opens onto each floor.
  const i=r.level===lower?steps:0
  const p=position(i,-rr),q2=position(i,rr)
  r.wall(p,q2,.056,r.h)
  m.box((p[0]+q2[0])/2,r.h/2,(p[1]+q2[1])/2,2*rr+.106,r.h,.125,0xc4bca6,PAINT,
    Math.atan2(p[1]-q2[1],q2[0]-p[0]))
}
