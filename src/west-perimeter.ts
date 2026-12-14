import {villaRows} from './west-villa-plan.ts'
import {villaExterior} from './west-villa-facade.ts'
import type {Batch} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {Layout} from './layout.ts'
import type {CampusProps} from './site.ts'
import {luther} from './west-luther-plan.ts'
import {lutherSite} from './west-luther-site.ts'
import {villageExterior} from './west-luther-facade.ts'
import {heightsTower,heightsDeck} from './west-heights-plan.ts'
import {heightsApartments} from './west-heights-tower.ts'
import {heightsTerraceSite} from './west-heights-terrace.ts'
import {heightsForecourt} from './west-heights-lot.ts'
import {heightsFoyer} from './west-heights-foyer.ts'
import {heightsGarage,heightsGround} from './west-heights-drive.ts'

export function westPerimeter(m:Batch,l:Layout,detail:number,gfx?:Graphics){
  const {id}=l.b
  const villas=villaRows.get(id)
  if(villas&&l.b.name==='Garden Villas')villaExterior(m,villas,detail)
  else if(id===luther)villageExterior(m,detail,gfx)
  else if(id===heightsTower)heightsApartments(m,detail)
  else if(id===heightsDeck)heightsGarage(m,detail,gfx)
  else return false
  return true
}
export function perimeterSite(site:CampusProps){
  if(site.plan.layouts.some(l=>l.b.id===luther))lutherSite(site)
  if(site.plan.layouts.some(l=>l.b.id===heightsDeck&&l.b.city?.ground)){
    heightsGround(site)
    heightsForecourt(site)
    heightsFoyer(site)
    heightsTerraceSite(site)
  }
}
