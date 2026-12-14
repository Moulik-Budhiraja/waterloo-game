import {boxRing,type Ring} from './geo.ts'
import {edgeFrame,strips} from './layout.ts'
import {PANEL,PLASTER,STEEL,STONE,TILE} from './mesh.ts'
import type {Room} from './room.ts'

// The renovated corner by PAC East is shared with the SLC expansion.
// The portal is on the transverse wall and the change rooms continue
// below it. The rest of the SLC basement is at a different elevation.
export const gallery:Ring=[
  [-40.074,18.006],[-43.471,18.006],[-43.471,22.908],[-37.118,22.908],
  [-37.118,29.573],[-.57,29.573],[-.57,30.842],[3.073,30.842],
  [13.857,30.846],[13.857,14.094],[14.274,14.094],[14.274,-22.268],
  [8.242,-22.268],[8.242,-29.069],[-.569,-29.069],[-.569,-37.776],
  [-36.357,-37.776],[-36.357,-30.97],[-43.271,-30.97],[-43.271,-19.31],[-40.074,-19.31]
]
export const athleteAnnex=(p:Ring):Ring=>[
  ...p.slice(0,4),[3.097,47.164],[14.867,47.164],[14.867,30.845],...p.slice(5)
]
// The small gym is open to the entrance level below the sloping roof,
// unlike the main floor which has spectator galleries on both levels.
export const court:Ring=[[-38.118,-27.655],[2.792,-27.655],[2.792,17.391],[-38.118,17.391]]
export const gym:Ring=[...court,[-38.118,12.99],[-55.441,12.99],[-55.441,-18.423],[-38.118,-18.423]]
export const pool=boxRing(39.316,-4.601,31.493,23.686,0)
export const squash=boxRing(-23.941,35.232,25.866,10.297,0)

export function pacBoundary(r:Room){
  const {m}=r
  if(r.level===2)return
  const upper=r.level===3
  for(const [i,e] of edgeFrame(r.outer).entries()){
    // Leave the doors to the fitness mezzanine open. The projecting
    // corners of the older gallery terminate under the four hip roofs.
    const common=upper&&i===7?r.l.edges[4].common:undefined
    for(const [u,v] of strips({...e,common})){
      const w=v-u
      m.frame(...[e.a[0],0,e.a[1],e.yaw] as const,()=>{
        const x=(u+v)/2,h=upper?3.124:r.h
        m.box(x,(h-.064)/2,-.065,w+.022,h+.29,.108,upper?0xdad9d1:0xdfdeda,upper?PLASTER:TILE)
        m.box(x,.074,-.134,w,.148,.048,0x535759,STONE)
        if(upper)m.box(x,2.97,-.134,w,.16,.048,0x656665,STEEL)
        const a=m.world(u,0,0),b=m.world(v,0,0)
        r.wall([a[0],a[2]],[b[0],b[2]],.114,h)
      })
    }
  }
  if(!upper){
    const [a,b]=r.l.edges[4].common!
    for(const [u,v] of [[3.081,3.081+a],[3.081+b,14.868]]){
      const z=30.839
      m.box((u+v)/2,r.h/2,z,v-u,r.h+.212,.241,0xd7d7d3,PANEL)
      r.wall([u,z],[v,z],.131)
    }
  }
}
