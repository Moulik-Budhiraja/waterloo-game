import type {TeachingSpace} from './data.ts'
import type {Room} from './room.ts'
import {local,clamp,lerp,type Pt,type Ring} from './geo.ts'
import {CARPET,WOOD,STEEL,PAINT,PLASTER,LIGHT,STONE} from './mesh.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {lectern,teach} from './teaching.ts'
import {projection} from './theatre.ts'
import {longLight} from './eng-atrium.ts'

const carpet=0x4d4c49,maple=0xbb9269,laminate=0xe0dacc,accent=0x514f4e
const style={green:false,top:laminate,accent,carpet,chair:'chair-grey'}
const between=(a:number,x:number,b:number)=>x>=a&&x<=b
const limit=(x:number)=>clamp(x,0,1)
function lightChannels(r:Room,l:number,t:number,u:number,v:number){
  const {m,h}=r
  for(let i=0;i<6;i++){
    const x=lerp(l,u,(i+.5)/6),z=(t+v)/2
    longLight(r,x,z,v-t-.358,h-.071,half)
    for(let j=0;j<7;j++){
      const q=lerp(t,v,(j+.5)/7)
      m.box(x+.561,h-.031,q,.552,.061,.555,0xb2b1ae,STEEL)
      if((i+j)%3)continue
      m.box(x+.561,h-.073,q,.43,.032,.448,0x777a7a,STEEL)
      for(let k=-2;k<=2;k++)m.box(x+.561,h-.103,q+.073*k,.392,.024,.037,silver,STEEL)
    }
  }
}
function aisle(r:Room,start:Pt,end:Pt,width:number,rise:number,steps:number){
  const len=Math.hypot(end[0]-start[0],end[1]-start[1]),a=Math.atan2(start[1]-end[1],end[0]-start[0])
  r.stairs.push({bottom:r.world(...start),top:r.world(...end),width,lower:r.level,level:r.level,y:r.y+.016,rise,landing:0})
  r.m.frame(start[0],.016,start[1],a,()=>{
    for(let i=0;i<steps;i++){
      const y=rise*(i+1)/steps,p=len*(i+.5)/steps
      r.m.box(p,y*.5,0,len/steps+.011,y,width,carpet,CARPET)
      r.m.box(i*len/steps+.021,y-.028,0,.046,.059,width,0xa9a498,STEEL)
      for(const j of [-1,1])r.m.box(i*len/steps+.012,y-.076,j*(width/2-.08),.022,.028,.096,0xffe7c2,LIGHT)
    }
  })
}
function bank(r:Room,name:string,line:Ring,tops:Ring,h:number,loose=false){
  const {m}=r,qty=line.length
  let previous:Pt|undefined
  const angle=(i:number)=>Math.atan2(tops[i][0]-line[i][0],tops[i][1]-line[i][1])
  for(let i=0;i<qty;i++){
    const [x,z]=line[i],a=angle(i)
    r.prop(loose?'chair-wood':'swivel',x,z,a,h,1,name)
    if(!loose&&r.rnd()<.102)r.patron('study',x,z,a,h)
    else if(!i||i===qty-1||h<.03)r.seat(x,z,a,h)
    const [X,Z]=local(x,z,a,0,.461),seat=local(x,z,a,0,.128)
    if(!previous)r.wall(seat,seat,.321,h+.91,false)
    else r.wall(previous,seat,.382,h+.91,false)
    previous=seat
    if(i%2===0||i===qty-1){
      m.box(X,h+.357,Z,.073,.713,.105,0x363739,STEEL,a)
      m.box(X,h+.023,Z,.096,.046,.427,ink,STEEL,a)
    }
    if(i%4===2&&r.rnd()<.36)r.prop('laptop',X,Z,a,h+.752,.855)
    // Each station contributes one tangent span. The small overlap at
    // the two ends hides seams on the most tightly curved first rows.
    const pitch=(j:number)=>Math.hypot(line[j][0]-x,line[j][1]-z)
    const w=((i?pitch(i-1):.623)+(i+1<qty?pitch(i+1):.623))*.5
    m.frame(x,h,z,a,()=>{
      m.box(0,.719,.461,w+.038,.054,.447,maple,WOOD)
      m.box(0,.748,.461,w+.029,.014,.416,laminate,PAINT)
      m.box(0,.468,.647,w+.041,.446,.034,maple,WOOD)
      m.box(0,.694,.588,w+.04,.032,.094,ink,STEEL)
      if(h>.054){
        m.box(0,-(h-.014)*.5,.08,w+.074,h-.021,1.311,carpet,CARPET)
        m.box(0,-.087,.727,w+.083,.16,.035,0x655c55,WOOD)
      }
    })
  }
}
function looseFront(r:Room,name:string,c:number,z:number){
  // The front desks beyond the fixed seat symbols have movable maple
  // chairs in the photographed 4053 setup. Leave a clear outside place.
  for(const s of [-1,1]){
    const seats:Ring=[],tops:Ring=[]
    for(let i=0;i<(s<0?2:3);i++){
      const d=4.079+i*.705,x=c+s*d,a=pi+.24*s
      seats.push([x,z-d*d*.0197])
      tops.push(local(x,z-d*d*.0197,a,0,.53))
    }
    bank(r,name,seats,tops,.017,true)
  }
}
function wideHall(r:Room,space:TeachingSpace,rows:Ring[][],name:string){
  const {m}=r,[l,t,u,v]=space.box,h=space.rise!,c=(l+u)*.5,w=u-l
  const east=space.id==='4417',first=east?5.154:5.046,last=first+6*1.266
  const ranks=rows.map(([a,b])=>({a,b,row:Math.round((Math.max(...a.map(q=>q[1]))-first)/1.266)}))
  for(const {a,b,row} of ranks)bank(r,name,a,b,.016+h*limit((row-1)/5))
  looseFront(r,name,c,first)
  const middle=first+1.639,end=last-.029,side=1.241
  aisle(r,[c,middle],[c,end],1.415,h,5)
  for(const x of [l+.508,u-.508])aisle(r,[x,middle-side],[x,end-side],1.01,h,5)
  const rear=space.doors.filter(([,z])=>z>14.8)
  const gates=[0,2].map(i=>(rear[i][0]+rear[i+1][0])*.5).sort((a,b)=>a-b)
  // The rear doors are down at corridor grade. Each vestibule has two
  // short sets of transverse steps leading up to the last row.
  for(const gate of gates){
    const z=last+.56
    for(const s of [-1,1])aisle(r,[gate+s*.992,z+.807],[gate+s*1.97,z+.807],1.375,h,4)
    m.box(gate,h+.362,z-.34,4.102,1.023,.138,0xe1b870,WOOD)
    m.box(gate,h+.885,z-.34,4.131,.035,.157,maple,WOOD)
    r.wall([gate-2.04,z-.34],[gate+2.04,z-.34],.074,h+.888)
  }
  for(const [a,b] of [[l,gates[0]-1.97],[gates[0]+1.97,gates[1]-1.97],[gates[1]+1.97,u]]){
    const z=last+.131
    m.box((a+b)*.5,h*.5+.012,(v+z)/2,b-a+.014,h+.021,v-z+.049,carpet,CARPET)
  }
  const backAt=(x:number)=>Math.min(...gates.map(q=>Math.abs(x-q)))
  r.decks.push((x,z)=>{
    if(!between(l,x,u)||!between(t,z,v))return
    const depth=Math.min(1.26,(x-c)**2*.019)
    const f=z>last+.22?limit((backAt(x)-.992)/.978):limit((z+depth-middle)/(end-middle))
    return .016+h*f
  })
  lectern(r,c,t+.244,0,w*.636,r.h,name,style)
  for(const s of [-1,1]){
    const x=c+w*.234*s
    m.box(x,r.h-.162,6.735,.058,.319,.063,silver,STEEL)
    m.box(x,r.h-.367,6.735,.652,.164,.53,0x343638,PAINT)
    m.box(x+.172,r.h-.348,6.454,.168,.113,.121,ink,STEEL)
    m.box(x+.172,r.h-.35,6.373,.133,.093,.035,0xefe8d6,LIGHT)
  }
  m.box(c,r.h*.5,v-.064,2.217,r.h,.12,0x88867f,STONE)
  m.box(c-1.88,r.h-.814,v-.148,.334,.333,.064,0x333436,PAINT)
  m.box(c-1.88,r.h-.814,v-.19,.305,.309,.031,ivory,PAINT)
  m.box(c-1.88,r.h-.776,v-.237,.012,.128,.021,ink,PAINT)
  m.box(c-1.831,r.h-.814,v-.239,.116,.01,.021,ink,PAINT)
}
// The two third-floor theatres fan out from opposite corners. Their
// separate back doors share a raised landing in the corridor.
function fanHall(r:Room,space:TeachingSpace,rows:Ring[][],name:string){
  const h=space.rise!,left=space.id==='3343',s=left?1:-1,c=left?-37.47:-7.302,z0=1.795
  const [l,t,u,v]=space.box
  for(const [line,tops] of rows){
    const radius=Math.hypot(line[0][0]-c,line[0][1]-z0)
    const row=Math.round((radius-5.32)/1.222)
    bank(r,name,line,tops,.016+h*limit((row-1)/5))
  }
  const top=12.27,low=6.21,x=c-s*.967
  aisle(r,[x,z0+low],[x,z0+top],.985,h,5)
  aisle(r,[c+s*low,.824],[c+s*top,.824],1.067,h,5)
  r.decks.push((x,z)=>{
    if(!between(l-.085,x,u+.085)||!between(t,x,v+.012))return
    if(z>10.66&&between(-26.825,x,-17.97))return
    const d=Math.hypot(x-c,z-z0)
    return .016+h*limit((d-low)/(top-low))
  })
  const a=s*pi*.25
  lectern(r,c+.706*s,z0+.673,a,4.293,r.h,name,style,false)
  const bump=(p:Pt)=>[p[0]+s*1.174,p[1]+1.581] as Pt
  const [q,vv]=bump([c,z0])
  r.m.box(q,r.h-.214,vv,.47,.338,.51,0x353839,PAINT,a)
  if(!left)return
  const lft=-26.819,right=-17.969,z=13.589,end=14.804
  const platform:Ring=[[-24.841,10.69],[-26.819,12.712],[lft,z],[right,z],[-17.97,12.713],[-19.971,10.69]]
  r.m.slab(platform,h+.016,carpet,CARPET)
  for(const [a,b] of [[lft,-24.124],[-23.238,right]])aisle(r,[(a+b)*.5,end],[(a+b)*.5,z],b-a,h,5)
  r.decks.push((x,v)=>{
    if(v<10.652||v>end||x<lft||x>right)return
    return .016+h*limit((end-v)/(end-z))
  })
  r.m.box(-23.695,.635,14.66,.731,1.27,.65,0xa4a299,STONE)
  r.block(-23.695,14.66,.741,.661,0,1.283)
}
function hall(r:Room,space:TeachingSpace,banks:Ring[][]){
  const {box:[l,t,u,v],doors,id}=space
  const rows=banks.filter(([[[x,z]]])=>between(l,x,u)&&between(t,z,v))
  const name='E7 '+id
  r.zone(name,(l+u)*.5,(t+v)*.5,u-l,v-t)
  r.carpet((l+u)*.5,(t+v)*.5,u-l,v-t,carpet)
  if(r.level===3)fanHall(r,space,rows,name)
  else wideHall(r,space,rows,name)
  lightChannels(r,l,t,u,v)
  for(const [x,z,a] of doors){
    const [p,q]=local(x,z,a*half,0,.156)
    const y=r.level===3&&Math.abs(z-10.83)<.11?3.325:2.488
    r.label(id,p,y,q,.726,.254,a*half,0x3f4647,ivory)
  }
}
export function classrooms(r:Room){
  const assembly=r.plan.data.assembly?.[r.l.b.ref+'-'+r.level]
  for(const space of assembly?.[4]||[]){
    if(space.layout==='FTS')hall(r,space,assembly?.[3]||[])
    else if(space.layout!=='IDEAS')teach(r,space,style)
  }
}
