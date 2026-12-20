import {threshold as recordThreshold} from './things/room-plates/inventory.ts'
import {board} from './classroom.ts'
import {twoCasements} from './eng-two-plan.ts'
import {tileCeiling,wallClock,roll,avDesk,looseBank} from './eng-instruction.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import {WHITEBOARD,CARPET,LIGHT,PAINT,PLASTER,SLATS,STEEL,TILE,UPHOLSTERY,WOOD} from './mesh.ts'
import type {TeachingSpace} from './data.ts'
import type {Room} from './room.ts'

const warm=0xded4bd,paper=0xecebe5,trim=0x6e6e6a,riser=.176,high=3.045
// The lower gallery has deep reveals between the concrete piers. Each
// pair of casements in the tour sits behind its own perimeter convector.
function windows(r:Room){
  const {m}=r
  let left=4.16
  for(const x of twoCasements){
    const width=x-.804-left,u=left+width/2
    const light=x<18?warm:paper
    m.box(u,high/2,203.469,width,high,.334,light,PLASTER)
    m.box(u,.064,203.647,width,.128,.049,trim,PAINT)
    r.block(u,203.444,width,.346,0,high)
    for(const s of [-1,1])m.box(x+s*.82,high/2,203.395,.04,high,.482,light,PAINT)
    m.box(x,.539,203.355,1.608,1.076,.391,light,PLASTER)
    m.box(x,1.076,203.386,1.631,.053,.558,paper,PAINT)
    m.box(x,.549,203.61,1.671,.873,.279,0xe5e5de,PAINT)
    m.box(x,.951,203.751,1.545,.112,.043,0xa8a69e,SLATS)
    m.box(x,1.003,203.619,1.571,.031,.196,0xaaaaa5,STEEL)
    r.block(x,203.454,1.641,.56,0,1.076)
    left=x+.804
  }
  m.box(29.927,high/2,203.468,1.989,high,.342,paper,PLASTER)
  r.block(29.927,203.468,1.981,.318,0,high)
}

function bank(r:Room,name:string,x:number,index:number){
  const {m}=r,z=208.31,count=12,pitch=.591
  r.block(x+.192,z,.943,count*pitch,0,.803)
  m.box(x,.734,z,.487,.044,count*pitch,trim,STEEL)
  m.box(x,.761,z,.504,.036,count*pitch+.023,paper,PAINT)
  r.row(()=>{
    for(let j=0;j<count;j++){
      const u=z+(j-5.5)*pitch
      r.prop('swivel',x+.453,u,-half,0,1,name)
      if((j*9+index)%11===3)r.patron('study',x+.453,u,-half)
      else r.seat(x+.453,u,-half)
      m.box(x+.681,.683,u,.082,.423,.447,0x333337,UPHOLSTERY)
      m.box(x+.431,.471,u,.417,.061,.439,0x323337,UPHOLSTERY)
      if(j%2===1){
        m.box(x,.36,u-pitch*.5,.113,.711,.083,ink,STEEL)
        m.box(x,.025,u-pitch*.5,.237,.049,.217,ink,STEEL)
        m.box(x-.213,.589,u-pitch*.5,.046,.219,2*pitch-.058,0xd7cea1,PAINT)
      }
      if(index===4&&j>6&&j<10)r.prop('laptop',x,u,-half,.781,.763)
    }
  })
}

function fixed(r:Room,name:string){
  const {m}=r
  m.horizontal(11.144,.008,208.246,13.633,9.324,0xddd4bc,TILE)
  // The teaching wall runs from the first radiator to the corridor.
  m.box(4.261,high*.5,208.247,.181,high,9.311,warm,PLASTER)
  m.box(12.158,high*.5,212.867,5.722,high,.043,warm,PLASTER)
  for(let j=0;j<14;j++)m.box(4.353,(j+1)*.207,208.25,.01,.011,9.257,0xc6bda9)
  board(r,4.381,208.34,half,7.711,true,1.735)
  board(r,12.306,212.785,pi,5.598,true,1.714)
  board(r,6.334,212.753,pi,2.111,false,1.721)
  board(r,11.688,203.681,0,1.624,false,1.716)
  // Opposing folding acoustic panels, with a clock above the centre.
  for(let i=0;i<7;i++){
    const z=204.295+1.187*i
    m.box(17.928,1.517,z,.101,3.025,1.179,0xd8d4c8,PAINT)
    m.box(17.879,.057,z,.016,.114,1.178,trim)
  }
  wallClock(r,17.836,208.364,-half,2.518)
  m.box(5.252,.082,208.287,1.878,.164,8.638,0xb88950,WOOD)
  m.box(5.252,.165,208.287,1.892,.022,8.644,0x726762,CARPET)
  r.decks.push((x,z)=>x>4.287&&x<6.198&&z>203.966&&z<212.609?riser:undefined)
  avDesk(r,5.821,205.289,half,1.416,riser,false)
  roll(r,name,4.629,208.531,half,2.973,1.737,1.739,high,[5.21,205.425],riser)
  r.patron('stand',5.191,205.716,half,riser)
  for(const [i,x]of [7.214,8.598,9.941,11.263,12.638,13.991,15.38,16.738].entries())bank(r,name,x,i)
}

function movable(r:Room,name:string){
  const {m}=r
  m.horizontal(24.523,.009,208.263,12.573,9.344,0x958672,CARPET)
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const x=19.27+2.086*i,z=204.836+2.286*j
    if((j+i*5)%3!==2)continue
    m.horizontal(x,.011,z,2.078,2.285,0x8a7c69,CARPET,half)
  }
  m.box(18.328,1.51,208.328,.114,3.006,9.273,paper,PAINT)
  for(let j=-3;j<=3;j++){
    const z=208.274+j*1.261
    m.box(18.389,1.493,z,.026,2.971,.018,trim,STEEL)
    m.box(18.393,.084,z,.039,.168,1.261,trim)
  }
  m.box(18.422,1.69,208.314,.061,1.445,6.82,0xb5b8b8,STEEL)
  m.box(18.459,1.69,208.314,.019,1.398,6.764,paper,WHITEBOARD)
  m.box(18.481,.954,208.314,.094,.037,6.833,trim,STEEL)
  wallClock(r,21.237,212.801,pi)
  avDesk(r,19.868,205.617,half,1.63)
  m.box(19.853,.419,207.039,.637,.839,1.163,0xaca292,WOOD)
  m.box(19.853,.867,207.039,.667,.056,1.186,paper,PAINT)
  r.block(19.853,207.039,.663,1.168,0,.887)
  roll(r,name,18.601,208.326,half,2.987,1.69,1.724,high,[19.209,205.348])
  // These are loose white tables pushed into two blocks of six. Keep
  // both rear doors and the broad centre aisle open right to the screen.
  for(const x of [21.385,22.56,23.707,24.931,26.257,27.616,29.099]){
    looseBank(r,name,[x,205.794],-half,6,.59,false,[x,208.076])
    looseBank(r,name,[x,210.26],-half,6,.575,false,[x,208.076])
  }
}

function fit(r:Room,space:TeachingSpace){
  const {id,box:[l,t,u,v]}=space,x=(l+u)/2,z=(t+v)/2
  const name='E2 '+id
  r.zone(name,x,z,u-l,v-t)
  tileCeiling(r,[l-.109,203.583,u,v+.022],high,id==='1736')
  if(id==='1736')fixed(r,name)
  else movable(r,name)
  for(const [X,Z] of space.doors){
    recordThreshold(r,'lecture',X,0,Z,0,1.55,name)
    r.plate(name,X,2.486,Z+.166,0,0x36312f,ivory)
    r.m.box(X,2.408,Z-.24,.292,.132,.081,0x36724d,PAINT)
    r.m.box(X,2.409,Z-.283,.167,.031,.012,0xf4fffa,LIGHT)
  }
}
export function twoClasses(r:Room){
  if(r.level!==1)return
  windows(r)
  for(const space of r.plan.data.assembly?.['E2-1']?.[4]||[])fit(r,space)
}
