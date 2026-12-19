// Executable family examples. All controls are local, including the saved one-feature ArcGIS selection.
import fs from 'node:fs'
import {join} from 'node:path'
import {physicsGlass} from '../../../src/rack-layout.ts'
const controls=JSON.parse(fs.readFileSync(new URL('../../world/findings/spec-placement-data/controls.json',import.meta.url)))
export const folder=(root,o,f)=>join(root,'tools/things',o,'placements',f)
export function save(root,o,f,files){
  const dir=folder(root,o,f)
  fs.mkdirSync(dir,{recursive:true})
  for(const [file,data] of Object.entries(files))fs.writeFileSync(join(dir,file+'.json'),JSON.stringify(data))
}
export const point=coordinates=>({type:'Point',coordinates})
const source=(publisher,kind,url,locator,date,meaning='capture')=>({publisher,kind,url,locator,date,meaning,credit:publisher,retrieved:controls.retrieved})
export function example(owner,family,city='Waterloo'){
  return {family:{version:1,owner,family,sources:{},coverage:[],inputs:[],decisions:{}},city}
}
export function add(files,key,source,adapter,data,count,defaults,extra={}){
  const c=files.family
  files[key]=data
  c.sources[key]=source
  c.inputs.push({file:key+'.json',source:key,adapter,count,map:{},defaults:{
    support:{kind:'ground',offset:0},city:files.city,confidence:'interpreted',...defaults},...extra})
  // These are partial control surveys, never city-wide claims.
  const [x,z]=files.city==='Kitchener'?[1718,1641]:[27,-27]
  c.coverage.push({city:files.city,state:'partial',date:source.date,sources:[key],gaps:['Only selected controls'],
    geometry:{type:'Polygon',coordinates:[[[x-50,z-50],[x+50,z-50],[x+50,z+50],[x-50,z+50],[x-50,z-50]]]}})
}
export function controlsFor(root){
  const bins=example('probe-a','bins'),racks=example('probe-a','racks'),trees=example('probe-b','trees','Kitchener')
  const osm=source('© OpenStreetMap contributors','osm','https://www.openstreetmap.org/node/7613131687/history','node/7613131687','2020','edit')
  osm.licence='https://www.openstreetmap.org/copyright'
  add(bins,'pin',osm,'osm',{elements:[{type:'node',id:7613131687,lon:-80.5416428,lat:43.4702341,tags:{amenity:'waste_basket'}}]},1,{id:'physics',variant:'station'})
  add(bins,'image',source('City of Waterloo','aerial','https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44','44',{year:'2026',season:'spring'}),'aerial',
    [{id:'corner',size:[1400,1200],extent:[537040,4813110,537110,4813170],layer:44,registration:'Physics paving, registered to the 2026 export',pixel:[655.836,630.937]}],1,
    {id:'physics',variant:'station',yaw:-.48},{crs:'EPSG:26917'})
  bins.family.decisions.physics={fields:{geometry:{source:'image',reason:'Visible footing supersedes approximate pin'},yaw:{source:'image',confidence:'inferred',reason:'Walk side, opposite facing also possible'}}}
  for(const [i,[rack,attachment]] of [[65,529],[70,544]].entries()){
    const url='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/Bike_RackDatav2/FeatureServer/0/'+rack+'/attachments/'+attachment
    add(racks,'photo-'+attachment,source('University of Waterloo','street-photo',url,String(attachment),'2026-11-'+(18+i)),'street-photo',
      [{id:String(attachment),annotation:[i?-42.73:-46.1,203.96],frame:'Physics bay metres (u,v)',controls:['window piers','entrance doors'],fit:physicsGlass[i].slice(0,2)}],1,
      {id:'rack-'+rack,variant:'eight-place'})
  }
  const {attributes:a}=controls.tree
  add(trees,'inventory',source('City of Kitchener','municipal',controls.treeLayer,'TREEID=197199',new Date(a.UPDATE_DATE).toISOString().slice(0,10),'edit'),'arcgis',
    [{features:[controls.tree],exceededTransferLimit:false}],1,{id:'tree-197199',attributes:a,confidence:'observed'},{idField:'TREEID',map:{variant:'SPECIES_NAME'}})
  for(const files of [bins,racks,trees])save(root,files.family.owner,files.family.family,files)
  return {bins,racks,trees}
}
export const snapshot=source('Waterloo Walk','owner','https://world.moulik.dev/assets/campus.json','props','2026-12-13','snapshot')
export function geometryExamples(osm){
  const files=example('probe-a','shapes')
  const geo=([x,z])=>[-80.542+x/80920,43.47-z/111110]
  const square=(a,b)=>[[a,a],[b,a],[b,b],[a,b],[a,a]].map(geo)
  const rings=[square(-10,300),square(10,20)]
  const line={type:'LineString',coordinates:[geo([-1,1]),geo([257,1])]}
  const feature=(id,geometry)=>({type:'Feature',id,geometry,properties:{id}})
  const features=[feature('line',line)]
  if(!osm)features.push(feature('square',{type:'Polygon',coordinates:rings}))
  add(files,'paths',snapshot,'geojson',{type:'FeatureCollection',features},features.length,{variant:'fixture'},{map:{id:'id'},objects:{line:{anchor:geo([0,1])},square:{anchor:geo([0,0])}}})
  if(osm){
    const elements=[],members=[]
    rings.forEach((r,i)=>{
      const n=i*4
      r.slice(0,4).forEach(([lon,lat],j)=>elements.push({type:'node',id:n+j+1,lon,lat}))
      for(const [j,ids] of [[1,2,3],[1,4,3]].entries()){
        elements.push({type:'way',id:n+j+1,nodes:ids.map(k=>n+k)})
        members.push({type:'way',ref:n+j+1,role:i?'inner':'outer'})
      }
    })
    elements.push({type:'relation',id:1,tags:{type:'multipolygon'},members:members.reverse()})
    add(files,'area',snapshot,'osm',{elements},1,{id:'square',variant:'fixture',anchor:geo([0,0])},{select:['relation/1']})
  }
  return files
}
