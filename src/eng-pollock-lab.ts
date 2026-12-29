import {tag,legacy} from './things/computer-lab-kit/plan.ts'
import {avDesk,roll,wallClock} from './eng-instruction.ts'
import {teachingDoor} from './eng-wright-teach.ts'
import {flight} from './stairs.ts'
import {clamp,type Pt,type Ring} from './geo.ts'
import {half,ink,ivory,silver} from './furniture.ts'
import {WHITEBOARD,CARPET,LIGHT,PAINT,PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

// The two entrances on 1346 are at the teaching end. The projection
// booth above 1347 and the gallery on 2358A bound the upper volume.
export const labVoid:Ring=[[114.797,235.622],[114.797,250.585],[111.914,250.585],[111.914,255.312],[135.32,255.312],[135.32,235.622]]
export const inLab=(x:number,z:number)=>x>=114.694&&x<=135.314&&z>=235.561&&z<=255.386||
  x>=111.914&&x<114.694&&z>=250.585&&z<=255.386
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
  const end=tag(r),desk=x+.302
  m.box(desk,y+.708,z,.622,.049,w,rosewood,WOOD)
  m.box(desk,y+.739,z,.625,.031,w-.006,0xd2b895,PAINT)
  m.box(desk+.251,y+.549,z,.041,.282,w-.032,0x6d6b66,STEEL)
  for(let j=0;j<=n;j+=n===3?1:2){
    const Z=z+(j-n/2)*seatPitch+(j===0?.072:j===n?-.072:0)
    m.box(desk,y+.354,Z,.228,.71,.061,0x393d42,STEEL)
    m.box(desk,y+.029,Z,.566,.058,.108,0x343336,STEEL)
  }
  end()
  r.block(x,z,1.199,w-.038,0,y+.929,false)
  r.row(()=>{
    for(let j=0;j<n;j++){
      const Z=z+(j-(n-1)*.5)*seatPitch
      r.prop('dc-swivel',x-.285,Z,half,y,1,name)
      if((j*17+row*11+n)%13===2)r.patron('study',x-.285,Z,half,y)
      else r.seat(x-.285,Z,half,y)
      if(laptop){
        const finish=tag(r)
        m.box(desk+.203,y+.762,Z,.119,.019,.272,ink,STEEL)
        for(const s of [-1,1])m.box(desk+.21,y+.774,Z+s*.067,.058,.011,.057,silver,PAINT)
        finish()
        if((row+j)%4===1)r.prop('laptop',desk-.055,Z,half,y+.756,.903)
      }else{
        r.prop('display',desk+.112,Z,-half,y+.746,.807)
        legacy.get(r)!.displays.push(r.items.entries.get('display')!.at(-1)!)
        r.sight.box(...r.world(desk+.109,Z),.061,.481,r.yaw,r.y+y+.83,.306,true,r.l)
      }
    }
  },[x,z+(z>centre?-1:1)*(w/2+.486)])
}
function tiers(r:Room,name:string){
  const {m}=r
  r.decks.push((x,z)=>x>=114.694&&inLab(x,z)?yAt(x):undefined)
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
  boothStairs(r)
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
  const end=tag(r),screen=legacy.get(r)!
  roll(r,name,134.901,centre,-half,6.928,3.756,3.708,6.653,[134.447,240.53],0,undefined,true,false,screen)
  end()
  avDesk(r,133.684,240.574,-half,1.95,0,false)
  wallClock(r,135.041,250.918,-half,2.969)
  r.label('MULTIMEDIA LAB',135.136,5.998,centre,3.165,.31,-half,0x433e3b,ivory)
}

// Both 1346 side aisles climb to the rear doors. The short dogleg
// on CPH-01 and -02 continues to the closed 1346A booth. It shares
// the upper slab elevation but has no exit to the public 2nd floor.
function boothStairs(r:Room){
  const {m}=r,h=tierY(9),top=3.818,rise=(top-h)/11,turn=h+rise*5
  r.zone('CPH 1346',113.32,252.932,2.824,4.962)
  const stair=(from:Pt,to:Pt,width:number,y:number,risers:number)=>{
    flight(r,{from,to,width,y,level:1,lower:1,landing:0,rise:risers*rise,
      steps:Math.ceil(risers/2),firstSteps:Math.floor(risers/2),brushed:true,edge:walk})
  }
  const barrier=(a:Pt,b:Pt,y:number,height:number)=>{
    r.barriers.line(r.world(...a),r.world(...b),.064,r.y+y-.233,r.y+y+height,true,r.l)
  }
  // These are the inner faces of the external brick walls, inset
  // far enough from the cladding to leave room for the side handrails.
  for(const z of [235.467,255.467]){
    m.box(123.481,3.645,z,23.516,7.292,.186,0xc0ac96,PLASTER)
    barrier([111.78,z],[135.225,z],0,7.294)
  }
  m.box(114.69,3.419,237.986,.151,6.838,4.959,0xbca78e,PLASTER)
  m.box(114.79,h+1.108,236.172,.084,2.216,1.021,0x494548,STEEL)
  m.box(114.833,h+1.075,236.172,.035,2.15,.94,0x795037,WOOD)
  m.box(114.888,h+1.074,236.512,.087,.03,.157,silver,STEEL)
  r.label('1346B',114.871,h+1.6,236.171,.393,.137,half,ink,ivory)
  barrier([114.69,235.481],[114.69,240.458],0,6.832)

  stair([114.771,254.743],[113.168,254.743],1.126,h,5)
  stair([112.611,254.181],[112.611,252.322],1.119,turn,6)
  r.decks.push((x,z)=>{
    if(x<111.937||x>114.782||z<250.495||z>255.493)return
    if(z<=252.334)return top
    if(z>=254.172)return turn
  })
  m.box(112.573,turn/2,254.768,1.228,turn,1.179,walk,CARPET)
  m.box(113.186,top/2,251.432,2.478,top,1.787,walk,CARPET)
  m.box(111.971,3.64,252.94,.145,7.28,4.924,0xc0ac96,PLASTER)
  barrier([111.971,250.548],[111.971,255.449],0,7.269)
  barrier([111.971,250.514],[114.671,250.514],0,7.269)
  // The side of the landing and the inside of the turn are guarded.
  for(const [a,b]of [
    [[114.692,250.565],[114.692,254.181]],
    [[113.187,252.36],[114.692,252.36]],
    [[114.36,250.564],[114.36,252.339]],
  ] as [Pt,Pt][]){
    const y=a[0]===114.692?h:top
    barrier(a,b,y,1.093)
    m.tube([a[0],y+1.054,a[1]],[b[0],y+1.054,b[1]],.041,.041,silver,8,STEEL)
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.17)
    for(let i=0;i<=n;i++){
      const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t
      m.post(x,y,z,1.056,i%7?.014:.028,silver,5)
    }
  }
  r.label('1346A',112.61,top+1.592,250.692,.443,.151,0,ink,ivory)
}
