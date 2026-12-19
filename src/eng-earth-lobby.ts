import {BRICK,CMU,GLASS,LIGHT,PAINT,PLASTER,STEEL,TILE} from './mesh.ts'
import {half} from './furniture.ts'
import {landing,pier} from './eng-earth-door.ts'
import type {Room} from './room.ts'

// Fixed surroundings of the Domtar north doors, from the museum's 2021
// tour. Positions were solved against the door pair and floor plan.
// Measurements and gaps: tools/world/findings/fix-sector-0_-1-model-1.
export const blockWall={face:-19.862,from:59.394,to:65.76,top:7.47}
// Tan brick return between the window and the ramp, two storeys high.
export const brickWall={face:-26.93,from:57.132,to:59.722,top:7.47}
export const lowWall=landing+.98
export const heater={left:-26.93,right:-21.93,back:57.25,front:57.54,low:.085,high:.385}
export const exitSign={x:-20.807,y:2.875,w:.312,h:.22,z:59.905}
export const upperGlass={left:-21.672,right:-18.487,z:57.16,head:2.63}
export const bulkhead={left:-26.93,right:-18.39,low:2.6,high:3.56,back:57.2,front:57.8}
const cast=0x9c9080,aluminum=0xb7b7af,charcoal=0x36373c

export function domtarReturn(r:Room){
  const m=r.m,{face,from,to,top}=blockWall,w=to-from,mid=(from+to)/2
  const block=0x84837a,low=.41,h=top-low
  // Painted block return, two storeys high, starting at the door frame.
  m.box(face+.112,low+h/2,mid,.22,h,w,block,PAINT)
  // Courses read 83 mm in the photograph, against the 203 mm of the shared
  // block pattern, so its vertical coordinate is scaled to suit.
  m.face(face,low+h/2,mid,w,h,block,CMU,-half,[0,0,w,h*.2032/.083])
  r.block(face+.11,mid,.22,w,0,r.h)
  m.box(face-.006,landing+.035,(from+65.4)/2,.02,.07,65.4-from,0x8a857a,PLASTER)
  // Round louvred step lights, all at the same height above the landing.
  for(const z of [60.748,62.83,64.7]){
    const y=landing+.289
    m.tube([face+.004,y,z],[face-.012,y,z],.108,.104,0x8d8f8c,24,STEEL)
    for(let i=0;i<6;i++){
      const v=-.0525+i*.021,W=2*Math.sqrt(.066**2-v*v)
      m.face(face-.0135,y+v,z,W,.012,0xf2cf8c,LIGHT,-half)
      m.box(face-.0145,y+v+.0085,z,.006,.004,W,0x77746a,STEEL)
    }
  }
  // The pier carries on above the beam, flush with its front.
  const foot=landing+2.98
  m.box(pier.x,(foot+top)/2,59.664,pier.w,top-foot,.482,cast,PLASTER)
  exit(r)
}

// The same brick runs on outside, seen through the first panes. It stops at
// the plan's wall end, where the photograph turns to timber and grey block.
export function brickReturn(r:Room){
  const {face,from,to,top}=brickWall,w=to-from,h=top-landing
  // Photographed courses are 63 mm and bricks 198 mm, joints included. The
  // shared brick image is drawn at 80 by 257 mm, so it is scaled here.
  const k=1.28,tan=0xe5daca
  r.m.box(face-.014,landing+h/2,(from+to)/2,.028,h,w,tan,PLASTER)
  r.m.face(face+.001,landing+h/2,(from+to)/2,w,h,tan,BRICK,half,[0,0,w*k,h*k])
}

// Wall-mounted on the beam. The strokes are lit, the case is not.
function exit(r:Room){
  const m=r.m,{x,y,w,h,z}=exitSign,red=0xe02c36
  m.frame(x,landing+y,z+.0005,0,()=>{
    m.box(0,0,.0275,w,h,.055,0x1b191d,PAINT)
    const H=.15,W=.043,s=.016,f=.0565
    const bar=(u:number,v:number,a:number,b:number)=>m.face(u,v,f,a,b,red,LIGHT)
    // E, X, I and T, centred together on the case.
    const [e,x,i,t]=[-.0725,-.0165,.0245,.067]
    bar(e-W/2+s/2,0,s,H)
    for(const v of [-1,0,1])bar(e+s/2,v*(H-s)/2,W-s,s)
    for(const k of [-1,1]){
      const a=k*(W/2-s/2),c=s*.56,z=f+k*.0002
      m.quad([x-a-c,-H/2,z],[x-a+c,-H/2,z],[x+a+c,H/2,z],[x+a-c,H/2,z],red,LIGHT)
    }
    bar(i,0,s,H)
    bar(t,-s/2,s,H-s);bar(t,(H-s)/2,W+.003,s)
  })
}

export function windowHeater(r:Room){
  const m=r.m,{left,right,back,front,low,high}=heater,w=right-left,x=(left+right)/2
  const d=front-back,z=(front+back)/2,y=landing
  // The landing stopped 1.1 m short of this window.
  m.horizontal((-26.96-22.011)/2,y,(57.13+58.263)/2,26.96-22.011,58.263-57.13,0xaaa79c,TILE)
  m.horizontal((-26.96-26.316)/2,y,(58.263+59.69)/2,26.96-26.316,59.69-58.263,0xaaa79c,TILE)
  // Folded steel case on block feet, with a slotted outlet along the top.
  m.box(x,y+(low+high-.012)/2,z,w,high-low-.012,d,charcoal,PAINT)
  for(const v of [back+.014,front-.045])m.box(x,y+high-.006,v,w,.012,v<z?.028:.09,charcoal,PAINT)
  for(let i=0;i<Math.floor(w/.05);i++)m.box(left+.025+i*.05,y+high-.007,(back+front)/2-.031,.012,.01,d-.118,0x5b5c60,STEEL)
  for(const u of [-26.665,-25.61,-24.77,-23.94,-23.12,-22.3])m.box(u,y+low/2,z,.2,low,d-.05,charcoal,PAINT)
  for(const u of [-25.2,-23.53])m.box(u,y+(low+high)/2,front+.0005,.004,high-low-.02,.002,0x1f2023,PAINT)
  r.block(x,z,w,d,0,y+high,false)
}

// Level 2. The plan's line over the lobby is the same tall glazing as the
// window beside it, and shows between the beam and the ceiling.
export function overDoors(r:Room){
  const m=r.m,{left,right,z,head}=upperGlass,w=right-left,x=(left+right)/2
  r.glass.face(x,head/2,z,w,head,0xa1b8be,GLASS)
  for(const u of [left+.03,right-.03])m.box(u,head/2,z,.06,head,.11,aluminum,STEEL)
  for(const y of [.03,head-.02])m.box(x,y,z,w,.06,.11,aluminum,STEEL)
  // The real ceiling meets the window heads. The game's is .95 m higher, so
  // a plain white face closes the step in front of the outside stonework.
  const {left:a,right:b,low,high,back,front}=bulkhead
  m.box((a+b)/2,(low+high)/2,(back+front)/2,b-a,high-low,front-back,0xece6d9,PLASTER)
}
