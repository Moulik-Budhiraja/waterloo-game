// Sample the actual doorway and sign meshes in the photographed front plane.
// Pixel anchors are local to each image, with left/right at wall or frame
// centrelines. Ratios survive image resizing. Allow for the perspective of
// the recessed glass relative to the nearer columns of the covered walk.
import {northFacade} from '../src/storefront.ts'
import {onRow,rowFace} from '../src/plaza.ts'
import {winterPanels,winterSource} from './survey/photos/university-shops.mjs'
import {surveyedFront} from '../src/shops-front.ts'
import {currentTenant} from '../src/shops-plan.ts'
import {Batch} from '../src/mesh.ts'
import {boxRing,distSq,inRing,segments} from '../src/geo.ts'
import {Room} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'

const references=[
  {url:winterSource,id:39606058,project:winterPanels},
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
    id:39606043,index:1,x:[338,622],door:[431,477]},
  // The east units are trapezoidal. Use the front edge rather than the
  // enclosing room width. The red masonry piers crop the clear glass.
  {url:'https://thecord.ca/wp-content/uploads/2024/10/IMG_8845-scaled-1.jpg',
    // The sign sits on the projecting fascia between corner posts, over
    // three metres in front of the glass. Use the edges of that plane
    // in the photo and the matching extents measured on the 2026 ortho.
    id:39606017,edge:true,bay:[32,721],x:[14,757],fascia:[3.076,9.985],
    door:[187,259],panels:[['香满楼',163,679]]},
  {url:'https://thecord.ca/wp-content/uploads/2025/09/IMG_9851-scaled.jpg',
    id:39606013,edge:true,glass:true,x:[134,561],door:[328,422]},
  {url:'https://s8.localdatacdn.com/on/waterloo/5256202/original/BIrgjFemJS.jpg',
    id:39606014,edge:true,glass:true,x:[132,319],door:[256,296]},
  {url:'https://s10.localdatacdn.com/on/waterloo/5553957/original/mqB2sCco5Y.jpg',
    id:39606010,edge:true,glass:true,x:[80,525],door:[176,236]},
  // Westmount: each photographed arcade span below is from column to
  // column. On the long supermarket front the sign covers the fifth bay.
  {url:'https://s5.localdatacdn.com/on/waterloo/6843221/original/CQAehFS3PO.jpg',
    id:7030787399,edge:true,x:[6,612],door:[71,151],panels:[
      ['Westmount PHARMASAVE',42,237],['Westmount Place Pharmacy',286,510],['Canada Post',557,591]]},
  {url:'https://s10.localdatacdn.com/on/waterloo/5248226/original/oMqrlcE5C7.jpeg',
    id:1627741156,span:[2.771,6.155],x:[38,356],panels:[['DQ Grill & Chill',80,311]]},
  {url:'https://cdn7.localdatacdn.com/on/waterloo/7260232/original/IHXZVbBRdG.jpg',
    id:987391965,edge:true,x:[151,347],door:[267,332]},
  {url:'https://www.youtube.com/watch?v=XhDWxK3EM5E&t=7s',
    id:225058918,span:[24.696,6.174],x:[406,563],panels:[['大統華 T&T Supermarket',401,570]]}
]
function panelPositions(l,frame){
  const names=[],glass=[]
  for(const door of l.doors){
    if(frame&&door!==frame)continue
    const m=new Batch(),windows=new Batch(),e=l.edges[door.edge]
    const u=(e.x-l.origin[0])*Math.cos(l.yaw)-(e.z-l.origin[1])*Math.sin(l.yaw)
    const signs={sign(m,title,x,y,z,w,h){
      const [a,b,c]=m.world(x,y,z)
      names.push({title,x:a+(frame?e.length/2:u),y:b,z:c,w,h})
    }}
    if(onRow(l.b.id))northFacade(m,windows,l,e,signs)
    else surveyedFront(m,windows,l,e,signs,currentTenant(l.b))
    for(let i=0;i<windows.positions.length;i+=3){
      if(windows.positions[i+1]<1)glass.push(windows.positions[i]+e.length/2)
    }
  }
  return {names,glass}
}
export function frontageErrors(where){
  const samples=[]
  for(const row of references){
    const l=where(row.id)
    const d=l.doors[row.index||0],e=l.edges[d.edge]
    const add=(feature,value,target,tolerance)=>samples.push({
      shop:l.b.shop,source:row.url,feature,value,target,tolerance,error:Math.abs(value-target)
    })
    const measured=panelPositions(l,row.edge||row.span?d:undefined)
    if(row.project){row.project(onRow(row.id),rowFace,d,measured.names,add);continue}
    if(row.door){
      const [left,right]=row.bay||row.x,[u,v]=row.door
      const offset=row.glass?Math.min(...measured.glass):0
      const size=row.glass?Math.max(...measured.glass)-offset:e.length
      add('entrance position',(d.t-offset)/size,((u+v)/2-left)/(right-left),.043)
      add('entrance width',d.w/size,(v-u)/(right-left),.049)
    }
    if(!row.panels)continue
    const {names}=measured
    for(const [title,u,v] of row.panels){
      const sign=names.find(p=>p.title===title)
      if(!sign)throw Error('Missing photographed sign '+title+' at '+l.b.shop)
      const [left,right]=row.x
      const extent=row.fascia?row.fascia[1]-row.fascia[0]:row.span?.[1]??(row.edge?e.length:l.size[0]/(row.half?2:1))
      const x=row.fascia?sign.x-row.fascia[0]:row.span?sign.x-row.span[0]:row.edge?sign.x:row.inside?-sign.x:sign.x+extent/2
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
