import {complete} from './first.mjs'
import {derive,extend,places} from './citywide.mjs'
import {gunzipSync} from 'node:zlib'
import {pages,base} from './pages.mjs'
import {ShapeUtils,Vector2} from 'three'
import fs from 'node:fs'
import {dirname,join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {run,readFamily} from '../placement-data/cli.mjs'
import {hash,json,compare} from '../placement-data/records.mjs'
import {project} from '../placement-data/geometry.mjs'

const owner='building-classification',family='footprints'
const inputs=new URL('./placements/footprints/',import.meta.url)
const read=(file,expected)=>{
  const bytes=fs.readFileSync(file)
  if(expected)assert.equal(hash(bytes),expected.sha256,'input drift '+file)
  return JSON.parse(bytes)
}
export function snapshot(){
  const {retrieved,campus,inputs:controls}=read(new URL('inputs.json',inputs))
  const {blocks,date}=read('public/assets/campus.json',campus)
  assert.equal(new Set(blocks.map(b=>b.id)).size,campus.count)
  assert.equal(blocks.length,campus.count)
  const pages={}
  for(const [key,info] of Object.entries(controls)){
    // The placement adapter stores native responses as a canonical page array.
    const stored=read(new URL(key+'.json',inputs),info)
    const data=Array.isArray(stored)?stored[0]:stored
    if(Array.isArray(stored))assert.equal(stored.length,1)
    if(data.features)assert.equal(data.features.length,info.count)
    else assert.equal(data.elements.filter(e=>e.type==='way').length,info.count)
    pages[key]=data
  }
  return {blocks,date,retrieved,controls,pages}
}
export const polygon=(p,...holes)=>({type:'Polygon',coordinates:[p,...holes].map(r=>[...r,r[0]])})
// An interior anchor also distinguishes neighbours sharing a surveyed corner.
export function interior({coordinates}){
  const [shell,...holes]=coordinates.map(r=>r.slice(0,-1).map(p=>new Vector2(...p)))
  const points=[shell,...holes].flat()
  const triangles=ShapeUtils.triangulateShape(shell,holes)
  const largest=triangles.map(t=>t.map(i=>points[i])).sort((a,b)=>Math.abs(ShapeUtils.area(b))-Math.abs(ShapeUtils.area(a)))[0]
  return largest.reduce((v,p)=>v.add(p),new Vector2()).divideScalar(3).toArray()
}
export const square=(x,z,w=10,h=w)=>polygon([[x,z],[x+w,z],[x+w,z+h],[x,z+h]])
export function bounds(rings,crs){
  const points=rings.flat().map(p=>project(p,crs))
  return [Math.min,Math.max].flatMap(fn=>[0,1].map(i=>fn(...points.map(p=>p[i]))/100))
}
export function source(publisher,kind,url,locator,date,meaning='snapshot'){
  return {publisher,credit:publisher,kind,url,locator,date,meaning,retrieved:'2026-12-19'}
}
export function fixture(){
  return {family:{version:1,owner,family,inputs:[],sources:{},decisions:{},coverage:[],review:[]}}
}
export function add(files,key,meta,data,options={}){
  const c=files.family
  c.sources[key]=structuredClone(meta)
  files[key]=data
  c.inputs.push({source:key,file:key+'.json',adapter:'survey',count:data.length,map:{},
    defaults:{support:{kind:'ground',offset:0},city:key==='kitchener'?'Kitchener':'Waterloo',
      variant:'footprint',confidence:'interpreted'},...options})
}
export function inventory({blocks,date,controls,pages}=snapshot(),isolated=false){
  const files=fixture(),c=files.family
  const library='waterloo-'+pages.waterloo.features[0].attributes.GLOBALID.slice(1,-1).toLowerCase()
  const reason='LIB and university name match the fitted campus library. Keep the campus wall, not the roof overhang.'
  const choose={source:'campus',reason}
  if(!isolated){
    const rows=blocks.map(b=>{
      const id=b.ref==='LIB'?library:'campus-'+(b.id<0?'negative-'+(-b.id):b.id)
      const geometry=polygon(b.p,...b.holes??[])
      const attributes={legacy:b.id,name:b.name,code:b.ref,edge:'fitted wall',parts:b.city?.wing?
        [{key:'main',path:b.city.wing.main},{key:'wing',...b.city.wing}]:[]}
      if(b.ref==='LIB')Object.assign(attributes,{type:'library',storeys:pages.waterloo.features[0].attributes.FIRE_STOREYS,
        basis:{storeys:{source:'waterloo',field:'FIRE_STOREYS',extent:'whole',confidence:'observed',
          alternatives:[{source:'osm',field:'building:levels',value:pages.osm.elements.find(e=>e.type==='way').tags['building:levels']}],
          reason:'Whole building fire count agrees with the fitted tower. Two levels cannot describe the tower.'}}})
      return {id:b.id,geometry,anchor:interior(geometry),properties:{block:b,id,attributes}}
    }).sort((a,b)=>a.id-b.id)
    add(files,'campus',source('Waterloo Walk','owner','https://world.moulik.dev/assets/campus.json','blocks',date.slice(0,10)),
      rows,{map:{id:'id',attributes:'attributes'}})
    const way=pages.osm.elements.find(e=>e.type==='way')
    const node=pages.osm.elements.find(e=>e.type==='node'&&e.id===way.nodes[0])
    const osm=source('© OpenStreetMap contributors','osm',controls.osm.url,'way/43250626 v28',way.timestamp.slice(0,10),'edit')
    osm.licence='https://www.openstreetmap.org/copyright'
    add(files,'osm',osm,structuredClone(pages.osm),{adapter:'osm',area:true,count:1,select:['way/43250626'],
      objects:{'way/43250626':{id:library,anchor:[node.lon,node.lat]}}})
    c.decisions[library]={merged:reason,fields:{geometry:choose,attributes:choose}}
  }
  for(const key of ['waterloo','kitchener']){
    const w=key==='waterloo',page=pages[key],geo=pages[key+'-geo']
    const {attributes:a,geometry:g}=page.features[0]
    assert.deepEqual(a,geo.features[0].attributes)
    assert(!geo.exceededTransferLimit&&geo.features.length===1)
    const city=w?'Waterloo':'Kitchener',idField=w?'OBJECTID':'BUILDINGID'
    const id=w?library:'kitchener-'+a.BUILDINGID
    const meta=source('City of '+city,'municipal',controls[key].url,idField+'='+a[idField],
      new Date(a.UPDATE_DATE).toISOString().slice(0,10),'edit')
    meta.rawBounds=bounds(geo.features[0].geometry.rings,'EPSG:4326')
    meta.nativeBounds=bounds(g.rings,'EPSG:26917')
    meta.edge=w?'roof':'outline'
    const attributes={type:w?'library':'apartment',storeys:w?a.FIRE_STOREYS:a.STORIES,
      wallFit:'Interpreted from native outline in absence of a separate wall survey'}
    add(files,key,meta,[page],{adapter:'arcgis',count:1,idField,crs:'EPSG:26917',
      objects:{[a[idField]]:{id,anchor:g.rings[0][0],attributes}}})
    c.coverage.push({city,state:'partial',date:meta.date,sources:w&&!isolated?['campus','osm',key]:[key],
      gaps:['Selected footprints only'],geometry:w?square(-2000,-2000,4000):square(4608,-1024,256)})
  }
  return files
}

// Citywide inputs arrive compressed. Compare those by content, since another
// build of zlib may compress the same bytes differently.
function* stored(files,dir){
  files.family.inputs.sort((a,b)=>compare(a.source,b.source))
  for(const [name,value] of Object.entries(files)){
    const gz=name.endsWith('.gz')
    yield [join(dir,gz?name:name+'.json'),gz?value:json(value)]
  }
}
function matches(path,bytes){
  const text=b=>path.endsWith('.gz')?gunzipSync(b):Buffer.from(b)
  assert(text(fs.readFileSync(path)).equals(text(bytes)),'input drift '+path)
}
export const directory=root=>join(root,'tools/things',owner,'placements',family)
export function survey(action,root,files=inventory(),beforeSwitch){
  fs.mkdirSync(root,{recursive:true})
  root=fs.realpathSync(root)
  assert(!(root+sep).startsWith(fs.realpathSync('.')+sep),'private fixture root required')
  const dir=directory(root)
  fs.mkdirSync(dir,{recursive:true})
  for(const [path,bytes] of stored(files,dir)){
    if(action==='check')matches(path,bytes)
    else fs.writeFileSync(path,bytes)
  }
  return run(action,owner,family,{root,beforeSwitch,derive})
}
export function readBuildings(root,audit=false){
  const reader=readFamily(owner,family,{root,audit})
  const index=new Map()
  for(const row of reader.rows())for(const a of row.aliases){
    const k=json([a.source,a.feature])
    if(!index.has(k))index.set(k,new Set())
    index.get(k).add(row)
  }
  return {...reader,byAlias(source,feature,part){
    if(part===undefined){
      const matches=[...index.get(json([source,String(feature)]))??[]]
      if(matches.length>1)throw Error('ambiguous alias')
      return matches[0]
    }
    return reader.byAlias(source,feature,part)
  }}
}
// Build a private release including the companion page references. Nothing
// becomes visible to a reader until the whole directory has been verified.
export function release(action,root,packed){
  const files=extend(complete(inventory(),places()))
  const version=read(join(packed,'assets/things/world-streaming/start.json')).version
  const tiles=read('public/assets/campus.json').tiles
  if(action==='check'){
    for(const pair of stored(files,directory(root)))matches(...pair)
    const result=run('check',owner,family,{root,derive})
    pages(root,version,tiles,true)
    return result
  }
  if(action==='inspect')return survey(action,root,files)
  assert.equal(action,'build')
  root=resolve(root)
  const parent=fs.realpathSync(dirname(root))
  assert(!(parent+sep).startsWith(fs.realpathSync('.')+sep)&&!fs.existsSync(root),'choose a fresh private release directory')
  const stage=fs.mkdtempSync(join(parent,'.buildings-'))
  try{
    // Start from the published release, so its rows keep their history and any
    // that would disappear are reported.
    for(const dir of [join('tools/things',owner,'placements',family,'audit'),base])
      if(fs.existsSync(dir))fs.cpSync(dir,join(stage,dir),{recursive:true,filter:f=>!f.endsWith('/pages')})
    const result=survey('build',stage,files)
    pages(stage,version,tiles)
    pages(stage,version,tiles,true)
    assert.equal(readBuildings(stage).revision,result.revision)
    assert.equal(read(join(stage,base,'manifest.json')).revision,result.revision)
    fs.renameSync(stage,root)
    return result
  }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [, ,action,root,packed]=process.argv
  assert(root&&packed,'supply release root and packed game root')
  console.log(json(release(action,root,packed)))
}
