// Run from source. Pass an Overpass JSON file and --export to regenerate the compact snapshot.
// © OpenStreetMap contributors, ODbL. https://www.openstreetmap.org/copyright
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
import {plan,phys,ground} from '../../../../tests/world.mjs'
import {landing} from '../../../../src/travel.ts'
import {widths,lengths} from '../../../../src/road-contact.ts'
import {CENTER,edgeRadius,insideWorld,boxRing,inRing,midpoint,winding,distSq} from '../../../../src/geo.ts'
const query='[out:json][timeout:55];area(3602062154)->.w;area(3602062153)->.k;.w out ids;nwr[shop=car](area.w);out count;out meta geom;.k out ids;nwr[shop=car](area.k);out count;out meta geom;'
const read=f=>JSON.parse(readFileSync(f))
if(process.argv[3]==='--export'){
  const data=read(process.argv[2]),rows=[]
  if(data.remark)throw Error(data.remark)
  let city
  for(const e of data.elements){
    if(e.type==='area'){city=e.id===3602062154?'Waterloo':'Kitchener';continue}
    if(e.type==='count')continue
    if(!['way','node'].includes(e.type))throw Error('Review new relation')
    const {name,second_hand,brand,building}=e.tags
    rows.push({city,key:e.type+'/'+e.id,v:e.version,date:e.timestamp,name,second_hand,brand,building,
      p:(e.geometry??[e]).map(g=>point(g.lon,g.lat))})
  }
  console.log(JSON.stringify({...data.osm3s,credit:'© OpenStreetMap contributors, https://www.openstreetmap.org/copyright',
    endpoint:'https://overpass.openstreetmap.fr/api/interpreter',query,rows}).replaceAll('},{','},\n{'))
  process.exit()
}
const {rows,timestamp_osm_base}=read(new URL('survey.json',import.meta.url))
const {blocks,shops,parking,date,streets}=plan.data
const margin=([x,z])=>edgeRadius(x,z)-Math.hypot(x-CENTER[0],z-CENTER[1])
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,g])=>[k,g.length]))
const extraMakes=[69013067,133561296,133561439,2033628882,68282452,68309081,187355088,195519380]
function variant(r){
  const id=Number(r.key.split('/')[1])
  if(id>=11963131945&&id<=11963131948)return 'alias'
  if(r.second_hand==='only'||id===3151527316||id===195519381||id===9163251138)return 'used'
  return r.brand||extraMakes.includes(id)?'showroom':'review'
}
const hits=[]
console.log({date,timestamp_osm_base,blocks:blocks.length,shops:shops.length,parking:parking.length})
for(const [city,a] of Object.entries(Object.groupBy(rows,r=>r.city))){
  console.log(city,a.length,count(a,r=>r.key.split('/')[0]),count(a,r=>r.second_hand??'unknown'),count(a,variant))
  for(const r of a){
    const m=midpoint(r.p)
    const matches=blocks.filter(b=>r.key==='way/'+b.id||inRing(...m,b.p)&&!b.holes?.some(h=>inRing(...m,h)))
    for(const b of matches)hits.push([r.key,b.id,b.city?.style,shops.some(s=>s.id===b.id)])
    if(process.argv.includes('--rows'))console.log(r.key,r.name,variant(r),m,margin(m))
  }
}
console.log({hits,insideMidpoints:rows.filter(r=>insideWorld(...midpoint(r.p))).length,
  vertexInside:rows.filter(r=>r.p.some(p=>insideWorld(...p))).length})
const l=plan.layouts.find(l=>l.b.id===133953484),b=l.b
console.log({area:Math.abs(winding(b.p)),doors:l.edges.filter(e=>e.door).length,vertexMargins:b.p.map(margin)})
for(const id of [69013067,68282539,246967280,1172209739]){
  const p=rows.find(r=>r.key==='way/'+id).p
  console.log(id,'area',Math.abs(winding(p)),'midpoint',midpoint(p))
}
for(const p of [[355,-1208],[357,-1212],[348.63,-1263.19],[359.67,-1217.3]]){
  console.log(p,'margin',margin(p),'landing',landing(phys,...p),'code',ground.surface(...p),
    'sedan corner margins at yaw zero',boxRing(...p,2*widths[0],2*lengths[0],0).map(margin))
}
for(const s of streets.filter(s=>s.type==='service'&&s.p.some(([x,z])=>x===365.22&&z===-1250.99))){
  const gaps=s.p.slice(1).map((p,i)=>Math.sqrt(distSq(...CENTER,s.p[i],p))-1300)
  console.log('drive',s.w,s.p,'minimum radial excess',Math.min(...gaps))
}
const w=rows.find(r=>r.key==='way/68282539')
console.log('Brand nodes inside Fairway host',rows.filter(r=>variant(r)==='alias'&&inRing(...r.p[0],w.p)).map(r=>r.key))
// Closed AABB overlap is necessary for a footprint hit. Zero pairs rules out
// crossing edges and containment even if the survey midpoint is misleading.
function limits(p){
  const x=p.map(v=>v[0]),z=p.map(v=>v[1])
  return [Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]
}
const wayBoxes=rows.filter(r=>r.key.startsWith('way/')).map(r=>limits(r.p))
const blockBoxes=blocks.map(b=>limits(b.p))
console.log('Way/block bounding pairs',wayBoxes.flatMap(([a,b,c,d])=>
  blockBoxes.filter(([x,y,u,v])=>a<=u&&c>=x&&b<=v&&d>=y)).length)
console.log('Minimum way box radius',Math.min(...wayBoxes.map(([a,b,c,d])=>
  Math.hypot(Math.max(a-CENTER[0],CENTER[0]-c,0),Math.max(b-CENTER[1],CENTER[1]-d,0)))))

// Replicate tests/shops.test.mjs's projection check without limiting it to
// the legacy glass material. Keep this independent from gameplay and tests.
if(process.argv.includes('--glass')){
  const {Architecture}=await import('../../../../src/buildings.ts')
  const {MeshLambertMaterial}=await import('three')
  const {venues}=await import('../../../../tests/world.mjs')
  const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
  for(const near of [true,false]){
    let doors=0,missed=0,legacyHits=0,outliers=0,layouts=0
    for(const layout of venues.filter(v=>v.b.shop)){
      const {group}=arch.make(layout,near)
      const panes=group.children.filter(m=>[arch.glazing,arch.displayGlass,arch.shopGlass.material].includes(m.material))
      const all=new Set(),legacy=new Set()
      for(const mesh of panes){
        const p=mesh.geometry.attributes.position
        for(let j=0;j<p.count;j++){
          const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
          const outside=Math.sqrt(Math.min(...layout.edges.map(e=>distSq(x,z,e.a,e.b))))
          if(y<layout.b.base-.1||y>layout.b.base+layout.b.h+.12||outside>4.625)outliers++
          for(const d of layout.doors){
            const e=layout.edges[d.edge]
            if(distSq(x,z,e.a,e.b)<.026){
              all.add(d)
              if(mesh.material===arch.glazing)legacy.add(d)
            }
          }
        }
      }
      if(near||panes.length){
        layouts++
        doors+=layout.doors.length
        missed+=layout.doors.length-all.size
        legacyHits+=legacy.size
      }
      for(const mesh of group.children)mesh.geometry?.dispose()
    }
    console.log({near,layouts,doors,missed,legacyHits,outliers})
  }
}
