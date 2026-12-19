import type {Landmarks} from '../landmark-register/index.ts'
import {item} from './index.ts'
export function parents(api:Landmarks){
  const places=api.forItem(item)
  if(places.length!==4)throw Error('Missing district parent')
  return [3763,3764,3766,3765].map(id=>{
    const place=places.find(p=>p.id==='site-district-'+id)
    const part='landmark-register/sites/district-'+id
    if(!place||place.city!=='Kitchener'||api.get(place.id)?.id!==place.id||
       !place.parts.some(p=>p.id===part&&p.feature==='relation/2062153'&&p.version===36)||
       !api.bySource('relation',2062153,part).some(p=>p.id===place.id)||
       !api.search(place.name,'Kitchener').some(p=>p.id===place.id))throw Error('Stale district '+id)
    return {id,place:place.id,part,children:api.children(place.id).map(p=>p.id),roles:api.roles(place.id),zones:place.zones}
  })
}
