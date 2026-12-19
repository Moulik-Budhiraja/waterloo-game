import fs from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {hash,json,validate} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {parse} from '../placement-data/cli.mjs'
import {load} from '../../world/wishlist.mjs'
import {cities as collectCities,cacheFile,request} from './acquire.mjs'
import {feeds,cities} from './feeds.mjs'
import {controls,owner} from './controls.mjs'
import {maps,purposes,filters,typed} from './osm.mjs'
import {families,consumers,selection} from '../../../src/things/street-furniture-survey/index.ts'

export const home=root=>join(root,'tools','things',owner)
export function directory(root,family){
  check(families.includes(family),'unknown survey family '+family)
  return join(home(root),'placements',family)
}
export const read=file=>parse(fs.readFileSync(file,'utf8'))
export function atomic(file,data){
  fs.mkdirSync(join(file,'..'),{recursive:true})
  const bytes=Buffer.isBuffer(data)?data:Buffer.from(json(data))
  if(fs.existsSync(file)&&fs.readFileSync(file).equals(bytes))return
  const temp=file+'.tmp-'+process.pid
  fs.writeFileSync(temp,bytes,{flag:'wx'})
  try{fs.renameSync(temp,file)}finally{fs.rmSync(temp,{force:true})}
}
export function packed(file,data){
  const bytes=gzipSync(json(data),{level:9})
  atomic(file,bytes)
  return hash(bytes)
}
function verifyArc(feed,{source,selection:s,data}){
  const fail=msg=>feed.layer+' '+msg
  check(source.url===feed.url&&s.layer===feed.layer&&s.where===feed.where&&json(s.schema)===json(feed.schema)&&
    s.edited.slice(0,10)===source.date&&source.meaning==='edit'&&s.limit>0,fail('schema or edit'))
  validate({version:1,sources:{[feed.key]:source},inputs:[],coverage:[]})
  const rows=data.flatMap((p,i)=>{
    check(p.spatialReference.wkid===4326&&p.exceededTransferLimit===(i+1<data.length)&&p.features.length<=s.limit,fail('packed page '+i))
    return p.features
  })
  check(rows.length===s.count&&s.ids.length===s.count,fail('incomplete selection'))
  const schema=[...s.schema].sort().join()
  for(const [i,r] of rows.entries()){
    const id=r.attributes.OBJECTID
    check(id===s.ids[i]&&(!i||id>s.ids[i-1])&&Object.keys(r.attributes).sort().join()===schema,fail('id or fields '+id))
    check(r.geometry?!s.missing?.includes(id):s.missing?.includes(id),fail('unaccounted missing geometry '+id))
  }
  let offset=0
  for(const p of s.pages){
    const end=offset+p.ids.length
    check(p.batch.length<=s.limit&&p.wkid===4326&&p.limited===(p.offset+p.ids.length<p.batch.length)&&
      json(p.ids)===json(p.batch.slice(p.offset,p.offset+p.ids.length))&&json(p.ids)===json(s.ids.slice(offset,end))&&
      hash(json(rows.slice(offset,end)))===p.digest,fail('page digest or IDs '+offset))
    offset=end
  }
  check(offset===s.count,fail('missing page history'))
  return rows
}

const mapURL='https://overpass.openstreetmap.fr/api/interpreter'
const today=()=>new Date().toISOString().slice(0,10)
async function references(dir,signal){
  const items=load().filter(i=>consumers.includes(i.id))
  await cacheFile(dir,'catalog',async()=>{
    const catalog={}
    for(const [area,base] of Object.entries(controls.bases)){
      const {services}=await request(base,{f:'json'},signal)
      catalog[area]=services.map(o=>o.name.split('/').at(-1)).sort()
    }
    return catalog
  })
  await cacheFile(dir,'references',async()=>{
    const status={}
    const sources=['https://data.waterloo.ca/','https://open-kitchenergis.opendata.arcgis.com/',
      'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44',
      'https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer',
      'https://api.openstreetmap.org/api/0.6/node/7613131687/history.json']
    for(const url of new Set([...items.flatMap(i=>i.refs??[]),...sources])){
      signal.throwIfAborted()
      try{
        const r=await fetch(url+(/FeatureServer|MapServer/.test(url)?'?f=json':''),{headers:{'User-Agent':'WaterlooWalk/1.0 (https://world.moulik.dev/)'},signal:AbortSignal.any([signal,AbortSignal.timeout(10000)])})
        status[url]=r.status
        await r.body?.cancel()
      }catch{status[url]='unavailable'}
    }
    return status
  })
}

export async function collectAll(root,dir,signal){
  check(dir&&resolve(dir)!==resolve(root)&&!resolve(dir).startsWith(resolve(root)+sep),'use a private cache outside source')
  fs.mkdirSync(dir,{recursive:true})
  await collectCities(dir,signal)
  await maps(dir,signal,mapURL)
  await references(dir,signal)
  const raw=name=>JSON.parse(fs.readFileSync(join(dir,name+'.json'),'utf8'))
  const lock={version:1,retrieved:today(),files:{},osm:{},references:raw('references'),catalog:raw('catalog')}
  function store(key,family,value){
    const bytes=gzipSync(json(value),{level:9}),digest=hash(bytes)
    const folder=family?directory(root,family):home(root)
    const file=key+'-'+digest+'.json.gz'
    atomic(join(folder,file),bytes)
    lock.files[key]={family,digest}
  }
  for(const feed of feeds){
    const data=raw(feed.key)
    verifyArc(feed,data)
    store(feed.key,families.includes(feed.family)?feed.family:null,data)
  }
  const elements=new Map(),members=new Set()
  for(const area of Object.keys(cities)){
    const {elements:rows,...header}=raw('osm-'+area)
    lock.osm[area]=header
    const seen=new Set()
    for(const e of rows){
      const id=typed(e),prev=elements.get(id)
      check(!seen.has(id)&&(!prev||json(prev.element)===json(e)),'duplicate or conflicting OSM '+id)
      seen.add(id)
      if(prev)prev.areas.push(area)
      else elements.set(id,{element:e,areas:[area]})
      if(e.type==='relation')for(const member of e.members)if(member.type==='way')members.add(member.ref)
    }
    store('ways-'+area.toLowerCase(),null,raw('ways-'+area))
  }
  const byFamily=new Map()
  for(const record of elements.values()){
    const tags=purposes(record.element.tags)
    const family=filters[tags[0]]
    check(family,'OSM unmatched '+typed(record.element))
    if(!byFamily.has(family))byFamily.set(family,[])
    byFamily.get(family).push(record)
  }
  for(const [family,rows] of byFamily)store('osm-'+family,family,rows)
  if(members.size){
    const query='[out:json];way(id:'+[...members].join(',')+');out meta geom;'
    const result=await cacheFile(dir,'members',async()=>{
      const {osm3s,elements}=await request(mapURL,{data:query},signal)
      return {url:mapURL,query,...osm3s,elements:elements.map(({id,type,version,timestamp,nodes,geometry})=>
        ({id,type,version,timestamp,nodes,geometry}))}
    })
    check(result.elements.length===members.size&&result.elements.every(e=>members.delete(e.id)),'incomplete multipolygon members')
    store('members',null,result)
  }
  signal.throwIfAborted()
  const revision=hash(json(lock))
  atomic(join(home(root),'atlas.json'),{...lock,revision})
  fs.rmSync(join(home(root),'stale.json'),{force:true})
  return {revision,files:Object.keys(lock.files).length}
}

export function openAtlas(root){
  const {revision,...lock}=read(join(home(root),'atlas.json'))
  check(lock.version===1&&hash(json(lock))===revision,'survey atlas digest')
  for(const f of feeds)check(lock.files[f.key],'missing required inventory '+f.layer)
  function get(key){
    const entry=lock.files[key]
    check(entry&&/^[a-z0-9-]+$/.test(key)&&/^[a-f0-9]{64}$/.test(entry.digest),'missing selection '+key)
    const {family,digest}=entry
    const file=join(family?directory(root,family):home(root),key+'-'+digest+'.json.gz')
    const bytes=fs.readFileSync(file)
    check(hash(bytes)===digest,'input digest '+key)
    return JSON.parse(gunzipSync(bytes))
  }
  function arc(feed){
    const input=get(feed.key)
    return {...input,rows:verifyArc(feed,input)}
  }
  const items=load().filter(i=>consumers.includes(i.id))
  function search(family){
    const refs=items.filter(i=>selection(i.id).includes(family)).flatMap(i=>i.refs??[])
    return {date:lock.retrieved,catalogues:controls.bases,
      references:Object.fromEntries([...new Set(refs)].sort().map(url=>[url,lock.references[url]??'not-checked'])),
      osm:Object.keys(filters).filter(k=>filters[k]===family),imagery:[
        'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/44',
        'https://mobile25.kitchener.ca/legacy/rest/services/Ortho/2025_Aerial_Imagery/MapServer'],
      scope:'Catalogue and link checks are contextual only. No exhaustive photographic coverage.'}
  }
  return {revision,...lock,get,arc,search,root}
}
