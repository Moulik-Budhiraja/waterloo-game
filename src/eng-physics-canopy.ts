import {earthLocal,earthWorld} from './eng-east-plan.ts'
import {PAINT,PLASTER,STEEL,type Batch,type V} from './mesh.ts'
import {universityGlass} from './eng-court.ts'
import type {Grade} from './height.ts'
import type {Physics} from './physics.ts'
import type {Ring} from './geo.ts'

// The glass canopy over the south doors of Physics: bike rack inventory 65
// and 70, photographs of 18 and 19 November 2026, and the city aerials of
// August 2023 and spring 2026. Two black beams run out from the piers beside
// the doors. Each has one steel post on a round concrete base in the paving.
// Survey: tools/world/findings/fix-model-campus-rack-1. Physics frame.
const door=-49.631,level=3.435
export const canopy={beam:1.72,depth:.24,low:2.4,wall:203.37,front:207.4,post:1.9,out:206.5,foot:.28,rise:.53} as const
export const canopyBases:Ring=[-1,1].map(s=>[door+s*canopy.post,canopy.out])

// The paving meets the doors level with the floor inside. It stays level past
// the racks and falls to the surveyed court from 2.55 m out.
const apron={a:-53.6,b:-40.9,back:202.9,near:205.76,far:210.2}
const hold=(t:number)=>Math.max(0,Math.min(1,t))
export function apronShare(u:number,v:number){
  if(v<apron.back||v>=apron.far)return 0
  const across=Math.min(hold((u-apron.a+2.4)/2.4),hold((apron.b+1.9-u)/1.9))
  return across*(1-hold((v-apron.near)/(apron.far-apron.near)))
}
const corners=[[-56,202.9],[-56,210.2],[-39,202.9],[-39,210.2]].map(p=>earthWorld(p[0],p[1]))
export const doorGrade:Grade={
  box:[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))],
  at(x,z,y){
    const k=apronShare(...earthLocal(x,z))
    return k?y+(level-y)*k:y
  },
  fine:()=>16
}

const black=0x1d1f21,concrete=0xcbc6ba,tinted=0x7fa39b
export function doorCanopy(m:Batch,g:Batch,detail:boolean){
  const {beam,depth,wall,front,post,out,foot,rise}=canopy,low=level+canopy.low,top=low+depth,mid=(wall+front)/2
  for(const s of [-1,1]){
    m.box(door+s*beam,low+depth/2,mid,.13,depth,front-wall,black,PAINT)
    const x=door+s*post,ground=level-.1,head=level+rise
    m.tube([x,ground,out],[x,head-.03,out],foot,foot,concrete,detail?28:10,PLASTER,false)
    m.tube([x,head-.03,out],[x,head,out],foot,.12,concrete,detail?28:10,PLASTER)
    if(!detail){m.box(x,(head+top)/2,out,.15,top-head,.19,black,PAINT);continue}
    // A rolled section: two flanges and the web between them.
    for(const q of [-1,1])m.box(x,(head+top-.01)/2,out+q*.086,.15,top-head+.03,.018,black,PAINT)
    m.box(x,(head+top-.01)/2,out,.014,top-head+.03,.155,0x2b2e31,PAINT)
    m.box(x,head+.006,out,.21,.024,.25,black,PAINT)
    m.box(door+s*(beam+.085),low+depth/2,out,.05,.19,.13,black,PAINT)
    m.box(x,top+.004,out,.17,.016,.21,black,PAINT)
  }
  m.box(door,low+depth/2,front-.065,beam*2-.13,depth,.13,black,PAINT)
  // Four panes hang between the beams. Each needs a face for either side.
  const y=low+.035,edges=[-beam+.07,0,beam-.07],rows=[wall+.01,(wall+front-.13)/2,front-.135]
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const a=door+edges[i]+.004,b=door+edges[i+1]-.004,c=rows[j]+.004,d=rows[j+1]-.004
    const p=([[a,y,c],[b,y,c],[b,y,d],[a,y,d]] as V[]).map(q=>m.world(...q))
    g.quad(p[0],p[1],p[2],p[3],tinted,universityGlass);g.quad(p[3],p[2],p[1],p[0],tinted,universityGlass)
  }
  if(!detail)return
  for(const z of [rows[0]+.5,rows[1],rows[2]-.5]){
    m.box(door,y+.1,z,beam*2-.13,.07,.05,black,PAINT)
    for(const x of [-1.1,-.06,.06,1.1])m.tube([door+x,y+.07,z],[door+x,y-.035,z],.019,.019,0x5a5d5f,8,STEEL)
  }
  // The gutter outlet and downpipe beside the post nearer the racks.
  const x=door+post,z=out-.155,pipe:V[]=[[door+beam+.06,top-.05,z-.1],[x-.02,top-.06,z-.09],[x,top-.16,z-.02],[x,low-.06,z],[x,level+rise+.12,z],[x,level+rise+.03,z-.06],[x,level+rise+.01,z-.19]]
  for(let i=1;i<pipe.length;i++)m.tube(pipe[i-1],pipe[i],.042,.042,black,10,PAINT)
}
export function canopySolids(phy:Physics){
  const low=level+canopy.low
  for(const [u,v] of canopyBases){
    const [x,z]=earthWorld(u,v)
    phy.outdoor.circle(x,z,canopy.foot,level-.1,canopy.rise+.1,false)
    phy.outdoor.circle(x,z,.1,level,canopy.low+canopy.depth)
  }
  for(const s of [-1,1])
    phy.outdoor.line(earthWorld(door+s*canopy.beam,canopy.wall),earthWorld(door+s*canopy.beam,canopy.front),.065,low,low+canopy.depth)
}
