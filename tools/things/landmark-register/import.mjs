import {ledger,expand} from './city.mjs'
import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {run,readFamily} from '../placement-data/cli.mjs'
import {json,hash,compare,key,dates} from '../placement-data/records.mjs'
import {project} from '../placement-data/geometry.mjs'

const owner='landmark-register',family='sites'
export const assets='public/assets/things/'+owner,inputs='tools/things/'+owner+'/placements/sites'
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
const metres=p=>project(p.slice(1,3),'EPSG:4326').map(n=>n/100)
export function survey(){
  const controls=read(new URL('../../world/findings/spec-landmark-register/controls.json',import.meta.url))
  const ledger=read(new URL('./ledger.json',import.meta.url))
  return {...controls,...ledger}
}
function compile(data,root){
  const {snapshot,credit,ways,parts,mentions,total,places}=data
  dates(snapshot)
  assert.equal(mentions.length,total,'truncated directory')
  assert.equal(new Set(mentions.map(m=>m.key)).size,total)
  assert.equal(new Set(places.map(p=>p.id)).size,places.length)
  assert.equal(new Set(parts.map(p=>p.key)).size,parts.length)
  assert.equal(new Set(parts.map(p=>p.way)).size,ways.length)
  assert.equal(new Set(ways.map(w=>w.id)).size,ways.length)
  for(const m of mentions)assert(m.phrase&&m.item&&places.some(p=>p.id===m.place))
  const digest=hash(json(data))
  const dir=join(root,inputs)
  fs.mkdirSync(dir,{recursive:true})
  const config={version:1,owner,family,sources:{},coverage:[],inputs:[],decisions:{}}
  const records=places.map(place=>{
    const {id,addressWay}=place
    const tags=ways.find(w=>w.id===addressWay).tags
    const address={number:tags['addr:housenumber'],street:tags['addr:street'],unit:null,
      province:'ON',postal:tags['addr:postcode']}
    const city=tags['addr:city']
    const links=mentions.filter(m=>m.place===id)
    assert(key(id)&&links.length&&address.number&&address.street&&address.postal)
    const shapes=parts.filter(p=>p.place===id).map(part=>{
      const w=ways.find(w=>w.id===part.way)
      const {ring,timestamp,version}=w
      dates(timestamp.slice(0,10))
      assert(version>0&&ring.length===part.positions,'missing way member')
      assert.deepEqual(ring[0],ring.at(-1),'open way')
      const feature='way/'+w.id,source=part.key
      const url='https://api.openstreetmap.org/api/0.6/'+feature+'/full.json'
      config.sources[source]={publisher:'OpenStreetMap contributors',credit,url,locator:feature+' v'+version,
        date:timestamp.slice(0,10),meaning:'edit',retrieved:snapshot,kind:'osm',licence:'https://www.openstreetmap.org/copyright'}
      const nodes=ring.slice(0,-1).map(([id,lon,lat,entrance])=>({type:'node',id,lon,lat,...entrance&&{tags:{entrance}}}))
      const elements=[...nodes,{type:'way',id:w.id,nodes:ring.map(p=>p[0]),timestamp,version,tags:w.tags}]
      const file=source+'.json'
      fs.writeFileSync(join(dir,file),json({elements}))
      const entrances=ring.slice(0,-1).filter(p=>p[3]).map(p=>({node:p[0],kind:p[3],point:metres(p)}))
      const anchor=(ring.find(p=>p[3]==='main')??ring[0]).slice(1,3)
      const storeys=part.kind==='grounds'?0:Number(w.tags['building:levels'])
      assert(Number.isInteger(storeys)&&storeys>=0)
      config.inputs.push({source,file,adapter:'osm',area:true,select:[feature],count:1,map:{},
        defaults:{id:source,variant:part.kind,city,anchor,confidence:'observed',support:{kind:'ground',offset:0},
          attributes:{places:[id],digest,version,storeys}}})
      config.coverage.push({city,state:'partial',sources:[source],date:snapshot,gaps:['Selected survey controls only'],
        geometry:{type:'Polygon',coordinates:[ring.map(metres)]}})
      return {id:owner+'/sites/'+source,kind:part.kind,block:part.block??null,way:w.id,version,url,
        edited:timestamp,snapshot,credit,confidence:'observed',storeys,basements:w.tags['building:levels:underground']??null,
        roofLevels:w.tags['roof:levels']===undefined?null:Number(w.tags['roof:levels']),
        levels:Array.from({length:storeys},(_,i)=>i),entrances}
    })
    assert(shapes.length&&shapes.some(p=>p.way===addressWay))
    return {...place,address,city,mentions:links,parts:shapes}
  })
  assert.equal(config.inputs.length,parts.length)
  const totalParts=data.city?expand(data.city,records,config,dir,digest):parts.length
  fs.writeFileSync(join(dir,'family.json'),json(config))
  const {revision}=run('build',owner,family,{root})
  const layer=readFamily(owner,family,{root})
  assert.equal(layer.rows().length,totalParts)
  for(const p of parts){
    const row=layer.byAlias(p.key,'way/'+p.way)
    assert.equal(row,layer.get(owner+'/sites/'+p.key))
    assert.deepEqual(row.geometry.coordinates,[ways.find(w=>w.id===p.way).ring.map(metres)])
  }
  if(!data.city)assert.deepEqual(layer.query([1360,420,1450,490]).map(r=>r.attributes.places),[['waterloo-public-library-main']])
  fs.writeFileSync(join(root,assets,revision+'.json'),json({revision,digest,records}))
  return revision
}

// Compile in isolation so the placement writer cannot prune the previous release.
export function publish(data,dest,scratch,beforeSwitch){
  for(const field of ['ways','parts','mentions','places'])data[field].sort((a,b)=>compare(a.key??a.id,b.key??b.id))
  const stage=fs.mkdtempSync(join(scratch,'survey-'))
  const manifest=assets+'/placements/sites/manifest.json'
  try{
    const revision=compile(data,stage)
    const files=fs.readdirSync(stage,{recursive:true}).filter(f=>fs.statSync(join(stage,f)).isFile()&&f!==manifest)
    beforeSwitch?.()
    for(const file of [...files.sort(),manifest]){
      const path=join(dest,file)
      fs.mkdirSync(resolve(path,'..'),{recursive:true})
      fs.renameSync(join(stage,file),path)
    }
    return revision
  }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
if(resolve(process.argv[1]??'')===fileURLToPath(import.meta.url))console.log(publish({...survey(),city:ledger()},process.argv[2]??'.','..'))
