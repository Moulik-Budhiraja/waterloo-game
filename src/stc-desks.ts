import {local} from './geo.ts'
import {PAINT,STEEL,WOOD,type Batch} from './mesh.ts'

const column=0xd8d6ce,band=0x93948d,top=0xecd19b,panel=0xdbb879

// The pivot arm is fixed to the table frame. The powder-coated back is
// one continuous, rounded shell which is also visible from the stage.
export function scienceSeat(m:Batch){
  const shell=0x89959d,inside=0xa0aab3
  m.box(.163,.292,.124,.072,.079,.358,band,STEEL)
  m.box(.024,.292,-.019,.344,.088,.083,band,STEEL)
  m.post(0,.307,.022,.137,.059,0x383938,8)
  m.box(0,.422,.039,.43,.068,.426,shell,PAINT)
  m.box(0,.456,.04,.405,.033,.386,inside,PAINT)
  m.box(0,.638,-.168,.428,.393,.059,shell,PAINT)
  m.box(0,.845,-.167,.394,.054,.057,shell,PAINT)
  m.box(0,.882,-.171,.311,.028,.048,shell,PAINT)
  m.face(0,.69,-.134,.372,.328,inside,PAINT)
  for(const s of [-1,1]){
    m.box(s*.212,.621,-.141,.045,.338,.06,shell,PAINT,-s*.57)
    m.box(s*.197,.382,.023,.044,.054,.29,band,STEEL)
  }
}

// Draw one continuous writing surface per straight section. The 0.51 m
// depth, 1.83 m modules and shorter end panels come from the 1012 inset.
export function mapleDesk(m:Batch,width:number){
  const n=Math.max(1,Math.round(width/1.831))
  m.box(0,.721,0,width,.045,.51,band,STEEL)
  m.box(0,.748,0,width-.018,.011,.489,top,WOOD)
  m.box(0,.491,.199,width-.042,.368,.031,panel,WOOD)
  m.box(0,.682,-.014,width-.068,.053,.165,band,STEEL)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*(width-.131)
    m.box(x,.353,-.005,.079,.685,.148,column,STEEL)
    m.box(x,.023,-.018,.111,.046,.328,column,STEEL)
    if(i>0&&i<n)m.box(x,.485,.216,.014,.355,.007,0x9e8b68)
  }
}

// An uninterrupted ledge with brackets at the ends leaves space for
// the mobility devices marked by dashed outlines in both STC drawings.
export function openDesk(m:Batch,x:number,z:number,yaw:number,w:number){
  m.frame(x,.016,z,yaw,()=>{
    m.box(0,.746,0,w,.047,.506,band,STEEL)
    m.box(0,.773,0,w-.016,.014,.489,top,WOOD)
    for(const side of [-1,1]){
      const u=(w*.5-.042)*side
      m.box(u,.374,-.174,.07,.723,.097,column,STEEL)
      m.box(u,.681,0,.053,.083,.487,column,STEEL)
      m.box(u,.029,-.012,.102,.058,.429,band,STEEL)
    }
    m.box(0,.569,-.226,w-.091,.312,.026,panel,WOOD)
    m.box(0,.659,-.194,w-.081,.039,.063,band,STEEL)
  })
}

type Seat=[number,number,number]
export function scienceDesks(m:Batch,y:number,seats:Seat[]){
  if(!seats.length)return
  const c=Math.cos(seats[0][2]),s=Math.sin(seats[0][2])
  const sorted=[...seats].sort((a,b)=>(a[0]-b[0])*c-(a[1]-b[1])*s)
  let first=0
  for(let j=0;j<sorted.length;j++){
    const b=sorted[j],next=sorted[j+1]
    if(next&&Math.cos(next[2]-b[2])>.99&&Math.hypot(b[0]-next[0],b[1]-next[1])<.775)continue
    const a=sorted[first],span=Math.hypot(b[0]-a[0],b[1]-a[1])
    const theta=span>.12?Math.atan2(a[1]-b[1],b[0]-a[0]):a[2]
    const [x,z]=local((a[0]+b[0])*.5,(a[1]+b[1])*.5,theta,0,.309)
    m.frame(x,y,z,theta,()=>mapleDesk(m,span+.606))
    first=j+1
  }
}
