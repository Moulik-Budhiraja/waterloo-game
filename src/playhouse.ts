import {animated} from './things/night-light-rendering/anchors.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {clamp,local,inRing,segments,type Ring,type Pt} from './geo.ts'
import type {Room} from './room.ts'
import {mlStops} from './languages-plan.ts'
import {pi,half,ink,ivory} from './furniture.ts'
import {PAINT,CARPET,STEEL,WOOD,LIGHT,PLASTER,STONE,UPHOLSTERY,SLATS,type V} from './mesh.ts'
import {fanLevel,radialPoint,steppedFan,type Fan} from './fan.ts'

// The 2019 box office chart has four aisles, two companion pairs and a
// different number of places from the symbols in the facilities drawing.
// Each group runs from the centre outwards on one side of the auditorium.
export const tofaBanks=[[2,3,5],[3,5,6],[4,5,7],[5,6,8],[6,7,8],[7,7,8],[8,8,8],[9,9,8],[3,10,8],[0,10,8],[1,5,4]]
const C=-.958,Z=-23.15
const fanOrigin={x:C,z:Z,angle:0},from=(u:number,v:number):Pt=>[C+u,Z+v]
const outer=(radius:number)=>Math.min(1.704,1.107+Math.asin(Math.min(1,4.491/radius)))
const opening=15.286
const apron=3.961
const arc=(radius:number,limit:number,steps:number):Ring=>Array.from({length:steps+1},(_,i)=>radialPoint(fanOrigin,radius,limit*(1-2*i/steps)))
export const stageWell:Ring=[from(-6.304,-8.874),from(6.304,-8.874),from(6.304,-1.789),...arc(opening,outer(opening),54),from(-6.304,-1.789)]
const stageY=.884-mlStops[1],foot=stageY-.311
const stage:Ring=[from(-5.105,-2.252),from(5.105,-2.252),from(4.802,-.69),from(3.004,2.558),from(0,3.566),from(-3.004,2.558),from(-4.802,-.69)]
// A continuous tread follows the polygonal apron. Use the same mitres
// for the riser, the light strip and the slope sampled by the walker.
const lip:Ring=[from(-5.445,-2.252),from(5.445,-2.252),from(5.123,-.562),from(3.237,2.839),from(0,3.928),from(-3.237,2.839),from(-5.123,-.562)]
export function apronHeight(x:number,z:number){
  if(z< -25.385&&Math.abs(x-C)<5.157)return stageY
  const r=Math.hypot(x-C,z-Z)
  if(r>6.18)return
  let d=Infinity
  for(let j=1;j<stage.length;j++){
    const [u,v]=stage[j],[a,b]=stage[(j+1)%stage.length]
    d=Math.min(d,((z-v)*(a-u)-(x-u)*(b-v))/Math.hypot(b-v,a-u))
  }
  if(d<-.526)return
  return foot+(stageY-foot)*clamp((d+.482)/.62,0,1)
}
export function ceilingBelow(x:number,z:number){
  if(z< -25.487)return 6.44
  return clamp(.268+.349*(Math.hypot(x-C,z-Z)-4.691),.232,3.682)
}
export function overAudience(x:number,z:number,n:number){
  if(n===1)return Math.abs(x-C)<6.157&&z< -25.029||Math.hypot(x-C,z-Z)<5.903
  return inRing(x,z,stageWell)||Math.abs(x-C)<15.143&&z< -8.575&&z> -25.71
}
export function tofaPresentation(r:Room):Fan{
  const fit=r.plan.data.assembly?.['ML-2']?.[6]
  if(!fit||fit.radii.length!==tofaBanks.length)throw Error('Missing theatre tier dimensions')
  const centre=pi/6-.014,side=pi/3+.019,width=.955
  return {
    x:fit.x,z:fit.z,angle:0,name:'ML 259',radii:fit.radii,
    height:fit.radii.map((d,i)=>i===0?foot:(i-10)*.3347),
    front:apron,back:14.611,aisles:[-side,-centre,centre,side],aisleWidth:width,
    edges:d=>[-outer(d),outer(d)],
    places:(row,distance)=>{
      const seat=tofaBanks[row],gap=Math.asin(width*.5/distance)
      const opening=row<6?1.018:row<8?.622:4.15
      const banks:{from:number,to:number,n:number}[]=[]
      for(const dir of [-1,1]){
        const add=(min:number,max:number,n:number)=>{
          if(n)banks.push({from:dir>0?min:-max,to:dir>0?max:-min,n})
        }
        const inner=Math.asin(opening/distance)
        if(row===10)add(inner,inner+.046,1)
        else add(inner,centre-gap,seat[0])
        add(row===10?side-gap-.203:centre+gap,side-gap,seat[1])
        add(side+gap,Math.min(outer(distance)-.005,side+gap+seat[2]*.566/distance),seat[2])
      }
      return banks
    }
  }
}
const black=0x1f1e23
function show(r:Room){
  const rig=new T.Group(),material=new T.MeshBasicMaterial({color:0xffc27a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.173,side:T.DoubleSide})
  const surfaces:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>[]=[]
  const start=(i:number)=>{
    const d=new T.Mesh(new T.CircleGeometry(1,54),material.clone())
    d.rotation.x=-half
    d.scale.set(1.248,1.486,1)
    const t=new T.Mesh(new T.ConeGeometry(1.227,4.637,36,1,true),material.clone())
    animated.set(d,'spill');animated.set(t,'stage')
    rig.add(d,t);surfaces.push(d,t)
    d.position.set(C+(i-1)*2.042,stageY+.021,Z+.16)
    t.position.set(d.position.x,stageY+2.327,d.position.z)
  }
  let cue=0
  const [X,L]=r.world(C+3.851,Z-.718)
  const switcher=r.activity.interact(X,r.y+stageY,L,words('playhouse.action.bring-up-the-stage-lights'),note=>{
    if(!surfaces.length){
      for(let i=0;i<3;i++)start(i)
      r.group.add(rig)
      r.cleanup.push(()=>{for(const part of surfaces){part.geometry.dispose();part.material.dispose()}material.dispose()})
    }
    cue=(cue+1)%4
    relabel(switcher,words((['playhouse.action.bring-up-the-stage-lights','playhouse.action.try-the-blue-wash','playhouse.action.run-the-moving-lights','playhouse.action.blackout'] as const)[cue]))
    note(cue?523:311,.044,.133,0)
    rig.visible=!!cue
  },2.59)
  switcher.repeat=true
  r.activity.animate((dt,p)=>{
    if(!cue)return
    for(const [j,light] of surfaces.entries()){
      const i=j>>1,motion=cue===3,phase=p.elapsed*1.403+i*1.93
      const u=C+(i-1)*2.041+(motion?Math.cos(phase)*.965:0)
      const v=Z+.316+(motion?Math.sin(phase)*1.041:0)
      light.position.x=u;light.position.z=v
      light.material.color.setHex((cue===1?[0xffc88a,0xffeece,0xffc88a]:cue===2?[0x335fff,0x9ee7ff,0x335fff]:[0xff524d,0x7c7dff,0xffac27])[i])
      light.material.opacity=(j%2?.039:.352)*(motion?.791+.19*Math.sin(phase):1)
    }
  })
}
function stageSet(r:Room){
  const {m}=r
  const step=(stageY+foot)/2
  m.slab(lip,step,0x363438,PAINT)
  for(const [a,b,w,yaw] of segments(lip,true)){
    m.box((a[0]+b[0])/2,step-.094,(a[1]+b[1])/2,w,.188,.043,black,STEEL,yaw)
    m.box((a[0]+b[0])/2,step+.002,(a[1]+b[1])/2,w,.013,.044,0xc8beae,STEEL,yaw)
  }
  m.slab(stage,stageY,0x39373c,PAINT)
  for(const [a,b,w,yaw] of segments(stage,true)){
    m.box((a[0]+b[0])*.5,stageY-.162,(a[1]+b[1])*.5,w,.332,.069,black,STEEL,yaw)
    m.box((a[0]+b[0])*.5,stageY+.002,(a[1]+b[1])*.5,w,.013,.043,0x898580,STEEL,yaw)
  }
  // 33 ft 6 in wide thrust stage, 16 ft grid, recessed central entrance.
  m.box(C,stageY+3.739,Z-2.315,10.339,2.761,.155,black)
  for(const [x,w] of [[0,5.344],[-4.701,1.013],[4.701,1.013]]){
    m.box(C+x,stageY+1.196,Z-2.315,w,2.441,.155,black)
    r.barriers.box(...r.world(C+x,Z-2.315),w,.18,r.yaw,r.y+stageY-.423,3.695,true,r.l)
  }
  for(const s of [-1,1]){
    const x=C+s*4.714
    for(let j=0;j<8;j++){
      const X=x+(j-3.5)*.143
      m.post(X,stageY-.013,Z-2.12+Math.sin(j*2.014)*.092,4.479,.103,j%3===0?0x242126:0x333039,7,.087,UPHOLSTERY)
    }
    m.box(C+s*2.515,stageY+2.13,Z-1.92,.214,4.272,.389,0x36333a,PAINT)
    m.box(C+s*3.13,stageY+3.164,Z-1.887,.552,1.359,.474,0x17191a)
  }
  m.box(C,stageY+4.294,Z-1.98,10.398,.329,.347,ink)
  m.box(C,stageY+2.062,Z-2.208,4.822,4.208,.083,0xbbb7b0,PLASTER)
  for(let j=-3;j<=3;j++){
    const z=Z+1.036+j*1.02
    m.tube([C-5.014,stageY+4.878,z],[C+5.014,stageY+4.878,z],.082,.082,ink,7,STEEL)
    for(const s of [-1,1])m.tube([C+s*4.792,stageY+4.878,z],[C+s*4.792,4.19,z],.043,.043,ink,7,STEEL)
    if(j===-3||j===3||j===0)for(let k=-3;k<=3;k++){
      const x=C+k*1.297
      m.post(x,stageY+4.477,z,.364,.151,ink,10,.118,PAINT)
      m.post(x,stageY+4.455,z,.034,.094,k%2?0xffeac1:0xc3daef,10,.094,LIGHT)
    }
  }
  for(const d of [5.666,9.936,13.881]){
    const ring=arc(d,outer(d)-.072,32)
    for(const [i,p] of ring.slice(1).entries()){
      const [x,z]=ring[i],[u,v]=p,w=Math.hypot(x-u,z-v)
      const yaw=Math.atan2(z-v,u-x)
      m.box((x+u)/2,3.019,(z+v)/2,w+.021,.262,.645,black,STEEL,yaw)
      m.tube([x,3.64,z],[u,3.64,v],.04,.04,black,6,STEEL)
      m.post(x,3.09,z,1.161,.028,ink,6)
      if(!(i%2)){
        m.post(x,2.619,z,.38,.141,black,8,.106,STEEL)
        m.post(x,2.591,z,.033,.086,i%3?0xffe9b9:0xb1b8ce,10,.086,LIGHT)
      }
    }
  }
  const u=C+4.035,v=Z-.984
  m.box(u,stageY+.395,v,.729,.79,.467,ink,STEEL)
  r.barriers.box(...r.world(u,v),.735,.468,r.yaw,r.y+stageY,.851,false,r.l)
  for(let j=-3;j<=3;j++){
    m.box(u+j*.08,stageY+.805,v,.022,.013,.337,0x424144)
    m.box(u+j*.08,stageY+.84,v+.084*Math.sin(j*2),.054,.054,.064,ivory)
    m.box(u+j*.08,stageY+.843,v-.158,.039,.026,.036,j%3?0xfab14b:0x91e5fb,LIGHT)
  }
  show(r)
}
function bowl(r:Room){
  const f=tofaPresentation(r)
  const {m}=r
  r.zone('Theatre of the Arts',C,-16.781,29.667,18.144)
  r.decks.push((x,z)=>{
    if(!inRing(x,z,stageWell))return
    const d=Math.hypot(x-C,z-Z)
    const edge=apronHeight(x,z)
    if(edge!==undefined)return edge
    if(d<apron+.627)return foot
    return fanLevel(f,d)
  })
  steppedFan(r,f)
  const lower:Ring=[from(-5.164,-2.363),from(5.164,-2.363),...arc(apron+.012,outer(apron),32)]
  m.slab(lower,foot-.008,0x554f4d,CARPET)
  const outside=arc(opening,outer(opening),54),inner=arc(14.603,outer(14.603),54)
  for(let i=1;i<outside.length;i++){
    const p=outside[i-1],q=outside[i]
    const t=(i-.5)/54,a=outer(opening)*(1-2*t)
    const w=(p:Pt):V=>[p[0],-.004,p[1]]
    m.quad(w(q),w(p),w(inner[i-1]),w(inner[i]),0x514d4a,CARPET)
    if(f.aisles.some(b=>Math.abs(a-b)<.094))continue
    const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2
    m.box(x,2.026,z,.821,4.241,.213,0x4b4140,SLATS,a)
    r.wall(p,q,.109,4.136)
  }
  for(const s of [-1,1]){
    const a=from(s*5.165,-2.357),b=from(s*15.051,2.387)
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    m.box((a[0]+b[0])/2,.048,(a[1]+b[1])/2,11.117,8.245,.317,0x483f3c,SLATS,yaw)
    r.barriers.line(r.world(...a),r.world(...b),.167,r.y+foot-.224,r.y+4.19,true,r.l)
    const lower=radialPoint(f,apron,s*outer(apron))
    m.slab([a,lower,radialPoint(f,7.989,s*outer(7.989))],foot-.042,0x403e41,CARPET)
  }
  stageSet(r)
}
export const wingSteps=[-4.34,2.42]
function wingAccess(r:Room){
  const {m}=r
  const upper=r.level===2
  const dy=upper?-mlStops[1]:0,rise=stageY+mlStops[1]
  // Both doors on the stage plan open onto the rear crossover. The short
  // stairs stay bound to both floors during a crossing, including descent.
  for(const x of wingSteps){
    r.stairs.push({bottom:r.world(x,-27.221),top:r.world(x,-25.607),
      y:r.y+dy,width:1.392,lower:1,rise,landing:0})
    for(const s of [-1,1]){
      const u=x+s*.717
      r.barriers.line(r.world(u,-27.177),r.world(u,-25.474),.061,r.y+dy,r.y+dy+2.197,true,r.l)
      if(upper)continue
      m.tube([u,.948,-27.221],[u,rise+.948,-25.608],.036,.036,0x939391,7,STEEL)
      for(let i=0;i<3;i++)m.post(u,rise*i/2,-27.221+i*.807,.943,.029,ink,6)
    }
    if(upper)continue
    for(let j=0;j<5;j++){
      const y=(j+1)*rise/5,z=-27.221+.3228*(j+.5)
      m.box(x,y/2,z,1.442,y,.331,black,PAINT)
      m.box(x,y-.012,z-.152,1.439,.028,.035,0xc0bfb7,STEEL)
    }
    m.box(x,rise-.08,-25.448,1.461,.163,.321,black,PAINT)
  }
  if(upper)return
  for(const s of [-1,1])r.wall(from(s*5.165,-2.357),from(s*15.051,2.387),.173,6.5)
  // Low headroom is enclosed by the sloped underside, except for the two
  // side circulation routes below the high part of the bowl.
  const wall=arc(9.739,1.764,38)
  for(const [a,b,w,t] of segments(wall)){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    r.wall(a,b,.086,2.122)
    m.box(x,1.044,z,w+.017,2.113,.153,0xbfae9e,STONE,t)
  }
  const at=(d:number,t:number):V=>{
    const [x,z]=radialPoint(fanOrigin,d,t)
    return [x,ceilingBelow(x,z),z]
  }
  for(let i=0;i<58;i++){
    const a=(i-29)*.05,b=a+.05
    for(const [p,q] of [[9.659,12.327],[12.327,15.371]]){
      m.quad(at(p,a),at(p,b),at(q,b),at(q,a),0xab9e8a,PLASTER)
      if(i%9===3&&p>10)m.tube(at(p,a),at(q,a),.044,.044,0xffefd9,6,LIGHT)
    }
  }
  for(let i=0;i<3;i++){
    const x=C+(i-1)*2.195
    m.box(x,.527,-31.435,1.95,1.034,.906,0x35383c,PAINT)
    m.box(x,1.051,-31.435,2.009,.075,.965,0x686865,STEEL)
    for(const s of [-1,1])m.box(x+s*.601,.534,-30.967,.044,1.061,.041,0xa5a3a2,STEEL)
    r.block(x,-31.435,1.951,.925)
  }
  for(const x of [-12.462,10.552]){
    const y=1.46
    m.box(x,y,-20.971,1.92,.952,.061,0x858789,STEEL)
    m.box(x,.746,-20.711,2.143,.068,.623,0xbda789,WOOD)
    r.block(x,-20.711,2.143,.621)
    for(let i=-3;i<=3;i++)m.post(x+i*.264,y+.513,-20.888,.081,.043,0xffecae,7,.043,LIGHT)
  }
}
export function playhouse(r:Room){
  wingAccess(r)
  if(r.level===2)bowl(r)
}
