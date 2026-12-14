import {qHeights} from './quantum-plan.ts'
import {theatre,projection} from './theatre.ts'
import {board} from './classroom.ts'
import {guard} from './stairs.ts'
import {half,pi,ivory,ink,silver,oak,book} from './furniture.ts'
import {CARPET,BOARD,STEEL,LIGHT,WOOD,PLASTER,STONE,UPHOLSTERY} from './mesh.ts'
import type {Room} from './room.ts'

export function seminar(r:Room){
  const {m,level:n}=r
  const dh=-qHeights[0],x=-36.049,z=-22.723
  const front=-44.893
  if(n===1){
    // The backstop on the upper drawing is retractable. The raised
    // bank looks over the lower seating through a single double-height room.
    r.zone('IQC seminar room · 1102/1103',-32.1,z,9.6,13.67)
    r.carpet(-31.746,z,8.568,12.572,0xb98d5a,0,BOARD)
    for(const c of [-30.634,-15.234])guard(r,-42.238,0,c,12.378,0)
    guard(r,-48.419,0,z,15.39,half)
    for(const side of [-1,1])guard(r,x,0,z+side*6.62,1.684,half)
    const rows=5
    for(let row=0;row<rows;row++){
      const a=-33.883+row*.86,y=(row+1)*.357
      m.box(a,y/2,z,.866,y,9.529,0x50535a,CARPET)
      m.box(a-.422,y-.169,z,.029,.324,9.521,0x5d6063)
      r.block(a,z,.86,9.53,0,y+.082,true)
      r.row(()=>{
        for(let i=0;i<16;i++){
          const v=z+(i-7.5)*.592
          r.prop('auditorium',a,v,-half,y)
          r.seat(a,v,-half,y)
        }
      })
      for(const side of [-1,1])for(const step of [-1,1]){
        const u=y+(step-1)*.08925
        m.box(a+.216*step,u/2,z+side*5.249,.435,u,.965,0x4d5156,CARPET)
        m.box(a+.216*step-.202,u+.008,z+side*5.249,.044,.017,.951,0xbbc0be,STEEL)
      }
    }
    for(const s of [-1,1]){
      const u=z+s*5.249
      r.stairs.push({bottom:r.world(-34.313,u),top:r.world(-30.013,u),lower:1,level:1,width:.992,rise:1.785,y:r.y,landing:0})
      r.wall([-34.311,z+s*5.753],[-29.908,z+s*5.753],.038,2.76)
      guard(r,-29.993,1.785,u,.998,half)
      r.wall([-29.993,u-.55],[-29.993,u+.55],.063,2.95)
      m.tube([-34.314,.979,z+s*5.75],[-30.004,2.764,z+s*5.75],.026,.026,ink,7)
      for(let k=0;k<=5;k++)m.box(-34.314+.86*k,.357*k+.484,z+s*5.75,.041,1.007,.041,ink)
    }
    r.block(-32.172,z,4.278,9.538,0,2.771,false)
    r.block(-29.967,z,.092,9.638,0,2.675,true)
    m.box(-29.967,1.335,z,.092,2.675,9.638,0x43474c,STEEL)
    guard(r,-29.967,1.785,z,9.65,half)
  }
  theatre(r,{lower:0,from:[front,z],to:[x,z],rise:dh,rows:10,aisle:1.31,banks:[14],pitch:.616,steps:3,tag:'IQC seminar room · 0101'})
  if(n!==0)return
  r.carpet(-42.35,z,12.46,14.57,0xb28659,0,BOARD)
  const H=dh+4.566
  m.box(-48.207,H/2,z,.23,H,15.391,0xdadbd8,PLASTER)
  m.box(-42.298,H/2,-30.494,12.179,H,.183,0xbb3723,PLASTER)
  r.label('IQC',-46.12,4.244,-30.377,2.587,1.096,0,0xb93625,0xf2e9df)
  projection(r,-47.71,z,half,11.722,4.936,4.68,'Institute for Quantum Computing',[-46.189,z+2.48])
  m.post(-46.189,.046,z+2.48,1.109,.076,silver,10,.085,STEEL)
  m.box(-46.189,.045,z+2.48,.51,.061,.515,ink)
  m.box(-46.189,1.147,z+2.48,.448,.065,.634,ink)
  r.block(-46.189,z+2.48,.539,.664,0,1.177)
  for(let i=0;i<7;i++){
    m.box(-47.54+i*1.984,H-.167,z,.345,.296,15.121,0xb79572,WOOD)
    for(let j=0;j<5;j++)m.box(-47.14+i*1.984,H-.179,z+3*(j-2),.084,.062,1.897,0xfff2de,LIGHT)
  }
  for(const sign of [-1,1]){
    const u=z+sign*6.453
    m.box(-40.21,dh*.466,u,8.142,dh*.934,.113,0xe0ddd4,PLASTER)
    r.wall([-44.269,u],[-36.193,u],.061,dh)
  }
}

// The six curved desk rows and the paired entrance leaves are visible on
// both lecture-hall sheets. Chairs rotate towards a common teaching wall.
export function curved(r:Room,upper:boolean){
  const {m}=r,x=upper?27.395:30.726,top=-5.278,w=upper?18.166:18.143,code=upper?'2502':'1502'
  r.zone('QNC '+code,x,.459,w,11.134)
  r.carpet(x,.437,w,11.147,0x56595d,0,CARPET)
  for(const s of [-1,1]){
    board(r,x+5.561*s,top+.242,0,3.654,true)
    const flange=x+s*(w*.5-.071)
    r.wall([flange,top+.15],[flange,5.809],.059,3.303)
    for(let i=0;i<13;i++)m.box(x+s*(w*.5-.071),1.866,-4.785+i*.852,.115,2.872,.814,i%2?0xd3c9b8:0xcac4b8,PLASTER)
    for(let j=0;j<3;j++)m.box(x+s*(2.281+j*2.773),r.h-.167,.333,.042,.083,9.71,0xfff6e5,LIGHT)
  }
  projection(r,x,top+.147,0,6.128,2.54,2.754,'University of Waterloo',[x-3.817,-3.114])
  r.label('QNC '+code,x,2.795,top-.169,2.136,.317,pi,ink,ivory)
  m.box(x-3.98,.576,-3.49,1.466,1.158,.672,0xb5875e,WOOD)
  m.box(x-3.98,1.184,-3.49,1.507,.055,.701,ink)
  r.prop('laptop',x-4.073,-3.49,pi,1.214)
  r.block(x-3.98,-3.49,1.466,.711,0,1.576)
  for(let row=0;row<6;row++)for(const side of [-1,1]){
    const count=row===0?(side===-1?8:7):row===1?10:11
    const v=[-1.152,.452,1.701,2.922,4.169,5.405][row],pitch=.729,R=31.82+row*1.14
    r.row(()=>{
      for(let k=0;k<count;k++){
        const u=(.571+pitch*(k+.5))*side
        const angle=Math.asin(u/R),z=v+Math.sqrt(R*R-u*u)-R
        m.frame(x+u,0,z,angle,()=>{
          m.box(0,.756,-.19,pitch+.006,.067,.403,0xac885f,WOOD)
          m.box(0,.556,-.356,pitch+.012,.341,.057,0xb9b7ae,STEEL)
          if(k%2===1||!k)m.box(-.21,.361,-.194,.063,.711,.225,0x525761,STEEL)
          if(k%7===2)book(m,.047,.794,-.135,-.18,0x37596f)
        })
        r.prop('chair-grey',x+u+Math.sin(angle)*.269,z+Math.cos(angle)*.269,angle+pi)
        const R1=x+u+Math.sin(angle)*.27,V=z+Math.cos(angle)*.27
        if(r.rnd()<.22)r.patron('study',R1,V,angle+pi)
        else r.seat(R1,V,angle+pi)
        r.block(x+u,z,pitch,.929,angle,1.002,false)
      }
    },[x,v],{bend:true})
  }
}
