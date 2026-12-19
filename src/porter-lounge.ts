import {half} from './furniture.ts'
import {LIGHT,PLANK,PLASTER,STEEL,type Batch,type V} from './mesh.ts'
import {porterDesk} from './porter-plan.ts'
import type {Ring} from './geo.ts'
import type {Room} from './room.ts'

// Level 2 lobby lounge, seen from the entrance in the library's undated photo
// at uwaterloo.ca/lib/about/policies-and-guidelines/bookable-spaces-libraries.
// Plan positions come from the April 2026 space plan. Solving the photo's
// camera against that plan gives the heights, the lights and the seating.
const wall=-9.912,south=4.47,side=5.69,column=4.47,turn=-3.86
// The flat edge leaves the lift strips 26 mm above the lift sign. That is about
// 0.1 to 0.3 m higher than the photo suggests. The middle hangs lower.
export const soffit=3.28,crown=2.68
const slot=.35,inner=3.22,outer=3.72
const white=0xd9d7d3,glow=0xd9cfba

// Wide between the two cores, narrow between the columns and the mural wall.
export const lowered=(x:number,z:number)=>z>wall-.02&&z<south&&Math.abs(x)<(z<turn?column:side)
export const loungeHeight=(x:number)=>{
  const t=(Math.abs(x)-slot)/(inner-slot)
  return t>=1?soffit:crown+(soffit-crown)*Math.max(0,t)**2
}
export function loungeCeiling(r:Room){
  const {m,h}=r,length=south-wall,mid=(south+wall)/2
  // The two bellied panels, with smooth shading across their facets.
  const steps=14,slope=(x:number):V=>{
    const t=(Math.abs(x)-slot)/(inner-slot),k=2*t*(soffit-crown)/(inner-slot)*Math.sign(x),n=Math.hypot(k,1)
    return [k/n,-1/n,0]
  }
  for(const s of [-1,1])for(let i=0;i<steps;i++){
    const at=(j:number)=>s*(slot+(inner-slot)*j/steps)
    const [a,b]=s>0?[at(i),at(i+1)]:[at(i+1),at(i)],start=m.kinds.length
    for(const [x,z] of [[a,wall],[b,wall],[b,south],[a,south]] as [number,number][])
      m.add([x,loungeHeight(x),z],slope(x),white,PLASTER,x,z)
    m.indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  const down=(x0:number,x1:number,z0:number,z1:number)=>
    m.quad([x0,soffit,z0],[x1,soffit,z0],[x1,soffit,z1],[x0,soffit,z1],white,PLASTER,[x0,z0,x1,z1],[0,-1,0])
  for(const s of [-1,1]){
    const [a,b]=s>0?[outer,column]:[-column,-outer]
    down(a,b,wall,turn)
    const [c,d]=s>0?[outer,side]:[-side,-outer]
    down(c,d,turn,south)
  }
  // Recessed bands: a lit panel at the top and lit sides.
  const band=(x:number,w:number,low:number)=>{
    const top=low+.3
    // Stop inside the end faces so no lit edge shows through them.
    m.box(x,top+.01,mid,w,.02,length-.14,glow,LIGHT)
    for(const s of [-1,1])m.face(x+s*w/2,low+.15,mid,length,.3,0xb8ae9b,LIGHT,-s*half)
    // Close the north end against the mural wall, as the south face does.
    m.box(x,(low+h)/2,wall+.0275,w,h-low,.095,white,PLASTER)
  }
  band(0,slot*2,crown)
  for(const s of [-1,1])band(s*(inner+outer)/2,outer-inner,soffit)
  // Closed edges up to the older ceiling wherever the lobby opens out.
  const edge=(x:number,z:number,w:number,d:number)=>m.box(x,(soffit+h)/2,z,w,h-soffit,d,white,PLASTER)
  for(const s of [-1,1]){
    edge(s*(column-.03),(wall+turn)/2,.06,turn-wall)
    edge(s*(side-.03),(turn+south)/2,.06,south-turn)
    edge(s*(column+side)/2,turn+.03,side-column,.06)
  }
  // The south face follows the bellied panels.
  for(const s of [-1,1])for(let i=0;i<steps;i++){
    const a=slot+(inner-slot)*i/steps,b=slot+(inner-slot)*(i+1)/steps,[u,v]=s>0?[a,b]:[-b,-a]
    m.quad([u,loungeHeight(u),south],[v,loungeHeight(v),south],[v,h,south],[u,h,south],white,PLASTER,[u,0,v,1],[0,0,1])
  }
  const flat=(a:number,b:number,y:number)=>m.quad([a,y,south],[b,y,south],[b,h,south],[a,h,south],white,PLASTER,[a,0,b,1],[0,0,1])
  flat(-slot,slot,crown);flat(inner,side,soffit);flat(-side,-inner,soffit)
  // Backs of that face, seen from inside the recesses.
  // They stop 1 mm short of it, so no slit is left above the lit panels.
  m.box(0,(crown+h)/2,south-.0355,slot*2,h-crown,.069,white,PLASTER)
  for(const s of [-1,1])edge(s*(inner+side)/2,south-.0355,side-inner,.069)
  // Round downlights beside the bands. The photo shows the rows from z 0
  // north. The southern pair repeats their spacing.
  for(const s of [-1,1])for(const z of downlights){
    const x=s*4.85
    m.post(x,soffit-.012,z,.02,.112,0xf2f0ea,24,.112,STEEL)
    m.post(x,soffit-.016,z,.006,.088,glow,24,.088,LIGHT)
  }
  const prior=r.headroom
  r.headroom=(x,z,feet)=>lowered(x,z)?loungeHeight(x):prior(x,z,feet)
  r.soffits=true
}
export const downlights=[-3.4,-1.95,.04,2.03]

// Narrow grey planks run from the entrance to the mural. The library's 2008
// desk photo shows them following the desk to the west as well.
export function loungeFloor(r:Room){
  const west=-17.19,aisle=11,arc:Ring=[]
  for(let i=12;i>=0;i--){const {x,z}=porterDesk(i/12*half,.1);arc.push([x,z])}
  const ring:Ring=[[-side,wall],[side,wall],[side,south],[5.51,south],[5.51,12.6],[-4.12,12.6],[-4.12,aisle],[west,aisle],
    [west,porterDesk(0,.1).z],...arc.reverse().filter(([x])=>x<-side),[-side,south]]
  r.m.slab(ring,.013,0x847a6e,PLANK)
}

// The wall art is a real mural by an artist. Only its place, size and palette
// are modelled here, as plain flowing lines, with the screen set into it.
export function loungeMural(m:Batch){
  const w=7.7,y0=.58,y1=2.43,rows=y1-y0
  m.frame(0,0,wall,0,()=>{
    m.box(0,(y0+y1)/2,.016,w,rows,.036,0xb9733d)
    const n=72,tones=[0x7c3527,0xe2b36d,0x2b2224,0xc95f35,0xead7a8,0x913b3c,0x3d6a63,0xd99445]
    const path=(k:number,x:number)=>y0+rows*(k+.5)/11+.13*Math.sin(x*1.35+k*.83)+.07*Math.sin(x*3.1-k*1.7)
    const clip=(y:number)=>Math.min(y1-.02,Math.max(y0+.02,y))
    for(let k=0;k<11;k++){
      const deep=.0375+.0006*k,wide=.035+.024*((k*5)%4)
      for(let i=0;i<n;i++){
        const a=-w/2+.02+(w-.04)*i/n,b=-w/2+.02+(w-.04)*(i+1)/n
        const p=path(k,a),q=path(k,b)
        if(clip(p+wide)-clip(p-wide)<.004&&clip(q+wide)-clip(q-wide)<.004)continue
        m.quad([a,clip(p-wide),deep],[b,clip(q-wide),deep],[b,clip(q+wide),deep],[a,clip(p+wide),deep],tones[k%tones.length],0,undefined,[0,0,1])
      }
      for(let i=k%2;i<56;i+=2){
        const x=-w/2+.1+(w-.2)*i/55,y=path(k,x)+wide+.05
        if(y>y0+.05&&y<y1-.05&&Math.abs(x)>.95)m.post(x,y-.014,.04,.028,.012,0xf1e3bd,12,.012)
      }
    }
    m.box(0,1.28,.062,1.8,1.06,.07,0x16181b)
    m.face(0,1.28,.0985,1.72,.98,0x7d4b26,LIGHT)
  })
}

// Table centres with the chairs around each. The front three groups are read
// from the photo. The rear groups are partly hidden there and are estimates.
export const loungeGroups:[number,number,[number,number][]][]=[
  [-.37,-.15,[[-.93,.65],[.23,.65],[-.25,-1.2]]],
  [-2.2,-1.3,[[-2.75,-.45],[-1.45,-1.95],[-2.42,-2.32],[-3.16,-1.6]]],
  [1.75,-.95,[[1.86,.1],[2.74,-1.1],[1.15,-1.78]]],
  [-1.3,-4.4,[[-2.05,-3.75],[-.6,-3.7],[-2,-5.1],[-.55,-5.05]]],
  [1.65,-4.3,[[.95,-5.02],[2.4,-3.6],[2.38,-5]]],
  [.1,-7.35,[[-.85,-7.0],[1.05,-7.0],[.1,-8.35]]]
]
export function loungeSeating(r:Room){
  for(const [x,z,chairs] of loungeGroups){
    r.prop('table-lounge',x,z)
    r.block(x,z,.7,.7,0,.74,false)
    for(const [u,v] of chairs){
      const a=Math.atan2(x-u,z-v)
      r.prop('seat-tub',u,v,a)
      r.block(u,v,.68,.68,a,.76,false)
    }
  }
}

