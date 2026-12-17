import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {streetReturn} from './city-lester-front.ts'
import {SWEET,HAKKA} from './plaza.ts'
import {down,illustration,pans,vent} from './takeout.ts'
import {edgeFrame} from './layout.ts'
import type {Room} from './room.ts'

export const white=0xf5f0e7,black=0x19191d,graphite=0x303137,grey=0xb7b8ba,brown=0x412820
export const SUBWAY_TILE=33,OVEN=34,MARBLE=35
export function shopShell(r:Room,h:number,back:number,floor:number,tile:number,paint:number,ceil:number,cm=PANEL) {
  r.h=h
  const {m,outer,l}=r
  const [left,,right,front]=r.bounds
  m.slab(outer,0,floor,tile)
  m.slab(outer,h,ceil,cm,[],true)
  const entries=new Set(l.doors.map(q=>q.edge))
  const edges=edgeFrame(outer)
  for(const [i,e] of edges.entries()){
    const w=e.length
    m.frame(e.x,0,e.z,e.yaw,()=>{
      if(l.b.id===HAKKA&&i>=4&&i<7){
        m.box(0,.332,-.076,w,.672,.121,paint,PLASTER)
        m.box(0,(h+2.522)*.5,-.077,w,h-2.522,.136,paint,PLASTER)
        const n=Math.max(1,Math.round(e.length/3.298)),span=e.length/n
        for(let j=0;j<n;j++)for(const s of [-1,1]){
          const u=span*(j+.5-n/2)
          m.box(u+s*(span/2-.197),1.598,-.069,.398,1.896,.12,paint,PLASTER)
          m.box(u+s*(span/2-.411),1.583,-.102,.044,1.899,.138,black)
        }
      }else if(entries.has(i)||i===1&&l.b.id===SWEET||streetReturn(l.b.id,i)){
        m.box(0,(h+2.582)/2,-.029,w,h-2.582,.196,paint,PLASTER)
        m.box(0,2.607,-.109,w,.093,.177,0x272425)
        if(!entries.has(i)){
          m.box(w*.355,1.334,-.082,.294*w,2.668,.105,paint,PLASTER)
          m.box(0,.107,-.092,w,.215,.13,graphite)
        }
      }else{
        m.box(0,h/2,-.036,w,h,.1,paint,PLASTER)
        m.box(0,.067,-.104,w,.134,.039,graphite)
      }
    })
  }
  const intersections:number[]=[]
  for(const {a,b} of edges)if((a[1]>back)!==(b[1]>back))intersections.push(a[0]+(b[0]-a[0])*(back-a[1])/(b[1]-a[1]))
  const a=Math.min(...intersections),b=Math.max(...intersections)
  function partition(left:number,right:number){
    m.box((left+right)/2,h/2,back,right-left,h,.154,paint,PLASTER)
    m.box((left+right)/2,.065,back+.079,right-left,.131,.04,graphite)
    r.wall([left,back],[right,back])
  }
  if(r.repair==='fire'||r.repair==='secured'){
    partition(a,-.6);partition(.6,b)
    for(const side of [-1,1])m.box(side*.634,h/2,back+.08,.083,h,.06,0x302521,WOOD)
    if(r.repair==='secured'){
      m.box(0,h/2,back,1.2,h,.154,0xaa7954,WOOD)
      r.wall([-.6,back],[.6,back])
    }
  }else partition(a,b)
  const door=r.entrances[0][0]
  for(const [j,[x,z]] of r.entrances.entries()){
    const a=l.doors[j].yaw-l.yaw
    r.carpet(...local(x,z,a,0,-.835),l.doors[j].w+.293,1.629,0x2c2b2c,a)
    m.frame(x,0,z,a,()=>{
      m.box(0,2.749,-.152,.529,.26,.209,0xeee7d3)
      r.label('EXIT',0,2.749,-.269,.469,.216,pi,0xa22a2b,0xfff8e7)
    })
  }
  return {front,left,right,w:right-left,door,span:front-back,z:(front+back)*.5}
}
export function gridLights(r:Room,x:number,z:number,w:number,d:number,n:number,k:number,col=0xfff2d4,type=0,height=r.h) {
  const {m}=r
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){
    const u=x+((i+.5)/n-.5)*w,v=z+((j+.5)/k-.5)*d
    if(!r.inside(u,v,.473))continue
    if(type===0)down(m,u,v,height,.083,col)
    else if(type===1) {
      m.box(u,height-.044,v,.642,.059,1.173,0xb2b6b1,STEEL)
      m.box(u,height-.079,v,.539,.03,1.093,col,LIGHT)
    }else{
      const h=height-.86
      m.post(u,h,v,.861,.011,ink,6)
      m.post(u,h-.198,v,.237,.176,type===2?black:0xa53525,16,.067,PAINT)
      m.post(u,h-.205,v,.019,.164,col,13,.171,LIGHT)
    }
  }
}
export function board(r:Room,title:string,x:number,y:number,z:number,w:number,h:number,a=0,rim=0x181919) {
  r.m.frame(x,y,z,a,()=>{
    r.m.box(0,0,0,w+.035,h+.05,.074,rim)
    illustration(r,title,0,0,.047,w,h)
  })
}
export function pipe(m:Batch,a:V,b:V,r:number,c:number=0x48484b) {
  m.tube(a,b,r,r,c,16,STEEL)
  const length=Math.hypot(...a.map((x,i)=>b[i]-x))
  const pt=(f:number):V=>a.map((x,i)=>x+(b[i]-x)*f/length) as V
  for(let d=.16;d<length-.04;d+=1.36)m.tube(pt(d),pt(d+.036),1.09*r,1.09*r,c,16,STEEL)
}
export function tapware(m:Batch,x:number,y:number,z:number,n:number,c=0x909392){
  for(let j=0;j<n;j++){
    const u=x+j*.223
    m.post(u,y,z,.258,.094,c,9,.099,STEEL)
    m.post(u,y+.259,z,.063,.098,0x292426,9,.049)
    m.box(u-.018,y+.192,z+.117,.095,.065,.082,0x242223)
    m.post(u,y+.142,z+.141,.034,.019,0x1c1915,6)
  }
}
export function upright(r:Room,x:number,z:number,a:number,w:number,h:number,c:number) {
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,h/2,0,w,h,.586,c,BOARD)
    for(let j=0;j<6;j++) {
      const y=.179+j*(h-.19)/6
      m.box(0,y,.002,w+.022,.048,.65,0x77644b,BOARD)
      const n=Math.floor((w-.062)/.116)
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*(w-.064)
        const k=(j*7+i)%5,col=[0xf1d493,0xe4744d,0x7bbaaf,0xf0e899,0xbe5454][k]
        m.box(u,y+.152,.289,.103,.228,.075,col,PAINT)
        m.box(u,y+.166,.334,.094,.057,.019,white)
        m.box(u,y+.193,.337,.079,.014,.013,brown)
      }
    }
  })
  r.block(x,z,w,.663,a,h)
}
