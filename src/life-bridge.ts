import {green,lifeYaw} from './union-plan.ts'
import {lifeAxis,lifeSupports} from './life-centre-plan.ts'
import {Batch,GLASS,LIGHT,PANEL,PLASTER,STEEL,STONE,TILE,type V} from './mesh.ts'
import {deckY,type Passage} from './links.ts'
import type {Physics} from './physics.ts'

type Slice=(u:number,h:number)=>V
const white=0xe2e2dc,concrete=0xc9c7be,grey=0x9fa9a7,steel=0x373f44
export const mcUnder=1.379,mcLid=2.796

// The deck follows a continuous ramp into MC. Its outside face is a
// curtain wall with translucent bands below the sill and above the ceiling.
export function mcSpan(m:Batch,glass:Batch|undefined,p:Slice,q:Slice,j:number){
  const strip=(a:number,b:number,h:number,c:number,k=STEEL)=>m.quad(p(a,h),q(a,h),q(b,h),p(b,h),c,k)
  strip(0,1,0,0x8a8782,TILE)
  strip(1,0,-mcUnder,0xb8bdbb,PANEL)
  strip(1,0,mcLid,0xe9e7e0,PANEL)
  strip(0,1,3.724,grey)
  for(const s of [0,1]){
    const a=s?q:p,b=s?p:q,d=s?1:-1
    const panel=(bot:number,top:number,hue:number,k:number=STEEL,offset=0,interior=false,batch=m)=>{
      const u=s+offset*d
      const left=interior?b:a,right=interior?a:b
      batch.quad(left(u,bot),right(u,bot),right(u,top),left(u,top),hue,k)
    }
    panel(-mcUnder,-mcUnder+.117,white)
    panel(-mcUnder+.108,.096,0x90a3a5,STEEL)
    if(!glass)panel(.09,2.705,0x527683,GLASS)
    panel(2.703,3.641,0xaab8b9,STEEL)
    panel(3.639,3.724,white)
    if(glass)panel(.091,2.714,0x99c0cb,0,-.012,true,glass)
    panel(-.019,.125,grey,STEEL,-.014,true)
    panel(2.668,mcLid,grey,STEEL,-.014,true)
    for(const h of [.076,2.681])m.tube(p(s,h),q(s,h),.038,.038,steel,5,STEEL)
    m.tube(p(s,-mcUnder+.131),p(s,3.677),.053,.053,steel,4,STEEL)
    m.tube(p(s-d*.017,.092),p(s-d*.017,mcLid),.042,.042,grey,4,STEEL)
    m.tube(p(s-d*.052,1.02),q(s-d*.052,1.02),.034,.034,grey,7,STEEL)
    if(j%2===0)m.tube(p(s-d*.052,-.004),p(s-d*.052,1.014),.024,.024,grey,6,STEEL)
  }
  m.tube(p(.012,-mcUnder),p(.988,-mcUnder),.019,.019,0x717774,4)
  if(j%3===1){
    m.tube(p(.164,mcLid-.036),p(.835,mcLid-.036),.036,.036,0xfffbea,5,LIGHT)
    m.tube(p(.352,-mcUnder-.04),p(.648,-mcUnder-.04),.081,.081,steel,4,STEEL)
    m.tube(p(.363,-mcUnder-.118),p(.637,-mcUnder-.118),.027,.027,0xfff3d8,4,LIGHT)
  }
}

export function mcPiers(phy:Physics,path:Passage,m?:Batch){
  for(const x of lifeSupports){
    const top=deckY(path,x)-mcUnder+.013
    const [u,v]=green(x,lifeAxis)
    if(m)m.frame(u,top,v,lifeYaw,()=>{
      m.box(0,-.103,0,.745,.212,3.276,concrete,PLASTER)
      m.box(0,-.019,0,.771,.085,3.397,grey,STEEL)
    })
    for(const side of [-1,1]){
      const [a,b]=green(x,lifeAxis+side*1.375),base=phy.plan.terrain.at(a,b)-.319,h=top-base
      if(!m){
        phy.outdoor.box(a,b,.739,.561,lifeYaw,base,h)
        continue
      }
      m.frame(a,base,b,lifeYaw,()=>{
        const split=1.564
        m.box(0,.1595,0,.74,.319,.56,0xb8b5a9,STONE)
        m.box(0,(h+.319)/2,0,.74,h-.319,.56,concrete,PLASTER)
        m.box(0,split,0,.751,.022,.574,0x9da19c,STONE)
      })
    }
  }
}
