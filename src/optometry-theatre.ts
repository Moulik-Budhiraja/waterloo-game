import type {Room} from './room.ts'
import {local,clamp,inRing,type Pt,type Ring} from './geo.ts'
import {edgeFrame} from './layout.ts'
import {pi,ivory,ink} from './furniture.ts'
import {CARPET,FORMWORK,LIGHT,PAINT,PLASTER,STEEL,WOOD} from './mesh.ts'
import {optAuditorium} from './optometry-plan.ts'
import {optScreen} from './optometry-teaching.ts'

// The floor plan records the octagon. The overhead tour shows two banks
// of thirteen curved rows and a straight centre aisle. Use the measured
// row centres and retain a passage across the back at both double doors.
// The section is estimated from the stair nosings at the centre aisle.
export const theatreCounts=[4,6,8,10,11,12,13,14,14,12,9,7,4]
const cx=17.692,cz=-12.076,front=7.625,pitch=1.013,drop=2.064
const rank=(j:number)=>drop*(clamp(j/12,0,1)-1)
const span=(z:number)=>Math.min(9.622,10.437+z,12.219-z)
const angle=(i:number,j:number,s:number)=>s*(.687+(i+.5)*.533)/(front+j*pitch)
export function theatreSeat(i:number,j:number,s:number){
  const t=angle(i,j,s),radius=front+j*pitch
  return {x:cx+Math.sin(t)*radius,z:cz+Math.cos(t)*radius,a:pi+t,y:rank(j)}
}
export function theatreDatum(x:number,z:number){
  if(!inRing(x,z,optAuditorium))return
  return rank((Math.hypot(x-cx,z-cz)-front)/pitch)
}
function contour(row:number):Ring{
  const radius=front+row*pitch
  if(row< -1)return [[15.942,-8.697],[19.438,-8.697]]
  if(row>12.9)return [[15.936,10.475],[19.452,10.475]]
  const v=(x:number)=>cz+Math.sqrt(Math.max(0,radius*radius-x*x))
  let lo=0,hi=9.622
  for(let i=0;i<24;i++){
    const u=(lo+hi)*.5
    if(span(v(u))>u)lo=u
    else hi=u
  }
  return Array.from({length:25},(_,i)=>[cx+(i-12)*lo/12,v((i-12)*lo/12)] as Pt)
}
function seating(r:Room){
  const m=r.m
  const stairs=Array.from({length:14},(_,j)=>contour(j===0?-4:j===13?15:j-.5))
  for(let j=0;j<13;j++){
    const prev=stairs[j],next=stairs[j+1],Y=rank(j)
    const side=(s:number):Ring=>[[-.821,9.603],[2.619,9.616]].filter(([z])=>z>prev[0][1]&&z<next[0][1]).map(([z,u])=>[cx+s*u,z])
    m.slab([...prev,...side(1),...next.slice().reverse(),...side(-1).reverse()],Y,0x847975,CARPET)
    if(j>0){
      for(let k=1;k<prev.length;k++){
        const [x,z]=prev[k-1],[u,v]=prev[k]
        m.quad([x,Y,z],[u,Y,v],[u,rank(j-1),v],[x,rank(j-1),z],0x78675e,WOOD)
      }
      const v=prev[12][1]
      m.box(cx,Y+.004,v+.022,1.328,.012,.043,0xfcdfaa,PAINT)
    }
  }
  for(const [j,count] of theatreCounts.entries())for(const s of [-1,1]){
    const aisle:Pt=[cx,cz+front+pitch*j]
    let last:Pt|undefined
    r.row(()=>{
      for(let i=0;i<count;i++){
        const {x,z,a,y}=theatreSeat(i,j,s),p=r.world(x,z)
        r.prop('chair-opt-347',x,z,a,y,.988,'OPT 347')
        if((j*13+i*7+s+1)%11===5)r.patron('seated',x,z,a,y)
        else r.seat(x,z,a,y)
        r.barriers.line(last||p,p,.248,r.y+y-.225,r.y+y+1.04,false,r.l)
        last=p
      }
    },aisle,{bend:true})
  }
}
function auditoriumShell(r:Room){
  const {m}=r,top=5.286
  const gates=new Set([3,5])
  for(const [i,e] of edgeFrame(optAuditorium).entries()){
    const w=e.length,rear=i>=3&&i<=5
    const door=gates.has(i),p=(u:number)=>local(e.x,e.z,e.yaw,u,0)
    // The entry doors are cut into the two short return panels behind
    // the last row. The doors towards the screen are exit-only.
    const centre=i===3?w*.243:-w*.243
    const ranges=door?[[-w/2,centre-.944],[centre+.944,w/2]]:[[-w/2,w/2]]
    m.frame(e.x,0,e.z,e.yaw,()=>{
      const panel=(u:number,v:number,y:number,h:number)=>{
        const c=(u+v)/2,span=v-u
        if(span<=.016)return
        m.box(c,y+h/2,0,span+.019,h,.181,i===4||i===2||i===6?0x5a4034:0xb1aaa0,i===4||i===2||i===6?WOOD:FORMWORK)
        for(let j=0;j<span;j+=2.057){
          m.box(u+j,y+h*.5,.092,.014,h,.009,0x7e786e,PAINT)
          for(let k=y+.495;k<y+h;k+=1.21)m.post(u+j+.172,k,.104,.031,.018,0x69625a,5)
        }
      }
      for(const [a,b] of ranges){
        panel(a,b,-drop,top+drop)
        r.barriers.line(r.world(...p(a)),r.world(...p(b)),.095,r.y-drop-.12,r.y+top,true,r.l)
      }
      if(door){
        panel(centre-.944,centre+.944,2.227,top-2.227)
        panel(centre-.944,centre+.944,-drop,drop)
        for(const s of [-1,1]){
          m.box(centre+s*.944,1.132,.01,.091,2.272,.264,ink,STEEL)
          m.box(centre+s*1.423,1.122,-.159,.922,2.244,.089,0x493a32,WOOD)
        }
        m.box(centre,2.245,0,2.013,.092,.244,ink,STEEL)
        r.label('OPT 347',centre,2.531,-.104,1.141,.309,pi,ink,ivory)
        r.label('EXIT',centre,2.486,.106,.611,.243,0,0x8a452d,0xfffcce)
      }
      if(i===4){
        for(const u of [-.876,.876]){
          m.box(u,1.655,.113,1.211,1.154,.105,ink,STEEL)
          m.box(u,1.655,.168,1.121,1.038,.029,0x46535a,PAINT)
          m.box(u,1.628,.192,1.14,.04,.028,0xc2b59c,STEEL)
        }
      }
      if(rear)return
      for(let x=-w/2+.63;x<w/2;x+=1.582){
        m.box(x,3.73,.201,.172,.419,.217,ink,STEEL)
        m.box(x,3.502,.209,.122,.059,.126,0xfff0ca,LIGHT)
      }
    })
  }
  m.slab(optAuditorium,top,0xcfc9ba,PLASTER,[],true)
  for(const [z,y,w,d] of [[5.662,3.228,9.368,5.842],[.176,4.447,16.493,4.461],[-4.111,4.834,8.782,3.913]]){
    m.box(cx,y+.127,z,w,.232,d,0xe2dcd1,PLASTER)
    for(let j=-3;j<=3;j++)m.post(cx+j*w*.123,y-.026,z,.046,.086,0xffedbf,10,.086,LIGHT)
  }
  for(const s of [-1,1])for(let j=0;j<7;j++){
    m.post(cx+s*3.627,3.578,-3.428+j*1.031,.428,.101,ink,9)
    m.post(cx+s*3.627,3.561,-3.428+j*1.031,.024,.09,0xffedc2,9,.09,LIGHT)
  }
  m.box(cx,4.176,5.614,.728,.545,.678,0x555755,STEEL)
}
export function optTheatre(r:Room){
  if(r.level===4){
    for(const e of edgeFrame(optAuditorium))r.divider(e.x,e.z,e.length,e.yaw,0xccc6bb)
    return
  }
  const {m}=r
  r.decks.push(theatreDatum)
  r.zone('OPT 347',cx,.884,19.106,18.847)
  auditoriumShell(r)
  seating(r)
  optScreen(r,'OPT 347',[cx,-8.413],0,3.033,1.718,.375,[15.872,-6.764],-drop)
  m.box(cx,-1.049,-8.046,3.294,.041,.119,0x918b86,STEEL)
  m.box(cx,1.756,-8.519,3.298,.169,.254,0xe1dbca,PAINT)
  for(const s of [-1,1])m.box(cx+s*2.342,1.411,-7.484,.342,.659,.254,0x333437,STEEL,s*pi/4)
}
