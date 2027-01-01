// Write the placement inputs for the dated survey footprints, then build:
//   node footprints.mjs && node tools/things/placement-data/cli.mjs build city-terrain-elevation surveys
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import proj4 from 'proj4'
import {keys} from '../../../src/things/city-terrain-elevation/index.ts'
import {sources} from '../../../src/things/city-terrain-elevation/sources.ts'
const inventory=JSON.parse(readFileSync(new URL('sources.json',import.meta.url)))
const utm=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const lambert=proj4('+proj=lcc +lat_0=49 +lon_0=-95 +lat_1=49 +lat_2=77 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const cm=n=>Math.round(n*100)/100
const square=(from,x,y,X,Y)=>({type:'Polygon',coordinates:[[[x,Y],[X,Y],[X,y],[x,y],[x,Y]].map(p=>{
  const [lon,lat]=from.forward(p)
  return [cm((lon+80.542)*80920),cm((43.47-lat)*111110)]
})]})
// The playable sheets run unbroken across each row, so one ring holds them.
function outline(){
  const rows=new Map()
  for(const k of keys){const [i,j]=k.split('_').map(Number),[a,b]=rows.get(j)??[i,i];rows.set(j,[Math.min(a,i),Math.max(b,i)])}
  const west=[],east=[]
  for(const [j,[a,b]] of rows){east.push([(b+1)*256,j*256],[(b+1)*256,j*256+256]);west.unshift([a*256,j*256+256],[a*256,j*256])}
  const ring=[...east,...west].filter((p,i,l)=>{
    const a=l.at(i-1),b=l[(i+1)%l.length]
    return !(a[0]===p[0]&&p[0]===b[0]||a[1]===p[1]&&p[1]===b[1])
  })
  return {type:'Polygon',coordinates:[[...ring,ring[0]]]}
}
const table=new Map(sources.map(s=>[s.id,s]))
const row=(id,source,geometry,variant,confidence,status,payload)=>{
  const s=table.get(source),ring=geometry.coordinates[0]
  // The middle of a square. The campus outline holds the game's own origin.
  const anchor=ring.length===5?[0,1].map(n=>cm((ring[0][n]+ring[1][n]+ring[2][n]+ring[3][n])/4)):[0,0]
  return {id,geometry,anchor,properties:{key:id,city:'Waterloo',variant,confidence,attributes:{flight:source,acquired:s.acquired,
    crs:s.horizontal,vertical:s.vertical,scale:s.spacing,status,payload}}}
}
const files={
  'lake-erie-2018':inventory['lake-erie-2018'].tiles.map(t=>{
    const [,e,n]=/^1km17(\d{3})0(\d{4})0/.exec(t.id)
    return row(`lake-erie-2018-${e}-${n}`,'lake-erie-2018',square(utm,e*1000,n*1000,e*1000+1000,n*1000+1000),'flight-tile','observed','selected','sha256:'+t.sha256)
  }),
  'legacy-campus':[row('legacy-campus','legacy-campus',outline(),'compatibility-patch','interpreted','retained','survey.json pages[key].ground')]
}
// The national copy of the 2018 flight is the same observation twice.
for(const [id,status] of [['hrdem-lake-erie-2018','republished'],['hrdem-waterloo-2014','compared']]){
  const {file,window}=inventory[id]
  files[id]=[row(id,id,square(lambert,...window),'comparison-window','observed',status,'etag:'+file.etag)]
}
const meta=id=>{
  const s=table.get(id),[from,to]=s.acquired,day=(d,end)=>d.length===10?d:end?new Date(Date.UTC(+d.slice(0,4),+d.slice(5),0)).toISOString().slice(0,10):d+'-01'
  return {publisher:s.publisher,kind:id==='legacy-campus'?'owner':'survey',url:s.url,locator:id==='lake-erie-2018'?inventory[id].package.url:inventory[id].file?.url??inventory[id].builder,
    credit:s.credit,licence:s.terms,date:[day(from),day(to,true)],meaning:id==='legacy-campus'?'snapshot':'capture',retrieved:s.retrieved}
}
const dir=new URL('placements/surveys/',import.meta.url)
mkdirSync(dir,{recursive:true})
const ids=Object.keys(files).sort(),fields=['attributes','city','confidence','variant']
for(const id of ids)writeFileSync(new URL(id+'.json',dir),JSON.stringify(files[id],null,1)+'\n')
writeFileSync(new URL('family.json',dir),JSON.stringify({version:1,owner:'city-terrain-elevation',family:'surveys',
  sources:Object.fromEntries(ids.map(id=>[id,meta(id)])),
  inputs:ids.map(id=>({file:id+'.json',source:id,adapter:'survey',count:files[id].length,
    map:{id:'key',...Object.fromEntries(fields.map(f=>[f,f]))},defaults:{support:{kind:'ground',offset:0},yaw:null}})),
  decisions:Object.fromEntries(ids.filter(id=>inventory[id].window).map(id=>[id,{distinct:'Two dated surveys read over the same window'}])),
  coverage:[{city:'Waterloo',date:'2027-01-01',state:'partial',geometry:outline(),sources:ids,gaps:['Both cities beyond the current playable map']}]
},null,1)+'\n')
