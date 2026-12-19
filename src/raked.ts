import type {Room} from './room.ts'
import {type Pt,type Ring,segments,sampleLine,local,lerp,distSq} from './geo.ts'
import {ink,pi,silver} from './furniture.ts'
import {STONE,WOOD,CARPET,STEEL,LIGHT,UPHOLSTERY,PAINT,PLASTER,type Batch} from './mesh.ts'

// A room may span floors, or just have a raised back within one floor.
// Contours are ordered from stage to rear. An aisle is its own strip.
// Its tread spacing does not depend on the number of seats on either side.
export type Bank={
  contours:Ring[],chair:string,table?:boolean,trim?:number,scale?:number,
  floor?:number,floorKind?:number,spacing?:number,front?:number,ranks?:number
  // Measured landings and level seating before the first step.
  heights?:number[]
  aisle?:Pt
  fixed?:[x:number,z:number,yaw:number][][],clearance?:number
  // In a front row with wheelchair bays the guard follows the desk,
  // leaving the side of the bay open at the foot of the aisle.
  frontBarrier?:Ring
  bent?:boolean
  desktop?:(m:Batch,y:number,seats:[number,number,number][],row:number)=>void
}
export type Aisle={from:Pt,to:Pt,width:number,steps:number,plant?:boolean,open?:boolean,carpet?:number,guardStart?:number}
export type Rake={
  lower:number,upper?:number,base:number,rise:number,banks:Bank[],aisles:Aisle[],
  capacity:number,name:string,underpass?:(point:Pt)=>number
}
const edge=(line:Ring)=>line[line.length-1]
const mid=(p:Pt,q:Pt,t=.5):Pt=>[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]
const length=(p:Pt,q:Pt)=>Math.hypot(q[0]-p[0],q[1]-p[1])
const measure=(p:Ring)=>p.slice(1).reduce((a,q,i)=>a+length(p[i],q),0)
const tangent=(p:Ring,d:number):[Pt,number]=>{
  const q=sampleLine(p,d),a=sampleLine(p,d-.216),b=sampleLine(p,d+.216)
  return [q,Math.atan2(a[1]-b[1],b[0]-a[0])]
}
export function intercept(p:Ring,x:number):Pt{
  for(let j=1;j<p.length;j++)if(p[j][0]>=x){
    const a=p[j-1],b=p[j]
    return mid(a,b,(x-a[0])/(b[0]-a[0]||1))
  }
  return edge(p)
}
export function cropRow(p:Ring,x:number,u:number):Ring{
  return [intercept(p,x),...p.filter(q=>q[0]>x+.01&&q[0]<u-.01),intercept(p,u)]
}
// Match the independent capacity by minimizing the change in pitch across
// rows. This also distributes rounding errors over mirror-symmetric banks.
function allocate(widths:number[],total:number){
  const sum=widths.reduce((s,v)=>s+v,0)
  const seats=widths.map(w=>Math.max(1,Math.round(w*total/sum)))
  let remainder=total-seats.reduce((s,v)=>s+v,0)
  while(remainder&&total>=widths.length){
    const sign=Math.sign(remainder)
    let best=-1,cost=Infinity
    for(let i=0;i<widths.length;i++){
      const x=seats[i]-widths[i]*total/sum
      const d=((x+sign)**2-x*x)/widths[i]
      if(d<cost&&seats[i]+sign>=1){best=i;cost=d}
    }
    if(best<0)break
    seats[best]+=sign;remainder-=sign
  }
  return seats
}
function riser(m:Batch,p:Ring,y:number,h:number,color:number,table?:number){
  for(const [a,b,w,yaw] of segments(p)){
    const [x,z]=mid(a,b)
    m.box(x,y-h/2,z,w+.02,h+.01,.054,color,STONE,yaw)
    m.box(x,y-.046,z,w+.019,.085,.073,0x858480,STEEL,yaw)
    if(!table)continue
    m.box(x,y+.732,z,w+.142,.047,.367,table,WOOD,yaw)
    m.box(x,y+.61,z,w+.06,.194,.065,0x624737,WOOD,yaw)
    m.box(x,y+.293,z,w,.564,.046,0x434649,PAINT,yaw)
    m.box(x,y+.687,z,w+.045,.034,.32,ink,STEEL,yaw)
  }
}
export function raked(r:Room,o:Rake){
  const {m}=r
  const upper=o.upper??o.lower+1
  if(r.level!==o.lower&&r.level!==upper)return
  const draw=r.level===o.lower,y=o.base-r.y,h=o.rise
  const block=(a:Pt,b:Pt,radius=.042,step=false)=>{
    const left=r.world(...a),right=r.world(...b)
    const bottom=o.underpass?Math.min(o.underpass(a),o.underpass(b)):o.base-.165
    r.barriers.line(left,right,radius,bottom,o.base+h+1.055,false,r.l)
    r.marks.push([...left,...right,1.083])
  }
  for(const {from,to,width,steps,plant,open,carpet,guardStart=0} of o.aisles){
    const angle=Math.atan2(from[1]-to[1],to[0]-from[0])
    r.stairs.push({treads:plant?steps:undefined,bottom:r.world(...from),top:r.world(...to),width,lower:o.lower,y:o.base,rise:h,landing:0,
      level:upper===o.lower?upper:undefined})
    if(!open)for(const s of [-1,1])block(local(...from,angle,guardStart,s*width*.5),local(...to,angle,0,s*width*.5),.029,true)
    if(draw)m.frame(from[0],y,from[1],angle,()=>{
      const run=length(from,to)/steps,t=h/steps
      for(let k=0;k<steps;k++){
        const a=k*run,Y=(k+1)*t
        m.box(a+run*.5,Y-t*.5,0,run+.022,t+.01,width+.058,carpet??0xb6b0a4,carpet?CARPET:STONE)
        m.box(a+.016,Y+.002,0,.037,.013,width+.026,0x605f5d,STEEL)
        for(const s of [-1,1])m.box(a-.012,Y-.048,s*(width*.5-.073),.008,.022,.079,0xffebbf,LIGHT)
      }
    })
  }
  const lengths:number[]=[]
  for(const bank of o.banks){
    const {contours:b}=bank
    const start=bank.frontBarrier??b[0]
    for(const row of [start,edgeRing(b)])for(const [a,c] of segments(row))block(a,c,.074)
    for(const side of [(q:Ring)=>q[0],edge]){
      for(let j=0;j+1<b.length;j++)block(side(j===0?start:b[j]),side(b[j+1]),.026,true)
    }
    for(let j=0;j<b.length-1;j++)lengths.push((measure(b[j])+measure(b[j+1]))*.5/(bank.spacing||1))
  }
  if(!draw&&!o.underpass)return
  const traced=o.banks.some(b=>b.fixed)
  if(traced&&o.banks.some(b=>b.fixed?.length!==b.contours.length-1))
    throw Error('Incomplete fixed seating in '+o.name)
  const assigned=traced?o.banks.flatMap(b=>b.fixed!.map(a=>a.length)):allocate(lengths,o.capacity)
  if(traced&&assigned.reduce((a,b)=>a+b,0)!==o.capacity)throw Error('Seat registration failed for '+o.name)
  let index=0
  for(const bank of o.banks){
    const {contours:b,chair,table=false,scale=1}=bank
    const last=b.length-1
    for(let j=0;j<last;j++){
      const k=bank.front??1
      const front=b[j],back=b[j+1],depth=h/(bank.ranks??(last-1+k))
      const Y=y+(bank.heights?.[j]??depth*(j+k))
      const rise=bank.heights?bank.heights[j]-(bank.heights[j-1]??0):j===0?depth*k:depth
      const w=measure(front),W=measure(back)
      const count=assigned[index++]
      if(draw){
      m.slab([...front,...back.slice().reverse()],Y,bank.floor??0xb1a997,bank.floorKind??STONE)
      if(rise>.018||table)riser(m,front,Y,rise,0x8c857d,table&&!traced&&!bank.desktop?bank.trim??0xd8bc8b:0)
      for(const side of [(q:Ring)=>q[0],edge])riser(m,[side(front),side(back)],Y,bank.heights?rise+.099:depth+.11,0x988f86)
      }
      const ends=[front[0],edge(front)]
      const access=ends.map(p=>Math.sqrt(Math.min(...o.aisles.map(a=>distSq(...p,a.from,a.to)))))
      const oneSide=Math.abs(access[0]-access[1])>1.417?ends[access[0]<access[1]?0:1]:undefined
      if(draw&&bank.desktop)bank.desktop(m,Y,bank.fixed?.[j]??[],j)
      r.row(()=>{
        for(let i=0;i<count;i++){
          const f=(i+.5)/count
          const [u,a]=tangent(front,f*w),[v,A]=tangent(back,f*W)
          const [x,z,angle]=bank.fixed?.[j][i]??[...mid(u,v,table?.539:.54),a+Math.atan2(Math.sin(A-a),Math.cos(A-a))*.5+pi]
          if(draw&&table&&traced&&!bank.desktop){
            const pitch=bank.clearance??.613
            m.frame(x,Y,z,angle,()=>{
              const top=bank.trim??0xd8bc8b
              m.box(0,.728,.461,pitch,.042,.469,top,WOOD)
              m.box(0,.696,.245,pitch,.026,.028,0x8d7656,STEEL)
              m.box(0,.488,.671,pitch,.398,.033,top,WOOD)
              m.box(0,.284,.657,pitch,.032,.061,0x53585c,STEEL)
              m.box(0,.339,.551,.056,.681,.107,0x64696c,STEEL)
            })
          }
          if(draw)r.prop(chair,x,z,angle,Y,scale,o.name)
          // For a room over another room, attach the seat interaction
          // to the floor active on the adjacent step of the aisle.
          if(o.underpass&&draw!==(Y+r.y<=o.base+h*.5))continue
          if(r.rnd()<.135)r.patron(table?'study':'seated',x,z,angle,Y)
          else r.seat(x,z,angle,Y)
        }
      },bank.aisle??oneSide,{bend:bank.bent})
    }
  }
}
const edgeRing=(v:Ring[])=>v[v.length-1]

// Burgundy theatre chair, wrapped metal seat pan, upholstered face,
// maple tablet edge and moulded side assembly.
export function artsSeat(m:Batch,writing=false){
  const frame=0x81898a,cloth=0x81283b,trim=0xe0ceb1
  m.box(0,.224,-.027,.127,.428,.21,0x464445,STEEL)
  m.box(0,.024,0,.268,.048,.403,0x535154,STEEL)
  m.box(0,.364,.028,.444,.065,.429,frame,STEEL)
  m.box(0,.434,.028,.435,.093,.431,cloth,UPHOLSTERY)
  m.box(0,.703,-.21,.46,.496,.078,frame,STEEL)
  m.box(0,.704,-.152,.428,.462,.099,cloth,UPHOLSTERY)
  m.box(0,.946,-.201,.415,.065,.101,frame,STEEL)
  m.box(0,.937,-.153,.38,.049,.086,0x902a43,UPHOLSTERY)
  const x=.241
  m.box(x,.366,-.014,.055,.496,.25,0x93623b,WOOD)
  m.box(x,.524,.047,.065,.199,.364,trim,WOOD)
  m.box(x,.644,.046,.058,.038,.392,0xd2b182,WOOD)
  m.box(x,.645,.237,.071,.074,.046,0x413c35,STEEL)
  if(writing){
    m.box(.189,.668,.259,.04,.123,.049,ink)
    m.box(.087,.722,.289,.308,.024,.174,trim,WOOD)
  }
}
export function swivel(m:Batch){
  m.box(0,.185,-.06,.093,.336,.125,ink,STEEL)
  m.box(0,.274,.118,.105,.116,.388,silver,STEEL)
  m.box(0,.396,0,.422,.086,.45,0x30383d,PAINT)
  m.box(0,.446,.032,.442,.082,.434,0x305052,UPHOLSTERY)
  m.box(0,.676,-.186,.423,.424,.093,0x2f4041,UPHOLSTERY)
  m.box(0,.884,-.196,.375,.06,.09,0x2b3b3d,PAINT)
  m.box(0,.696,-.247,.152,.068,.018,silver,STEEL)
}

// Pivot-mounted chairs. The updated model has a slotted two-tone shell.
export function taskSeat(m:Batch,blue:boolean){
  const back=blue?0x54a9d5:0x2e2e32,shell=blue?0x236589:0x18191a,pad=blue?0x9e9282:0x25262a
  const metal=blue?0x878684:0x3d4042
  m.tube([0,.34,0],[.261,.293,.188],.042,.05,metal,7,STEEL)
  m.tube([.26,.293,.188],[.26,.124,.409],.046,.059,metal,7,STEEL)
  m.post(.26,0,.409,.304,.047,metal,8)
  m.post(.26,0,.409,.053,.089,metal,10)
  m.box(0,.397,.023,.436,.073,.439,shell,PAINT)
  m.box(0,.454,.036,.443,.077,.438,pad,UPHOLSTERY)
  for(const s of [-1,1]){
    const x=s*.176
    m.tube([x,.405,-.132],[x,.699,-.224],.031,.026,shell,7,PAINT)
    m.tube([s*.135,.701,-.237],[s*.207,.711,-.177],.049,.052,back,7,PAINT)
    m.box(s*.197,.732,-.182,.045,.326,.061,back,PAINT)
  }
  m.box(0,.799,-.212,.392,.211,.053,back,PAINT)
  m.box(0,.89,-.228,.34,.045,.05,back,PAINT)
  m.box(0,.583,-.199,.379,.073,.049,back,PAINT)
  for(let j=0;j<3;j++)m.box(0,.627+j*.029,-.212,.372,.02,.044,back,PAINT)
}
