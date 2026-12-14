import {local,lerp,clamp,inRing,type Pt,type Ring} from './geo.ts'
import {WHITEBOARD,CARPET,LIGHT,PAINT,STEEL,STONE,UPHOLSTERY,WOOD} from './mesh.ts'
import {ink,ivory,pi,silver} from './furniture.ts'
import type {Room} from './room.ts'
import {projection} from './theatre.ts'
import {fitTiers} from './eng-tiers.ts'
import {avDesk,wallClock} from './eng-instruction.ts'

// The lecture theatre descends to 0805. Two pairs enter behind the high
// rows, and a single leaf opens beside the accessible front apron.
export const earthHall:Ring=[
  [-49.582,86.194],[-49.582,103.315],[-42.827,104.488],[-39.815,104.488],
  [-33.227,89.84],[-38.291,87.473],[-44.254,86.122],[-46.253,85.989]
]
const wall=0xb9955d,wood=0xa4704d,carpet=0x53544f,rise=3.006

export function lecture1015(r:Room){
  const {level:n,m}=r
  if(n>1)return
  const rows=r.plan.data.assembly?.['EIT-1']?.[3]
  if(!rows?.length)throw Error('Missing 1015 contour survey')
  const fit=fitTiers(rows),{cx,cz,radii,ranks}=fit
  const low=radii[0],steps=radii.length-1,high=radii[steps]
  const y=n===1?-rise:0
  const point=(d:number,t:number):Pt=>[cx+d*Math.sin(t),cz-d*Math.cos(t)]
  const level=(x:number,z:number)=>clamp((fit.radius(x,z)-low)/(high-low),0,1)
  const name='EIT 1015'
  const seams=new Map([[3,[.106,.178]],[4,[.547,.898]],[6,[.013,.982]]])
  for(let j=0;j<earthHall.length;j++){
    const a=earthHall[j],b=earthHall[(j+1)%earthHall.length],w=Math.hypot(a[0]-b[0],a[1]-b[1])
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),door=seams.get(j)
    const span=(from:number,to:number,bottom:number,top:number,solid:boolean)=>{
      const at=(t:number):Pt=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
      if(solid)r.barriers.line(r.world(...at(from)),r.world(...at(to)),.066,r.y+y+bottom-.14,r.y+y+top,true,r.l)
      if(n)return
      const [u,v]=at((from+to)*.5),len=w*(to-from)
      m.box(u,(top+bottom)*.5,v,len+.036,top-bottom,.146,wall,PAINT,angle)
      if(bottom===0){
        const stepped=j===0||j===3,finish=Math.min(2.273,top)
        m.box(u,finish*.5,v,len+.038,finish,.161,wood,WOOD,angle)
        m.box(u,finish-.007,v,len+.039,.036,.194,silver,STEEL,angle)
        if(stepped&&top>finish){
          const count=Math.ceil(len/.428)
          for(let i=0;i<count;i++){
            const [x,z]=at(from+(to-from)*(i+.5)/count)
            const high=Math.min(top,finish+rise*level(x,z))
            if(high<=finish+.04)continue
            m.box(x,(finish+high)/2,z,len/count+.015,high-finish,.18,0xc4c1bb,STONE,angle)
            m.box(x,high,z,len/count+.017,.034,.196,0x8d8d8c,STEEL,angle)
          }
        }
        if(len>1){
          const count=Math.ceil(len/.706)
          for(let i=1;i<count;i++){
            const [x,z]=at(from+(to-from)*i/count)
            m.box(x,finish*.5,z,.018,finish-.057,.171,0x6d5342,WOOD,angle)
          }
        }
      }
    }
    if(!door){span(0,1,0,6.783,true);continue}
    const [p,q]=door,h=j===3?0:rise
    span(0,p,0,6.783,true)
    span(q,1,0,6.783,true)
    if(h)span(p,q,0,h,true)
    span(p,q,h+2.417,6.783,false)
    if(n)continue
    const [u,v]=local(...a,angle,(p+q)*w*.5,0)
    m.frame(u,h,v,angle,()=>{
      const len=(q-p)*w
      for(const side of [-1,1])m.box(side*len*.5,1.221,0,.061,2.458,.185,ink)
      m.box(0,2.415,0,len,.086,.197,ink)
      r.label(name,0,2.668,.093,1.129,.281,0,ink,ivory)
    })
  }
  r.zone(name,-42.026,94.662,13.609,15.28,-.21)
  r.decks.push((x,z)=>inRing(x,z,earthHall)?y+.017+rise*level(x,z):undefined)
  const lanes=[.1054,.3003]
  for(const t of lanes){
    r.stairs.push({bottom:r.world(...point(low,t)),top:r.world(...point(high,t)),y:r.y+y+.017,
      width:.883,rise,landing:0,lower:0})
  }
  for(const [index,[line,tops]] of rows.entries()){
    const seatY=y+.017+rise*ranks[index]/steps
    r.row(()=>{
      for(let j=0;j<line.length;j++){
        const [x,z]=line[j],[u,v]=tops[j],a=Math.atan2(u-x,v-z)
        const occupied=(index*13+j*17)%11===2
        const facing=local(x,z,a,0,.123)
        r.barriers.circle(...r.world(...facing),.328,r.y+seatY-.135,1.091,false)
        if(occupied)r.patron('study',x,z,a,seatY)
        else r.seat(x,z,a,seatY)
        if(n)continue
        r.prop('swivel',x,z,a,seatY,1,name)
        const pitch=(k:number)=>line[k]?Math.hypot(line[k][0]-x,line[k][1]-z):.61
        const width=(pitch(j-1)+pitch(j+1))*.5
        m.frame(x,seatY,z,a,()=>{
          m.box(0,.453,.031,.45,.095,.457,0x815056,UPHOLSTERY)
          m.box(0,.681,-.189,.439,.454,.138,0x935e62,UPHOLSTERY)
          m.box(0,.89,-.191,.397,.063,.119,0x9b6665,UPHOLSTERY)
          m.box(0,.722,.485,width+.028,.042,.44,0xc7bdb0,PAINT)
          m.box(0,.541,.682,width+.038,.31,.029,0xbfb4ab,PAINT)
          m.box(0,.696,.302,width+.031,.047,.035,0x514950,STEEL)
          if(j%2===0||j+1===line.length)m.box(0,.358,.527,.065,.718,.116,ink,STEEL)
        })
        if(occupied)r.prop('laptop',u,v,a,seatY+.747,.789)
      }
    },point(radii[ranks[index]],.203))
  }
  if(n)return
  // Subdivide each tier at the two stair aisles to provide two shorter
  // risers there. A complete annular sector is used for each bank.
  const arc=(d:number)=>{
    const pts:Ring=[],left=Math.asin((earthHall[0][0]-cx)/d),right=.414
    for(let j=0;j<=34;j++)pts.push(point(d,lerp(left,right,j/34)))
    return pts
  }
  m.slab(earthHall,.016,carpet,CARPET)
  for(let i=0;i<=steps;i++){
    const start=i===0?low-.518:(radii[i-1]+radii[i])*.5
    const end=i===steps?high+.497:(radii[i]+radii[i+1])*.5
    const p=arc(start),q=arc(end),h=.017+rise*i/steps
    m.slab([...p,...q.slice().reverse()],h,carpet,CARPET)
    if(i===steps)m.slab([...q,...earthHall.slice(4),earthHall[0]],h,carpet,CARPET)
    if(!i)continue
    for(let j=1;j<p.length;j++){
      const [x,z]=p[j-1],[u,v]=p[j]
      const a=Math.atan2(z-v,u-x),w=Math.hypot(x-u,z-v)
      m.box((x+u)*.5,h-rise/steps*.5,(z+v)*.5,w+.022,rise/steps+.004,.044,carpet,CARPET,a)
    }
    for(const t of lanes){
      const [x,z]=point(start-.137,t)
      m.frame(x,h-rise/steps*.5,z,-t,()=>{
        m.box(0,-.077,0,.914,.152,.29,carpet,CARPET)
        m.box(0,-.021,-.128,.913,.034,.044,0xa6a497,STEEL)
        m.box(0,-.045,-.15,.126,.026,.023,0xffebbc,LIGHT)
      })
    }
  }
  const a=pi-.181
  m.frame(-45.887,0,103.575,a,()=>{
    for(let j=-2;j<=2;j++){
      m.box(1.373*j,1.451,-.051,1.377,1.382,.077,silver,STEEL)
      m.box(1.373*j,1.451,-.007,1.352,1.337,.039,0xe4e3dc,WHITEBOARD)
    }
    m.box(0,.748,.026,6.878,.057,.144,wood,WOOD)
    m.box(0,2.242,-.028,6.913,.069,.137,ivory,LIGHT)
  })
  projection(r,-45.887,103.575,a,4.807,4.016,3.317,'',[-47.331,101.267])
  r.screens[r.screens.length-1].owner=name
  wallClock(r,-48.974,103.01,a,2.94)
  avDesk(r,-47.864,100.542,a,1.851)
  m.frame(-46.238,0,100.844,a,()=>{
    m.box(0,.39,0,1.335,.727,.669,0xd4cec4,PAINT)
    m.box(0,.798,0,1.389,.089,.694,0xddd6c9,PAINT)
    m.box(0,.721,-.307,1.331,.454,.074,0xba997b,WOOD)
    m.box(-.871,.361,0,.425,.695,.637,0x979390,STEEL)
  })
  r.block(-46.067,100.865,1.769,.706,a,.883)
  for(let i=0;i<4;i++){
    const d=29.422+i*2.421
    for(let j=0;j<4;j++){
      const t=.057+j*.095,[x,z]=point(d,t)
      m.box(x,6.612,z,d*.089,.069,.15,0xfff7e7,LIGHT,-t)
    }
  }
  for(const s of [-1,1])m.box(-44.229+s*1.62,5.852,96.694,.53,.17,.542,silver,STEEL)
}
