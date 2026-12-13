import {winding,lerp} from '../src/geo.ts'
import {marketPoint,marketUnits,diner,pub,momoya,market,machi,arcade,chicken} from '../src/city-university-plan.ts'

function lease(blocks,shops,id,vertices,base,eave,edges=[0]){
  const b=blocks.find(b=>b.id===id),t=marketUnits.get(id)
  if(!b)return
  if(!t||winding(vertices)>=0||t.doors.length!==edges.length)throw Error('Unexpected suite shape '+id)
  const p=vertices.map(q=>marketPoint(...q))
  const entries=t.doors.map(([fraction],i)=>{
    const j=edges[i]
    return p[j].map((x,k)=>lerp(x,p[(j+1)%p.length][k],fraction))
  })
  Object.assign(b,{p,name:t.name,shop:t.name,kind:'retail',h:+(eave-base).toFixed(3),base,levels:1,visit:true,entries})
  const old=shops.find(s=>s.id===id)
  if(old)Object.assign(old,{p,name:t.name})
  else shops.push({id,p,name:t.name})
}

// City footprint 21928 traces the outside of the overhanging shingle
// roof. Shop glass sits behind the posts. The west food aisle faces the
// parking court, the eastern row faces the University Avenue sidewalk.
// The tea shop's 1461 ft² sales listing constrains its rear partition.
export function campusCourt(blocks,shops,areas){
  const front=-17.821,rear=-38.052,south=18.034,eave=13.514
  const rectangle=(a,b,c,d)=>[[a,d],[c,d],[c,b],[a,b]]
  lease(blocks,shops,diner,rectangle(-12.154,rear,-5.168,front),9.971,eave)
  lease(blocks,shops,pub,rectangle(-5.168,rear,6.805,front),9.958,eave)
  lease(blocks,shops,momoya,rectangle(6.805,rear,13.076,front),9.997,eave)
  lease(blocks,shops,market,[[13.076,front],[18.167,front],[18.167,2.289],[20.843,4.965],
    [31.104,4.965],[41.497,4.965],[41.497,1.483],[47.483,1.483],[47.483,-13.29],
    [40.328,-13.29],[40.328,rear],[13.076,rear]],10.031,eave,[0,2])
  // Machi's entrance is on the west return by the garden.
  lease(blocks,shops,machi,[[31.104,4.965],[31.104,south],[41.497,south],[41.497,4.965]],9.717,13.267)
  lease(blocks,shops,arcade,rectangle(41.497,1.483,54.731,south),9.561,13.267)
  lease(blocks,shops,chicken,[[54.731,south],[61.537,south],[85.437,south],[85.437,1.483],[54.731,1.483]],9.418,13.267,[0,1])
  const add=(type,p,surface)=>areas.push({type,p:p.map(q=>marketPoint(...q)),surface})
  add('paved',[[-15.396,-38.711],[-15.396,-14.483],[14.734,-14.483],[14.734,4.749],[18.644,8.513],
    [28.169,8.513],[28.169,21.714],[87.988,21.714],[87.988,1.676],[28.881,1.676],
    [23.393,-20.384],[-9.561,-20.384],[-9.561,-38.711]],'concrete')
  add('paved',rectangle(37.544,20.107,62.203,27.157),'concrete')
  add('paved',rectangle(29.324,16.21,37.544,27.147),'concrete')
  add('garden',rectangle(63.154,23.817,80.308,24.779))
  add('garden',rectangle(25.936,8.555,29.006,15.46))
  add('paved',rectangle(62.518,17.916,81.001,24.061),'paving_stones')
}
