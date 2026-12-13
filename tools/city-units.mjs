import {local,segments,winding,inRing} from '../src/geo.ts'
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
  for(const {from,to,inset=0,units} of runs){
    const a=p[from],b=p[to],[[,,w,yaw]]=[...segments([a,b])]
    const [x,z]=local(...a,yaw,w*.5,-inset)
    const at=(u,v=0)=>local(x,z,yaw,u,v)
    const edge=[],gaps=[]
    const vertex=q=>{
      const last=edge.at(-1)
      if(!last||Math.hypot(q[0]-last[0],q[1]-last[1])>.0001)edge.push(q)
    }
    if(inset)vertex(a)
    vertex(at(-w*.5))
    let start=-w*.5
    for(const [suite,left,right,depth,level] of units){
      if(left<start-.001||right>w*.5+.001||left>=right||level>=base+h-2.94)
        throw Error('Misplaced storefront '+suite)
      if(left>start+.001){
        gaps.push([start,left])
        vertex(at(start));vertex(at(left))
      }
      const backL=at(left,-depth),backR=at(right,-depth)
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
