const lights=['street-lights','pedestrian-scale-lights','parking-lot-lights']
const signs=['regulatory-signs','warning-signs','parking-signs','street-name-signs','bus-stop-signs',
  'kitchener-district-and-heritage-street-signs','park-and-trail-signs','neighbourhood-entry-signs']
const art=['uptown-public-art','downtown-kitchener-public-art','kitchener-industrial-artifacts',
  'kitchener-neighbourhood-public-art','murals-and-wrapped-boxes']
const corridor='downtown-kitchener-flex-streetscape'
const street=['bollards','parking-lot-fixtures','planters-and-hanging-baskets','flagpoles','tree-grates-and-guards',
  'benches','bike-racks','waste-bins','light-supports',...lights]
const shared=['light-supports','sign-supports','public-art','traffic-calming','sand-boxes']
export const families=Object.freeze([...new Set([...shared,...street,...signs,
  'utility-poles-and-wires','traffic-signals','fire-hydrants','manhole-covers','catch-basins-and-grates',
  'utility-markers-and-valve-boxes','storm-outlets-and-headwalls','pad-mounted-transformers',
  'utility-cabinets-and-pedestals','telecom-towers','dog-waste-stations','dumpsters-and-donation-bins',
  'picnic-tables-and-firepits','drinking-fountains-and-bottle-fillers','mailboxes-and-parcel-lockers',
  'little-free-libraries','emergency-help-phones','chain-link-fences','ornamental-and-heritage-fences',
  'railings-and-handrails','guide-rails-and-median-barriers','noise-walls','bike-lane-separators',
  'playground-equipment','park-sports-fixtures','outdoor-fitness-equipment','outdoor-rink-fixtures',
  'splash-pads','park-pavilions-and-gazebos','trail-counters-and-markers','security-cameras',
  'poster-surfaces-and-flyers','billboards-and-transit-ads','heritage-plaques-and-markers'])].sort())

// Return layer names for direct use with PlacementService. Shared evidence has one owner.
export const consumers=Object.freeze([...families.filter(f=>!shared.includes(f)),...art,corridor].sort())
export function selection(id:string){
  if(!consumers.includes(id))throw Error('Unknown street furniture consumer '+id)
  const names=id===corridor?[...street]:art.includes(id)?['public-art']:[id]
  if(lights.includes(id)||id==='utility-poles-and-wires'||id==='bollards')names.push('light-supports')
  if(art.includes(id))names.push('benches')
  if(id==='utility-cabinets-and-pedestals')names.push('pad-mounted-transformers')
  if(signs.includes(id))names.push('sign-supports')
  if(['warning-signs','bike-lane-separators'].includes(id))names.push('traffic-calming')
  if(id==='warning-signs')names.push('sand-boxes','regulatory-signs')
  if(id==='regulatory-signs')names.push('utility-poles-and-wires')
  if(id==='parking-signs')names.push('parking-lot-fixtures')
  if(id==='catch-basins-and-grates')names.push('manhole-covers','storm-outlets-and-headwalls')
  if(id==='traffic-signals')names.push('sign-supports')
  if(id==='bike-lane-separators')names.push('regulatory-signs')
  return names.sort()
}
export function layersFor(consumerId:string){
  return selection(consumerId).map(name=>'street-furniture-survey/'+name)
}
