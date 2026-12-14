import {wmrcDeck,wmrcBase} from './city-wmrc-plan.ts'
import {bowl,curve,trackPosition,roundBand,signedDistance,track} from './city-wmrc-curve.ts'
import {STEEL,PLASTER,PAINT,STONE,LIGHT,type V} from './mesh.ts'
import {clamp,local,segments,type Pt} from './geo.ts'
import type {Room} from './room.ts'

const rows=11,start=8.714,tread=.611,rise=wmrcDeck-wmrcBase,step=rise/rows
const teal=0x377071,concrete=0xb1aba1,silver=0xa2a9ac,chalk=0xf2f0e4
const radius=start+rows*tread
const aisles=[2,2,4,2,2,2,4,2]
const toV=([x,z]:Pt,y:number):V=>[x,y,z]
const hip=(i:number)=>-rise+i*step
const along=(s:number,r:number)=>s%2?r*Math.PI/2:s%4?bowl.zRun*2:bowl.xRun*2

type Block={s:number,row:number,i:number,lo:number,hi:number,seats:number}
function allocation(){
  const blocks:Block[]=[]
  for(let row=0;row<rows;row++)for(let s=0;s<8;s++)for(let i=0;i<aisles[s];i++){
    const d=along(s,start+(row+.5)*tread)
    // Openings at the players' tunnel and press box
    const tunnel=s===0&&row<8,booth=s===6&&row>=7
    const run=(side:number,j:number)=>(tunnel&&j===1?2.181:booth&&j===2?4.434:.678)*side/d
    const lo=i/aisles[s]+run(1,i),hi=(i+1)/aisles[s]+run(-1,i+1)
    blocks.push({s,row,i,lo,hi,seats:d*(hi-lo)})
  }
  // The City quotes 3400 fixed seats. Apportion that count to actual
  // straight and curved row lengths after deducting the stair openings.
  const length=blocks.reduce((a,b)=>a+b.seats,0)
  let used=0
  for(const block of blocks){
    const n=used
    used+=block.seats*3400/length
    block.seats=Math.round(used)-Math.round(n)
  }
  return blocks
}
export const bleachers=allocation()

function seatBank(r:Room,b:Block){
  const {s,row,i,lo,hi,seats}=b
  const m=r.m,front=start+row*tread,back=front+tread,mid=front+tread*.54
  const y=hip(row+1),n=s%2?6:1
  const p=(d:number,j:number)=>trackPosition(bowl,d,s,lo+(hi-lo)*j/n).p
  for(let j=0;j<n;j++){
    const a=p(front,j),b=p(front,j+1),c=p(back,j+1),d=p(back,j)
    m.quad(toV(a,y),toV(b,y),toV(c,y),toV(d,y),concrete,STONE)
    m.quad(toV(a,y-step),toV(b,y-step),toV(b,y),toV(a,y),0x837e76,STONE)
    m.quad(toV(a,y-step),toV(a,y),toV(d,y),toV(d,y-step),concrete,STONE)
    m.quad(toV(b,y),toV(b,y-step),toV(c,y-step),toV(c,y),concrete,STONE)
    r.barriers.line(r.world(...p(mid,j)),r.world(...p(mid,j+1)),.212,r.y+y-step,r.y+y+.75,false,r.l)
  }
  const pitch=(hi-lo)/seats
  // At the tunnel and press booth the usable aisle is at the other
  // end of the fan. Room.row compares points in the arena frame.
  const end=(s===0&&i===1)||(s===6&&i===2)
  const ref=trackPosition(bowl,mid,s,end?hi:lo).p
  r.row(()=>{
    for(let k=0;k<seats;k++){
      const {p:[x,z],angle}=trackPosition(bowl,mid,s,lo+pitch*(k+.5))
      const h=angle+Math.PI
      const blue=(row===2||row===6||row===10||i%3===1&&row>=7)
      r.prop(blue?'sunLifeBlue':'sunLifeTeal',x,z,h,y,.998)
      if(row>1&&k>0&&k<seats-1&&r.rnd()<.016)r.patron('seated',x,z,h,y)
      else r.seat(x,z,h,y)
    }
  },ref)
}
function steps(r:Room,s:number,i:number,section:number){
  const m=r.m,t=i/aisles[s]
  const last=section+1,inner=start+section*tread*.5,outer=inner+tread*.5,y=hip(last*.5)
  const left=(d:number,side:number)=>trackPosition(bowl,d,s,t+side*.697/along(s,d)).p
  const a=left(inner,-1),b=left(inner,1),c=left(outer,1),d=left(outer,-1)
  m.quad(toV(a,y),toV(b,y),toV(c,y),toV(d,y),0xbab8b3,STONE)
  m.quad(toV(a,y-step*.5),toV(b,y-step*.5),toV(b,y),toV(a,y),0x8a837d,STONE)
  const {p:[x,z],angle}=trackPosition(bowl,inner,s,t)
  m.horizontal(x,y+.004,z,1.392,.044,0xe2af43,PAINT,angle)
  if(!(section%4)){
    const left=trackPosition(bowl,inner,s,t-.55/along(s,inner)).p
    m.post(...[left[0],y+.006,left[1]] as V,.013,.038,0xffdf9c,6,.037,LIGHT)
  }
}

function rail(r:Room){
  const {m}=r,p=roundBand(bowl,start-.028,14)
  const edge=[...segments(p,true)]
  // The first straight is split by the open players' tunnel. The gate
  // sits over the tunnel rather than running through the skaters.
  const [l,h]=edge[0]
  for(const [a,b,w] of segments([l,[77.992,l[1]],[82.126,h[1]],...p.slice(1)],true)){
    if(a[0]===77.992&&b[0]===82.126)continue
    const y=-rise+.312
    m.quad(toV(a,-rise),toV(b,-rise),toV(b,y+.47),toV(a,y+.47),teal,STEEL)
    m.tube(toV(a,y+.66),toV(b,y+.66),.033,.033,silver,5,STEEL,false)
    const n=Math.ceil(w/2.7)
    for(let j=0;j<n;j++){
      const u=a[0]+j*(b[0]-a[0])/n,v=a[1]+j*(b[1]-a[1])/n
      m.post(u,y+.33,v,.342,.032,silver,5,.032,STEEL)
    }
    r.barriers.line(r.world(...a),r.world(...b),.091,r.y-rise-.521,r.y+.121,true,r.l)
  }
}

function pressBox(r:Room){
  const m=r.m,x=56.304,z=bowl.z
  m.box(x,.031,z,2.646,.156,8.642,0xc6c4bb,STEEL)
  m.box(x,1.49,z,2.64,2.961,8.543,0xb8b9b8,PLASTER)
  m.box(x,2.88,z,2.841,.222,8.665,0x808886,STEEL)
  for(const side of [-1,1]){
    m.face(x+side*1.333,1.64,z,8.277,1.546,0x48555a,3,side*Math.PI*.5)
    for(let j=-2;j<=2;j++)m.box(x+side*1.352,1.635,z+j*1.788,.049,1.556,.052,0x42494d,STEEL)
  }
  m.box(x-1.321,1.168,z+2.858,.111,2.29,1.155,0x2f4445,STEEL)
  r.label('PRESS',x-1.394,1.443,z+2.861,.762,.214,-Math.PI*.5,0x233932,chalk)
  // A single round-ended collider continued 1.3 m into the adjoining
  // rows. Follow the four walls of the rectangular press booth.
  for(const side of [-1,1]){
    const v=z+side*4.223,u=x+side*1.279
    r.barriers.line(r.world(u,z-4.223),r.world(u,z+4.223),.062,r.y-2.4,r.y+3,true,r.l)
    r.barriers.line(r.world(x-1.279,v),r.world(x+1.279,v),.062,r.y-2.4,r.y+3,true,r.l)
  }
}
function tunnel(r:Room){
  const m=r.m,z=bowl.z-bowl.zRun-start-2.395,x=bowl.x
  const y=hip(8)
  m.box(x,y-.132,z,4.395,.25,5.113,concrete,STONE)
  m.box(x,y+.496,z-2.368,4.567,.974,.159,teal,STEEL)
  for(const side of [-1,1]){
    m.box(x+side*2.125,y*.5-rise*.5,z,.188,rise+y,5.217,0xbeaca4,STONE)
    m.tube([x+side*2.112,y+.628,z-2.383],[x+side*2.112,y+.628,z+2.35],.046,.046,silver,6,STEEL)
    r.barriers.line(r.world(x+side*2.149,z-2.376),r.world(x+side*2.149,z+2.398),.097,r.y-rise,r.y+.3,true,r.l)
  }
  r.barriers.line(r.world(x-2.141,z-2.335),r.world(x+2.141,z-2.335),.081,r.y-rise,r.y+.226,true,r.l)
}
export function arenaTrack(r:Room){
  const {m}=r
  r.zone('Sun Life Financial Arena',bowl.x,bowl.z,62.432,89.24)
  for(const b of bleachers)seatBank(r,b)
  for(let s=0;s<8;s++)for(let i=0;i<aisles[s];i++){
    const from=s===0&&i===1?8:0,to=s===6&&i===2?7:rows
    for(let j=from*2;j<to*2;j++)steps(r,s,i,j)
  }
  pressBox(r)
  tunnel(r)
  rail(r)
  r.decks.push((u,v)=>{
    const d=signedDistance(u,v)
    if(d>radius+.5||d<start-.42)return
    return clamp((d-start)/tread+.5,0,rows)*step-rise
  })
  const inside=track.centre-track.lane*.5,outside=inside+track.lane*4
  curve(m,bowl,inside-.088,outside+.075,.012,0x566278,PAINT)
  for(let i=0;i<=4;i++){
    const d=inside+i*track.lane
    curve(m,bowl,d-.028,d+.028,.021,chalk)
  }
  for(const s of [0,2,4,6]){
    for(const [j,direction] of ['WALK','WALK','JOG','RUN'].entries()){
      const d=track.centre+j*track.lane
      const {p:[x,z],angle}=trackPosition(bowl,d,s,.497)
      m.frame(x,0,z,angle,()=>{
        for(const end of [-1,1])m.horizontal(end*1.647,.028,0,.049,track.lane,chalk)
        m.horizontal(1.124,.028,0,.348,.06,chalk)
        for(const flip of [-1,1])m.horizontal(1.237,.028,flip*.07,.204,.056,chalk,0,flip*.778)
        const poster=r.gfx.poster
        if(!poster.tile)poster.sign(m,direction,0,0,0,1.356,.463,0,0x566278,chalk)
        else m.horizontal(0,.031,0,1.354,.479,0x566278,60,0,poster.tile(direction,0x566278,chalk,'plain'))
      })
    }
  }
}
