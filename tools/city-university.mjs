import {courtPoint,courtUnits,pizzaNova,lettings,brown,bingsu,campusShop,burger,ye,kabob,gols,mizu,asakusa,ipho,printShop} from '../src/city-court-plan.ts'
import {winding,lerp} from '../src/geo.ts'
import {marketPoint,marketUnits,diner,pub,momoya,market,machi,arcade,chicken} from '../src/city-university-plan.ts'

function lease(blocks,shops,id,vertices,base,eave,edges=[0]){
  const b=blocks.find(b=>b.id===id),t=marketUnits.get(id)
  if(!b)return
  if(!t||winding(vertices)>=0||t.doors.length!==edges.length)throw Error('Unexpected suite shape '+id)
  const point=courtUnits.has(id)?courtPoint:marketPoint
  const p=vertices.map(q=>point(...q))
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

// City outline 31641 is the union of both roof runs. The eaves pass
// over the covered sidewalk. Use the wall returns for doors and physics.
// OSM nodes 11928740227–8 locate both entrances to the noodle bar.
// 12331439577 puts Ye House inside the former Meet Fresh corner.
export function secondCourt(blocks,shops,areas){
  const left=-84.138,west=-71.333,east=-50.107,split=-60.173
  const rear=-34.079,north=-24.587,mid=-17.061,end=-10.475
  const head=-4.717,lower=-.139,inner=1.713,back=6.462,front=19.697
  const corner=-65.839,cafe=-55.492,shop=-45.492,tip=-27.201
  const rect=(a,b,c,d)=>[[a,d],[c,d],[c,b],[a,b]]
  const unit=(id,p,edges=[0],base=10.688,eave=14.221)=>lease(blocks,shops,id,p,base,eave,edges)
  unit(pizzaNova,[[left,front-1.983],[left+1.983,front],[west,front],[west,back],[left,back]],[0],10.632)
  unit(lettings,rect(west,back,corner,front))
  unit(brown,[[corner,front],[cafe,front],[cafe,lower],[split,lower],[corner,back]])
  unit(bingsu,rect(cafe,lower,east,front))
  unit(campusShop,rect(east,inner,shop,front),[2])
  unit(burger,rect(shop,inner,tip,front),[1],10.644)
  unit(ye,rect(left,head,west,back),[3],10.646)
  unit(kabob,[[west,end],[west,head],[west,back],[corner,back],[split,lower],[split,end]])
  unit(gols,rect(west,north,east,mid),[3,1])
  unit(mizu,rect(west,rear,split,north),[3])
  unit(asakusa,rect(split,rear,east,north),[1])
  unit(ipho,rect(west,mid,east,end),[1])
  unit(printShop,rect(split,end,east,lower),[1])
  const apron=p=>areas.push({type:'paved',surface:'concrete',p:p.map(q=>courtPoint(...q))})
  apron([[left+.359,22.891],[-24.463,22.891],[-24.463,-1.402],[-47.831,-1.402],
    [-47.831,-35.966],[-74.316,-35.966],[-74.316,-7.611],[-87.321,-7.611],[-87.321,19.028]])
  // The south walk fills the depth between the canopies and the
  // cycle-lane separator. The west corner fans out to the crossings.
  apron([[-94.812,20.207],[-86.095,18.229],[-83.262,20.761],[-24.225,20.761],[-24.225,29.711],
    [-58.835,29.639],[-58.835,27.851],[-82.441,27.939],[-82.441,29.586],[-88.785,28.778],[-93.768,24.173]])
  apron([[-90.119,7.093],[-84.722,7.093],[-84.722,18.219],[-90.119,16.193]])
  const bed=(a,b,c,d)=>areas.push({type:'garden',p:rect(a,b,c,d).map(q=>courtPoint(...q))})
  bed(-46.364,22.778,-30.761,25.396)
  bed(-82.01,28.071,-59.344,29.47)
}
