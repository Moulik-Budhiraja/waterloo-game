// Run from source with Node 24. --live queries public building records only.
import {readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {specs} from '../../../../src/things/home-utilities-and-hvac/equipment.ts'
import {execFileSync} from 'node:child_process'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {plan,data,phys} from '../../../../tests/world.mjs'
import {inRing,insideWorld,local} from '../../../../src/geo.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import {cohort,draw} from '../../../../src/things/home-utilities-and-hvac/planning.ts'

const rows=[...readBuildings('.',true).rows()]
const byID=new Map(rows.map(r=>[r.attributes.legacy,r]))
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
console.log('map',data.date,data.blocks.length,'consumers',load().filter(i=>i.deps.includes('basements-generator')).map(i=>i.id))
for(const [city,all] of Object.entries(Object.groupBy(rows,r=>r.city))){
  const screen=all.filter(({attributes:a})=>a.condition==='standing'&&a.unitCount>0&&['detached','semi','row'].includes(a.type))
  const proposals=cohort(screen)
  console.log(city,all.length,count(all,r=>r.attributes.type),screen.length,count(screen,r=>r.attributes.type),
    'test draw per host',count(screen,r=>draw(r.id+'/basement/finish')<35?'raw':'rec'),
    'heat per unit',count(proposals.flatMap(p=>p.proposals),p=>p.system),
    'selected',proposals.flatMap(p=>p.slots).filter(s=>s.selected).length)
}
for(const id of [243696944,837001102,222365327,232878146,1176821723]){
  const l=plan.layouts.find(l=>l.b.id===id), a=byID.get(id).attributes
  const doors=l.edges.flatMap(e=>homeEntries(l.b,e).map(d=>{
    const [x,z]=local(e.x,e.z,e.yaw,d.x,0),y=phys.height(x,z)
    return {x,z,w:d.w,garage:d.garage,y,blocked:phys.blocked(x,y+.2,z)}
  }))
  const corners=l.b.p.map(([x,z])=>[x,z,phys.height(x,z)])
  const heights=corners.map(p=>p[2])
  const area=Math.abs(corners.reduce((sum,[x,z],i)=>{
    const [u,v]=corners[(i+1)%corners.length]
    return sum+x*v-u*z
  },0))/2
  console.log(JSON.stringify({id,type:a.type,units:a.unitCount,levels:l.b.levels,area,holes:l.b.holes?.length??0,
    min:Math.min(...heights),max:Math.max(...heights),doors,portals:l.doors.length,corners}))
}
for(const kind of ['furnace','electric-tank','gas-tank','duct']){
  const bytes=readFileSync('public/assets/things/home-utilities-and-hvac/'+kind+'/clean-l0.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const box=new Box3().setFromObject(scene,true)
  const size=box.getSize(new Vector3()).toArray().map(x=>Math.round(x*10000)/10)
  console.log(kind,'L0 visible mm',size,'reserved mm',specs[kind].slice(0,3))
}
const arrangements=new Set()
for(const era of [1935,1975,1990,2015])for(const guest of [0,1])for(const deep of [0,1])
  for(const mirror of [0,1])for(const screen of [0,1])for(const gym of [0,1])
    for(const bar of ['none','wet','dry'])arrangements.add([era,guest,deep,mirror,screen,gym,bar].join('/'))
console.log('arrangement requests before fit',arrangements.size)
if(process.argv.includes('--live')) compare()

function compare(){
 const w='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0'
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Permits/FeatureServer/0'
 function get(url){
  const r=JSON.parse(execFileSync('curl',['-fsSL','--retry','2','--max-time','40',url],{maxBuffer:2e7}))
  if(r.error||r.exceededTransferLimit)throw Error(JSON.stringify(r.error??'truncated'))
  return r
 }
 const b=k.replace('Building_Permits','Building_Outlines'),a=k.replace('Building_Permits','Addresses')
 const query=(url,where,outFields,extra={})=>get(url+'/query?'+new URLSearchParams({f:'json',where,outFields,returnGeometry:false,...extra})).features
 for(const url of [w,k,a,b])console.log(url,new Date(get(url+'?f=json').editingInfo.dataLastEditDate))
 const ww=query(w,"ISSUE_YEAR >= 2024 AND ISSUE_YEAR <= 2026 AND UPPER(DESCRIPTN) LIKE '%BASEMENT%' AND STATUS='Complete'",'PERMIT_NUM,STATUS,ISSUEDATE,DESCRIPTN,LONGITUDE,LATITUDE')
 const pins=ww.map(({attributes:p})=>({p,xy:point(p.LONGITUDE,p.LATITUDE)})).filter(r=>insideWorld(...r.xy))
 const mapped=pins.map(({p,xy})=>({p,xy,ids:data.blocks.filter(b=>inRing(...xy,b.p)&&!b.holes?.some(h=>inRing(...xy,h))).map(b=>b.id)}))
 console.log('Waterloo',ww.length,pins.length,count(mapped,r=>r.ids.length))
 for(const {p,xy,ids} of mapped)console.log(p.PERMIT_NUM,new Date(p.ISSUEDATE).toISOString().slice(0,10),xy,ids,p.DESCRIPTN)
 const kk=query(k,"UPPER(PERMIT_DESCRIPTION) LIKE '%BASEMENT%' AND UNITS_CREATED=0 AND FINAL_DATE >= DATE '2026-01-01' AND FINAL_DATE < DATE '2027-01-01'",'PERMITNO,PARCELID,PERMIT_STATUS,PERMIT_DESCRIPTION,UNITS_CREATED,FINAL_DATE')
 console.log('Kitchener',kk.length)
 for(const {attributes:p} of kk.filter(({attributes:p})=>['26112267','26117408'].includes(String(p.PERMITNO)))){
   console.log(p.PERMITNO,p.PARCELID,new Date(p.FINAL_DATE),p.PERMIT_STATUS,p.PERMIT_DESCRIPTION)
   const links=query(a,'PARCELID='+p.PARCELID,'PROPERTY_UNIT_ID').map(r=>r.attributes.PROPERTY_UNIT_ID)
   if(!links.length)continue
   for(const f of query(b,"STATUS='ACTIVE' AND MAIN_PROPERTYUNITID IN ("+links.join(',')+")",'BUILDINGID,SUBCATEGORY,UNITS,STORIES',{returnGeometry:true,outSR:4326})){
     const pts=f.geometry.rings.flat().map(p=>point(...p))
     console.log(f.attributes,[0,1].map(j=>[Math.min(...pts.map(p=>p[j])),Math.max(...pts.map(p=>p[j]))]),pts.some(p=>insideWorld(...p)))
   }
 }
}
