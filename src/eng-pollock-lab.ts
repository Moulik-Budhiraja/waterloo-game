import {avDesk,roll,wallClock} from './eng-instruction.ts'
import {teachingDoor} from './eng-wright-teach.ts'
import {clamp,type Ring} from './geo.ts'
import {half,ink,ivory,silver} from './furniture.ts'
import {WHITEBOARD,CARPET,LIGHT,PAINT,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

// The two entrances on 1346 are at the teaching end. The projection
// booth above 1347 and the gallery on 2358A bound the upper volume.
export const labVoid:Ring=[[114.797,235.622],[114.797,255.312],[135.32,255.312],[135.32,235.622]]
export const inLab=(x:number,z:number)=>x>=114.694&&x<=135.314&&z>=235.561&&z<=255.386
export const labWalls=(x:number,z:number)=>inLab(x,z)&&x<134.75&&x>115.2||
  x>135.32&&x<135.534&&z>235.663&&z<255.331
const centre=245.454,front=131.315,spacing=1.527,back=front-10*spacing
const floorStep=.253,rosewood=0x8c6e58,walk=0x625c5c,seatPitch=.946
const banks=[[238.079,3],[centre,10],[252.829,3]]
const xAt=(index:number)=>front-(index+.5)*spacing
const tierY=(index:number)=>floorStep*index
const yAt=(x:number)=>clamp((xAt(0)-x)/spacing,0,9)*floorStep
function booth(r:Room){
  const {m}=r,h=r.h
  m.box(114.787,h*.5,245.421,.102,h,10.04,0x6a5a54,PAINT)
  m.box(114.848,1.281,245.421,.047,1.176,4.64,ink,STEEL)
  for(let i=-1;i<=1;i++){
    m.box(114.883,1.292,245.421+i*1.486,.033,1.028,1.419,0x34434a,PAINT)
    m.box(114.911,1.69,245.421+i*1.486,.033,.063,1.312,0x526066,PAINT)
  }
  // The east wall opens onto the hall above the doors. Leave solid
  // backing for the screen and a low curb below the flanking lights.
  const x=135.417
  r.wall([x,235.421],[x,255.651],.092)
  m.box(x,h*.5,centre,.191,h,8.41,0xd1c2ab,PLASTER)
  for(const s of [-1,1]){
    const Z=centre+7.094*s
    m.box(x,.503,Z,.191,1.006,5.781,0xc7b89f,PLASTER)
    m.box(x,h-.251,Z,.191,.502,5.781,0xc7b89f,PLASTER)
    m.box(x,1.019,Z,.262,.061,5.811,rosewood,WOOD)
    r.glass.face(x,h/2+.257,Z,5.779,h-1.508,0x8799a5,0,half)
    for(let j=0;j<=9;j++)m.box(x,h/2+.257,Z+(j-4.5)*.637,.139,h-1.508,.056,ink,STEEL)
    m.box(x,h-1.027,Z,.122,.046,5.779,ink,STEEL)
  }
}
function furniture(r:Room,name:string,row:number,z:number,n:number){
  const {m}=r,x=xAt(row),y=tierY(row),w=seatPitch*n
  const laptop=n===10&&row<4
  const desk=x+.302
  m.box(desk,y+.708,z,.622,.049,w,rosewood,WOOD)
  m.box(desk,y+.739,z,.625,.031,w-.006,0xd2b895,PAINT)
  m.box(desk+.251,y+.549,z,.041,.282,w-.032,0x6d6b66,STEEL)
  for(let j=0;j<=n;j+=n===3?1:2){
    const Z=z+(j-n/2)*seatPitch+(j===0?.072:j===n?-.072:0)
    m.box(desk,y+.354,Z,.228,.71,.061,0x393d42,STEEL)
    m.box(desk,y+.029,Z,.566,.058,.108,0x343336,STEEL)
  }
  r.block(x,z,1.199,w-.038,0,y+.929,false)
  r.row(()=>{
    for(let j=0;j<n;j++){
      const Z=z+(j-(n-1)*.5)*seatPitch
      r.prop('dc-swivel',x-.285,Z,half,y,1,name)
      if((j*17+row*11+n)%13===2)r.patron('study',x-.285,Z,half,y)
      else r.seat(x-.285,Z,half,y)
      if(laptop){
        m.box(desk+.203,y+.762,Z,.119,.019,.272,ink,STEEL)
        for(const s of [-1,1])m.box(desk+.21,y+.774,Z+s*.067,.058,.011,.057,silver,PAINT)
        if((row+j)%4===1)r.prop('laptop',desk-.055,Z,half,y+.756,.903)
      }else{
        r.prop('display',desk+.112,Z,-half,y+.746,.807)
        r.sight.box(...r.world(desk+.109,Z),.061,.481,r.yaw,r.y+y+.83,.306,true,r.l)
      }
    }
  },[x,z+(z>centre?-1:1)*(w/2+.486)])
}
function tiers(r:Room,name:string){
  const {m}=r
  r.decks.push((x,z)=>inLab(x,z)?yAt(x):undefined)
  m.horizontal(133.233,.011,centre,3.886,19.597,walk,CARPET)
  m.box((back+114.795)/2,tierY(9)/2,centre,back-114.795,tierY(9),19.667,walk,CARPET)
  const strips=banks.map(([z,n])=>[z-n*seatPitch/2,z+n*seatPitch/2])
  const gaps=[[235.533,strips[0][0]],[strips[0][1],strips[1][0]],
    [strips[1][1],strips[2][0]],[strips[2][1],255.343]]
  for(let i=0;i<10;i++){
    const x=xAt(i),y=tierY(i)
    for(const [z,n] of banks){
      m.box(x,y/2,z,spacing,y+.019,seatPitch*n,0x655d58,CARPET)
      furniture(r,name,i,z,n)
    }
    for(const [l,u] of gaps)for(const s of [-1,1]){
      const X=x+s*spacing*.25,Y=yAt(X)
      m.box(X,Y/2,(l+u)/2,spacing/2,Y+.017,u-l,walk,CARPET)
      if(Y>.01){
        m.box(X+spacing*.24,Y+.014,(l+u)/2,.033,.014,u-l-.034,0xd5b970,PAINT)
        m.box(X+spacing*.25,Y-.064,l+.149,.015,.027,.184,0xffdea4,LIGHT)
      }
    }
  }
  for(const s of [-1,1]){
    const z=centre+9.753*s
    for(let j=0;j<10;j++){
      const x=xAt(j)
      for(const y of [3.06,5.069])m.box(x,y,z,1.331,1.681,.092,0xbaa897,PLASTER)
      if(s===1)m.box(x,6.741,centre,1.163,.101,19.113,0xd9d4cd,PLASTER)
      m.box(x,6.653,centre+s*5.91,.62,.072,2.416,0xfff5d7,LIGHT)
    }
    for(const j of [0,2,4,6,8,9]){
      const x=xAt(j)
      const y=tierY(j)
      m.box(x,y+.484,z-.107*s,.063,.88,.051,silver,STEEL)
    }
    m.tube([xAt(0),.94,z-.105*s],[xAt(9),.94+tierY(9),z-.105*s],.032,.032,ink,10)
  }
}

export function pollockLab(r:Room){
  if(r.level===2)return booth(r)
  if(r.level!==1)return
  const space=r.plan.data.assembly?.['CPH-1']?.[4]?.[0]
  if(!space)return
  const {m}=r,name='CPH '+space.id
  r.zone(name,124.804,centre,20.066,19.747)
  tiers(r,name)
  teachingDoor(r,space,name)
  m.box(135.284,3.637,centre,.139,.486,14.51,0xc1b091,PLASTER)
  m.box(135.171,3.376,centre,.086,6.727,8.342,0x433e3b,PAINT)
  for(const s of [-1,1]){
    const z=centre+s*5.46
    m.box(135.202,1.742,z,.112,1.624,2.719,ink,STEEL)
    m.box(135.133,1.742,z,.061,1.537,2.579,ivory,WHITEBOARD)
    m.box(135.091,.91,z,.158,.047,2.723,silver,STEEL)
    m.box(134.804,4.296,z,.426,.858,.557,ink,STEEL)
  }
  roll(r,name,134.901,centre,-half,6.928,3.756,3.708,6.653,[134.447,240.53])
  avDesk(r,133.684,240.574,-half,1.95,0,false)
  wallClock(r,135.041,250.918,-half,2.969)
  r.label('MULTIMEDIA LAB',135.136,5.998,centre,3.165,.31,-half,0x433e3b,ivory)
}
