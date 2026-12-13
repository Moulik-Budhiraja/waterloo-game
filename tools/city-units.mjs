import {albertShops} from './city-albert.mjs'
import {campusCourt,secondCourt} from './city-university.mjs'
import {lindenCourt} from './city-linden.mjs'
import {local,segments,winding,inRing} from '../src/geo.ts'
import {SAGE_FIVE,lesterId} from '../src/city-lester-plan.ts'
import {BLAIR,ELORA,HOOLAND,HEYTEA,TAHINI,MYUNG,PARCEL,KEN} from '../src/city-square-plan.ts'

// Cut street-level spaces from a podium, keeping its original upper
// perimeter. A projection or narrow bay at the second floor need not
// carry down to the glass. Measurements run left to right facing the row.
// An empty interval between two units remains part of the solid core.
function floor(blocks,shops,tenant,id,h,runs){
  const tower=blocks.find(b=>b.id===id),c=tower?.city
  if(!c||c.stores)return
  const {p,base}=tower
  if(tower.lifted||tower.visit||c.ground||winding(p)>=0)throw Error('Bad podium '+id)
  const core=[],cut=new Map(),leased=[],rows=[]
  const returns=new Map()
  for(const {from,to,inset=0,units,corner} of runs){
    const a=p[from],b=p[to],[[,,w,yaw]]=[...segments([a,b])]
    const [x,z]=local(...a,yaw,w*.5,-inset)
    const at=(u,v=0)=>local(x,z,yaw,u,v)
    const edge=[],gaps=[]
    const vertex=q=>{
      const last=edge.at(-1)
      if(!last||Math.hypot(q[0]-last[0],q[1]-last[1])>.0001)edge.push(q)
    }
    const carry=returns.get(from)||0
    if(inset)vertex(a)
    if(!carry)vertex(at(-w*.5))
    let start=-w*.5+carry
    for(const [suite,left,end,depth,level] of units){
      const right=corner===suite?w*.5:end
      if(left<start-.001||right>w*.5+.001||left>=right||level>=base+h-2.94)
        throw Error('Misplaced storefront '+suite)
      if(left>start+.001){
        gaps.push([start,left])
        if(!carry||edge.length)vertex(at(start))
        vertex(at(left))
      }
      const backL=at(left,-depth)
      let backR=at(right,-depth)
      if(corner===suite){
        // Share the returning facade with the next run. Do not close
        // the lobby contour over this corner shop's side windows.
        const [[,,len,angle]]=[...segments([p[to],p[(to+1)%p.length]])]
        if(depth>=len||inset)throw Error('Bad corner at '+suite)
        backR=local(...p[to],angle,depth,0)
        returns.set(to,depth)
      }
      const outline=[at(left),at(right),backR,backL]
      for(const u of [left+.09,(left+right)*.5,right-.09]){
        for(let d=.09;d<depth;d+=.425)if(!inRing(...at(u,-d),p))throw Error('Shop outside podium '+suite)
      }
      const shop=tenant(blocks,suite,outline,level,+(base+h-level).toFixed(3))
      shop.roof='flat'
      leased.push(suite)
      shops.push({id:suite,p:shop.p,name:shop.shop})
      vertex(backL);vertex(backR)
      start=right
    }
    if(start<w*.5-.001){
      gaps.push([start,w*.5])
      vertex(at(start));vertex(at(w*.5))
    }
    if(!inset&&start<w*.5-.001)edge.pop()
    cut.set(from,edge)
    for(let i=(from+1)%p.length;i!==to;i=(i+1)%p.length){
      if(cut.has(i))throw Error('Overlapping podium runs '+id)
      cut.set(i,[])
    }
    rows.push({from,to,x,z,yaw,w,inset,gaps})
  }
  for(const [i,q] of p.entries())core.push(...(cut.get(i)??[q]))
  if(winding(core)>=0)throw Error('Reversed lobby '+id)
  c.retail=leased
  c.stores={h,rings:[core],rows}
  return c.stores
}

function apron(areas,floor,depth,beds){
  if(!floor||!areas)return
  const [{x,z,yaw,w}]=floor.rows
  const area=(type,left,right,back,front)=>{
    const p=[[left,front],[right,front],[right,back],[left,back]].map(([u,v])=>local(x,z,yaw,u,v))
    areas.push({type,p,...type==='paved'?{surface:'concrete'}:{}})
  }
  area('paved',-w*.5-.85,w*.5+.85,-.36,depth)
  for(const [left,right,back,front] of beds)area('garden',left,right,back,front)
}

export function cityUnits(blocks,shops,tenant,areas){
  campusCourt(blocks,shops,areas)
  secondCourt(blocks,shops,areas)
  lindenCourt(blocks,shops,tenant)
  albertShops(blocks,shops,tenant,areas,floor,apron)
  cityLester(blocks,shops,tenant,areas)
  // The 2018 returns at Blair put the two copper-coloured bands 4.52
  // and 8.61 m above grade. Both buildings have a recessed glass line
  // under the four equal column bays on the operator's frontage photos.
  const blair=floor(blocks,shops,tenant,BLAIR,4.318,[
    {from:2,to:11,inset:1.02,units:[
      [MYUNG,-17.918,-7.639,15.472,8.633],
      [PARCEL,-7.639,-1.243,11.238,8.576],
      [KEN,1.964,17.969,16.113,8.762]
    ]}
  ])
  apron(areas,blair,8.638,[[-18.72,-6.541,4.137,6.677],[8.895,18.74,4.11,6.71]])
  // Unit E's 1,528 sq ft (listing X14104638) includes the rear kitchen.
  const elora=floor(blocks,shops,tenant,ELORA,4.358,[
    {from:23,to:4,inset:1.103,units:[
      [HOOLAND,-6.992,.416,19.166,9.018],
      [HEYTEA,.416,8.477,14.937,9.069],
      [TAHINI,8.477,17.961,14.763,9.284]
    ]}
  ])
  apron(areas,elora,8.822,[[-19.31,-7.066,4.179,6.901],[-4.129,4.813,4.178,6.914],[7.956,18.573,4.194,6.892]])
}

// The north storefronts along Hickory share a nearly level sidewalk.
// Lester climbs 2.1 m from the cafe to the spa. Use the plaza heights
// from the 2018 laser returns, retaining the single balcony slab above.
// Units 111/115/103 have published areas of 810/1550/1200 sq ft.
function cityLester(blocks,shops,tenant,areas){
  const row=(width,units)=>units.map(([n,l,r,...rest])=>[lesterId(n),l-width*.5,r-width*.5,...rest])
  const north={from:12,to:13,corner:lesterId(111),units:row(40.039,[
    [116,.124,4.789,14.831,12.771],
    [115,4.789,12.307,19.152,12.759],
    [114,12.307,19.169,16.394,12.734],
    [113,19.169,26.361,13.376,12.726],
    [112,26.361,32.831,9.814,12.727],
    [111,32.831,40.039,10.438,12.715]
  ])}
  const west={from:13,to:0,units:row(77.973,[
    [109,10.661,17.949,12.858,12.839],
    [108,23.797,28.973,15.148,13.756],
    [106,31.069,38.516,15.582,13.935],
    [105,38.516,45.727,16.253,14.049],
    [104,45.727,53.056,15.832,14.302],
    [103,53.056,60.358,15.266,14.456],
    [102,60.358,67.673,15.684,14.58],
    [101,67.673,77.742,13.879,14.773]
  ])}
  const level=floor(blocks,shops,tenant,SAGE_FIVE,3.655,[north,west])
  if(!level)return
  apron(areas,level,4.718,[])
  apron(areas,{rows:level.rows.slice(1)},7.394,[
    [-37.18,-31.686,3.898,5.58],[-29.681,-25.566,3.898,5.595],
    [-15.206,-12.283,3.266,5.577],[-10.126,-4.521,3.255,5.577],
    [3.041,11.591,3.232,5.577],[16.316,24.014,3.255,5.577],
    [32.797,37.882,3.258,5.572]
  ])
}
