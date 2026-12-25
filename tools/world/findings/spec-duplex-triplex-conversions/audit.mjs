// From source run with Node 24. Use --live for the dated public comparisons.
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
import {point,east,south} from '../../../elevation.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local} from '../../../../src/geo.ts'

const rows = [...readBuildings('.',true).rows()]
const group = (items,key)=>Object.fromEntries(Object.entries(Object.groupBy(items,key)).map(([k,v])=>[k,v.length]))
const small = rows.filter(({attributes:a})=>[2,3,4].includes(a.unitCount))
const leads = small.filter(({attributes:a})=>a.type==='apartment'&&a.cityStyle==='home')
const target = plan.layouts.find(l=>l.b.id===204014205)
const thresholds = target.edges.flatMap(e=>homeEntries(target.b,e).map(d=>[d.w,...local(e.x,e.z,e.yaw,d.x,0)]))
console.log({
  date:data.date,blocks:data.blocks.length,rows:rows.length,municipalities:group(rows,r=>r.city),
  explicit:rows.filter(({attributes:a})=>[a.type,a.subtype].some(t=>/duplex|triplex|fourplex|conversion/i.test(t))).length,
  small:group(small,r=>r.attributes.type+' '+r.attributes.unitCount),
  leads:leads.map(({attributes:a})=>[a.legacy,a.unitCount,a.basis.unitCount.confidence]),
  start:phys.height(564.2,-443.33),wallBlocked:phys.blocked(thresholds[0][1],phys.height(564.2,-443.33)+.2,thresholds[0][2]),
  thresholds,portals:target.doors.length,levels:target.b.levels,
  consumers:load().filter(i=>i.deps.includes('duplex-triplex-conversions')).map(i=>i.id)
})

if(process.argv.includes('--live')){
  const read=url=>execFileSync('curl',['-fsSL','--max-time','40',url],{encoding:'utf8'})
  for(const id of ['3530013','3530016']){
    const csv=read('https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A0005'+id+'.1..1?format=csv')
    console.log(id,csv.trim().split(/\r?\n/).map(l=>l.split(',')).filter(r=>[41,45].includes(+r[5])).map(r=>[r[5],r[7],r[12]]))
  }
  const city='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
  const address='https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/5'
  function features(layer,args){
    const response=JSON.parse(read(layer+'/query?'+new URLSearchParams({where:'1=1',returnGeometry:false,f:'json',...args})))
    if(response.error||response.exceededTransferLimit)throw Error(JSON.stringify(response.error??'Truncated'))
    return response.features
  }
  function query(layer,args){
    return features(layer,args).map(f=>f.attributes)
  }
  const outStatistics=JSON.stringify([{statisticType:'count',onStatisticField:'OBJECTID',outStatisticFieldName:'n'}])
  const outlines=city+'Building_Outlines/FeatureServer/0', permits=city+'Building_Permits/FeatureServer/0'
  for(const layer of [outlines,permits])console.log(layer,new Date(JSON.parse(read(layer+'?f=json')).editingInfo.dataLastEditDate))
  const counts=query(outlines,{where:"STATUS='ACTIVE' AND UNITS IN (2,3,4)",groupByFieldsForStatistics:'SUBCATEGORY,UNITS',outStatistics})
  console.log(counts,counts.reduce((n,r)=>n+r.n,0))
  const where="ISSUE_YEAR >= 2024 AND UPPER(PERMIT_DESCRIPTION) LIKE '%TRIPLEX%'"
  console.log(query(permits,{where,groupByFieldsForStatistics:'PERMIT_STATUS',outStatistics}))
  console.log(query(permits,{where:"PERMITNO IN ('24124460','26112401','12183655','24128329','25104078','24130109')",outFields:'PERMITNO,PERMIT_DESCRIPTION,WORK_TYPE,TOTAL_UNITS,UNITS_CREATED,OCCUPANCY_PERMITTED_DT'}))
  // Spatial candidates only. A permit point can land on the wrong building.
  for(const permit of features(permits,{where:"PERMITNO IN ('12183655','24124460','24128329','26112401')",
    outFields:'PERMITNO,FOLDERNAME,PARCELID',returnGeometry:true,outSR:26917})){
    const hits=features(outlines,{geometry:JSON.stringify(permit.geometry),geometryType:'esriGeometryPoint',
      spatialRel:'esriSpatialRelIntersects',inSR:26917,outFields:'BUILDINGID,SUBCATEGORY,STATUS,STORIES,UNITS,YEAR_BUILT,UPDATE_DATE',
      returnGeometry:true,outSR:4326})
    console.log(permit.attributes,hits.length)
    for(const hit of hits){
      const pts=hit.geometry.rings.flat().map(p=>point(...p))
      const bounds=[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))])
      console.log(hit.attributes,bounds)
    }
  }
  const roofs='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
  for(const {anchor:[x,z],attributes:a} of leads){
    const geometry=[x/east-80.542,43.47-z/south].join(',')
    const hits=query(roofs,{geometry,geometryType:'esriGeometryPoint',inSR:4326,spatialRel:'esriSpatialRelIntersects',
      outFields:'OBJECTID,GLOBALID,STATUS,BLDG_NAME,BUILDING_TYPE,BUILDING_USE,FIRE_STOREYS,UPDATE_DATE'})
    console.log(a.legacy,hits.map(r=>({...r,edited:r.UPDATE_DATE&&new Date(r.UPDATE_DATE).toISOString()})))
  }
  console.log(query(address,{geometry:'-80.53534,43.47379,-80.53503,43.47406',geometryType:'esriGeometryEnvelope',inSR:4326,spatialRel:'esriSpatialRelIntersects',outFields:'CIVIC_ADDR,MULTIUNIT,UPDATE_DATE'}))
}
