import {local} from '../src/geo.ts'
import {eastSurvey,eastYaw} from '../src/plaza.ts'
import {XIANG,KISMET,QING,SOUPER,AUNTY,SHAW,ROOSTER,ZAIKA,VISION,POPEYE,MOLLY} from '../src/shops-east-plan.ts'
import {tenants} from '../src/shops-plan.ts'

export function universityJunction(blocks,lease){
  // Use the shared wall of 14 and 19 as the origin of the return. Units
  // 19 and 20–23 have a metre of grade change through the service rooms.
  const end=eastSurvey(8)
  const [x,front]=local(0,0,-eastYaw,end[1][0]-382,end[1][1]+246)
  const rear=local(0,0,-eastYaw,end[2][0]-382,end[2][1]+246)[1]
  function unit(id,p,y,h){
    lease(blocks,tenants.get(id),p.map(([u,v])=>local(382,-246,eastYaw,u,v)),y,h)
  }
  // City 15635 encompasses both the glazing and the covered walkway.
  const split=14.929,street=28.784,north=-32.793,south=-23.943,base=-14.096
  unit(XIANG,[[x,front],[x,base],[split,base],[split,rear],[x,rear]],8.396,3.736)
  for(const [id,a,b] of [[KISMET,rear,north],[QING,north,south],[SOUPER,south,base]]){
    unit(id,[[street,b],[street,a],[split,a],[split,b]],9.471,3.654)
  }

  // City 11791. The kitchen follows two jogs in the northeast service
  // wing. Aunty’s and Cluck Clucks share a single premises in lease 16.
  const w=-3.948,loading=16.211
  const start=-3.7155,middle=3.3245,shaw=8.445,rooster=18.168,patio=32.632
  unit(AUNTY,[[w,start],[w,middle],[w,shaw],[loading,shaw],[loading,2.568],
    [10.801,2.568],[10.801,.249],[5.799,.249],[5.799,start]],8.391,3.714)
  for(const [id,a,b] of [[SHAW,shaw,rooster],[ROOSTER,rooster,patio]]){
    unit(id,[[w,a],[w,b],[loading,b],[loading,a]],8.391,3.714)
  }
  // City 34262. The three bays on University share the raised slab
  // east of the retaining wall behind Roosters.
  for(const [id,a,b] of [[ZAIKA,25.762,32.791],[VISION,32.791,39.868],[POPEYE,39.868,47.491]]){
    unit(id,[[a,31.663],[b,31.663],[b,18.178],[a,18.178]],10.138,4.428)
  }

  // City 166, set out parallel to the terrace and the uphill pub entrance.
  const pub=(a,b)=>local(382,-246,eastYaw,a,b)
  const centre=pub(36.44,-79.558)
  lease(blocks,tenants.get(MOLLY),[[-6.344,6.986],[6.344,6.986],
    [6.344,-6.324],[4.987,-7.461],[-6.344,-7.461]].map(([a,b])=>local(...centre,.4967,a,b)),9.349,4.386)
}
