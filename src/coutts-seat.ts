import {PAINT,STEEL,UPHOLSTERY,type Batch,type V} from './mesh.ts'

// Blue pad, graphite shell and a single pivot anchored below the desk.
// The louvres follow the bow of the shell along its lower half.
export function couttsSeat(m:Batch){
  const metal=0x697182,shell=0x434451,pad=0x303c80,edge=0x24232a
  m.post(.244,.008,.402,.061,.084,metal,7)
  m.post(.244,.03,.402,.296,.045,metal,7)
  m.tube([.244,.234,.402],[.015,.36,0],.041,.046,metal,7,STEEL)
  m.box(0,.391,.018,.446,.057,.454,edge,PAINT)
  m.box(0,.445,.029,.45,.076,.449,pad,UPHOLSTERY)
  for(const side of [-1,1]){
    m.tube([.182*side,.405,-.156],[.183*side,.613,-.183],.019,.021,edge,6,STEEL)
  }
  const face=(i:number,y:number,d=0):V=>{
    const t=i/2
    return [t*(.225-Math.abs(y-.706)*.046),y+.02*t*t,-.212+.063*t*t-(y-.605)*.145+d]
  }
  for(let i=-2;i<2;i++){
    m.quad(face(i,.515),face(i,.911),face(i+1,.911),face(i+1,.515),shell,PAINT)
    m.quad(face(i,.515,.021),face(i+1,.515,.021),face(i+1,.911,.021),face(i,.911,.021),shell,PAINT)
    m.quad(face(i,.911),face(i,.911,.021),face(i+1,.911,.021),face(i+1,.911),0x656373,PAINT)
    for(let j=0;j<6;j++){
      const y=.567+.027*j
      m.quad(face(i,y,-.002),face(i,y+.009,-.009),face(i+1,y+.009,-.009),face(i+1,y,-.002),0x777988,PAINT)
      m.quad(face(i,y+.009,-.009),face(i,y+.018,-.002),face(i+1,y+.018,-.002),face(i+1,y+.009,-.009),edge,PAINT)
    }
  }
  for(const i of [-2,2]){
    const z=i===2?.021:0
    m.quad(face(i,.515,z),face(i,.515,.021-z),face(i,.911,.021-z),face(i,.911,z),edge,PAINT)
  }
}

// The higher lecture halls use black moulded pivot shells. The opening
// between the seat and curved back is a real gap viewed down the aisle.
export function couttsFanSeat(m:Batch){
  const shell=0x191a21,metal=0x27282d
  m.post(.22,.012,.433,.071,.082,metal,7)
  m.post(.22,.075,.433,.224,.042,metal,8)
  m.tube([.218,.243,.434],[0,.303,0],.043,.045,metal,7,STEEL)
  m.post(0,.248,.012,.14,.066,metal,7,.056,STEEL)
  for(const side of [-1,1]){
    m.tube([.177*side,.402,-.068],[.175*side,.673,-.168],.016,.021,metal,6,STEEL)
  }
  const back=(u:number,y:number,e=0):V=>[u*(.219-(y-.599)*.055),
    y-.021*u*u,-.231+.096*u*u-(y-.71)*.23+e]
  const seat=(u:number,v:number,e=0):V=>[u*(.232-v*v*.024),
    .444+u*u*.034+.025*v*v+e,.016+.217*v]
  for(let i=-3;i<3;i++){
    const u=i/3,U=(i+1)/3
    for(let j=-2;j<2;j++){
      const v=j/2,V=(j+1)/2
      m.quad(seat(u,v),seat(u,V),seat(U,V),seat(U,v),shell,PAINT)
      m.quad(seat(u,v,-.045),seat(U,v,-.045),seat(U,V,-.045),seat(u,V,-.045),metal,PAINT)
    }
    for(const z of [-1,1]){
      m.quad(seat(u,z),seat(U,z),seat(U,z,-.045),seat(u,z,-.045),0x272933,STEEL)
    }
    m.quad(back(u,.637),back(u,.922),back(U,.922),back(U,.637),shell,PAINT)
    m.quad(back(u,.637,.028),back(U,.637,.028),back(U,.922,.028),back(u,.922,.028),shell,PAINT)
    for(const h of [.637,.922])m.quad(back(u,h),back(u,h,.028),back(U,h,.028),back(U,h),0x343542,STEEL)
  }
  for(const u of [-1,1]){
    m.quad(back(u,.637),back(u,.637,.028),back(u,.922,.028),back(u,.922),metal,STEEL)
    for(let j=-2;j<2;j++){
      const v=j/2,V=(j+1)/2
      m.quad(seat(u,v),seat(u,v,-.045),seat(u,V,-.045),seat(u,V),0x30313b,STEEL)
    }
  }
}
