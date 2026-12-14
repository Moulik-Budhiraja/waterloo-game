import type {TeachingSpace} from './data.ts'
import type {Room} from './room.ts'
import {local,clamp,lerp,type Pt,type Ring} from './geo.ts'
import {CARPET,WOOD,STEEL,PAINT,PLASTER,LIGHT,STONE} from './mesh.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {lectern,teach} from './teaching.ts'
import {projection} from './theatre.ts'
import {longLight} from './eng-atrium.ts'
import {contours,fitTiers,tierY} from './eng-tiers.ts'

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
  if(!steps)return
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
  r.row(()=>{
    for(let i=0;i<qty;i++){
      const [x,z]=line[i],a=angle(i)
      r.prop(loose?'chair-wood':'swivel',x,z,a,h,1,name)
      if(!loose&&r.rnd()<.102)r.patron('study',x,z,a,h)
      else r.seat(x,z,a,h)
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
      })
    }
  })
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
  const fit=fitTiers(rows),{cx,cz,low,top,ranks,steps}=fit
  const rowZ=(x:number,radius:number)=>cz+Math.sqrt(radius**2-(x-cx)**2)
  // Follow the rearmost CAD seat if it projects past the fitted curve.
  // Keep its swivel shell clear of the cap on the vestibule guard.
  const last=cz+top,lip=Math.max(last+.247,...rows.flatMap(([line])=>line.map(([,z])=>z+.361)))
  for(const [i,[line,tops]] of rows.entries())bank(r,name,line,tops,.016+h*limit((ranks[i]-1)/steps))
  looseFront(r,name,c,cz+fit.radii[0])
  const lanes=[l+.498,cx,u-.498]
  for(const x of lanes)aisle(r,[x,rowZ(x,low)],[x,rowZ(x,top)],x===cx?1.403:.979,h,0)
  const rear=space.doors.filter(([,z])=>z>14.8)
  const gates=[0,2].map(i=>(rear[i][0]+rear[i+1][0])*.5).sort((a,b)=>a-b)
  // The rear doors are down at corridor grade. Each vestibule has two
  // short sets of transverse steps leading up to the last row.
  const back:Ring=[[u,v]]
  for(const gate of gates.slice().reverse()){
    const z=(lip+v)*.5
    back.push([gate+1.97,v],[gate+1.97,lip],[gate-1.97,lip],[gate-1.97,v])
    for(const s of [-1,1])aisle(r,[gate+s*.811,z],[gate+s*1.97,z],v-lip,h,4)
    m.box(gate,(h+.876)*.5,lip,4.102,h+.876,.138,0xe1b870,WOOD)
    m.box(gate,h+.885,lip,4.131,.035,.157,maple,WOOD)
    r.wall([gate-2.04,lip],[gate+2.04,lip],.074,h+.888)
  }
  back.push([l,v])
  contours(r,fit,h,carpet,radius=>[Math.asin((l-cx)/radius),Math.asin((u-cx)/radius)],back,
    lanes.map(x=>Math.asin((x-cx)*2/(low+top))))
  r.decks.push((x,z)=>{
    if(!between(l,x,u)||!between(t,z,v))return
    if(z>lip){
      const distance=Math.min(...gates.map(q=>Math.abs(x-q)))
      return .016+h*limit((distance-.811)/1.159)
    }
    return tierY(fit,h,x,z)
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
  const h=space.rise!,left=space.id==='3343',s=left?1:-1
  const [l,t,u,v]=space.box,fit=fitTiers(rows),{cx:c,cz:z0,low,top,ranks,steps}=fit
  for(const [i,[line,tops]] of rows.entries())bank(r,name,line,tops,.016+h*limit((ranks[i]-1)/steps))
  const endX=left?u:l,startX=left?l:u
  const corner=left?-26.819:-17.969
  const back:Ring=[[endX,t],[endX,10.69],[corner+s*1.978,10.69],[corner,12.712],[corner,v],[startX,v]]
  const theta=47*pi/180
  const nearX=startX+s*.499,nearZ=.824
  const xAt=(radius:number)=>c+s*Math.sqrt(radius**2-(nearZ-z0)**2)
  const zAt=(radius:number)=>z0+Math.sqrt(radius**2-(nearX-c)**2)
  const mid=(radius:number):Pt=>[c+s*Math.sin(theta)*radius,z0+Math.cos(theta)*radius]
  aisle(r,[nearX,zAt(low)],[nearX,zAt(top)],.962,h,0)
  aisle(r,[xAt(low),nearZ],[xAt(top),nearZ],1.051,h,0)
  aisle(r,mid(low),mid(top),1.254,h,0)
  contours(r,fit,h,carpet,radius=>[Math.asin((startX-c)/radius),s*Math.acos((t-z0)/radius)],back,
    [Math.asin((nearX-c)*2/(low+top)),s*theta,s*Math.acos((nearZ-z0)*2/(low+top))])
  r.decks.push((x,z)=>{
    if(!between(l-.085,x,u+.085)||!between(t,z,v+.012))return
    if(z>10.66&&between(-26.825,x,-17.97))return
    return tierY(fit,h,x,z)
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
// Sedra identifies 2103 as the 12-place conference room. Two rows of
// six across its 4.05 m width would only leave 36 cm per chair.
function conference(r:Room){
  const name='E5 2103',x=6.969,z=37.743,{m}=r
  r.zone(name,x,z,5.279,4.043)
  r.carpet(x,z,5.107,3.87,carpet)
  m.box(x,.733,z,3.228,.052,1.187,maple,WOOD)
  m.box(x,.757,z,3.214,.016,1.172,laminate,PAINT)
  for(const d of [-1,1]){
    const u=x+d*1.106
    m.box(u,.348,z,.114,.707,.792,accent,STEEL)
    m.box(u,.033,z,.167,.064,.952,silver,STEEL)
    m.box(x+d*.596,.768,z,.329,.009,.139,ink,STEEL)
  }
  r.block(x,z,3.229,1.196,0,.769)
  function chair(u:number,v:number,a:number){
    r.prop('chair-grey',u,v,a,0,1,name)
    r.seat(u,v,a)
  }
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++)chair(x+i*.635,z+side*.938,side>0?pi:0)
    chair(x+side*1.986,z,-side*half)
  }
  m.post(x-.472,r.h-.421,z,.421,.051,silver)
  m.box(x-.472,r.h-.471,z,.436,.133,.385,ivory,PAINT)
  m.box(x-.706,r.h-.482,z+.089,.08,.073,.076,ink)
  projection(r,4.652,z,half,2.361,1.953,1.188,'',[4.691,38.972])
  r.screens[r.screens.length-1].owner=name
  r.label(name,8.66,2.534,40.051,.963,.247,0,accent,ivory)
}

export function classrooms(r:Room){
  const assembly=r.plan.data.assembly?.[r.l.b.ref+'-'+r.level]
  for(const space of assembly?.[4]||[]){
    if(space.id==='2103'&&r.l.b.ref==='E5')conference(r)
    else if(space.layout==='FTS')hall(r,space,assembly?.[3]||[])
    else if(space.layout!=='IDEAS'){
      // The structural column at 18.83,56.61 stands behind the last
      // row of 3102. Leave room for the chair back in front of it.
      teach(r,space,r.l.b.ref==='E5'&&space.id==='3102'?{...style,extraRear:.539}:style)
      if(space.layout==='SEM'){
        const {box:[x,z,u,v],a,id}=space
        const wall=a>0?x+.273:u-.273
        projection(r,wall,(z+v)*.5,a*half,2.361,1.953,1.188,'')
        r.screens[r.screens.length-1].owner=r.l.b.ref+' '+id
      }
    }
  }
}
