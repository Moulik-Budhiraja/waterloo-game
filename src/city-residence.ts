import type {Layout} from './layout.ts'
import {ROOF,SLATS,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import {DARK_BAY,GLAZED_BAY} from './city-windows.ts'

const steel=0x777979,concrete=0xb4afa7,white=0xdddcd7,dark=0x374147
const blue=0x316aa8,board=0xb99473

// The two-colour wall visible in summer 2026 is the blue membrane, window
// subframes and exposed insulation between occupied levels. Narrow vertical
// tracks support mast-climbing work platforms along the unfinished elevations.
function platform(m:Batch,x:number,y:number,w:number,top:number){
  const z=1.046
  m.box(x,y,z,w,.188,1.28,steel,STEEL)
  m.box(x,y+.175,z+.568,w,.222,.078,0x53745e,STEEL)
  for(const h of [.574,1.021])m.box(x,y+h,z+.568,w,.047,.048,steel,STEEL)
  const n=Math.ceil(w/1.446)
  for(let i=0;i<=n;i++)m.box(x+w*(i/n-.5),y+.548,z+.57,.048,1.055,.045,steel)
  for(const sign of [-1,1]){
    const u=x+sign*.327*w
    m.box(u,(top+y)/2,z,.146,top-y,.139,steel,STEEL)
    m.box(u,(top+y)/2,z+.122,.289,top-y,.082,dark,SLATS)
    m.box(u,y-.293,z,.462,.541,.67,dark,STEEL)
    for(let h=top-2.41;h>=y;h-=3.218)m.box(u,h,z*.5,.097,.099,z,steel)
  }
}

// 155 University Avenue West. UW's July 2026 photos show the 12-storey
// staggered wings up to the roof, before the permanent cladding and the
// extension across the rail line. The west end meets the CPH bridge.
export function newResidence(m:Batch,l:Layout,detail:number){
  const {b}=l,base=b.base,lo=8.916-base,top=b.h,storey=(top-lo)/10
  for(const [i,e] of l.edges.entries())m.frame(e.x,base,e.z,e.yaw,()=>{
    const w=e.length,glass=i===1||i===6,west=i===4
    const n=Math.max(1,Math.round(w/(west?2.255:2.922))),step=w/n
    const south=i===5||i===7
    m.face(0,lo*.5-1.412,0,w,lo+2.824,west?0xbab7b2:south?0x514f4a:0xc1beb6,STONE)
    if(glass){
      m.face(0,(top+lo)/2,0,w,top-lo,dark,GLAZED_BAY,0,[0,0,n,10])
    }else{
      m.face(0,(top+lo)/2,0,w,top-lo,blue)
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*step
        const width=step*(west?.407:.442)
        m.face(x,(top+lo)/2,.041,width+.251,top-lo,white)
        m.face(x,(top+lo)/2,.072,width,top-lo,j%4===2?dark:board,DARK_BAY,0,[j,2,j+1,12])
        if(detail===2){
          m.face(x+step*.446,(top+lo)/2,.059,.077,top-lo,0xcfcfca)
          if(south&&j%5===1)for(let k=0;k<10;k++){
            const u=x-step*.418
            m.face(u,lo+storey*(k+.5),.151,step*.341,storey-.024,0xa68769,STONE)
          }
        }
      }
    }
    if(!detail)return
    for(let k=0;k<=10;k++){
      const y=lo+storey*k
      m.box(0,y,.092,w+.025,.082,.241,k%2===0?dark:steel,STEEL)
      if(detail===2&&k>0)m.box(0,y-.079,.128,w,.051,.097,0xa79e8d)
    }
    m.box(0,top-.045,.116,w+.114,.211,.425,steel,STEEL)
    if(west){
      m.box(-1.969,lo+1.265,.06,3.86,2.728,.223,0x74736d,STEEL)
      m.face(-1.969,lo+1.233,.184,3.38,2.456,0x403d36)
      m.box(-1.969,lo+2.53,.203,3.68,.191,.354,concrete,STONE)
      m.face(1.727,5.043,.07,1.966,2.787,dark,SLATS)
    }
    if(!south&&!west){
      const count=Math.ceil(w/2.52)
      for(let j=1;j<count;j++)m.face(w*(j/count-.5),lo*.486,.023,.016,lo+.31,steel)
    }
    if(south){
      const count=Math.round(w/5.04),width=w/count
      for(let j=0;j<count;j++){
        const x=(j+.5-count/2)*width
        m.box(x-width*.5,lo*.5-.223,.181,.412,lo+.662,.548,white,STONE)
        if(i===5&&j<3||i===7&&j>count-4){
          m.face(x,lo*.5-.446,.168,width-.145,lo+.781,0xd6d6d0)
          m.face(x,lo*.5-.446,.177,.027,lo+.777,0x8c8e89)
          continue
        }
        m.face(x,1.529,.055,width-.278,3.38,j%3===2?board:0x9f4c28,WOOD)
        m.box(x,3.476,.161,width,.275,.573,concrete,STONE)
        if(detail===2)for(const h of [3.924,4.466])m.box(x,h,.337,width,.073,.08,0xbc8549,WOOD)
      }
    }
    if(detail!==2)return
    if(i===4)platform(m,.273,22.652,7.218,top+2.248)
    if(i===5)platform(m,-13.174,10.948,13.15,top+1.085)
    if(i===2)platform(m,-8.411,25.948,16.57,top+2.383)
    if(i===7)platform(m,5.11,17.42,17.16,top+1.512)
  })
  m.slab(b.p,base+top,0x898784,ROOF)
  m.frame(374,base+top,-13,-.339,()=>{
    m.box(-12.887,1.684,-3.786,15.818,3.371,11.163,0x91928e,SLATS)
    m.box(-12.887,3.403,-3.786,15.955,.155,11.303,0xb4b1a8)
    if(!detail)return
    for(const x of [3.14,15.24,28.683]){
      m.box(x,.764,3.568,4.48,1.501,3.486,steel,STEEL)
      m.face(x,.808,5.315,3.861,1.05,0x50575a,SLATS)
    }
    for(const s of [-1,1]){
      const z=-3.471+s*5.913
      for(const y of [.401,1.879])m.box(-32.14,y,z,24.422,.107,.185,steel,STEEL)
      for(let j=0;j<=9;j++)m.box(-44.28+j*2.701,1.05,z,.106,2.11,.138,0xaaa9a3)
    }
  })
}
