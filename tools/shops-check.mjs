// Sample the actual doorway and sign meshes in the photographed front plane.
// Pixel anchors are local to each image, with left/right at wall or frame
// centrelines. Ratios survive image resizing. Allow for the perspective of
// the recessed glass relative to the nearer columns of the covered walk.
import {northFacade} from '../src/storefront.ts'
import {onRow} from '../src/plaza.ts'
import {surveyedFront} from '../src/shops-front.ts'
import {currentTenant} from '../src/shops-plan.ts'
import {Batch} from '../src/mesh.ts'
import {boxRing,distSq,inRing,segments} from '../src/geo.ts'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'

const references=[
  // Upper-left winter panel, looking north at 170 University W, units 22/23.
  {url:'https://img02.restaurantguru.com/c45e-Lazeez-Shawarma-Waterloo-exterior.jpg',
    id:39606058,x:[109,449],door:[340,365],bay:[275,449],
    panels:[['Lazeez door',164,189],['Lazeez',86,233],['FALAFEL  ·  WRAPS  ·  SALADS',253,447]]},
  // The two other views of the sealed leaf come from opposite sides.
  {url:'https://s7.localdatacdn.com/on/waterloo/5989497/original/quTMAyiHsn.jpg',
    id:39606058,x:[0,757],inside:true,panels:[['NOW OPEN',362,510]],half:true},
  {url:'https://s5.localdatacdn.com/on/waterloo/5248211/original/dp6zaRXZmf.jpg',
    id:39606047,x:[134,407],door:[228,271]},
  {url:'https://cdn7.localdatacdn.com/on/waterloo/8934260/original/nESNzgkjKO.jpg',
    id:39606042,x:[166,468],door:[171,215],panels:[['Slap Burgers',181,449]]},
  {url:'https://img05.restaurantguru.com/r276-Yunshang-Rice-Noodle-Waterloo-exterior.jpg',
    id:39606043,x:[24,622],bay:[24,315],door:[122,169],
    panels:[['Yunshang Rice Noodle',58,320],['Yang’s Braised Chicken Rice',320,527]]},
  {url:'https://img05.restaurantguru.com/r276-Yunshang-Rice-Noodle-Waterloo-exterior.jpg',
    id:39606043,index:1,x:[338,622],door:[431,477]}
]
function panelPositions(l){
  const names=[]
  for(const door of l.doors){
    const m=new Batch(),windows=new Batch(),e=l.edges[door.edge]
    const u=(e.x-l.origin[0])*Math.cos(l.yaw)-(e.z-l.origin[1])*Math.sin(l.yaw)
    const signs={sign(m,title,x,y,z,w,h){
      const [a,b,c]=m.world(x,y,z)
      names.push({title,x:a+u,y:b,z:c,w,h})
    }}
    if(onRow(l.b.id))northFacade(m,windows,l,e,signs)
    else surveyedFront(m,windows,l,e,signs,currentTenant(l.b))
  }
  return names
}
export function frontageErrors(where){
  const samples=[]
  for(const row of references){
    const l=where(row.id)
    const d=l.doors[row.index||0],e=l.edges[d.edge]
    const add=(feature,value,target,tolerance)=>samples.push({
      shop:l.b.shop,source:row.url,feature,value,target,tolerance,error:Math.abs(value-target)
    })
    if(row.door){
      const [left,right]=row.bay||row.x,[u,v]=row.door
      const split=l.b.id===39606058
      const size=e.length/(split?2:1)
      add('entrance position',d.t/size-(split?1:0),((u+v)/2-left)/(right-left),.043)
      add('entrance width',d.w/size,(v-u)/(right-left),.049)
    }
    if(!row.panels)continue
    const names=panelPositions(l)
    for(const [title,u,v] of row.panels){
      const sign=names.find(p=>p.title===title)
      if(!sign)throw Error('Missing photographed sign '+title+' at '+l.b.shop)
      const [left,right]=row.x
      const extent=l.size[0]/(row.half?2:1)
      const x=row.inside?-sign.x:sign.x+extent/2
      add(title+' centre',x/extent,((u+v)/2-left)/(right-left),.063)
      add(title+' span',sign.w/extent,(v-u)/(right-left),.078)
    }
  }
  return samples
}

// A floor may be walkable even if a bank of shelves has been built through
// the party wall. Check solids in the same frame as the tenant polygon.
export function surveyRoom(l,plan,tolerance=.145){
  const signs=[],solids=[],outside=[]
  const gfx={poster:{sign(m,title,x,y,z,w,h){
    const [u,v,s]=m.world(x,y,z)
    signs.push({title,x:u,y:v,z:s,w,h})
  }}}
  const r=new Room(l,plan,gfx),placed=r.m.onSolid
  const edges=[...segments(r.outer,true)]
  const excess=([x,z])=>{
    if(inRing(x,z,r.outer))return 0
    return Math.sqrt(Math.min(...edges.map(([a,b])=>distSq(x,z,a,b))))
  }
  r.m.onSolid=(mid,w,h,d,a)=>{
    placed?.(mid,w,h,d,a)
    const [x,y,z]=mid
    const box={x,y,z,w,h,d,a}
    solids.push(box)
    const offset=Math.max(...boxRing(x,z,w,d,a).map(excess))
    if(offset>tolerance)outside.push({...box,offset})
  }
  buildInterior(r)
  return {r,solids,outside,signs}
}
if(import.meta.main){
  const {where,plan,venues}=await import('../tests/world.mjs')
  const samples=frontageErrors(where)
  const failed=samples.filter(s=>s.error>s.tolerance)
  console.log(samples.length,'photo landmarks, mean absolute displacement',
    (100*samples.reduce((s,v)=>s+v.error,0)/samples.length).toFixed(2)+'% of bay')
  for(const item of failed)console.log(item)
  let intrusions=0
  for(const l of venues.filter(l=>l.b.shop)){
    const {outside}=surveyRoom(l,plan)
    if(!outside.length)continue
    console.log(l.b.shop,outside.length,'solids project outside, furthest',
      Math.max(...outside.map(q=>q.offset)).toFixed(3),'m')
    intrusions+=outside.length
  }
  if(failed.length||intrusions)process.exitCode=1
}
