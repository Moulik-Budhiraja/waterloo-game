import {hs} from './west-health-plan.ts'
import {hsSite} from './west-health-site.ts'
import {hsSkin} from './west-health-skin.ts'
import {hsInterior} from './west-health.ts'
import {sjInterior} from './west-jerome.ts'
import {sjSite} from './west-jerome-site.ts'
import {sjSkin} from './west-jerome-skin.ts'
import {sjPart} from './west-jerome-plan.ts'
import {renInterior} from './west-renison.ts'
import {renSite} from './west-renison-site.ts'
import {renSkin} from './west-renison-skin.ts'
import {renison} from './west-renison-plan.ts'
import {grebelInterior} from './west-grebel.ts'
import {grebelSite} from './west-grebel-site.ts'
import {grebelSkin} from './west-grebel-skin.ts'
import {grebel,grebelApts} from './west-grebel-plan.ts'
import {icefieldSite} from './west-icefield.ts'
import {volleyball} from './west-volleyball.ts'
import {united,graduate} from './west-united-plan.ts'
import {unitedSkin,graduateSkin} from './west-united-skin.ts'
import {unitedSite} from './west-united-site.ts'
import {unitedInterior} from './west-united.ts'
import {villageTower} from './west-towers.ts'
import {local} from './geo.ts'
import type {CampusProps} from './site.ts'
import type {Room} from './room.ts'
import type {Skin} from './park-club-kit.ts'
import {village,villageHouses,villageLinks} from './west-plan.ts'
import {houseSkin} from './west-houses.ts'
import {villageSkin,villageInterior} from './west-village.ts'
import {perimeterSite} from './west-perimeter.ts'
import {villageSite} from './west-site.ts'
export const westSkin:Skin=(m,g,l,gfx,near)=>{
  if(l.b.id===hs)hsSkin(m,g,l,gfx,near)
  else if(sjPart(l.b.id))sjSkin(m,g,l,gfx,near)
  else if(l.b.id===renison)renSkin(m,g,l,gfx,near)
  else if(l.b.id===grebel||l.b.id===grebelApts)grebelSkin(m,g,l,gfx,near)
  else if(l.b.id===united)unitedSkin(m,g,l,gfx,near)
  else if(l.b.id===graduate)graduateSkin(m,g,l,gfx,near)
  else if(l.b.id===village)villageSkin(m,g,l,gfx,near)
  else if(villageTower(l.b.id)||villageHouses.has(l.b.id)||villageLinks.has(l.b.id))houseSkin(m,g,l,gfx,near)
}
export function westSite(site:CampusProps){
  perimeterSite(site)
  hsSite(site)
  sjSite(site)
  renSite(site)
  grebelSite(site)
  villageSite(site)
  unitedSite(site)
  icefieldSite(site)
  volleyball(site)
  for(const l of site.plan.layouts)if(l.b.id===village){
    for(const d of l.doors)if(d.edge!==9)for(const k of [-1,1]){
      const [x,z]=local(d.x,d.z,d.yaw,k*(d.w*.5+.836),2.522)
      site.physics.outdoor.circle(x,z,.062,l.b.base-.437,3.742)
    }
  }
}
export function westInterior(r:Room){
  if(r.l.b.id===hs)hsInterior(r)
  else if(sjPart(r.l.b.id))sjInterior(r)
  else if(r.l.b.id===renison)renInterior(r)
  else if(r.l.b.id===grebel)grebelInterior(r)
  else if(r.l.b.id===united)unitedInterior(r)
  else if(r.l.b.id===village)villageInterior(r)
  else return false
  return true
}
