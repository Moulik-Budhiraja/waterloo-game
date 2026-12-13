import {BRICK,GLASS,LIGHT,ROOF,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import {strips,type Layout,type Edge,type Plan} from './layout.ts'
import {segments,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {bay,cream,iron,pi,trim} from './west-shell.ts'
import {facade,type Wall} from './city-facades.ts'
import {lobbyOpening,streetEntry} from './city-entries.ts'
import {mkvBase,mkvCanopies,mkvHouses,mkvOrigin,mkvYaw} from './city-mkv-plan.ts'

const brick=0x965a41,glass=0x455364,concrete=0xbbb39f
const steel=0xa9aaab,roof=0x777677,bronze=0x5a5146

// The tall stair windows alternate with opaque spandrels at the landings.
function stairBay(m:Batch,w:number,low:number,high:number,near:boolean){
  const x=.142*w,span=.605*w,n=high-low<5?2:10
  m.face(0,(low+high)/2,.16,w,high-low,brick,BRICK)
  m.face(x,(low+high)/2,.173,span,high-low,glass,GLASS)
  for(let i=0;i<n;i++){
    const y=low+i*(high-low)/n
    m.face(x,y+.248,.193,span,.491,0x383a41,GLASS)
    if(near)for(const dy of [.021,.488])m.box(x,y+dy,.216,span,.043,.077,steel,STEEL)
  }
  for(const i of [-1,0,1])m.box(x+i*span*.5,(low+high)*.5,.22,.052,high-low,.084,0xd2d3d2,STEEL)
}

// The common level emerges from the hillside on the south. From the
// courtyard only the four floors of bedrooms above it are visible.
function lodging(f:Wall,edge:number){
  const {m,w,lo,hi,detail}=f
  if(edge===15||edge===61){
    stairBay(m,w,lo,hi+2.842,detail===2)
    m.box(0,hi+2.885,-1.401,w+.054,.097,3.081,steel,STEEL)
    m.box(0,hi+1.369,-1.454,w,2.91,2.81,brick,BRICK)
    return
  }
  if(edge===63||edge===64){
    const n=edge===63?2:5,block=w/n
    m.face(0,(hi+lo)/2,0,w,hi-lo,0xb2aca6,SLATS)
    for(let t=0;t<n;t++){
      const x=(t+.5-n*.5)*block,span=t===0&&edge===63?block*.514:block*.664
      m.box(x+block*.38,(hi+lo)/2,.173,block*.269,hi-lo,.394,brick,BRICK)
      for(let k=0;k<4;k++){
        const y=lo+(hi-lo)*(k+.524)/4,u=x-.115*block
        m.face(u,y,.028,span,1.135,0x576170,GLASS)
        if(detail===2){
          m.box(u,y,.092,.054,1.163,.075,trim,STEEL)
          for(const j of [-1,1]){
            m.box(u+j*span*.5,y,.096,.051,1.18,.071,trim,STEEL)
            m.box(u,y+j*.562,.082,span+.109,.061,.099,trim,STEEL)
          }
          m.box(u,y-.157,.09,span,.047,.065,trim,STEEL)
        }
      }
    }
    return
  }
  facade(f)
}

export function mkvWings(m:Batch,l:Layout,detail:number,plan?:Plan,gfx?:Graphics){
  const b=l.b,c=b.city
  if(b.id!==mkvHouses||!c?.stores)return false
  for(const [i,e] of l.edges.entries())m.frame(e.x,b.base,e.z,e.yaw,()=>{
    const lo=c.stores!.h
    const end=i>=5&&i<=24||i>=52&&i<=63
    if(!end){
      m.face(0,(lo-2.919)*.5,0,e.length,lo+2.919,brick,BRICK)
      if(detail)m.box(0,lo-.115,.092,e.length,.151,.255,concrete,STONE)
    }
    const f:Wall={m,id:b.id,style:'king',wall:brick,detail,w:e.length,lo,hi:b.h,levels:4,
      yaw:e.yaw,main:true,ground:true,seed:i*37}
    const door=lobbyOpening(f,e,b,plan)
    f.ground=false
    lodging(f,i)
    if(door&&gfx)streetEntry(f,b,gfx,door)
    if(detail)m.box(0,b.h+.051,.034,e.length+.05,.143,.214,0x9a968b,STEEL)
  })
  m.slab(b.p,b.base+b.h,0x88817c,ROOF)
  return true
}

function opening(m:Batch,gfx:Graphics,e:Edge,i:number,near:boolean){
  const d=e.door!,main=i===43,width=main?4.854:Math.min(d.w+.713,e.length-.077)
  const text=main?'MAIN EAST ENTRANCE':i===12?'WEST ENTRANCE':'COURTYARD'
  m.frame(d.t-e.length*.5,0,0,0,()=>{
    m.box(0,3.082,0,d.w,.676,.281,bronze)
    m.box(0,3.067,.259,d.w+.402,.385,.221,bronze)
    gfx.poster.sign(m,text,0,3.043,.376,d.w+.226,.252,0,bronze,0xe2d9c4)
    gfx.poster.sign(m,'EXIT',0,2.976,-.164,.893,.286,pi,0x21704e,cream)
    if(!near||i===50)return
    const depth=main?2.108:1.83
    m.box(0,3.384,depth*.466,width,.163,depth,0xa29b8d,STONE)
    m.box(0,3.459,depth*.5,width+.081,.105,depth+.042,steel,STEEL)
    m.box(0,3.294,depth*.945,width+.052,.218,.143,iron,STEEL)
    for(const k of [-1,1]){
      m.box(k*(width/2-.358),1.629,depth-.144,.103,3.318,.109,steel,STEEL)
      m.box(k*(width/2-.358),.105,depth-.144,.268,.323,.274,concrete,STONE)
      m.box(k*.704,3.293,depth*.482,.786,.025,.209,0xffedc9,LIGHT)
    }
  })
}
const lounge={sill:.104,head:3.271,pitch:1.338,jamb:.127}
const laundry={sill:1.071,head:2.606,pitch:3.335,jamb:.649}
const lit=new Set([26,28,30,32,33,35])
const punched=new Set([10,16,17,21,22,24,37,38,43])
function highRoof(m:Batch,p:Ring,h:number){
  m.slab(p,h,0x8b8275,ROOF)
  for(const [a,b,w,yaw] of segments(p,true))m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,yaw,()=>{
    m.face(0,(h+3.527)/2,.018,w,h-3.526,brick,BRICK)
    m.box(0,h+.083,.079,w+.035,.204,.225,0xb5aa99,STONE)
  })
}
export function mkvSkin(m:Batch,windows:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l
  for(const [i,e] of l.edges.entries())m.frame(e.x,b.base,e.z,e.yaw,()=>{
    m.box(0,-.401,0,e.length,.831,.311,concrete,STONE)
    const bayType=lit.has(i)?lounge:punched.has(i)?laundry:undefined
    for(const [a,t] of strips(e))bay(m,windows,(a+t-e.length)*.5,t-a,b.h,e.yaw,brick,near,bayType)
    if(e.door)opening(m,gfx,e,i,near)
    if(i===41)stairBay(m,e.length,.79,b.h,near)
    if(i===50||i<7||i>=44||i>25&&i<37)m.box(0,b.h-.043,.083,e.length+.016,.112,.322,concrete,STONE)
  })
  m.slab(b.p,b.base+b.h,roof,ROOF)
  m.frame(mkvOrigin[0],b.base,mkvOrigin[1],mkvYaw,()=>{
    for(const roof of mkvCanopies)highRoof(m,roof.p,roof.y-mkvBase)
    if(near)for(const [x,z,w] of [[-26.17,.783,5.09],[19.62,3.339,3.75]]){
      m.box(x,4.911,z,w,.126,1.23,0x777471,SLATS)
      for(const k of [-1,1])m.box(x+k*w*.46,5.007,z,.087,.193,1.329,steel,STEEL)
    }
  })
}
