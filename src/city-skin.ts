import {parkingShell} from './city-deck-shell.ts'
import {parkingDeck} from './city-deck.ts'
import {albertBlock} from './city-albert-plan.ts'
import {albertElevation,albertLevel} from './city-albert-towers.ts'
import {BRICK,ROOF,SLATS,STEEL,STONE,type Batch} from './mesh.ts'
import {boxRing,inRing,local,segments,winding,type Pt,type Ring} from './geo.ts'
import {edgeFrame,orientedBounds,type Layout,type Plan,type Edge} from './layout.ts'
import type {Graphics} from './graphics.ts'
import type {CityBlock} from './city-data.ts'
import {facade,type Wall} from './city-facades.ts'
import {homeFacade,homes} from './city-homes.ts'
import {streetEntry,lobbyOpening} from './city-entries.ts'
import {pitchedRoof} from './city-roofs.ts'
import {newResidence} from './city-residence.ts'
import {westPerimeter} from './west-perimeter.ts'
import {mkvWings} from './city-mkv-shell.ts'
import {passageWall,portico} from './city-portico.ts'
import {iconFront} from './city-icon.ts'
import {fuelSkin} from './city-fuel.ts'
import {aboveShops,storeLevel} from './city-store-walls.ts'

type Context={m:Batch,l:Layout,c:CityBlock,detail:number,plan?:Plan,gfx?:Graphics}
const matte=0x646763

function roofPlant(ctx:Context,p:Ring,holes:Ring[]|undefined,y:number,style:string,n:number){
  const {m,detail}=ctx
  if(style==='plant'||n<3||!detail&&n<7)return
  let length=0,yaw=0
  for(const [,,w,a] of segments(p,true))if(w>length){length=w;yaw=a}
  const {origin:[x,z],size:[w,d]}=orientedBounds(p,yaw)
  const room=style==='uwp',high=y-ctx.l.b.base>30
  const width=room?15.16:high?Math.min(21.4,w*.586):Math.min(7.18,w*.332)
  const depth=room?14.74:high?Math.min(13.4,d*.572):Math.min(4.77,d*.235)
  const h=room?3.41:high?3.07:1.63
  if(Math.min(width,depth)<1.2)return
  // Large residences have courtyards and deep notches. Keep every corner
  // of the service room on its own roof.
  const solid=([u,v]:Pt)=>inRing(u,v,p)&&!holes?.some(q=>inRing(u,v,q))
  for(const [dx,dz] of [[0,0],[.21,0],[-.21,0],[0,.24],[0,-.24],[.32,.23]]){
    const [a,b]=local(x,z,yaw,w*dx,d*dz)
    const corners=boxRing(a,b,width+.29,depth+.29,yaw)
    if(!solid([a,b])||!corners.every(solid)||!corners.every((q,i)=>{
      const r=corners[(i+1)%4]
      return solid([(q[0]+r[0])*.5,(q[1]+r[1])*.5])
    }))continue
    const color=style==='icon'||style==='society'?0x4f5357:room?0x846e58:0x888b87
    m.frame(a,y,b,yaw,()=>{
      m.box(0,h*.5,0,width,h,depth,color,room?BRICK:SLATS)
      m.box(0,h+.077,0,width+.291,.163,depth+.291,room?0x6e695d:0xb5b5ae)
      if(!detail)return
      for(const s of [-1,1]){
        m.face(0,h*.52,s*(depth*.5+.021),width*.66,h*.615,0x4b5356,SLATS,s===1?0:Math.PI)
        if(!high)continue
        m.box(s*width*.307,h+.395,0,2.18,.48,1.75,0x949693,STEEL)
        m.post(s*width*.307,h+.608,0,.09,.663,0x494e4e,9)
      }
    })
    return
  }
}

function roofEdge(f:Wall){
  const {m,w,hi,style,detail}=f
  if(!detail||w<.19||homes.has(style)||style==='plant')return
  const trim=style==='society'?0x77736d:style==='icon'?0xe4e3dc:style==='uwp'?0xb89a76:matte
  if(detail===2)m.box(0,hi-.044,.019,w+.024,.112,.183,trim)
  else m.face(0,hi-.091,.064,w+.023,.194,trim)
}
function volume(ctx:Context,p:Ring,holes:Ring[]|undefined,edges:Edge[],style:string,main:boolean,lo:number,hi:number,n:number){
  const {m,l,c,detail,plan,gfx}=ctx,{b}=l
  if(hi<=lo)return
  const levels=Math.max(n,1),ground=main&&!b.lifted
  const shell=(e:Edge,i:number,inside=false)=>{
    const w=e.length
    const f:Wall={m,id:b.id,style,wall:c.wall,detail,w,lo,hi,levels,yaw:e.yaw,main,
      ground,seed:(Math.abs(b.id)+i*79)%487}
    m.frame(e.x,b.base,e.z,e.yaw,()=>{
      if(c.wing&&inRing(...local(e.x,e.z,e.yaw,0,.048),b.p)){
        // The wall at the roof step is shared. It has neither a second
        // layer of brick nor windows opening into the adjacent attic.
        if(p===c.wing.main)m.face(0,hi*.5,0,w,hi,c.wall,BRICK)
        return
      }
      if(homes.has(style))return homeFacade(f,e,b,plan,inside,gfx)
      if(main&&style==='icon'&&c.ground&&iconFront(f,e,c.ground,b,plan,gfx))return
      if(!inside&&c.stores&&albertBlock(b.id)){
        albertElevation(f,i,c.stores)
        roofEdge(f)
        return
      }
      if(main&&!inside&&c.stores&&aboveShops(f,i,c.stores)){
        roofEdge(f)
        return
      }
      const door=inside?undefined:lobbyOpening(f,e,b,plan)
      if(!main||inside||!c.ground||!passageWall(f,e,c.ground))facade(f)
      roofEdge(f)
      if(door&&gfx)streetEntry(f,b,gfx,door)
    })
  }
  edges.forEach((e,i)=>shell(e,i))
  if(main&&c.ground)portico(m,l,detail)
  if(main&&c.stores){
    if(albertBlock(b.id))albertLevel(m,l,c.stores,detail,plan,gfx)
    else storeLevel(m,l,c.stores,detail,gfx)
  }
  if(holes)for(const hole of holes){
    const court=winding(hole)<0?[...hole].reverse():hole
    edgeFrame(court).forEach((e,i)=>shell(e,i,true))
  }
  const top=b.base+hi
  if(main&&b.lifted)m.slab(p,b.base+lo,0x5e5e58,STONE,holes,true)
  if(main&&c.form)pitchedRoof(m,c.wing?{...b,p,h:hi+c.form.rise}:b,c,detail===2,plan)
  else{
    m.slab(p,top,c.roof,ROOF,holes)
    const covered=main&&c.parts?.length||c.parts?.some(q=>q.from===hi)
    if(!covered&&!homes.has(style))roofPlant(ctx,p,holes,top,style,levels)
  }
}
function build(ctx:Context){
  const {l,c}=ctx,{b}=l
  if(westPerimeter(ctx.m,l,ctx.detail,ctx.gfx))return
  if(b.id===parkingDeck)return parkingShell(ctx.m,ctx.detail)
  if(mkvWings(ctx.m,l,ctx.detail,ctx.plan,ctx.gfx))return
  if(c.style==='fuel')return fuelSkin(ctx.m,l,ctx.detail,ctx.gfx)
  if(c.style==='nrb')return newResidence(ctx.m,l,ctx.detail)
  if(c.wing){
    const {main,p,h,levels,form}=c.wing
    volume(ctx,main,undefined,edgeFrame(main),c.style,true,0,b.h-(c.form?.rise??0),b.levels)
    volume({...ctx,c:{...c,form}},p,undefined,edgeFrame(p),c.style,true,0,h-(form?.rise??0),levels)
    return
  }
  const [levels,h]=c.podium??[b.levels,b.h]
  const base=b.lifted??0
  volume(ctx,b.p,b.holes,l.edges,c.style,true,base,h-(c.form?.rise??0),levels-(b.lifted?1:0))
  for(const part of c.parts??[]){
    const p=winding(part.p)>0?[...part.p].reverse():part.p
    volume(ctx,p,undefined,edgeFrame(p),part.style??c.style,false,part.from,part.h,part.levels)
  }
}
export function cityOutline(m:Batch,l:Layout){
  if(l.b.city)build({m,l,c:l.b.city,detail:0})
}
export function citySkin(m:Batch,l:Layout,plan:Plan,gfx:Graphics,near:boolean){
  if(l.b.city)build({m,l,c:l.b.city,detail:near?2:1,plan,gfx})
}
