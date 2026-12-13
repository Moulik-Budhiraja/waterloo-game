import {local} from '../src/geo.ts'
import {westEnd,MARKET,DQ,SWAN,PARK_DENTAL,VIVIAN,SUBS,PEDI,ZACKS,PPX,SHORE,WEST_PHARM,GROWERS,LOUISIANA,YI,AGHA,SHELL} from '../src/shops-west-plan.ts'

// Register the 2026 city polygon (#29235) in the orthophoto. Its inner edge
// traces the canopy. The walk runs under it, three metres outside the glass.
// Market columns and main doors are visible at 00:07 of XhDWxK3EM5E and the
// gabled corner and shopping carts at 00:35 of o7FIjHmRawM.
export const westmount=(u,v)=>local(315,877,.677,u,v)
// The surface under the former gas-station roof is open pavement. The
// crown sampler treats its high solar rack as three small trees.
const pumpArea=(u,v)=>u> -9.211&&u<34.028&&v> -141.883&&v< -105.592
export function westmountTrees(trees){
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(pumpArea(...local(0,0,-.677,x-315,z-877)))trees.splice(i,1)
  }
}
export function westmountPlace(blocks,lease,retire,areas){
  const pave=(p,concrete=false)=>areas.push({type:concrete?'paved':'parking',surface:concrete?'concrete':'asphalt',p:p.map(([u,v])=>westmount(u,v))})
  // The OSM parking ring follows the stalls, leaving an unmarked driveway
  // all the way around the shaded arcade. Preserve its painted bays.
  pave([[-47.4,63.8],[41.968,63.8],[41.968,-29.364],[-4.145,-29.364],[-4.145,-14.45],[25.19,-14.45],[25.19,37.738],[8.591,53.133],[-47.4,51.775]])
  pave([[-2.71,-29.379],[-1.217,-79.862],[-4.914,-79.45],[-6.313,-29.388]])
  pave([[-14.218,-99.315],[-4.413,-99.303],[-4.414,-105.442],[23.694,-105.554],[23.695,-99.264],[34.31,-99.359],[34.317,-141.261],[-10.553,-141.234],[-16.543,-120.038],[-14.274,-107.76]])
  pave([[-9.035,-128.509],[-6.039,-112.562],[16.309,-111.471],[16.262,-128.146]],true)
  const office=blocks.find(q=>q.id===67691661)
  const [,knee,joint,elbow,returning]=office.p.map(([x,z])=>local(0,0,-.677,x-315,z-877))
  const glass=joint[0],face=joint[1]
  const unit=(id,p,y=-.623,h=4.758)=>{
    const t=westEnd.find(q=>q.id===id)
    lease(blocks,t,p.map(([u,v])=>westmount(u,v)),y,h)
  }
  const front=-29.383
  unit(MARKET,[[-1.262,front],[28.254,front],[glass,front],[glass,-11.741],[61.552,-11.741],
    [61.552,-20.913],[71.65,-20.913],[71.65,-42.499],[61.552,-42.499],[61.58,-43.30],
    [55.23,-43.34],[55.43,-71.49],[50.33,-80.06],[-1.38,-79.83],[-1.262,-37.53],[-2.46,-37.53],[-2.46,-30.583]],-.638,5.106)
  // C5 is shuttered in the street inventory. Preserve its closed frontage.
  for(const [id,a,b] of [[DQ,-11.741,1.071],[SWAN,1.071,6.493],[PARK_DENTAL,6.493,10.208],
    [VIVIAN,10.208,15.237],[PEDI,29.379,39.186]]){
    unit(id,[[glass,a],[glass,b],[61.552,b],[61.552,a]])
  }
  unit(SUBS,[[glass,15.237],[glass,21.728],[glass,29.379],[61.552,29.379],[61.552,15.237]])
  unit(ZACKS,[[glass,39.186],[glass,51.158],joint,knee,[61.552,knee[1]],[61.552,39.186]])
  unit(PPX,[[34.224,49.249],[27.712,55.981],[27.712,face],[glass,face],[glass,51.158],[40.215,49.249]])
  // The survey extends all the way round the site. These vertices stop on
  // the party wall of the stepped office block, retaining its upper floors.
  const seam=u=>[u,returning[1]+(u-returning[0])*(elbow[1]-returning[1])/(elbow[0]-returning[0])]
  for(const [id,a,b] of [[SHORE,27.712,19.651],[WEST_PHARM,19.651,7.123],[GROWERS,7.123,-1.094],
    [LOUISIANA,-1.094,-15.667],[YI,-15.667,-26.086],[AGHA,-26.086,-47.4]]){
    const p=[[a,face],[b,face]]
    if(id===SHORE)p.push(seam(b),elbow,joint)
    else if(id===WEST_PHARM)p.push([b,returning[1]],returning,seam(a))
    else p.push([b,returning[1]],[a,returning[1]])
    unit(id,p,-.628,8.131)
  }
  // Use the former service station canopy footprint for the dispensers,
  // columns and canopy built with the shop instead of a second building.
  retire(blocks,144575022)
  unit(SHELL,[[16.26,-128.146],[16.26,-111.492],[33.51,-111.492],[33.51,-128.146]],-.48,4.371)
}
