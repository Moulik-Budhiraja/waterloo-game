import {earthLocal,earthWorld} from './eng-east-plan.ts'
import {PAINT,PLASTER,STEEL,type Batch,type V} from './mesh.ts'
import {universityGlass} from './eng-court.ts'
import type {Grade,Ground} from './height.ts'
import type {Physics} from './physics.ts'
import type {Ring} from './geo.ts'
import {porchPiers,southPier} from './eng-physics-plan.ts'

// The glass canopy over the south doors of Physics: bike rack inventory 65
// and 70, photographs of 18 and 19 November 2026, and the city aerials of
// August 2023 and spring 2026. Two black beams run out from the piers beside
// the doors. Each has one steel post on a round concrete base in the paving.
// Survey: tools/world/findings/fix-model-campus-rack-1. Physics frame.
const door=-49.631,level=3.435
export const canopy={beam:1.72,depth:.24,low:2.4,wall:203.37,front:207.4,post:1.9,out:206.5,foot:.28,rise:.53} as const
export const canopyBases:Ring=[-1,1].map(s=>[door+s*canopy.post,canopy.out])

// The finished lobby floor is 25 mm above the structural datum. Ease the
// paving down over a metre outside the sill, clear of the racks on the right.
export const lobbyRise=.025
function landing(u:number,v:number){
  return lobbyRise*hold((2.2-Math.abs(u-door))/.48)*hold(204.48-v)
}
// During a movement step the room can change after the height query. Both
// sides of the doorway must therefore return the same finished height.
export function physicsLanding(x:number,z:number){
  if(x> -6&&x< -2&&z> -43&&z< -40){
    const [u,v]=earthLocal(x,z)
    if(Math.abs(v-201.73)<.61&&Math.abs(u+84.51)<.5)return level+lobbyRise
  }
  if(x<25||x>31||z< -58||z> -53)return
  const [u,v]=earthLocal(x,z)
  if(Math.abs(u-door)<1.72&&v>202.9&&v<204.48)return level+landing(u,v)
}

// Keep the west sill level through the room handoff, then tie into
// the existing walk at the outer edge of the original 2.5 m approach.
export const westDoorGrade=(ground:Ground):Grade=>({
  box:[-8,-44,-2,-38],
  at(x,z,y){
    const [u,v]=earthLocal(x,z),out=-84.51-u
    if(out>=2.5||out<=-.55||Math.abs(v-201.73)>=1.512)return y
    const end=ground.raw(...earthWorld(-87.01,v))
    const ramp=end+(level+lobbyRise-end)*hold((2.5-out)/1.95)
    return y+(ramp-y)*hold((out+.55)/.25)*hold((1.512-Math.abs(v-201.73))/.85)
  },
  fine:()=>16
})

// Leave room for the line of sight to the player's head as the camera
// passes the front beam. A ray to the shoulder alone can miss its edge.
export function canopyInView(x:number,y:number,z:number){
  if(x<25||x>33||z< -58||z> -50||y<level+canopy.low-.2||y>level+canopy.low+canopy.depth+.2)return false
  const [u,v]=earthLocal(x,z)
  return Math.abs(u-door)<canopy.beam+.16&&v>canopy.wall-.12&&v<canopy.front+.65
}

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
    const [u,v]=earthLocal(x,z),k=apronShare(u,v)
    // Drop the terrain under the steel so it cannot flicker through the tile.
    return k?y+(level-y)*k+landing(u,v)*hold((v-203.08)/.12):y
  },
  fine:()=>16
}

const black=0x1d1f21,concrete=0xcbc6ba,tinted=0x7fa39b
export function doorCanopy(m:Batch,g:Batch,detail:boolean){
  notice(m,detail)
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
// The bicycle notice on the pier between racks 65 and 70, photos 529 and 544.
// Its heading and drawing can be read there. The small print, the yellow label
// and the crest cannot, so the print is left out and the label has no words.
export const lockNotice={pier:porchPiers.at(-1)![0],w:.295,h:.43,y:level+1.43,z:southPier.z+southPier.d/2} as const
// Letters drawn as single strokes on a grid with an x height of 1.
const loop=[[0,.5],[.08,.15],[.35,0],[.62,.15],[.7,.5],[.62,.85],[.35,1],[.08,.85],[0,.5]]
const letters:Record<string,[number,number[][][]]>={
  L:[.75,[[[0,1.45],[0,0],[.7,0]]]],o:[.7,[loop]],c:[.62,[[[.62,.82],[.35,1],[.08,.85],[0,.5],[.08,.15],[.35,0],[.62,.18]]]],
  k:[.6,[[[0,1.5],[0,0]],[[.55,1],[0,.42]],[[.2,.62],[.6,0]]]],y:[.66,[[[0,1],[.33,0]],[[.66,1],[.25,-.4],[.05,-.42]]]],
  u:[.64,[[[0,1],[0,.3],[.12,.04],[.35,0],[.64,.25]],[[.64,1],[.64,0]]]],r:[.4,[[[0,1],[0,0]],[[0,.6],[.15,.93],[.4,.98]]]],
  b:[.7,[[[0,1.5],[0,0]],loop]],i:[.05,[[[0,1],[0,0]],[[0,1.32],[0,1.45]]]],e:[.68,[[[.02,.52],[.68,.52],[.6,.86],[.35,1],[.08,.85],[0,.5],[.08,.15],[.35,0],[.62,.16]]]],
  p:[.7,[[[0,1],[0,-.45]],loop]],l:[.05,[[[0,1.5],[0,0]]]],' ':[.3,[]]
}
function notice(m:Batch,detail:boolean){
  const {pier,w,h,y,z}=lockNotice,face=z+.005,sheet=0xf1f2f0,print=0x33373a
  m.box(pier,y,z+.0025,w,h,.005,sheet,PAINT)
  const patch=(x:number,d:number,W:number,H:number,c:number,out=.0006)=>{
    const X=pier+x,Y=y+d,Z=face+out
    m.quad([X-W/2,Y-H/2,Z],[X+W/2,Y-H/2,Z],[X+W/2,Y+H/2,Z],[X-W/2,Y+H/2,Z],c,PAINT)
  }
  patch(-.055,-.168,.184,.064,0x17181a);patch(-.052,-.187,.094,.018,0xe3b23c,.0012)
  if(!detail)return
  const stroke=(p:number[][],t:number,c=print)=>{
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],[q,r]=p[i],l=Math.hypot(q-a,r-b),s=(q-a)/l*t/2,n=(r-b)/l*t/2,Z=face+.0006
      const at=(u:number,v:number):V=>[pier+u,y+v,Z]
      m.quad(at(a-s+n,b-n-s),at(q+s+n,r+n-s),at(q+s-n,r+n+s),at(a-s-n,b-n+s),c,PAINT)
    }
  }
  for(const [text,base] of [['Lock your',.17],['bike properly',.141]] as const){
    const k=.0142,wide=1.22,gap=.34,long=[...text].reduce((n,c)=>n+letters[c][0]+gap,-gap)
    let x=-long*k*wide/2
    for(const c of text){
      for(const p of letters[c][1])stroke(p.map(([u,v])=>[x+u*k*wide,base+v*k]),.0037)
      x+=(letters[c][0]+gap)*k*wide
    }
  }
  const ring=(x:number,r:number)=>stroke(Array.from({length:21},(_,i)=>[x+r*Math.cos(i*Math.PI/10),.026+r*Math.sin(i*Math.PI/10)]),.0022)
  ring(-.077,.045);ring(.073,.045)
  // Frame, fork, bars and saddle, with the front wheel on the left.
  for(const p of [[[-.077,.026],[-.04,.086],[.033,.086],[.073,.026],[0,.026],[-.04,.086]],[[0,.026],[.037,.104]],[[-.04,.086],[-.034,.106],[-.06,.106],[-.066,.094],[-.056,.088]],[[.02,.104],[.054,.102]]])stroke(p,.0026)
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
