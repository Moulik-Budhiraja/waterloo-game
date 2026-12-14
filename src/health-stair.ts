import {half,silver} from './furniture.ts'
import {lerp} from './geo.ts'
import {expHeights,foyer} from './health-plan.ts'
import {PAINT,PLASTER,STEEL,WOOD,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {flight} from './stairs.ts'

const x=38.157,w=1.824,top=15.417,foot=23.98,pitch=.3
const cream=0xebeae6,rail=0x85898a,glass=0xbdd9dd
const rise=expHeights[2]-foyer,riser=rise/24

// The underside and the two separate clear panels follow the same grade
// as the return. The wood replaces glass along the outer upper run.
function side(r:Room,sign:number){
  const m=r.m,X=x+sign*w*.5
  const points=[[foot+.15,foyer],[20.38,foyer+rise*.5],[19.017,foyer+rise*.5],[top,expHeights[2]]]
  for(let k=0;k<3;k++){
    const [a,y]=points[k],[b,h]=points[k+1]
    const amber=sign>0&&k===2
    const strip=(u:number,low:number,high:number,flip:boolean)=>{
      const [p,q,z,v]:V[]=[[u,y+low,a],[u,h+low,b],[u,h+high,b],[u,y+high,a]]
      if(flip)m.quad(v,z,q,p,cream,PAINT)
      else m.quad(p,q,z,v,cream,PAINT)
    }
    strip(X-.045,-.284,.174,true)
    strip(X+.045,-.284,.174,false)
    m.quad([X-.045,y+.174,a],[X+.045,y+.174,a],[X+.045,h+.174,b],[X-.045,h+.174,b],cream,PAINT)
    m.quad([X-.045,y-.284,a],[X-.045,h-.284,b],[X+.045,h-.284,b],[X+.045,y-.284,a],cream,PAINT)
    const corners:V[]=[[X,y+.154,a],[X,h+.154,b],[X,h+1.158,b],[X,y+1.158,a]]
    if(amber){
      for(const side of [1,-1]){
        const [p,q,t,v]=corners.map(([u,Y,Z]):V=>[u+side*.019,Y,Z])
        if(side>0)m.quad(p,q,t,v,0xc19a63,WOOD)
        else m.quad(v,t,q,p,0xc19a63,WOOD)
      }
    }else{
      const [p,q,t,v]=corners
      r.glass.quad(p,q,t,v,glass)
      for(let j=1;j<(k===1?1:3);j++){
        const z=lerp(a,b,j/3),H=lerp(y,h,j/3)
        m.box(X,H+.661,z,.024,1.018,.011,0x87a7ab,STEEL)
      }
    }
    m.tube([X,y+1.16,a],[X,h+1.16,b],.022,.022,silver,6,STEEL)
    const U=X-sign*.087
    m.tube([U,y+.927,a],[U,h+.927,b],.024,.024,rail,7,STEEL)
    for(let i=0;i<(k===1?1:4);i++){
      const t=k===1?.545:(i+.36)/4,z=lerp(a,b,t),H=lerp(y,h,t)
      m.box((X+U)/2,H+.871,z,.109,.031,.035,rail,STEEL)
      m.post(U,H+.86,z,.078,.015,rail,6,.015,STEEL)
      m.post(X-.022,H+.869,z,.061,.033,silver,8,.033,STEEL)
    }
  }
  m.box(X,foyer+.574,foot+.152,.065,1.154,.065,rail,STEEL)
  m.box(X,foyer+.074,foot+.152,.119,.145,.119,silver,STEEL)
}

export function whiteStair(r:Room){
  flight(r,{from:[x,foot],to:[x,top],width:w,lower:1,y:r.level===1?foyer:-rise,
    rise,landing:1.363,steps:12,draw:false})
  if(r.level!==1)return
  const m=r.m
  for(const [start,b]of [[foot,foyer],[19.017,foyer+rise*.5]]){
    for(let j=0;j<12;j++){
      const z=start-j*pitch,h=b+(j+1)*riser
      m.box(x,h-.134,z-.148,w-.055,.268,.304,cream,PAINT)
      m.box(x,h-.014,z-.142,w-.065,.032,.317,0xf6f5f1,PLASTER)
      m.box(x,h-.033,z+.009,w-.091,.009,.012,0xaba9a6,STEEL)
    }
    const end=start-12*pitch,H=b+rise/2
    m.quad([x-w/2,b-.203,start+.082],[x-w/2,H-.203,end],
      [x+w/2,H-.203,end],[x+w/2,b-.203,start+.082],cream,PAINT)
  }
  m.box(x,foyer+rise/2-.125,19.698,w,.25,1.382,cream,PLASTER)
  side(r,-1)
  side(r,1)
  // First steps are set back from the long side lights.
  m.horizontal(x,foyer+.009,24.182,w,.379,0xd9d3c6,PLASTER,half)
}
