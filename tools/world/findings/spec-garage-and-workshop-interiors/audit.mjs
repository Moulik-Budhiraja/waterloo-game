// Node 24 from source. A facade proposal is never a room. Pass --live to refresh municipal controls.
import {existsSync} from 'node:fs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,ground,phys} from '../../../../tests/world.mjs'
import {insideWorld,local,inRing} from '../../../../src/geo.ts'
import {homeEntries,homes} from '../../../../src/city-homes.ts'
import {cohort} from '../../../../src/things/home-utilities-and-hvac/planning.ts'
import {graph,initial} from '../../../../src/things/home-utilities-and-hvac/index.ts'

const rows=[...readBuildings('.',true).rows()]
const byId=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
const counts=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const sites=plan.layouts.filter(l=>homes.has(l.b.city?.style)).map(({b,edges,origin})=>{
  const entries=edges.flatMap(e=>homeEntries(b,e).map(d=>({e,d})))
  const cuts=entries.filter(({d})=>d.garage).map(({e,d})=>{
    const [x,z]=local(e.x,e.z,e.yaw,d.x,0),y=ground.at(x,z)
    const path=data.streets.some(s=>s.type==='approach'&&Math.hypot(s.p[0][0]-x,s.p[0][1]-z)<.01)
    return {id:b.id,x,z,w:d.w,path,blocked:phys.blocked(x,y+.28,z,.24),body:phys.blocked(x,y+.14,z,.30,1.74)}
  })
  return {id:b.id,group:b.lifted?'lifted':insideWorld(...origin)?'inside':'outside',cuts,
    type:byId.get(b.id)?.type,front:entries.length>cuts.length}
})
const active=sites.filter(s=>s.cuts.length)
console.log(data.date,sites.length,'layouts',active.length,'proposing')
for(const field of ['group','type']){
  const groups=Object.groupBy(field==='group'?active:active.filter(s=>s.group==='inside'),s=>s[field])
  for(const [key,list] of Object.entries(groups)){
    const cuts=list.flatMap(s=>s.cuts)
    console.log(key,JSON.stringify({sites:list.length,both:list.filter(s=>s.front).length,cuts:cuts.length,
      blocked:cuts.filter(c=>c.blocked).length,body:cuts.filter(c=>c.body).length,
      approach:cuts.filter(c=>c.path).length,under172:cuts.filter(c=>c.w<1.72).map(c=>c.id),
      under210:cuts.filter(c=>c.w<2.1).length}))
  }
}
for(const city of ['Waterloo','Kitchener']){
  const group=rows.filter(r=>r.city===city),plans=cohort(group)
  const hosts=group.filter(r=>r.attributes.unitCount>0&&r.attributes.condition==='standing')
  console.log(city,group.length,'garage/shed',group.filter(r=>r.attributes.type==='garage').length,
    group.filter(r=>r.attributes.type==='shed').length,'standing positive units by roof (hosts)',counts(hosts,r=>r.attributes.roof),
    'utilities, no candidate mounts',plans.length,plans.flatMap(p=>p.slots).filter(s=>s.selected).length)
}
const cuts=active.filter(s=>s.group==='inside').flatMap(s=>s.cuts)
console.log('narrow',cuts.filter(c=>c.w<1.72))
console.log('consumers',load().filter(i=>i.deps.includes('garage-and-workshop-interiors')).map(i=>i.id))
console.log('absent', ['room-furnishing-generator','detached-garages','tools-and-yard-equipment','garden-sheds-and-outbuildings',
  'interior-layout-generator','storage-and-shelving-home'].filter(id=>!existsSync('src/things/'+id+'/thing.ts')))
// Boundary check on the real isolated utility graph. No assertion about private electrical service.
for(const w of [1650,1651]){
  const g=graph(initial('test',{account:true,block:true,electric:true}))
  if(!g.commitLoad(g.previewLoad('other','outlets',w)))throw Error('test load failed')
  const ticket=g.previewLoad('chest','outlets',150)
  const off=g.connect('chest','outlets',()=>{})
  console.log('W',w,'plus 150',g.commitLoad(ticket))
  off()
}
if(process.argv.includes('--live')){
  async function query(url,params){
    const response=await fetch(url+'?'+new URLSearchParams({f:'json',...params}),{signal:AbortSignal.timeout(30000)})
    const d=await response.json()
    if(!response.ok||d.error||d.exceededTransferLimit)throw Error('Incomplete municipal response '+url)
    return d
  }
  for(const [url,where] of [
    ['https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Addresses/FeatureServer/0',"CIVIC_ADDR IN ('157 ALBERT ST','264 SHAKESPEARE DR')"],
    ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Addresses/FeatureServer/0',"STATUS='ACTIVE' AND STREET='COURTLAND AVE E' AND CIVIC_NO=202"]
  ]){
    const w=url.includes('arcgis.com/Zpe'),fields=w?'CIVIC_ADDR':'PROPERTY_UNIT_ID'
    console.log(url,new Date((await query(url)).editingInfo.dataLastEditDate))
    const pins=await query(url+'/query',{where,outFields:fields,outSR:26917})
    for(const {attributes,geometry:{x,y}} of pins.features){
      const p=project([x,y],'EPSG:26917').map(n=>n/100)
      console.log(attributes,p,insideWorld(...p),data.blocks.filter(b=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h)))
        .map(b=>[b.id,b.city?.form,byId.get(b.id)?.roof]))
      if(!w){
        const outlines=url.replace('Addresses','Building_Outlines')
        const result=await query(outlines+'/query',{where:'MAIN_PROPERTYUNITID='+Number(attributes.PROPERTY_UNIT_ID),
          returnGeometry:false,outFields:'BUILDINGID,STATUS,SUBCATEGORY,SOURCE_DATE'})
        console.log(result.features.map(f=>f.attributes))
      }
    }
  }
}
