import {fixed} from './things/door-handling/mounts.ts'
import type {Graphics} from './graphics.ts'
import type {Edge,Plan} from './layout.ts'
import type {Block} from './data.ts'
import type {Wall} from './city-facades.ts'
import {clamp,distSq,local} from './geo.ts'
import {GLASS,STEEL,type Batch} from './mesh.ts'

const anodized=0x696e6c,black=0x282e30
// Reuse the same individual digits everywhere. Hundreds of separate
// number plates would unnecessarily reduce the lettering atlas resolution.
export function addressPlate(m:Batch,gfx:Graphics,label:string,lobby=false){
  const h=lobby?.263:.211,y=lobby?2.517:2.106,z=lobby?.207:.151
  const step=h*.513
  m.box(0,y,z,step*label.length+h*.392,h+.016,.041,black)
  for(let i=0;i<label.length;i++)
    gfx.poster.sign(m,label[i],(i+.5-label.length*.5)*step,y,z+.025,step,h,0,black,0xfff7dd,'civic')
}
const named=new Set(['uwp','court','king','rev','minota','co-op','fenwick','phillip','society','icon','keats','beechmount','jerome','campus'])
function vestibule(f:Wall,b:Block,gfx:Graphics,w:number){
  const {m,style,detail}=f
  const lester=b.id===565144326
  const dark=style==='society'||style==='icon'||style==='fenwick',trim=lester?0xbbbcb8:dark?black:anodized
  const canopy=Math.min(f.w-.094,w+.702),door=Math.min(w-.27,w<2.12?1.048:1.896)
  m.box(0,1.285,.062,w,2.926,.158,trim)
  m.face(0,1.406,.152,w-.214,2.544,0x405960,GLASS)
  if(detail===2){
    for(const u of [-door*.5,0,door*.5]){
      if(u===0&&door<1.5)continue
      m.box(u,1.217,.176,.073,2.52,.093,trim)
    }
    for(const y of [.112,1.009,2.326])m.box(0,y,.17,w-.115,y<.2?.163:.069,.102,trim)
    fixed(m,b.id,f.yaw,door,true)
    const pull=door<1.5?[door*.5-.127]:[-.129,.129]
    for(const u of pull){
      m.box(u,1.153,.254,.033,.623,.038,0x929a97,STEEL)
      for(const y of [.841,1.464])m.box(u,y,.217,.033,.036,.109,0x929a97,STEEL)
    }
    m.box(-w*.5-.116,1.134,.084,.192,.346,.123,black)
    m.face(-w*.5-.116,1.181,.151,.093,.109,0x65747c)
    if(lester){
      // 308 Lester. Estimate the recess and fascia from the frontal listing photograph.
      const white=0xeeeae2,span=5.84
      m.box(0,2.961,.924,span,.446,1.884,white)
      m.box(0,2.722,.932,span-.093,.042,1.82,0xd8d6ce)
      for(const side of [-1,1]){
        m.box(side*2.467,1.35,.856,.454,2.7,1.702,white)
        m.box(side*1.979,1.35,.083,.54,2.7,.186,trim)
        m.face(side*1.979,1.398,.184,.453,2.54,0x405960,GLASS)
        m.box(side*1.979,2.326,.19,.508,.067,.039,trim)
      }
      const label=b.city?.number
      if(label)for(let i=0;i<label.length;i++)
        gfx.poster.sign(m,label[i],(i+.5-label.length*.5)*.183,2.96,1.879,.183,.348,0,white,0x17191c,'civic')
      return
    }
    m.box(0,2.787,.639,canopy,.184,1.334,trim)
    m.box(0,2.683,.626,canopy-.059,.068,1.315,0xbfc0b6)
    if(b.city?.number)addressPlate(m,gfx,b.city.number,true)
    if(named.has(style)&&b.name&&b.name.length<33){
      const width=canopy-.068
      m.box(0,2.921,1.284,canopy,.353,.078,black)
      gfx.poster.sign(m,b.name.toUpperCase(),0,2.923,1.328,width,.291,0,black,0xe2e0d5)
    }
  }
}

export function lobbyDoor(b:Block,e:Edge){
  const front=b.city?.front
  if(e.length<1.65||!front||distSq(...front,e.a,e.b)>=.022)return
  const w=Math.min(e.length-.348,3.501)
  const margin=Math.max(0,e.length*.5-w*.5-.519)
  const t=local(0,0,-e.yaw,front[0]-e.x,front[1]-e.z)[0]
  return {x:clamp(t,-margin,margin),w,garage:false}
}

export function lobbyOpening(f:Wall,e:Edge,b:Block,plan?:Plan){
  if(!f.detail||!f.ground||!plan)return
  const door=lobbyDoor(b,e)
  if(!door)return
  const [x,z]=local(e.x,e.z,e.yaw,door.x,.162)
  const dy=plan.terrain.at(x,z)-b.base
  const half=door.w*.5+.35
  f.opening={left:door.x-half,right:door.x+half,top:dy+3.131}
  return {...door,dy}
}

export function streetEntry(f:Wall,b:Block,gfx:Graphics,door:{x:number,dy:number,w:number}){
  f.m.frame(door.x,door.dy,0,0,()=>vestibule(f,b,gfx,door.w))
}
