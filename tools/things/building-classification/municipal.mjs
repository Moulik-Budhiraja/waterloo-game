import {openContact} from './contacts.mjs'
// Stage municipal observations only. These identities are candidates until the
// cross-source review closes. Never switch the game's published release here.
import fs from 'node:fs'
import {join,sep} from 'node:path'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {observations} from '../placement-data/adapters.mjs'
import {hash,json} from '../placement-data/records.mjs'
import {reader,partFile} from '../placement-data/audit.mjs'
import {project} from '../placement-data/geometry.mjs'
import {run} from '../placement-data/cli.mjs'
import {fixture,source,add,directory,readBuildings} from './survey.mjs'
import {base} from './pages.mjs'

const [, ,raw,root]=process.argv
fs.mkdirSync(root)
assert(!(fs.realpathSync(root)+sep).startsWith(fs.realpathSync('.')+sep))
const dir=directory(root),files=fixture(),family=files.family
fs.mkdirSync(dir,{recursive:true})
const log=fs.openSync(join(root,'observations.ndjson'),'wx')
const identities=new Set(),anchors=new Set(),counts={},excluded=[]
const record=(key)=>counts[key]=(counts[key]??0)+1
const read=(path,digest)=>{
 const bytes=fs.readFileSync(path)
 if(digest)assert.equal(hash(bytes),digest)
 return JSON.parse(bytes)
}
function convert(f){
 const rings=f.geometry?.rings
 if(!rings?.length)return {error:'missing rings'}
 const check=rings=>observations([{features:[{...f,geometry:{rings}}]}],
  {adapter:'arcgis',crs:'EPSG:26917',count:1,map:{},idField:'OBJECTID',defaults:{anchor:rings[0][0]}},{})[0].fields.geometry
 try{return {geometry:check(rings)}}catch(e){
  const clean=rings.map(r=>r.filter((p,i)=>!i||String(project(p,'EPSG:26917'))!==String(project(r[i-1],'EPSG:26917'))))
  try{return {geometry:check(clean),repair:'duplicate centimetres'}}catch{
   // Snap-round the original rings as a filled set. Keep every positive
   // component and reject larger changes or a collapsed footprint.
   return {error:e.message,raw:rings.map(r=>r.map(p=>project(p,'EPSG:26917')))}
  }
 }
}
const metres=p=>typeof p[0]==='number'?p.map(x=>x/100):p.map(metres)
for(const key of ['waterloo','kitchener']){
 const meta=read(join(raw,key+'.json')),date=meta.start.slice(0,10)
 const city=key==='waterloo'?'Waterloo':'Kitchener'
 const ids=new Set()
 for(const {file,digest,offset,count} of meta.pages){
  const {features,spatialReference}=read(join(raw,file),digest)
  assert.equal(spatialReference.wkid,26917)
  assert.equal(features.length,count)
  assert.equal(ids.size,offset)
  const rows=[]
  for(const f of features){
   const a=f.attributes,oid=a.OBJECTID
   assert(!ids.has(oid));ids.add(oid)
   const natural=key==='waterloo'?a.GLOBALID?.slice(1,-1).toLowerCase():a.BUILDINGID
   const id=key+'-'+(natural??'local-'+oid)
   assert(!identities.has(id),id);identities.add(id)
   record(a.STATUS)
   if(!natural)record('local '+a.STATUS)
   const row={id,oid,city,file,attributes:a}
   if(!['ACTIVE','BUILT'].includes(a.STATUS)){
    family.review.push({id,sources:[key],reason:a.STATUS})
    fs.writeSync(log,json({...row,pending:true}))
    continue
   }
   const c=convert(f)
   if(c.raw)Object.assign(c,openContact(oid,c.raw))
   if(!c.geometry&&c.raw){
    const fixed=JSON.parse(execFileSync('python3',[new URL('./snap.py',import.meta.url).pathname],{input:JSON.stringify(c.raw)}))
    if(fixed){
     try{
      const geometry={type:fixed.type,coordinates:metres(fixed.coordinates)}
      const anchor=geometry.type==='Polygon'?geometry.coordinates[0][0]:geometry.coordinates[0][0][0]
      c.geometry=observations([{id,geometry,anchor}],{adapter:'survey',count:1,map:{}},{})[0].fields.geometry
      c.repair='snap rounding'
     }catch{}
    }
   }
   if(c.error==='missing rings'&&a['SHAPE.AREA']===0&&a['SHAPE.LEN']===0){
    const reason='Void geometry in register. No conclusion about physical removal.'
    excluded.push({id,oid,reason})
    record('void')
    fs.writeSync(log,json({...row,excluded:reason}))
    continue
   }
   if(!c.geometry){
    record('rejected')
    family.review.push({id,sources:[key],reason:c.error})
    fs.writeSync(log,json({...row,...c}))
    continue
   }
   if(c.repair)record(c.repair)
   const geometry={type:c.geometry.type,coordinates:metres(c.geometry.coordinates)}
   const shell=geometry.type==='Polygon'?geometry.coordinates[0]:geometry.coordinates[0][0]
   const anchor=shell.find(p=>!anchors.has(String(p)))
   assert(anchor,id);anchors.add(String(anchor))
   rows.push({id:oid,geometry,anchor,properties:{id,file,repair:c.repair}})
   fs.writeSync(log,json({...row,geometry,repair:c.repair}))
  }
  const info={...source('City of '+city,'municipal',meta.url,'OBJECTID in '+key+' register',date),retrieved:date}
  add(files,key,info,rows,{map:{id:'id'},file})
  fs.writeFileSync(join(dir,file),json(rows))
  delete files[key]
 }
 assert.equal(ids.size,meta.count)
 family.sources[key].excluded=excluded.filter(r=>r.id.startsWith(key+'-'))
 family.sources[key].registerDigest=hash(fs.readFileSync(join(raw,key+'.json')))
}
fs.closeSync(log)
for(const r of readBuildings('.').rows())fs.appendFileSync(join(root,'campus.ndjson'),json({id:r.id,geometry:r.geometry}))
console.log(counts)
fs.writeFileSync(join(dir,'family.json'),json(family))
const {revision,counts:totals}=run('build',family.owner,family.family,{root})
const m=read(join(root,base,'manifest.json'))
const index=read(join(dir,'audit',revision+'.json'),m.auditDigest)
let bytes=0,verified=0
const audit=reader(index,p=>{
 const path=join(dir,'audit',partFile(p))
 bytes+=fs.statSync(path).size
 return read(path,p.digest)
})
for(const part of audit.each())for(const row of part.records){
 assert.equal(part.history(row).length,1)
 assert(identities.delete(row.id.split('/').pop()))
 verified++
}
assert.equal(verified,totals.total)
for(const {id} of excluded)assert(identities.delete(id))
for(const {id} of index.pending)assert(identities.delete(id))
assert.equal(identities.size,0)
console.log({revision,verified,parts:index.parts.length,bytes,cells:m.cells.length,pending:index.pending.length})
