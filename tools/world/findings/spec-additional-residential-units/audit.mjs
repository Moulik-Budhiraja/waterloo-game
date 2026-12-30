// Node 24, from source. --live compares the public inventories without downloading identities of occupants.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {inRing,insideWorld,local} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'

const rows=[...readBuildings('.',true).rows()]
const counts=(arr,key)=>Object.fromEntries(Object.entries(Object.groupBy(arr,key)).map(([k,v])=>[k,v.length]))
const hits=([x,z])=>data.blocks.filter(b=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h)))
const byID=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
console.log(data.date,data.blocks.length,counts(rows,r=>r.city),counts(rows,r=>r.attributes.type))
console.log('Consumers',load().filter(i=>i.deps.includes('additional-residential-units')).map(i=>i.id))
for(const id of [1176821723,232878146,243697067,193324878,1442890209]){
  const l=plan.layouts.find(l=>l.b.id===id), a=byID.get(id)
  const doors=l.edges.flatMap(e=>homeEntries(l.b,e).map(d=>{
    const [x,z]=local(e.x,e.z,e.yaw,d.x,0)
    return {x,z,width:d.w,garage:d.garage,height:phys.height(x,z),blocked:phys.blocked(x,phys.height(x,z)+.2,z)}
  }))
  console.log(JSON.stringify({id,type:a.type,count:a.unitCount,basis:a.basis.unitCount.confidence,levels:l.b.levels,
    wall:l.b.city.wall.toString(16),roof:l.b.city.roof.toString(16),base:l.b.base,doors,portals:l.doors.length,
    corners:l.b.p.map(([x,z])=>[x,z,phys.height(x,z)])}))
}
if(process.argv.includes('--live')) compare()

function compare(){
  const city='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
  const w='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/'
  const urls={k:city+'Building_Permits/FeatureServer/0',b:city+'Building_Outlines/FeatureServer/0',w:w+'City_of_Waterloo_Building_Permits/FeatureServer/0',a:w+'Addresses/FeatureServer/0',r:'https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'}
  function get(url){
   const res=JSON.parse(execFileSync('curl',['-fsSL','--retry','2','--max-time','40',url],{maxBuffer:2e7}))
   if(res.error||res.exceededTransferLimit)throw Error(JSON.stringify(res.error??'truncated'))
   return res
  }
  function query(key,where,outFields,extra={}){
   return get(urls[key]+'/query?'+new URLSearchParams({f:'json',where,outFields,returnGeometry:false,...extra})).features
  }
  urls.ka=city+'Addresses/FeatureServer/0'
  for(const k of ['k','ka','b','w','a'])console.log(k,new Date(get(urls[k]+'?f=json').editingInfo.dataLastEditDate))
  const conditions=['COACH HOUSE','SECONDARY%UNIT','BASEMENT%ACCESSORY APARTMENT','ADDITIONAL RESIDENTIAL UNIT']
  const where='ISSUE_YEAR >= 2015 AND ('+conditions.map(s=>"UPPER(DESCRIPTN) LIKE '%"+s+"%'").join(' OR ')+')'
  const permits=query('w',where,'PERMIT_NUM,ADDRESS,STATUS,ISSUEDATE,DESCRIPTN,LONGITUDE,LATITUDE').map(f=>f.attributes)
  const within=permits.filter(p=>insideWorld(...point(p.LONGITUDE,p.LATITUDE)))
  const ids=new Set()
  console.log('Waterloo search',permits.length,'in boundary',within.length)
  for(const p of within){
    const pt=point(p.LONGITUDE,p.LATITUDE), links=hits(pt)
    links.forEach(l=>ids.add(l.id))
    console.log(p.PERMIT_NUM,p.ADDRESS,p.STATUS,new Date(p.ISSUEDATE).toISOString().slice(0,10),pt,links.map(l=>[l.id,byID.get(l.id)?.unitCount]),p.DESCRIPTN.slice(0,145))
  }
  console.log('permit rows with hits',within.filter(p=>hits(point(p.LONGITUDE,p.LATITUDE)).length).length,'distinct blocks',ids.size)
  for(const addr of ['67 KAREN WALK','32 MCDOUGALL RD','11 ROSLIN AVE S','143 ALBERT ST','145 ALBERT ST']){
    const addresses=query('a',"CIVIC_ADDR LIKE '"+addr+"%'",'CIVIC_ADDR,LONGITUDE,LATITUDE')
    console.log(addr,addresses.length)
    for(const {attributes:a} of addresses){
      const pt=point(a.LONGITUDE,a.LATITUDE)
      const roofs=query('r','1=1','OBJECTID,STATUS,UPDATE_DATE',{geometry:[a.LONGITUDE,a.LATITUDE].join(','),geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects'})
      console.log(a.CIVIC_ADDR,pt,insideWorld(...pt),hits(pt).map(b=>b.id),roofs.map(f=>f.attributes))
    }
  }
  const fields='BUILDINGID,SUBCATEGORY,MAIN_PROPERTYUNITID,UNITS,STORIES'
  const active=query('b',"STATUS='ACTIVE' AND SUBCATEGORY='ADU'",fields,{returnGeometry:true,outSR:4326})
  const rings=active.map(f=>f.geometry.rings.flat().map(p=>point(...p)))
  const nearest=Math.min(...rings.map(r=>Math.hypot(...[-21.24,30.51].map((c,j)=>
    Math.max(0,Math.min(...r.map(p=>p[j]))-c,c-Math.max(...r.map(p=>p[j])))))))
  console.log('nearest ADU bounding box radius',nearest)
  console.log('Kitchener ADU',active.length,counts(active,f=>f.attributes.UNITS+'/'+f.attributes.STORIES),
    'in boundary vertices',rings.flat().filter(p=>insideWorld(...p)).length,'east minimum',Math.min(...rings.flat().map(p=>p[0])))
  const keys=active.map(f=>f.attributes.MAIN_PROPERTYUNITID).filter(Boolean)
  const parcels=query('ka','PROPERTY_UNIT_ID IN ('+keys.join(',')+')','PARCELID,PROPERTY_UNIT_ID')
  console.log('Address joins',keys.length,parcels.length,new Set(parcels.map(f=>f.attributes.PARCELID)).size)
  const facts=query('k',"PERMITNO IN ('25105546','25105850','25122685','25119666')",'PERMITNO,PARCELID,PERMIT_STATUS,FOLDERNAME,PERMIT_DESCRIPTION,UNITS_CREATED,FINAL_DATE,OCCUPANCY_PERMITTED_DT')
  for(const {attributes:p} of facts){
    console.log(p.PERMITNO,p.PARCELID,p.FOLDERNAME,p.PERMIT_STATUS,p.UNITS_CREATED,p.PERMIT_DESCRIPTION,[p.FINAL_DATE,p.OCCUPANCY_PERMITTED_DT].map(x=>x&&new Date(x).toISOString().slice(0,10)))
  }
  for(const parcel of new Set(facts.map(f=>f.attributes.PARCELID))){
    const links=query('ka','PARCELID='+parcel,'PROPERTY_UNIT_ID').map(f=>f.attributes.PROPERTY_UNIT_ID)
    const parts=query('b',"STATUS='ACTIVE' AND MAIN_PROPERTYUNITID IN ("+links.join(',')+')',fields,{returnGeometry:true,outSR:4326})
    for(const f of parts){
      const pts=f.geometry.rings.flat().map(p=>point(...p))
      console.log(parcel,Object.values(f.attributes),[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))]))
    }
  }
}
