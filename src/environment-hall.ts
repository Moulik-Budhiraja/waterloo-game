import {local,clamp,boxRing,type Pt} from './geo.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import {CARPET,SLATS,STONE,WOOD,STEEL,PAINT,LIGHT,type V} from './mesh.ts'
import {presentation} from './lecture.ts'
import type {Room} from './room.ts'

const name='EV3 1408',left=4.391,right=19.539,north=-43.497,south=-30.823
const aisleL=-42.155,aisleR=-32.174,pitch=1.119
// Nine changes in level, coincident with the edges annotated in the two
// aisles. The photo gives a recessed pit and level entry at the back.
// Riser depth is estimated, since the printed sheet has no section.
export const theatreDrop=1.377
export const theatreCut=boxRing((left+right)/2,(north+south)/2,right-left,south-north,0)
const datum=(j:number)=>-theatreDrop*clamp(j/9,0,1)
const offset=(z:number)=>18.06-Math.sqrt(18.06**2-(z+37.298)**2)
const edge=(j:number,z:number)=>5.465+pitch*j+offset(clamp(z,aisleL,aisleR))
export function theatreHeight(x:number,z:number){
  if(x<left-.006||x>right+.006||z<north-.012||z>south+.012)return
  // A smooth centre line on the exposed aisle treads keeps a walk down
  // the rake continuous at any frame rate, while chairs sit on flat pads.
  const row=(x-edge(0,z))/pitch
  return z<aisleL+.143||z>aisleR-.148?datum(row-.5):datum(Math.floor(row))
}
function bowl(r:Room){
  const m=r.m
  const quad=(a:V,b:V,c:V,d:V,col:number,kind:number)=>m.quad(a,b,c,d,col,kind)
  const face=(j:number,z:number,u:number,aisle=false)=>{
    const at=(i:number,v:number)=>i===0?left:i===10?right:edge(i,v)
    const x=at(j,z),X=at(j,u),b=at(j+1,z),B=at(j+1,u),y=datum(j)
    quad([x,y,z],[X,y,u],[B,y,u],[b,y,z],aisle?0xbaa991:0x988a77,CARPET)
    if(!j)return
    const v=datum(j-1)
    quad([x,y,z],[x,v,z],[X,v,u],[X,y,u],0x96836a,STONE)
    if(aisle)m.box(x-.017,v+.008,(z+u)/2,.042,.016,Math.abs(u-z),0x574d3d,STEEL)
  }
  for(let i=0;i<10;i++){
    for(let j=0;j<18;j++){
      const dz=(aisleR-aisleL)/18
      face(i,aisleL+j*dz,aisleL+(j+1)*dz)
    }
    for(const [z,u,s] of [[north,aisleL,1],[aisleR,south,-1]]){
      face(i,z,u,true)
      const v=s>0?z:u,a=i?edge(i,v):left,b=i<9?edge(i+1,v):right
      if(!i)continue
      m.box((a+b)*.5,-theatreDrop/2,v,b-a+.016,theatreDrop+.029,.125,0xdedbd0,STONE)
    }
  }
  r.decks.push(theatreHeight)
  for(const [x0,x1,z,w] of [[8.163,16.373,-31.258,1.081],[5.902,15.788,-43.339,2.317]]){
    const x=(x0+x1)/2
    m.box(x,(w-theatreDrop)/2,z,x1-x0,w+theatreDrop,.164,0xeeeadd,PAINT)
    m.box(x,w,z,x1-x0+.038,.054,.21,0x70523c,WOOD)
    r.barriers.line(r.world(x0,z),r.world(x1,z),.082,r.y-theatreDrop,r.y+w,true,r.l)
  }
  m.box(14.552,(r.h+.921)*.5,-31.258,9.71,r.h-.781,.202,0xe3dfd5,PAINT)
  m.box(14.552,-.287,-31.258,9.71,2.427,.211,0xe3dfd5,PAINT)
  r.barriers.line(r.world(9.697,-31.258),r.world(19.41,-31.258),.102,r.y-theatreDrop,r.y+r.h,true,r.l)
  for(const [x,dx] of [[4.466,1],[19.428,-1]]){
    m.box(x,(r.h-theatreDrop)/2,-37.159,.145,r.h+theatreDrop,12.688,0xeee8dc,STONE)
    for(let j=0;j<8;j++){
      const v=-42.514+1.516*j
      m.box(x+dx*.08,r.h*.601,v,.08,r.h*.686,1.492,x<10?0xd1c8b8:0xbeb9a8,SLATS)
    }
  }
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const x=5.826+i*2.802,z=-42.017+2.326*j
    const y=r.h-.629
    for(const d of [-.806,.806])m.post(x+d,y,z,.694,.013,0x88877e)
    m.box(x,y,z,2.172,.108,.278,0xd2d3cf,STEEL)
    for(const s of [-1,1])m.box(x,y-.063,z+s*.087,2.08,.029,.054,0xfffae4,LIGHT)
  }
}
function screens(r:Room){
  const m=r.m,x=19.062,a=-half,width=3.844,h=1.972,H=1.28
  for(const z of [-40.002,-34.586]){
    m.frame(x,H,z,a,()=>{
      m.box(0,0,0,width+.119,h+.139,.104,ink)
      m.box(0,0,.06,width,h,.019,0xd7ddd5,LIGHT)
      m.box(0,h/2+.082,0,width+.259,.115,.195,ivory)
      m.box(0,-h/2-.06,0,width+.129,.044,.12,ink)
      m.box(0,h/2+.517,0,width,.851,.018,0xe7e4dc,PAINT)
    })
    r.sight.box(...r.world(x,z),width+.17,.175,r.yaw+a,r.y+H-h/2-.1,h+.249,true,r.l)
    for(const d of [-.14,.14])m.post(12.36,r.h-1.073,z+d,1.127,.023,ink)
    m.box(12.36,r.h-1.077,z,.433,.137,.559,0xd0d1cb,STEEL)
    m.box(12.578,r.h-1.07,z-.114,.058,.079,.085,0xf1fdff,LIGHT)
  }
  const base=-theatreDrop
  m.frame(18.16,base,-37.08,a,()=>{
    m.box(0,.477,0,1.116,.951,.685,0x777369,PAINT)
    m.box(0,.986,0,1.208,.066,.739,0xd0b189,WOOD)
    m.box(0,.517,.344,.94,.66,.033,0x999284,SLATS)
    m.tube([.451,1,0],[.469,1.393,-.226],.014,.014,ink,7)
    m.tube([.469,1.393,-.226],[.385,1.449,-.266],.025,.024,ink,7)
  })
  r.prop('display',18.174,-37.284,half,base+1.026,.79)
  r.barriers.box(...r.world(18.16,-37.08),1.115,.713,r.yaw+a,r.y+base,1.1,false,r.l)
  r.patron('stand',18.831,-37.104,a,base)
  const first=r.screens.length
  presentation(r,x,-40.002,a,width,H,h,[17.394,-37.28],base,[x,-34.586])
  for(let i=first;i<r.screens.length;i++)r.screens[i].owner=name
}
export function environmentHall(r:Room){
  const m=r.m,chairs=r.plan.data.assembly?.['EV3-1'][3]?.[0]
  if(!chairs)throw Error('Missing EV3 lecture theatre seating survey')
  r.zone(name,11.901,-37.087,15.08,12.562)
  bowl(r)
  const desk=(x:number,z:number,a:number,w:number,post:boolean,y:number)=>{
    m.frame(x,y,z,a,()=>{
      m.box(0,.742,0,w+.021,.041,.457,0xe4dbc6,WOOD)
      m.box(0,.71,-.208,w+.021,.029,.046,0x584938,WOOD)
      m.box(0,.593,.105,w+.017,.226,.026,0x444443,SLATS)
      if(post){
        m.box(0,.352,.086,.073,.712,.159,0x343636,STEEL)
        m.box(0,.024,.042,.081,.045,.358,0x343636,STEEL)
      }
    })
    const p=(u:number)=>r.world(...local(x,z,a,u,-.151))
    const end=Math.max(0,w/2-.204)
    r.barriers.line(p(-end),p(end),.281,r.y+y-.142,r.y+y+.819,false,r.l)
  }
  const distance=(a:Pt,b:Pt)=>Math.hypot(a[0]-b[0],a[1]-b[1])
  for(const [i,row] of chairs.entries())r.row(()=>{
  for(const [j,[x,z]] of row.entries()){
    const left=row[Math.max(j-1,0)],right=row[Math.min(j+1,row.length-1)],y=datum(i)
    const a=half+Math.atan2(right[0]-left[0],right[1]-left[1])
    const span=distance(left,right)*(j&&j+1<row.length?.5:1)
    const [u,v]=local(x,z,a,0,.489)
    desk(u,v,a,span*.978,j%3===0||j+1===row.length,y)
    r.prop('swivel',x,z,a,y,1,name)
    if((i*5+j*3)%23===7){
      r.patron('study',x,z,a,y)
      r.prop('laptop',u,v,a+pi,y+.769,.839)
    }else r.seat(x,z,a,y)
  }
  })
  // Three wheelchair work surfaces at each end of the bank. Leave the
  // transfer spaces open. The shorter aisle terminates at the rear desks.
  for(const [x,z,a,i] of [[6.781,-33.234,.19,0],[6.979,-32.414,0,0],[6.979,-31.607,0,0],
    [17.031,-34.527,.166,9],[17.192,-33.712,.2,9],[17.371,-32.899,.23,9]])
    desk(x,z,half+a,.803,true,datum(i))
  screens(r)
  r.label(name,8.041,2.714,-27.941,1.378,.303,0,ink,ivory)
}
