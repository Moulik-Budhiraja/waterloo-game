import {courtGlass} from './city-court-plan.ts'
import {local} from './geo.ts'
import {edgeFrame} from './layout.ts'
import {PANEL,PLASTER,STEEL,TILE} from './mesh.ts'
import {pi} from './furniture.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'
import {market,diner,chicken} from './city-university-plan.ts'

export function courtRoom(r:Room,t:Tenant,h:number,paint:number,floor:number,kind=TILE,top=0xf5eee4){
  const {m,l,outer}=r
  r.h=h
  m.slab(outer,0,floor,kind)
  m.slab(outer,h,top,PANEL,[],true)
  const doors=new Set(l.doors.map(d=>d.edge))
  for(const [i,e] of edgeFrame(outer).entries()){
    const side=courtGlass(t.id,i)||t.id===diner&&i===3||t.id===market&&(i===1||i===3)||t.id===chicken&&i===2
    if(doors.has(i)||side)continue
    m.frame(e.x,0,e.z,e.yaw,()=>{
      m.box(0,h*.5,-.065,e.length,h,.118,paint,PLASTER)
      m.box(0,.061,-.144,e.length,.122,.061,0x43382d,STEEL)
    })
  }
  for(const [i,[x,z]] of r.entrances.entries()){
    const a=l.doors[i].yaw-r.yaw
    r.carpet(...local(x,z,a,0,-.822),l.doors[i].w+.264,1.575,0x322f2e,a)
    m.frame(x,0,z,a,()=>{
      m.box(0,2.532,-.202,.533,.267,.277,0xe8dbcb)
      r.label('EXIT',0,2.532,-.352,.465,.218,pi,0x952a2c,0xfff5dc)
    })
  }
}
