import {local} from './geo.ts'
import type {CampusProps} from './site.ts'
import type {Room} from './room.ts'
import type {Skin} from './park-club-kit.ts'
import {village} from './west-plan.ts'
import {villageSkin,villageInterior} from './west-village.ts'
import {villageSite} from './west-site.ts'
export const westSkin:Skin=(m,g,l,gfx,near)=>{
  if(l.b.id===village)villageSkin(m,g,l,gfx,near)
}
export function westSite(site:CampusProps){
  villageSite(site)
  for(const l of site.plan.layouts)if(l.b.id===village){
    for(const d of l.doors)for(const k of [-1,1]){
      const [x,z]=local(d.x,d.z,d.yaw,k*(d.w*.5+.836),2.522)
      site.physics.outdoor.circle(x,z,.062,l.b.base-.437,3.742)
    }
  }
}
export function westInterior(r:Room){
  if(r.l.b.id===village)villageInterior(r)
  else return false
  return true
}
