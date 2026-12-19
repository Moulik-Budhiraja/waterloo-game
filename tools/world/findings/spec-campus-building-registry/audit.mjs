// From source, use the saved measurements or pass --live for the public indexes.
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
const read=f=>readFileSync(f,'utf8')
const layer='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/BuildingsView/FeatureServer/0'
const parking=layer.replace('BuildingsView','ParkingView')
const plans='https://uwaterloo.ca/facilities/floor-plans'
function measure(){
 const get=u=>execFileSync('curl',['-fsSL','--max-time','30',u],{encoding:'utf8'})
 const meta=JSON.parse(get(layer+'?f=json'))
 const {count}=JSON.parse(get(layer+'/query?where=1%3D1&returnCountOnly=true&f=json'))
 const page=JSON.parse(get(layer+'/query?where=1%3D1&outFields=*&returnGeometry=true&outSR=4326&orderByFields=ObjectId&f=json'))
 assert(!page.exceededTransferLimit)
 assert.equal(page.features.length,count)
 const a=page.features.map(f=>f.attributes)
 assert.equal(new Set(a.map(r=>r.GlobalID)).size,count)
 assert(a.every((r,i)=>!i||a[i-1].ObjectId<r.ObjectId))
 const ids=Object.groupBy(a,r=>r.Identifier)
 const codes=a.map(r=>r.buildingCode).filter(Boolean)
 const pins={}
 for(const {attributes:r,geometry:g} of page.features){
  if(['PHR','IA','IHB','EXP','LHI','BMH','PSE','LIB','DC','MC','REV','WFF','TEN'].includes(r.buildingCode))
   pins[r.ObjectId]=[r.buildingCode,r.buildingId,r.Identifier,r.parentBuildingCode,...point(g.x,g.y)]
 }
 const floors={}
 for(const section of get(plans).split('<h2>').slice(1)){
  const code=section.split(' ')[0]
  if(['PSE','PHR','LIB','MC','DC'].includes(code))
   floors[code]=Array.from(section.matchAll(/<a [^>]*pdf_drawings[^>]*>([^<]+)<\/a>/gi),m=>m[1])
 }
 const footprint={}
 for(const {attributes:r,geometry:{x,y}} of page.features.filter(f=>[8,128,131,191,317].includes(f.attributes.ObjectId))){
  const kit=[128,131,191].includes(r.ObjectId)
  const service=kit?'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0':'https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3'
  const query=new URLSearchParams({where:'1=1',geometry:x+','+y,geometryType:'esriGeometryPoint',spatialRel:'esriSpatialRelIntersects',inSR:4326,returnGeometry:false,outFields:kit?'OBJECTID,BUILDINGID,STORIES,SOURCE_DATE,UPDATE_DATE':'OBJECTID,GLOBALID,BLDG_NAME,FIRE_STOREYS,UPDATE_DATE',f:'json'})
  const res=JSON.parse(get(service+'/query?'+query))
  assert(!res.error&&!res.exceededTransferLimit)
  footprint[r.buildingCode]=res.features.map(({attributes:a})=>Object.fromEntries(Object.entries(a).map(([k,v])=>[k,k.endsWith('_DATE')&&typeof v==='number'?new Date(v):v])))
 }
 const lots=JSON.parse(get(parking+'/query?where=1%3D1&outFields=*&returnGeometry=false&f=json'))
 assert(!lots.exceededTransferLimit)
 const total=JSON.parse(get(parking+'/query?where=1%3D1&returnCountOnly=true&f=json')).count
 assert.equal(lots.features.length,total)
 assert.equal(new Set(lots.features.map(f=>f.attributes.GlobalID)).size,total)
 const lotNames=new Set(lots.features.map(f=>f.attributes.LotName).filter(Boolean))
 const end=JSON.parse(get(layer+'?f=json'))
 assert.equal(end.editingInfo.dataLastEditDate,meta.editingInfo.dataLastEditDate)
 for(const [code,n] of Object.entries({LIB:12,MC:8,PHR:10,PSE:8,DC:5}))assert.equal(floors[code]?.length,n,'Review the public plan listing for '+code)
 return {parking,lotRows:total,lotNames:lotNames.size,layer,plans,edit:new Date(meta.editingInfo.dataLastEditDate),count,
  identifiers:Object.fromEntries(Object.entries(ids).map(([k,v])=>[k,v.length])),
  withParent:a.filter(r=>r.parentBuildingCode).length,distinctCodes:new Set(codes).size,
  repeated:[...new Set(codes.filter((c,i)=>codes.indexOf(c)!==i))],
  children:Object.fromEntries(Object.entries(Object.groupBy(a.filter(r=>r.parentBuildingCode),r=>r.parentBuildingCode)).map(([k,v])=>[k,v.length])),
  pins,floors,footprint,
  rowFields:['ObjectId','Identifier','buildingId','buildingCode','parentBuildingCode','GlobalID','east','south'],
  rows:page.features.map(({attributes:r,geometry:g})=>[r.ObjectId,r.Identifier,r.buildingId,r.buildingCode,r.parentBuildingCode,r.GlobalID,...point(g.x,g.y)]),
  parkingFields:['OBJECTID','GlobalID','nameGroup'],
  parkingRows:lots.features.map(({attributes:r})=>[r.OBJECTID,r.GlobalID,r.LotName?[...lotNames].sort().indexOf(r.LotName):null]).sort((a,b)=>a[0]-b[0])}
}
if(process.argv.includes('--live')){
 const {rows,parkingRows,...summary}=measure()
 const compact=list=>list.map(row=>'    '+JSON.stringify(row)).join(',\n')
 console.log(JSON.stringify(summary,null,2).slice(0,-2)+',\n  "rows": [\n'+compact(rows)+'\n  ],\n  "parkingRows": [\n'+compact(parkingRows)+'\n  ]\n}')
}
else if(process.argv.includes('--trace')){
 const result={}
 const patterns={display:/\b(E7|HLTH|PSE|EXP)\b|Pearl Sullivan|Engineering 7|Davis Centre|Dana Porter|Arts Quad/i,
  captions:/\b(Districts|Hud|places|pinName|data-place|Sign[s]?|\.poster\.sign|\.zone\(|\.label\b|\.tile\()|signs\.(json|webp)|from .*\/(hud|districts|graphics|interiors|links|teaching)\.ts/,
  sources:/campus\.json|assembly\.json|\b(b|block)\.(ref|name)\b|\b(storeys|entranceLevel|stopHeight)\(/,
  lifetime:/localStorage|sessionStorage|\.installed\b|\.fitted\b|new Weak(Set|Map)|pagehide/}
 for(const root of ['src','tools','tests']){
  for(const file of readdirSync(root,{recursive:true}).sort()){
   if(!/\.(ts|mjs|js|py)$/.test(file)||file.startsWith('world/findings/')||file.startsWith('things/campus-building-registry/'))continue
   const path=root+'/'+file,lines=read(path).split('\n')
   for(const [k,re] of Object.entries(patterns)){
    const matches=lines.flatMap((line,i)=>re.test(line)?[i+1]:[])
    if(matches.length)(result[k]??={})[path]=matches
   }
  }
 }
 console.log(JSON.stringify(result,null,2))
}else{
 const data=JSON.parse(read('public/assets/campus.json')),refs=data.blocks.filter(b=>b.ref)
 const signs=Object.keys(JSON.parse(read('public/assets/signs.json')))
 const saved=JSON.parse(read(new URL('survey.json',import.meta.url)))
 assert.equal(saved.rows.length,saved.count)
 assert.equal(saved.parkingRows.length,saved.lotRows)
 assert.equal(new Set(saved.rows.map(r=>r[3]).filter(Boolean)).size,saved.distinctCodes)
 assert.equal(new Set(saved.parkingRows.map(r=>r[2]).filter(n=>n!==null)).size,saved.lotNames)
 assert.equal(saved.rows.filter(r=>r[4]).length,saved.withParent)
 console.log('points, codes, parent links',saved.count,saved.distinctCodes,saved.withParent)
 console.log('blocks, refs, areas, named, distinct names',data.blocks.length,refs.length,data.areas.length,data.areas.filter(a=>a.name).length,new Set(data.areas.map(a=>a.name).filter(Boolean)).size)
 for(const b of refs.filter(b=>['DC','CIM','MC','PSE','HLTH','REV','LIB'].includes(b.ref)))
  console.log(b.ref,b.id,b.levels,b.entries?.length,b.ref==='LIB'?b.entries:'')
 console.log('atlas E7, HLTH, EXP',...['E7','HLTH','EXP'].map(v=>signs.filter(k=>k.startsWith(v+' ')||k.startsWith(v+'|')).length))
 const rects=Object.values(JSON.parse(read('public/assets/signs.json')))
 console.log('tiles, right, bottom',rects.length,Math.max(...rects.map(([x,y,w])=>x+w)),Math.max(...rects.map(([x,y,w,h])=>y+h)))
 const consumers=load().filter(i=>i.deps.includes('campus-building-registry'))
 console.log('direct consumers',consumers.length)
 if(process.argv.includes('--consumers'))for(const r of consumers)console.log(r.id,r.want)
}
