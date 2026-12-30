import {mounted} from './things/campus-building-registry/presentation.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {local,segments,type Pt,type Ring} from './geo.ts'
import {WHITEBOARD,CARPET,LIGHT,PAINT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {expHeights,foyer,hallmanYaw} from './health-plan.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

// EXP 1689. Measured seat-back centres on BMH-02, including the wider
// gap after row five. Side banks fan out to eight seats over the entrances.
// 340 chair symbols and four open positions in the 344-place lecture hall.
const rows=[5.912,7.128,8.341,9.562,10.79,12.633,13.856,15.071,16.294,17.515,18.732,19.954,21.167,22.385,23.606]
// The instructional room tour shows five floor-height rows before the
// first nosing. The break in the BMH-02 seat spacing is the cross aisle.
const front=4.931,rear=23.948,rise=expHeights[2]-foyer,firstStep=rows[5]-.979
const slate=0x566f81,laminate=0xf2f1e9,carpet=0x405663
export function auditorium(r:Room){
  const m=r.m,n=r.level
  if(n>2)return
  const y=r.y+(n===1?foyer:-rise)
  const barrier=(a:Pt,b:Pt)=>{
    const p=r.world(...a),q=r.world(...b)
    r.barriers.line(p,q,.058,y-.21,y+rise+1.249,false,r.l)
    r.marks.push([...p,...q,1.056])
  }
  const line=(z:number,x1:number,x2:number)=>barrier([x1,z],[x2,z])
  const tag=mounted('EXP','1689').text+' · Lecture theatre'
  r.zone(tag,n===1?8.92:12.35,20,n===1?17.6:24.5,20.154)
  for(const z of [15.528,24.434]){
    r.stairs.push({bottom:r.world(firstStep,z),top:r.world(rear,z),lower:1,width:1.264,y,rise,landing:0})
    // The lower service rooms remain flat underneath the back rows.
    if(n===1)r.stairs.push({bottom:r.world(17.077,z),top:r.world(rear,z),lower:1,level:1,width:1.31,y,rise:0,landing:0})
    for(const side of [-1,1]){
      line(z+.632*side,front,10.894)
      line(z+.632*side,firstStep,n===1?17.068:rear)
    }
    if(n!==1)continue
    for(let i=0;i<30;i++){
      const step=(rear-firstStep)/30,x=firstStep+(i+.5)*step,h=foyer+(i+1)*rise/30
      m.box(x,h-.079,z,step+.008,.158,1.271,carpet,CARPET)
      m.box(x-step/2+.023,h+.003,z,.058,.018,1.206,0xc8c8c6,STEEL)
      if(i%2===1)for(const s of [-1,1])m.box(x-step/2-.006,h-.075,z+s*.56,.016,.027,.115,0xffdfad,LIGHT)
    }
  }
  for(const [left,right] of [[11.417,14.896],[16.16,23.802],[25.066,28.557]]){
    barrier([front,left],[front,right])
    if(n===2)barrier([rear,left],[rear,right])
  }
  if(n===2){
    barrier([rear,9.51],[rear,11.56])
    barrier([rear,28.44],[rear,30.41])
    r.wall([24.928,11.605],[24.928,28.434],.084)
    m.box(24.928,r.h*.5,19.989,.115,r.h,16.778,slate,PAINT)
    m.box(24.859,2.546,19.989,.035,.468,.468,ink,STEEL)
    m.tube([24.847,2.546,19.989],[24.806,2.546,19.989],.214,.214,ivory,18,PLASTER)
    m.box(24.773,2.61,19.984,.014,.147,.018,ink)
    m.box(24.773,2.537,19.947,.014,.019,.098,ink)
    for(const z of [10.651,29.326]){
      m.box(27.566,r.h/2+1.121,z,.226,r.h-2.242,2.112,slate,PLASTER)
      r.label('1689',27.713,2.522,z,1.17,.361,half,0x26353d,ivory)
    }
    return fittedRows(r,tag)
  }
  m.horizontal(6.112,foyer+.006,19.987,11.381,20.599,carpet,CARPET)
  m.horizontal(11.456,foyer+.006,19.987,.426,17.849,carpet,CARPET)
  line(11.497,4.44,17.14);line(28.484,4.44,17.14)
  // The partition below the aisle ends against the rake. A full-height
  // collider would extend up through the fifth riser into the stair.
  r.barriers.line(r.world(17.122,11.623),r.world(17.122,28.397),.061,y-.141,y+1.526,true,r.l)
  m.box(17.115,foyer+.836,20,.144,1.672,16.717,0xc9c9c5,PLASTER)
  for(const z of [11.497,28.484])m.box(11.146,foyer+.472,z,12.252,.944,.143,0x9c9488,STONE)
  for(const z of [10.653,29.34]){
    m.box(24.423,foyer+2.99,z,.209,1.555,2.058,0xdad9d1,PLASTER)
    r.label('1689',24.536,foyer+2.554,z,1.17,.361,half,0x26353d,ivory)
    m.box(18.18,foyer+2.335,z,11.752,.109,1.747,0xe8e4dc,PLASTER)
    for(const x of [13.335,17.441,21.213])m.box(x,foyer+2.251,z,1.375,.055,.115,0xfff7e1,LIGHT)
  }
  fittedRows(r,tag)
  m.box(.411,4.54,20,.145,8.474,20.864,0xe5e5df,PLASTER)
  // The three ceiling projectors share a single panoramic screen.
  projection(r,.66,20,half,13.41,5.896,4.397,'',[2.23,18.342],foyer)
  r.screens[r.screens.length-1].owner=tag
  m.box(.576,2.362,20,.069,2.41,14.684,laminate,WHITEBOARD)
  m.box(.636,1.147,20,.117,.074,14.756,silver,STEEL)
  m.box(2.037,foyer+.508,20,.68,1.018,2.406,slate,PAINT)
  m.box(2.037,foyer+1.046,20,.776,.068,2.456,laminate,PLASTER)
  r.barriers.box(...r.world(2.037,20),.707,2.413,r.yaw,y,1.1)
  r.prop('display',2.041,19.99,half,foyer+1.087)
  for(const z of [14.622,19.982,25.339]){
    m.box(10.017,8.713,z,.892,.086,.723,silver,STEEL)
    m.box(10.017,8.411,z,.689,.576,.616,ink,STEEL)
    m.tube([9.687,8.421,z],[9.582,8.421,z],.112,.114,0x242423,12,STEEL)
    m.tube([9.573,8.421,z],[9.56,8.421,z],.082,.085,0xdcf4ff,12,LIGHT)
  }
  for(const [i,x] of [5.386,9.638,13.988].entries()){
    for(const s of [-1,1]){
      const z=s<0?9.816:30.178
      for(const [j,h] of [3.198,4.224,5.269,6.319].entries())
        m.box(x+1.715,h,z-.098*s,3.236,.819,.14,(i+j)%3===0?0x989da2:0xcfc3ae,PLASTER)
    }
  }
  for(const x of [2.935,6.007,9.083,12.151,15.228,18.291,21.365]){
    m.box(x,8.771,20,.085,.057,18.725,0xfff8e9,LIGHT)
    m.box(x+.906,8.8,20,.038,.028,18.791,0x8e8e86,STEEL)
    for(const z of [9.804,30.203]){
      m.box(x,4.74,z,.304,8.11,.104,slate,PAINT)
      if(x>8)m.box(x,3.414+(x-9)*.293,z<20?z+.144:z-.144,.332,.644,.288,ink)
    }
  }
  for(let j=-15;j<=15;j++)m.box(12.391,8.797,20+j*.611,23.527,.043,.016,0xbbbcb7,STEEL)
  m.box(12.41,8.85,20,24.286,.077,20.684,0xf3eee5,PLASTER)
}

// The main layer draws all seats. Select and vacate each row on the
// floor reached at its aisle, including the ends of angled rows that
// project forward across the floor switch over the service rooms.
function fittedRows(r:Room,tag:string){
  const m=r.m,upper=r.level===2
  for(let i=upper?10:0;i<rows.length;i++){
    const x=rows[i]-.121
    const left=i===0?front:rows[i]-.979
    const right=i===14?rear:rows[i+1]-.979
    const h=foyer+(i<5?.009:rise*(i-4)/10)
    const feet=upper?h-expHeights[2]:h
    for(const s of [-1,0,1]){
      const count=s===0?11:i===4?4:i<10||s===1&&i===14?5:8
      const a=-half-s*.2,k=s===0?.655:count===8?.623:.682
      const z=s===0?19.981:s<0?14.537:25.392
      const pose=local(x,z,a,(s||0)*k*(count-1)*.5,0)
      const first=s===0?16.151:s<0?14.91:25.052
      const last=s===0?23.811:s<0?i<10?11.469:9.635:i<10?28.499:30.324
      const skew=s?Math.abs(last-first)*.199:0
      const platform:Ring=[[left,first],[left-skew,last],[i===14?right:right-skew,last],[right,first]]
      if(!upper&&i>=5){
        m.slab(platform,h,carpet,CARPET)
        m.slab(platform,h-.126,0xc5c3bc,PLASTER,[],true)
        for(const [p,q,d,t] of segments(platform,true)){
          const depth=p===platform[0]&&q===platform[1]?rise/10:.127
          m.box((p[0]+q[0])*.5,h-depth/2,(p[1]+q[1])*.5,d,depth,.033,carpet,CARPET,t)
        }
      }
      const span=count*k+.02
      if(!upper)m.frame(pose[0],h,pose[1],a,()=>{
        m.box(0,.724,.465,span,.052,.397,0x66696a,STEEL)
        m.box(0,.757,.465,span-.011,.016,.386,laminate,PLASTER)
        m.box(0,.554,.646,span-.034,.329,.03,0xe5e6e3,PLASTER)
        for(let j=0;j<=count;j+=2)m.box(j*k-span*.5+.083,.35,.377,.052,.7,.083,0xc1bdb4,STEEL)
      })
      r.row(()=>{
        for(let j=0;j<count;j++){
          const [u,v]=local(...pose,a,(j-(count-1)/2)*k,0)
          if(!upper)r.prop('chair-cream',u,v,a,h,.986,tag)
          if(!upper&&i>=10)continue
          if(r.rnd()<.131)r.patron('study',u,v,a,feet)
          else r.seat(u,v,a,feet)
        }
      },s?[x,s<0?15.528:24.434]:undefined)
    }
  }
}

// The Sun Life auditorium is a single-storey room. Both side aisles
// descend from the Hallman corridor to the front projection wall.
export function sunLife(r:Room){
  const m=r.m,n=10,run=8.724,drop=1.693,x=53.309,z=68.97
  const tag='LHS 1621 · Sun Life Financial Auditorium'
  r.zone(tag,x,74.574,8.647,12.246)
  m.horizontal(x,-drop,79.376,8.75,3.395,0x725248,CARPET,hallmanYaw)
  for(const a of [-1,1]){
    const u=x+a*3.523
    r.stairs.push({bottom:r.world(u,z),top:r.world(u,z+run),width:1.502,lower:1,level:1,y:r.y,rise:-drop,landing:0})
    for(let j=0;j<n;j++){
      const h=-drop*j/n,v=z+j*run/n
      m.box(u,h-.099,v+run/n/2,1.595,.212,run/n+.019,0x786056,CARPET)
      m.box(u,h+.011,v+run/n-.032,1.525,.022,.055,0xd0af83,STEEL)
    }
    for(const v of [70.852,74.562,78.391]){
      m.box(x+a*4.041,1.654,v,.079,.83,.18,0xffefb8,LIGHT)
      m.box(x+a*4.121,1.654,v,.085,1.176,.233,ink)
    }
  }
  r.stairs.push({bottom:r.world(x,z+run),top:r.world(x,80.892),width:8.653,lower:1,level:1,y:r.y-drop,rise:0,landing:0})
  const side=(a:Pt,b:Pt)=>r.barriers.line(r.world(...a),r.world(...b),.064,r.y-drop-.17,r.y+1.36,false,r.l)
  for(const s of [-1,1])side([x+s*2.775,z],[x+s*2.775,z+run])
  side([x-2.775,z],[x+2.775,z]);side([x-2.775,z+run],[x+2.775,z+run])
  for(let j=0;j<n;j++){
    const count=j===0?3:10
    const h=-drop*j/n,v=z+(j+.5)*run/n
    m.box(x,h-.103,v,5.569,.206,run/n+.012,0x73564c,CARPET)
    r.row(()=>{
      for(let i=0;i<count;i++){
        const u=x+(i-(count-1)/2)*.548
        r.prop('auditorium',u,v,0,h,.957,tag)
        if(r.rnd()<.119)r.patron('seated',u,v,0,h)
        else r.seat(u,v,0,h)
      }
    })
  }
  m.box(x,.682,80.282,8.385,5.032,.111,0xb1a589,STONE,hallmanYaw)
  r.barriers.box(...r.world(x,80.207),8.412,.177,r.yaw+hallmanYaw,r.y-drop-.15,5.053,true,r.l)
  for(const s of [-1,1])m.box(x+4.215*s,.708,74.474,.111,5.067,12.06,0xc8baa4,STONE)
  m.box(x,-.336,80.122,5.856,1.206,.102,0xe3e1d6,WHITEBOARD)
  projection(r,x-.533,79.996,pi,2.832,1.397,1.812,'',[x+2.394,78.799],-drop)
  r.screens[r.screens.length-1].owner=tag
  m.box(x+2.394,-drop+.514,78.799,.846,1.038,.555,0x734124,WOOD)
  m.box(x+2.394,-drop+1.056,78.799,.936,.065,.595,0x9b6946,WOOD)
  r.barriers.box(...r.world(x+2.394,78.799),.922,.621,r.yaw,r.y-drop-.065,1.158,true,r.l)
}
