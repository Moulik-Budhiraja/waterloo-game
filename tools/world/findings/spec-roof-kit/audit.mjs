// Run from the game source root. --live repeats the two municipal controls.
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {load} from '../../wishlist.mjs'

const {date,blocks}=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const main=blocks.filter(b=>b.city?.form)
const wings=blocks.filter(b=>b.city?.wing?.form)
const ids=new Set([...main,...wings].map(b=>b.id))
const consumers=load().filter(i=>i.deps.includes('roof-kit'))
console.log(date,blocks.length,'blocks,',blocks.filter(b=>b.city).length,'city profiles,',ids.size,'fitted IDs,',blocks.length-ids.size,'others')
for(const [label,forms] of [['main',main.map(b=>b.city.form)],['wing',wings.map(b=>b.city.wing.form)]]){
  console.log(label,forms.length,'gables',forms.filter(f=>f.hip===0).length,'hips',forms.filter(f=>f.hip>0).length)
  for(const f of forms)if(!(f.w>0&&f.d>0&&f.rise>0&&f.hip>=0&&2*f.hip<=f.w))throw Error(JSON.stringify(f))
}
console.log('wing only',wings.filter(b=>!b.city.form).map(b=>b.id))
const {base,h,city:{form,roof}}=blocks.find(b=>b.id===193322962)
console.log('control',form,'tint',roof.toString(16),'eave',base+h-form.rise,'peak',base+h,'ridge',form.w-2*form.hip)
console.log('direct consumers',consumers.length,consumers.map(i=>i.id))
const n=main.length+wings.length
for(const [triangles,calls] of [[12000,8],[3000,4],[600,2]]){
  console.log(n,'bays, colour',n*triangles,n*calls,'with shadow',2*n*triangles,2*n*calls)
}
if(process.argv.includes('--live')){
  for(const [layer,where,storeys] of [
    ['https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3','OBJECTID=34807','FIRE_STOREYS'],
    ['https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0','BUILDINGID=2166381','STORIES']
  ]){
    const url=layer+'/query?'+new URLSearchParams({where,outFields:'*',returnGeometry:true,f:'json'})
    const data=JSON.parse(execFileSync('curl',['-fsSL','--max-time','15',url],{encoding:'utf8'}))
    if(data.error||data.exceededTransferLimit||data.features?.length!==1)throw Error('Check municipal control '+where)
    const {geometry,attributes}=data.features[0]
    console.log(where,attributes.STATUS,attributes[storeys],new Date(attributes.UPDATE_DATE).toISOString().slice(0,10),geometry.rings.map(r=>r.length))
  }
}
