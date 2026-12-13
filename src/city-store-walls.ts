import {GLASS,PANEL,SLATS,STEEL,STONE,WOOD,type Batch} from './mesh.ts'
import {SAGE_FIVE} from './city-lester-plan.ts'
import {sageElevation,sageLobby} from './city-lester-front.ts'
import {local} from './geo.ts'
import {facade,type Wall} from './city-facades.ts'
import {GLAZED_BAY} from './city-windows.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import type {Physics} from './physics.ts'
import type {StoreFloor,StoreRow} from './city-data.ts'
import {BLAIR,ELORA,MYUNG,HOOLAND,squareTower} from './city-square-plan.ts'

const ivory=0xd5cfc3,frame=0x9b9c9c,frost=0x789199

// The upper footprint can be articulated independently of the shop
// glazing. Each run replaces only the bottom storey of its street edges.
export function aboveShops(f:Wall,i:number,floor:StoreFloor){
  const here=floor.rows.some(({from,to})=>from<to?i>=from&&i<to:i>=from||i<to)
  if(!here)return false
  if(f.id===SAGE_FIVE)sageElevation(f,i,floor.h)
  else if(f.hi>floor.h)facade({...f,ground:false,levels:f.levels-1,lo:floor.h})
  return true
}
const columns=[-19.237,-9.622,0,9.622,19.237]
export function squareSupports(phys:Physics,suite:number){
  const id=suite===MYUNG?BLAIR:suite===HOOLAND?ELORA:0
  if(!id)return
  const block=phys.plan.layouts.find(l=>l.b.id===id)?.b
  const row=block?.city?.stores?.rows[0]
  if(!block||!row)return
  for(const u of columns){
    const p=local(row.x,row.z,row.yaw,u,1.656)
    phys.outdoor.circle(...p,.362,block.base-.64,5.051)
  }
}

// Copper and wood-coloured second storeys face Phillip in opposite
// orientations. The blank return with address lettering changes ends.
function square(m:Batch,row:StoreRow,id:number,h:number,detail:number,gfx?:Graphics){
  const sign=id===BLAIR?-1:1
  const upper=8.617,mid=6.409,width=row.w+.177
  const cladding=id===BLAIR?0xb9642d:0x965130
  const start=sign*width*.5,x=-sign*1.872,w=width-3.744
  m.box(0,h-.035,.996,width,.141,2.472,ivory,STONE)
  m.box(0,mid,1.076,width,upper-h,2.264,cladding,WOOD)
  m.face(x,mid,2.224,w,2.667,frost,GLAZED_BAY,0,[0,0,19,1])
  m.box(0,upper,1.011,width+.019,.097,2.512,0x38383a,STEEL)
  if(!detail)return
  for(const u of columns){
    m.post(u,-.81,1.656,h+.81,.347,0xe0dbd4,16,.347,STONE)
    m.post(u,-.191,1.656,.349,.364,0xbebbb8,16,.364,STONE)
  }
  const end=x+w*.5*sign
  for(const v of [x-w*.5*sign,end])m.box(v,mid,2.232,.111,2.818,.196,frame,STEEL)
  for(const y of [5.021,5.512,6.152,7.302,7.753])m.box(x,y,2.256,w,.066,.144,frame,STEEL)
  for(let j=1;j<19;j++)m.box(x+(j/19-.5)*w,mid,2.24,.047,2.631,.113,frame,STEEL)
  for(let j=0;j<=10;j++){
    const u=(j/10-.5)*(width-.081)
    for(const y of [4.653,8.173])m.box(u,y,2.21,.024,.77,.021,0x6f361b)
  }
  if(detail===2){
    m.face(start-sign*1.899,6.107,2.219,3.622,.437,cladding,PANEL)
    for(const y of [5.746,6.469,7.192])m.box(start-sign*1.869,y,2.215,3.681,.021,.024,0x643821)
    m.box(start-sign*1.884,4.32,1.016,3.774,.045,1.833,0x77482d,SLATS)
    if(gfx){
      const plaque=(u:number,w:number,label:string)=>{
        m.box(u,8.998,1.827,w+.093,.709,.148,0x48474a)
        gfx.poster.sign(m,label,u,8.998,1.908,w,.663,0,0x48474a,0xf1ece7)
      }
      plaque(start-sign*2.663,4.766,id===BLAIR?'256 PHILLIP':'250 PHILLIP')
      plaque(0,8.594,id===BLAIR?'B L A I R   H O U S E':'E L O R A   H O U S E')
      m.box(-4.887,9.028,1.833,.763,.763,.139,0x862b2e)
      gfx.poster.sign(m,'RO',-4.887,9.028,1.909,.713,.697,0,0x862b2e,0xfffbf4)
    }
  }
}

function blank(m:Batch,a:number,b:number,h:number,detail:number){
  const w=b-a,x=(a+b)*.5
  if(w<.005)return
  m.face(x,(h-3.66)*.5,0,w,h+3.66,0x787775,STONE)
  if(w<1.186||!detail)return
  m.face(x,1.818,.028,w-.108,3.563,0x49575d,GLASS)
  const n=Math.max(1,Math.round(w/1.584))
  for(let i=0;i<=n;i++)m.box(a+i*w/n,1.756,.056,.059,3.871,.153,frame,STEEL)
  for(const y of [.074,2.241,3.147])m.box(x,y,.056,w,.079,.129,frame,STEEL)
  m.box(x,(3.57+h)*.5,.041,w,h-3.57,.186,ivory,STONE)
}
export function storeLevel(m:Batch,l:Layout,floor:StoreFloor,detail:number,gfx?:Graphics){
  for(const row of floor.rows)m.frame(row.x,l.b.base,row.z,row.yaw,()=>{
    const {w,inset}=row
    for(const [a,b] of row.gaps){
      if(l.b.id===SAGE_FIVE&&sageLobby(m,row,a,b,floor.h,detail,gfx))continue
      blank(m,a,b,floor.h,detail)
    }
    if(inset>.004)for(const s of [-1,1]){
      m.face(s*w*.5,(floor.h-1.91)*.5,inset*.5,inset,floor.h+1.91,ivory,STONE,-s*Math.PI/2)
    }
    if(squareTower(l.b.id))square(m,row,l.b.id,floor.h,detail,gfx)
    else m.box(0,floor.h+.031,inset*.5,w+.027,.154,inset+.675,0xb1ada3,STONE)
  })
}
