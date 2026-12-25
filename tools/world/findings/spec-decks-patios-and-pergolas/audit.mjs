// From source, run with Node 24. --live requests limited public permit fields.
// Report aggregate matches and controls only. Do not ship descriptions or identities.
import assert from 'node:assert/strict'
import {data,ground,plan,phys} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {inRing,insideWorld,local} from '../../../../src/geo.ts'
import {project} from '../../../things/placement-data/geometry.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'

const rows=[...readBuildings('.',true).rows()]
const byId=new Map(rows.map(r=>[r.attributes.legacy,r]))
const counts=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
console.log('Snapshot',data.date,data.blocks.length,rows.length,counts(rows,r=>r.city+' '+r.attributes.type))
console.log('Consumers',load().filter(i=>i.deps.includes('decks-patios-and-pergolas')).map(i=>i.id))
const id=1180362751,l=plan.layouts.find(l=>l.b.id===id),b=l.b
const openings=l.edges.flatMap(e=>homeEntries(b,e).map(d=>[...local(e.x,e.z,e.yaw,d.x,0),d.w,d.garage]))
console.log(id,b.p,b.base,openings,l.doors.length)
console.log('Nearby access',data.streets.filter(s=>['approach','driveway'].includes(s.type)&&s.p.some(([x,z])=>Math.hypot(x+648.22,z-917.34)<10)).map(s=>[s.type,s.w,...s.p]))
const length=Math.hypot(12.42,8.42),c=12.42/length,s=8.42/length
console.log('Rear',length,Math.atan2(s,c),data.trees.filter(([x,z])=>Math.hypot(x+638.92,z-926.6)<14))
for(const d of [.35,1,4,5,11])for(const u of [-3,0,3]){
  const x=-638.92+c*u+s*d,z=926.6-s*u+c*d,y=phys.height(x,z)
  console.log('Probe',u,d,x,z,y,ground.surface(x,z),phys.blocked(x,y+.2,z),phys.wet(x,z))
}
if(process.argv.includes('--live')){
  const kw='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
  const water='https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/City_of_Waterloo_Building_Permits/FeatureServer/0'
  const kitch=kw+'Building_Permits/FeatureServer/0',outlines=kw+'Building_Outlines/FeatureServer/0'
  const terms=['DECK','PATIO','PERGOLA','GAZEBO','SUNROOM','SUN ROOM']
  async function read(url,params={},paged=false){
    const response=await fetch(url+'?'+new URLSearchParams({f:'json',...params}),{signal:AbortSignal.timeout(45000)})
    assert.ok(response.ok,String(response.status))
    const result=await response.json()
    assert.ok(!result.error,JSON.stringify(result.error))
    if(!paged)assert.ok(!result.exceededTransferLimit)
    return result
  }
  for(const url of [water,kitch,outlines])console.log(url,new Date((await read(url)).editingInfo.dataLastEditDate))
  for(const url of [water,kitch]){
    const isW=url===water,field=isW?'DESCRIPTN':'PERMIT_DESCRIPTION'
    const where=(isW?"STATUS='Complete'":"PERMIT_STATUS='Closed'")+' AND ('+
      terms.map(t=>"UPPER("+field+") LIKE '%"+t+"%'").join(' OR ')+')'
    const total=(await read(url+'/query',{where,returnCountOnly:true})).count
    const records=[]
    while(records.length<total){
      const page=await read(url+'/query',{where,outFields:'OBJECTID,'+field+(isW?',PERMIT_NUM,ISSUEDATE':',PERMITNO,ISSUE_DATE'),
        outSR:26917,resultOffset:records.length,resultRecordCount:1000,orderByFields:'OBJECTID'},true)
      assert.ok(page.features.length)
      records.push(...page.features)
    }
    assert.equal(records.length,total)
    assert.equal(new Set(records.map(f=>f.attributes.OBJECTID)).size,total)
    const descriptions=records.map(f=>f.attributes[field].toUpperCase())
    console.log(url,total,terms.map(term=>descriptions.filter(t=>t.includes(term)).length))
    let within=0,missing=0
    const matches=[]
    for(const {geometry:g,attributes:a} of records){
      if(!g){missing++;continue}
      const p=project([g.x,g.y],'EPSG:26917').map(n=>n/100)
      const inside=insideWorld(...p)
      if(inside)within++
      const hit=inside?data.blocks.filter(b=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))):[]
      if(hit.length===1)matches.push(hit[0].id)
      if(!(isW?[154,1762,2565,2662,4228,15638,17954,19691,33477,33540,33642]:[997,17845,71507,71875,73660]).includes(a.OBJECTID))continue
      console.log(a.OBJECTID,a.PERMIT_NUM??a.PERMITNO,new Date(a.ISSUEDATE??a.ISSUE_DATE),p,inside,hit.map(b=>b.id))
      if(!isW)console.log('Kitchener intersections',(await read(outlines+'/query',{geometry:g.x+','+g.y,
        geometryType:'esriGeometryPoint',inSR:26917,spatialRel:'esriSpatialRelIntersects',
        outFields:'BUILDINGID,STATUS,SUBCATEGORY',returnGeometry:false})).features.map(f=>f.attributes))
    }
    const unique=[...new Set(matches)]
    console.log({missing,within,single:matches.length,unique:unique.length,types:counts(unique,id=>byId.get(id)?.attributes.type)})
  }
}
