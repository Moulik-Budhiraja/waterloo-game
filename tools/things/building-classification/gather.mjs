// Freeze the collected evidence as the citywide inputs of the family, with the
// source list, both city outlines, the crosswalk and the rows held for review.
//   node gather.mjs <evidence.ndjson> <raw folder>
import fs from 'node:fs'
import {join} from 'node:path'
import {createInterface} from 'node:readline'
import assert from 'node:assert/strict'
import {compare,hash,json} from '../placement-data/records.mjs'
import {project} from '../placement-data/geometry.mjs'
import {settle} from './outlines.mjs'
import {area} from './evidence.mjs'
import {taken} from './city.mjs'
import {complete} from './first.mjs'
import {inventory} from './survey.mjs'
import {extend,geometry,home,order,source} from './citywide.mjs'

async function gather([from,raw]){
  const rows=[],places={}
  for await(const line of createInterface({input:fs.createReadStream(from)})){
    const r=JSON.parse(line)
    if(r.source==='campus')places[r.id]=[r.hood&&r.hood.toLowerCase().replace(/[^a-z0-9]+/g,'-'),r.land]
    // The Kitchener control already has its own published input.
    else if(r.id!=='kitchener-2166381')rows.push(r)
  }
  const ledger=JSON.parse(fs.readFileSync(from.replace(/\.ndjson$/,'-ledger.json')))
  const split=key=>{const i=key.indexOf('/');return [source[key.slice(0,i)],key.slice(i+1)]}
  const links=ledger.map(([key,{how,to,scores,reason}])=>[...split(key),how,how==='active'?null:['superseded','pending','excluded'].includes(how)?null:to.map(id=>[id,how==='parts'?id:'']),
    ...['superseded'].includes(how)?[to]:scores||reason?[null]:[],...scores||reason?[scores??null]:[],...reason?[reason]:[]]).sort((a,b)=>compare(a[0],b[0])||compare(a[1],b[1]))
  const boundary=JSON.parse(fs.readFileSync(join(raw,'raw-open/kitchener-boundary-0.json'))).features
  const polygons=Object.fromEntries(['Waterloo','Kitchener'].map(name=>{
    const f=boundary.find(f=>f.attributes.MUNICIPALITY===name.toUpperCase())
    const ring=f.geometry.rings.map(r=>r.map(p=>project(p,'EPSG:26917'))).sort((a,b)=>area([b]).size-area([a]).size)[0]
    const {parts,error}=settle([[ring]])
    assert(parts,error)
    return [name,geometry(parts)]
  }))
  fs.writeFileSync(new URL('city.json',home),json({...describeSources(raw),coverage:Object.entries(polygons).map(([name,g])=>({city:name,state:'surveyed',date:taken,geometry:g,
    sources:name==='Waterloo'?['campus','osm','waterloo-outlines']:['kitchener','osm'],gaps:coverageGaps[name]})),places}))
  const held=new Map(ledger.filter(([,v])=>v.how==='pending'))
  const outlines={}
  for(const name of ['kitchener','osm'])for await(const line of createInterface({input:fs.createReadStream(join(raw,'work',name+'.ndjson'))})){
    const r=JSON.parse(line),l=held.get(name+'/'+r.id)
    if(l)outlines[name+'/'+r.id]={id:name+'-'+r.id.replace('/','-'),reason:l.reason,sources:[name],observation:{feature:r.id,status:r.status??r.tags.building,address:r.address??null,at:r.parts[0][0][0].map(v=>v/100)}}
  }
  assert.equal(Object.keys(outlines).length,held.size)
  fs.writeFileSync(new URL('pending.json',home),json(Object.values(outlines).sort((a,b)=>compare(a.id,b.id))))
  return [order(rows),links]
}
const coverageGaps={
  Waterloo:['The open building layer records outlines only, last edited 2 June 2025. Type, age, storeys and homes come from permits, addresses, mappers and lidar, and the rest are estimates',
    'The register at gis.waterloo.ca is not under an open licence and is not used beyond the library control'],
  Kitchener:['Most register years are marked estimated and stay inferred']
}
function describeSources(raw){
  const read=(dir,name)=>JSON.parse(fs.readFileSync(join(raw,dir,name+'.json')))
  const digest=m=>hash(m.pages.map(p=>p.digest).join()),day=ms=>new Date(ms).toISOString().slice(0,10)
  const layerOf=(publisher,dir,name,licence,credit,extra={})=>{
    const m=read(dir,name)
    return {publisher,credit,kind:'municipal',url:m.url,locator:m.count+' features, pages '+digest(m),date:m.edited?day(m.edited):taken,meaning:'edit',retrieved:taken,licence,...extra}
  }
  const k=['City of Kitchener','https://www.kitchener.ca/en/council-and-city-administration/open-government-licence.aspx','Contains information licensed under the Open Government Licence - The Corporation of the City of Kitchener']
  const w=['City of Waterloo','https://www.waterloo.ca/opendata','Contains information provided by the City of Waterloo under licence']
  const kitchener=(dir,name)=>layerOf(k[0],dir,name,k[1],k[2]),waterloo=name=>layerOf(w[0],'raw-open',name,w[1],w[2])
  const maps={publisher:'© OpenStreetMap contributors',credit:'© OpenStreetMap contributors',kind:'osm',meaning:'snapshot',date:taken,retrieved:taken,licence:'https://www.openstreetmap.org/copyright'}
  const sums=(dir,names=['waterloo','kitchener'])=>names.map(n=>hash(fs.readFileSync(join(raw,dir,n+'.json')))).join(' ')
  const flight=(year,file,date)=>['lidar-'+year,{publisher:'Natural Resources Canada',credit:'Contains information licensed under the Open Government Licence - Canada',kind:'aerial',
    url:'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'+file+'-dsm.tif',locator:file+' surface minus ground, 1 m',date,meaning:'capture',retrieved:taken,licence:'https://open.canada.ca/en/open-government-licence-canada'}]
  return {sources:{
    kitchener:kitchener('raw','kitchener'),
    'kitchener-communities':kitchener('raw-open','kitchener-communities'),
    'municipal-boundaries':kitchener('raw-open','kitchener-boundary'),
    'waterloo-outlines':waterloo('waterloo-buildings'),'waterloo-addresses':waterloo('waterloo-addresses'),'waterloo-permits':waterloo('waterloo-permits'),
    'waterloo-heritage':waterloo('waterloo-heritage'),'waterloo-schools':waterloo('waterloo-schools'),'waterloo-worship':waterloo('waterloo-worship'),'waterloo-districts':waterloo('waterloo-districts'),
    osm:{...maps,url:'https://www.openstreetmap.org/relation/2062154',locator:'Buildings and building parts in relations 2062154 and 2062153 at 2027-01-01T01:17:15Z and 01:18:21Z, sha256 '+sums('raw-osm')},
    'osm-land':{...maps,url:'https://www.openstreetmap.org/relation/2062153',locator:'Land use in both relations at 2027-01-01T01:30:35Z and its multipolygons at 01:58:09Z, sha256 '+sums('raw-land',['waterloo','kitchener','relations'])},
    ...Object.fromEntries([flight('2014','VILLE_WATERLOO-VILLE_WATERLOO-1m','2014-11-03'),flight('2017','ON-Lake_Erie_Fall_2017-1m','2017-12-06'),
      flight('2018','ON-Lake_Erie_2018-1m','2018-05-08'),flight('2025','ON-Upper_Thames_Grand_River_2025-1m','2025-11-14')]),
    'census-2021':{publisher:'Statistics Canada',credit:'Statistics Canada, 2021 Census Profile',kind:'survey',url:'https://api.statcan.gc.ca/census-recensement/profile/sdmx/rest/data/STC_CP,DF_CSD/A5.2021A00053530013.1..1?format=csv',
      locator:'Characteristics 41-49 and 1426-1434, Kitchener and Waterloo',date:'2022-09-21',meaning:'publication',retrieved:'2026-12-19',licence:'https://www.statcan.gc.ca/en/terms-conditions/open-licence'}
  }}
}
const [rows,links]=await gather(process.argv.slice(2))
for(const f of fs.readdirSync(home))if(/-\d+\.json\.gz$/.test(f))fs.unlinkSync(new URL(f,home))
const files=extend(complete(inventory()),rows,links)
for(const [name,value] of Object.entries(files))if(name.endsWith('.gz'))fs.writeFileSync(new URL(name,home),value)
console.log(rows.length,'footprints,',Object.keys(files).length,'inputs')
