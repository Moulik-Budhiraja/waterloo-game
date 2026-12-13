import {X,Z,P,piRing,piBase,piRise} from './perimeter-plan.ts'
import {CARPET,SLATS,WOOD,STEEL,LIGHT,PLASTER} from './mesh.ts'
import {ink,half} from './furniture.ts'
import {lerp,clamp,type Ring} from './geo.ts'
import {raked,type Bank} from './raked.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

export const theatreName='Mike Lazaridis Theatre of Ideas'
export const theatreCut=piRing([[527,225],[633,225],[633,317],[527,317]])
const front=X(555.5),rear=X(633),north=Z(225),south=Z(317),centre=Z(271)
export const inTheatre=(x:number,z:number)=>x>X(527)&&x<X(645)&&z>north&&z<south

// Public capacity from the institute. Use the rectilinear rake and two
// side aisles in the plans. The allocation between rows is an estimate.
export const ranks=[16,16,16,16,16,16,16,16,16,16,16,15,14]
export const theatreSeats=ranks.reduce((a,b)=>a+b,0)
function auditorium(r:Room){
  const contours:Ring[]=[],fixed:[number,number,number][][]=[]
  const run=rear-front
  const start=centre+5.09,finish=centre-5.09
  for(let i=0;i<=ranks.length;i++){
    const x=front+run*i/ranks.length
    contours.push([[x,start],[x,finish]])
    if(i===ranks.length)break
    const n=ranks[i]
    const row:[number,number,number][]=[]
    for(let j=0;j<n;j++)row.push([x+.54*run/ranks.length,centre+.634*((n-1)/2-j),-half])
    fixed.push(row)
  }
  const width=1.601
  const bank:Bank={chair:'auditorium',floorKind:CARPET,floor:0x52484c,scale:.958,contours,fixed,front:.52}
  const base=piBase+.025
  raked(r,{lower:1,base,rise:piRise,banks:[bank],capacity:theatreSeats,name:theatreName,
    aisles:[centre-5.968,centre+5.968].map(z=>({from:[front,z],to:[rear,z],steps:3*ranks.length,width})),
    underpass:p=>base+clamp((p[0]-front)/run,0,1)*piRise-.59})
  if(r.ground)r.decks.push((x,z)=>{
    if(!inTheatre(x,z)||x<front||x>rear)return
    return piRise*(x-front)/run
  })
}

export function theatre(r:Room){
  const {m,ground}=r
  auditorium(r)
  r.zone(theatreName,...P(586,271),X(645)-X(527),south-north)
  const height=9.117,barrier=0x3c3738
  // North doors at stage level and behind the last row. One continuous
  // enclosure spans the storeys. Only one copy of the geometry is drawn.
  for(const side of [north,south]){
    const gap=ground?[X(539),X(553)]:[X(633.1),X(644.8)]
    for(const [a,b] of [[X(527),gap[0]],[gap[1],X(645)]]){
      if(b-a>.025)r.wall([a,side],[b,side],.08,r.h+.114)
    }
    if(!ground)continue
    for(const [a,b,low,top] of [[527,539,0,height],[539,553,2.596,height],[553,633.1,0,height],
        [633.1,644.8,0,piRise],[633.1,644.8,piRise+2.593,height],[644.8,645,0,height]]){
      const w=X(b)-X(a),x=(X(a)+X(b))*.5
      m.box(x,(top+low)/2,side,w,top-low,.157,barrier,PLASTER)
      for(const u of [-1,1]){
        const z=side+u*.088
        const n=Math.ceil(w/.825)
        for(let j=0;j<n;j++){
          const p=x+w*((j+.5)/n-.5)
          m.box(p,(top+low)/2,z,w/n-.013,top-low-.02,.03,0x98704e,WOOD)
        }
      }
    }
    for(const [u,h] of [[546,0],[638.95,piRise]]){
      const w=u>600?1.799:2.136
      m.box(X(u),h+2.482,side,w,.146,.265,ink)
      for(const s of [-1,1])m.box(X(u)+s*(w-.081)/2,h+1.253,side,.085,2.49,.265,ink)
    }
  }
  for(const u of [527,645])r.wall(P(u,225),P(u,317),.093,r.h+.198)
  if(!ground){
    // The back cross aisle is stopped by the theatre walls. Keep the
    // rows open to the two ramps as the camera follows the patron down.
    return
  }
  for(const u of [527,645])m.box(X(u),height*.5,centre,.183,height,south-north,0x373236,SLATS)
  m.box(X(586),height,centre,X(645)-X(527),.189,south-north,0x232128)
  for(let i=0;i<16;i++){
    const x=lerp(X(530),X(642),i/15)
    m.box(x,8.84,centre,.095,.184,13.582,0x37353b,STEEL)
    for(let j=0;j<10;j++){
      const z=centre+(j-4.5)*1.333
      m.post(x,8.712,z,.095,.12,ink,7)
      m.post(x,8.695,z,.017,.076,(i+j)%3===0?0xffe8c4:0x666566,7,.076,(i+j)%3===0?LIGHT:0)
    }
  }
  m.horizontal(X(541),.012,centre,4.078,11.467,0x79593d,WOOD)
  projection(r,X(530),centre,half,8.423,4.238,4.471,'PERIMETER INSTITUTE',P(543,295))
  r.screens.at(-1)!.owner=theatreName
  m.frame(X(543),0,Z(295),half,()=>{
    m.box(0,.514,0,.702,1.023,.569,0x513829,WOOD)
    m.box(0,1.036,0,.927,.083,.684,ink)
    m.tube([-.296,1.07,-.207],[-.136,1.383,-.121],.012,.012,ink,6)
    m.box(-.126,1.391,-.111,.051,.045,.089,ink)
    m.box(.113,1.095,.061,.367,.043,.249,0xd1ded3,LIGHT)
    r.label('PERIMETER INSTITUTE',0,.752,.288,.559,.163,0,0x372b28,0xfbfaf0)
  })
  r.block(...P(543,295),.917,.657,half,1.097)
  r.patron('stand',...P(539,294),half)
  // Rear projection booth and linear footlights.
  for(const v of [242,271,300]){
    m.box(X(644),7.2,Z(v),.152,1.219,2.972,ink)
    m.box(X(643.44),7.2,Z(v),.061,1.072,2.747,0x30353f)
  }
  for(const z of [north+.156,south-.156]){
    for(let i=0;i<ranks.length;i++){
      const x=lerp(front,rear,(i+.5)/ranks.length)
      m.box(x,.277+(i+.5)*piRise/ranks.length,z,.188,.083,.047,0xffd8ae,LIGHT)
    }
  }
}
