import {axis,couttsLevel} from './coutts-plan.ts'
import {ink,half,pi,silver} from './furniture.ts'
import {local,type Pt,type Ring} from './geo.ts'
import {CARPET,LIGHT,PAINT,PLASTER,SLATS,STEEL,UPHOLSTERY,WOOD} from './mesh.ts'
import {raked,type Aisle,type Bank} from './raked.ts'
import type {Room} from './room.ts'
import {lectern} from './teaching.ts'

const reflect=([u,v]:Pt):Pt=>[u,2*axis-v]
const mirror=(q:Ring)=>q.slice().reverse().map(reflect)
const pair=(s:number,v:Pt)=>s<0?reflect(v):v
const finish=(r:Room)=>r.y+couttsLevel[2]-couttsLevel[r.level]
const grey=0x645e5a,seat='al-tablet'
// Ceiling aperture at the rear cross-aisle, with the upper-level landing
// following the actual curved edge instead of a circle around the stage.
export function opening(r:Room):Ring{
  const [s,,rear]=r.plan.data.assembly!['RCH-1'][3]!
  const rim:Ring=[[13.802,axis+3.816],[15.94,axis+3.816],[16.033,axis+5.854],
    [24.397,13.574],...s[12],[29.275,5.723],...rear[6].slice(1)]
  return [...rim,...mirror(rim)]
}
function downstairs(r:Room){
  const [side,centre,inner]=r.plan.data.assembly!['RCH-1'][3]!
  const first:Ring[]=[...centre,[...inner[0],...mirror(inner[0])]]
  const banks:Bank[]=[{contours:first,ranks:12,chair:seat,scale:.976,floor:grey,floorKind:CARPET}]
  const aisles:Aisle[]=[]
  for(const s of [1,-1]){
    banks.push({contours:s<0?side.map(mirror):side,chair:seat,scale:.967,floor:grey,floorKind:CARPET})
    banks.push({contours:s<0?inner.map(mirror):inner,chair:seat,scale:.965,front:7,floor:grey,floorKind:CARPET})
    aisles.push({from:pair(s,[19.174,1.267]),to:pair(s,[29.167,6.107]),width:.904,steps:24})
    aisles.push({from:pair(s,[17.137,5.026]),to:pair(s,[24.793,13.156]),width:1.061,steps:24})
  }
  const rise=couttsLevel[2]-couttsLevel[1]
  raked(r,{name:'RCH 101',lower:1,base:finish(r)-rise,rise,banks,aisles,capacity:352})
  r.zone('RCH 101',23.709,axis,16.912,18.711)
  r.zone('RCH 101',26.04,axis,5.997,27.338)
  for(const s of [-1,1]){
    const P=pair(s,[16.343,5.424]),Q=pair(s,[23.913,13.44]),V=pair(s,[25.357,14.972])
    const a=Math.atan2(P[1]-Q[1],Q[0]-P[0]),len=Math.hypot(P[0]-Q[0],P[1]-Q[1])
    r.wall(P,Q,.116,r.h+.076)
    if(r.level===1)r.wall(Q,V,.114)
    const x=(P[0]+Q[0])/2,z=(P[1]+Q[1])/2
    r.m.box(x,r.h/2,z,len+.026,r.h+.243,.227,0xe1d6c2,PLASTER,a)
    const D=Math.hypot(V[0]-Q[0],V[1]-Q[1]),h=r.level===2?2.412:0
    r.m.box((V[0]+Q[0])/2,(r.h+h)/2,(V[1]+Q[1])/2,D+.041,r.h-h+.243,.217,0xdacdb6,PLASTER,a)
    if(r.level===2)r.m.box((V[0]+Q[0])/2,h-.061,(V[1]+Q[1])/2,D+.018,.091,.248,ink,STEEL,a)
  }
  if(r.level===1){
    const m=r.m,tall=couttsLevel[3]-couttsLevel[1]-.304
    lectern(r,14.246,axis,half,8.42,tall,'RCH 101',{green:true,top:0xb27743,accent:0x252628})
    m.box(13.869,tall*.5,axis,.288,tall,8.707,0xc5b8a7,PLASTER)
    m.box(14.023,4.986,axis,.073,2.933,8.703,0xdcd1bc,SLATS)
    r.wall([14.001,-5.048],[14.001,3.495],.062,tall)
    for(const s of [-1,1]){
      // Flanking acoustic leaves rise through the intermediate slab.
      const P=pair(s,[16.502,5.504]),Q=pair(s,[23.881,13.315])
      const a=Math.atan2(P[1]-Q[1],Q[0]-P[0]),L=Math.hypot(P[0]-Q[0],P[1]-Q[1])
      m.frame(P[0],0,P[1],a,()=>{
        for(let j=0;j<7;j++){
          const v=L*(j+.5)/7
          m.box(v,tall-.783,-.137*s,L/7-.031,1.244,.109,0xc9c0ad,UPHOLSTERY)
          m.box(v,4.45,-.137*s,L/7-.031,1.261,.109,0xaa805e,WOOD)
          if(j%2===1)m.box(v,4.873,-.204*s,.191,.784,.085,0xffedc4,LIGHT)
        }
      })
    }
    for(let i=0;i<=4;i++){
      const x=17.077+i*2.973,y=tall-.114,z=axis
      const w=i?6.71+i*2.1:6.37
      m.box(x,y,z,.523,.178,w,0x6b6a61,STEEL)
      m.box(x,y-.092,z,.435,.018,w-.22,0xffefcf,LIGHT)
    }
  }else{
    for(const dir of [1,-1]){
      const [x,z]=pair(dir,[24.216,14.257])
      r.label('EXIT',x,2.444,z,.762,.242,dir>0?pi-.71:.71,0x165c40)
    }
  }
}
function upper(r:Room,s:number){
  const tier=r.plan.data.assembly!['RCH-3'][3]![0],height=1.417
  const code='RCH '+(s<0?'301':'302')
  const follow=(v:Pt)=>pair(s,v)
  const a=s>0?.977:pi-.977
  const lines=tier.map(line=>{
    const out=line.map(([x,z],i)=>[x,z+(i===0?-.737:i===line.length-1?1.056:0)] as Pt)
    // Slice the cubic where it actually meets the two side stairs.
    out[0]=[(line[0][0]*.522+line[1][0]*.478),line[0][1]-.616]
    return s===1?out:mirror(out)
  })
  const aisles:Aisle[]=[
    {from:follow([21.261,-.093]),to:follow([29.692,-.093]),width:1.019,steps:10,open:true},
    {from:follow([17.148,7.592]),to:follow([21.997,14.813]),width:.958,steps:10,open:true}
  ]
  raked(r,{name:code,lower:3,upper:3,base:r.y+.018,rise:height,capacity:159,aisles,
    banks:[{contours:lines,chair:'swivel',table:true,trim:0xd1a972,scale:.963,floor:0x686664,floorKind:CARPET}]})
  r.zone(code,24.098,axis+s*7.224,14.962,14.389)
  lectern(r,...follow([17.999,3.502]),a,5.191,5.745,code,{green:true,top:0x9c7654},false)
  const m=r.m
  // The top aisle follows the same radial masonry, on a raised deck.
  const last=lines.at(-1)!
  const edge=last.map(([x,z])=>[11.58+1.117*(x-11.58),axis+1.117*(z-axis)] as Pt)
  m.slab([...last,...edge.reverse()],height+.017,0x837569,CARPET)
  r.decks.push((x,z)=>{
    if(x>20.694&&(z-axis)*s>0&&Math.hypot(x-11.58,z-axis)>18.015)return height+.018
  })
  for(let j=0;j<4;j++){
    const [x,z]=follow([19.845+1.94*j,3.982+1.095*j])
    m.box(x,5.775,z,.333,.473,5.138+j*1.606,0xd8c7a8,SLATS,a-half)
    m.box(x,5.534,z,.149,.019,5.081+j*1.571,0xfff5dc,LIGHT,a-half)
  }
}
export function fanRooms(r:Room){
  if(r.level===3)for(const s of [-1,1])upper(r,s)
  else downstairs(r)
}
