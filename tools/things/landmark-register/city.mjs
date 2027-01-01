import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {project} from '../placement-data/geometry.mjs'
import {json} from '../placement-data/records.mjs'
const base='https://www.openstreetmap.org/',verified='2026-12-19'
const fire='https://www.waterloo.ca/fire-and-emergency-services/contact-waterloo-fire-rescue/'
const municipal='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
const days=['Su','Mo','Tu','We','Th','Fr','Sa']
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const metres=p=>project(p,'EPSG:4326').map(n=>n/100)
const minute=s=>Number(s.split(':')[0])*60+Number(s.split(':')[1])
export const parse=raw=>posted(raw)?.week
// The ordinary week, with any public holiday hours and dates closed every year.
export function posted(raw){
 if(!raw)return
 const week=days.map(()=>[]),yearly=[]
 let holiday
 if(raw==='24/7')return {week:days.map(()=>[[0,1440]])}
 for(const part of raw.replace(/,\s*(?=[A-Z][a-z]+ [0-9])/g,(s,i)=>/\d$/.test(raw.slice(0,i))?';':s).split(';')){
  const segment=part.trim().replaceAll(', ',',')
  const date=/^([A-Z][a-z]{2}) (\d\d) off$/.exec(segment),month=months.indexOf(date?.[1])+1
  if(month)yearly.push(String(month).padStart(2,'0')+'-'+date[2])
  if(/^[A-Z][a-z]{2} /.test(segment))continue
  const match=/^(?:([A-Za-z,-]+) )?(off|\d\d?:\d\d-\d\d?:\d\d(?:,\d\d?:\d\d-\d\d?:\d\d)*)$/.exec(segment)
  if(!match)return
  const ranges=match[2]==='off'?[]:match[2].split(',').map(pair=>{
   const [a,b]=pair.split('-').map(minute)
   return [a,b<=a?b+1440:b]
  })
  if(ranges.some(([a,b])=>a>=1440||b>2880))return
  for(const span of (match[1]??'Su-Sa').split(',')){
   if(span==='PH'){holiday=ranges;continue}
   const [first,last=first]=span.split('-').map(s=>days.indexOf(s))
   if(first<0||last<0)return
   for(let i=first;;i=(i+1)%7){week[i]=ranges;if(i===last)break}
  }
 }
 if(!week.some(x=>x.length))return
 // Holiday hours that match every ordinary day say nothing new.
 if(week.every(x=>JSON.stringify(x)===JSON.stringify(holiday)))holiday=undefined
 return {week,...holiday&&{holiday},...yearly.length&&{yearly}}
}
function policy(r){
 const t=r.tags,a=t.amenity,n=r.name
 if(r.id.startsWith('ion-'))return ['platform',null,'24/7']
 if(a==='fire_station'||r.items.includes('paramedic-stations')||r.id.startsWith('wrps-'))
  return ['response',a==='fire_station'?'firefighter':a==='police'?'officer':'paramedic',r.id==='waterloo-fire-2'?'Mo-Fr 09:00-16:00':a==='police'?t.opening_hours||'Mo-Fr 08:00-16:00':'off']
 if(r.items.some(x=>/laurier-.*residences|lofts|fraternity|retirement-and-care/.test(x))||['apartments','dormitory'].includes(t.building))
  return ['residence','caretaker','24/7','resident']
 if(a==='school'||r.directory||t.building==='school')return ['school','teacher','Mo-Fr 08:30-15:00','school']
 if(a==='place_of_worship'||t.religion)return ['worship','caretaker','Su 09:00-11:00']
 if(a==='library')return ['library','librarian','Mo-Th 09:30-21:00; Fr-Sa 09:30-17:30']
 if(a==='nightclub'||/nightclub/i.test(n))return ['nightclub','bartender','Fr-Sa 21:00-02:00']
 if(['bar','pub','biergarten'].includes(a)||/Irish Pub|Night Club/i.test(n))return ['bar','bartender','Mo-Su 11:30-02:00']
 if(['cafe','restaurant','fast_food','ice_cream'].includes(a))return ['restaurant','server','Mo-Su 11:30-22:00']
 if(t.shop)return ['shop','cashier','Mo-Fr 10:00-21:00; Sa 10:00-18:00; Su 11:00-17:00']
 if(a==='hospital')return ['hospital','nurse','24/7']
 if(t.healthcare||['clinic','doctors','dentist'].includes(a)||r.id==='integrated-health-building')return ['clinic','receptionist','Mo-Fr 09:00-17:00','appointment']
 if(['hotel','motel'].includes(t.tourism))return ['hotel','concierge','24/7']
 if(['cinema','theatre'].includes(a))return ['theatre','usher','Mo,We-Th 11:00-22:15; Su,Tu,Fr 11:00-22:30; Sa 10:50-22:30','ticket']
 if(a==='prison'||t.access==='private'||t.landuse==='industrial'||t.building==='industrial')return ['restricted',a==='prison'?'officer':'operator','off']
 if(t.leisure==='pitch')return ['pitch',null,'Mo-Su 07:00-22:00']
 if(t.leisure||t.historic||t.landuse==='cemetery'||!t.building&&!r.building?.building&&!a&&!t.office)return ['grounds',null,'24/7']
 return ['office','receptionist','Mo-Fr 09:00-16:00']
}
const analogues={bar:'way/150154104',nightclub:'node/5565232331',restaurant:'node/778321957',clinic:'node/4035501238',worship:'way/268198265',theatre:'way/458503468',library:'way/43251385',shop:'way/165512577'}
function hours(r,category,raw){
 const observed=r.tags.opening_hours
 const parsed=category!=='response'&&posted(observed)
 const plan=parsed||posted(raw)||{week:days.map(()=>[])}
 return {...plan,exceptions:{},url:parsed?base+r.sources[0]:category==='response'?fire:analogues[category]?base+analogues[category]:base+r.host,
  notice:parsed?observed:'Inferred '+category+' service from site use and wishlist. '+raw+(observed?' (unparsed '+observed+')':'')}
}
export function ledger(){return JSON.parse(fs.readFileSync(new URL('./city.json',import.meta.url)))}
export function expand(data,records,config,dir,digest){
 const features=[],objects={},blocks=new Set(JSON.parse(fs.readFileSync('public/assets/campus.json')).blocks.map(b=>b.id))
 const sources={extract:['https://download.bbbike.org/osm/bbbike/Waterloo/Waterloo.osm.pbf','OpenStreetMap contributors'],
  districts:[municipal+'Heritage_District/FeatureServer/0','City of Kitchener'],schools:[municipal+'Building_Outlines/FeatureServer/0','City of Kitchener']}
 const byHost=new Map(records.flatMap(p=>p.parts.map(part=>['way/'+part.way,{part,ids:[p.id]}])))
 const controls=new Map(records.map(p=>[p.id,p]))
 const claims=new Map()
 for(const r of data.rows){
  const {id,city,host,tags:t,name}=r
  const source=r.sources[0],district=source.startsWith('district/'),school=source.startsWith('building/')
  const group=district?'districts':school?'schools':'extract'
  const ref=group==='extract'?host:source
  const tags={...r.building,...t}
  const mentions=r.items.map(item=>({key:item+'/'+id,item,phrase:name,source,place:id,disposition:'accepted'}))
  if(controls.has(id)){
   const p=controls.get(id)
   p.mentions.push(...mentions.filter(m=>!p.mentions.some(a=>a.item===m.item)))
   continue
  }
  const [category,role,raw,credential]=policy(r)
  const indoorMall=r.parent==='conestoga-mall'&&r.host==='way/165513426'
  const address={number:r.directory?.[1].split(' ')[0]||tags['addr:housenumber']||'',street:t['addr:street']||r.street,
   province:'ON',postal:r.directory?.[2]||tags['addr:postcode']||'',unit:t['addr:unit']||null}
  let entry=byHost.get(ref)
  if(!entry){
   const local=ref.replace('/','-'),geometry=r.geometry
   let anchor=geometry.coordinates
   while(Array.isArray(anchor[0]))anchor=anchor[0]
   const building=!!tags.building||!!t.shop||!!t.healthcare||['clinic','restaurant','pub','doctors','bank'].includes(t.amenity)&&r.fit!=='mapped parent',storeys=building?Math.max(1,parseInt(tags['building:levels'])||1):0
   const entrances=(r.entrances??[]).map(([node,xy,kind])=>({node,point:metres(xy),kind}))
   if(!entrances.some(e=>e.kind==='main')){
    const door=entrances.find(e=>e.kind==='yes')
    if(door){door.kind='main';door.inferred=true}
    else entrances.push({node:r.node??null,point:metres(anchor),kind:'main',inferred:true})
   }
   const version=r.hostVersion??r.v,way=host.startsWith('way/')?Number(host.slice(4)):null
   const part={id:'landmark-register/sites/'+local,kind:building?'building':'grounds',way,feature:host,version,
    block:blocks.has(way)?way:null,url:base+host,snapshot:'2026-12-12',edited:null,credit:sources[group][1],
    confidence:r.fit==='outline'||group!=='extract'?'observed':'inferred',storeys,
    levels:Array.from({length:storeys},(_,i)=>i),roofLevels:Number(tags['roof:levels']??0)||null,
    basements:Number(tags['building:levels:underground']??0)||null,entrances}
   entry={part,ids:[]};byHost.set(ref,entry)
   features.push({group,type:'Feature',id:ref,geometry,properties:{}})
   objects[ref]={id:local,city,variant:part.kind,anchor,confidence:part.confidence,support:{kind:'ground',offset:0},
    attributes:{places:entry.ids,digest,version,storeys}}
   const point=String(metres(anchor))
   if(claims.has(point))for(const key of [local,claims.get(point).replace('/','-')])config.decisions[key]={distinct:'Distinct mapped boundaries share a vertex at '+point}
   claims.set(point,ref)
  }
  entry.ids.push(id)
  const {part}=entry,support=part.id.split('/').at(-1)
  const zones=[],privateOnly=raw==='off',response=category==='response'
  for(const level of part.levels.length?part.levels:[0]){
   const suffix=level?'-'+level:''
   if(!privateOnly)zones.push({id:'public'+suffix,level,portal:'entry'+suffix,support,kind:credential?'conditional':'public',credential,wholeFloor:true})
   if(role){
    const rooms=role==='officer'&&response?['custody','dispatch','bay']:[response?'bay':'staff']
    for(const room of rooms)zones.push({id:room+suffix,level,portal:room+suffix,support,role,kind:'staff',wholeFloor:true})
   }
  }
  const aliases=[...new Set([t.alt_name,t.short_name,t.old_name,t.name,r.directory?.[0],...r.items.filter(i=>i===id).map(i=>data.refs.find(x=>x.item===i)?.title)].filter(x=>x&&x!==name))]
  if(indoorMall){
   address.number||='550';address.street='King Street North'
   address.postal||=controls.get('conestoga-mall').address.postal
  }
  const serviceHours=hours(r,category,raw)
  records.push({id,parent:r.parent,commonRoute:indoorMall?'conestoga-mall':undefined,city,name,aliases,category,operator:t.operator||name,address,addressWay:part.way,
   url:/^https:\/\//.test(t.website)?t.website:base+host,verified,roles:role?[role]:[],employers:role?[id]:[],
   phase:'operating',services:response?['counter','response']:[category],hours:serviceHours,zones,parts:[part],mentions,
   sources:r.sources,sourceVersion:r.v,inferred:['category','portals','partitions','roles','shift','occupied levels',...indoorMall?['common route','mall address']:[],...serviceHours.notice?.startsWith('Inferred')?['hours']:[],...!t.operator?['operator']:[],
    ...!tags['building:levels']&&part.storeys?['storeys']:[],...!tags['addr:street']?['access street']:[],
    ...!address.number?['unverified number']:[],...r.fit&&r.fit!=='outline'?[r.fit]:[]]})
 }
 for(const input of config.inputs){
  const group=byHost.get(input.select[0])
  input.defaults.attributes.places=group.ids
 }
 for(const [source,[url,publisher]] of Object.entries(sources)){
  const subset=features.filter(f=>f.group===source)
  const file=source+'.json'
  config.sources[source]={publisher,url,locator:source==='extract'?data.digest:'Kitchener open data',date:source==='extract'?'2026-12-12':verified,
   meaning:'snapshot',retrieved:verified,kind:source==='extract'?'osm':'municipal',credit:source==='extract'?'© OpenStreetMap contributors, ODbL':publisher}
  fs.writeFileSync(join(dir,file),json({type:'FeatureCollection',features:subset}))
  config.inputs.push({file,source,adapter:'geojson',count:subset.length,map:{},objects:Object.fromEntries(subset.map(f=>[f.id,objects[f.id]]))})
 }
 for(const p of records){
  const group=byHost.get(p.parts[0].feature??'way/'+p.parts[0].way)
  if(group?.ids.length>1&&p.parts.length===1)p.sharedWith=group.ids.filter(id=>id!==p.id)
  if(p.parent&&!p.address.number){
   const parent=records.find(x=>x.id===p.parent)
   if(parent?.address.number&&parent.address.street===p.address.street){
    p.address.number=parent.address.number
    p.inferred.push('parent address')
   }
  }
 }
 for(const c of config.coverage)c.gaps=['Inferred floor partitions and service windows']
 // Record the geographic extent without claiming a census of every business in the bounding box.
 for(const city of ['Kitchener','Waterloo']){
  const points=Object.values(objects).filter(o=>o.city===city).map(o=>metres(o.anchor))
  const x=points.map(p=>p[0]),y=points.map(p=>p[1])
  const a=Math.min(...x),b=Math.min(...y),c=Math.max(...x),d=Math.max(...y)
  config.coverage.push({city,state:'partial',date:verified,sources:Object.keys(sources),gaps:['Named sites and mapped groups only'],
   geometry:{type:'Polygon',coordinates:[[[a,b],[a,d],[c,d],[c,b],[a,b]]]}})
 }
 assert.equal(records.length,data.rows.length)
 return byHost.size
}
