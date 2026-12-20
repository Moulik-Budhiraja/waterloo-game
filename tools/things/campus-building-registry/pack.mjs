// Publish the same small, checked release to public and to isolated QA roots.
// An authenticated bucket covers every possible digest with its prefix, so an
// absent exact key is authoritative even on a plain static file server.
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,readFileSync,cpSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {hash,json} from '../placement-data/records.mjs'
import {postings,owner} from '../../../src/things/campus-building-registry/identity.ts'
import {controls} from './controls.mjs'
import {publish} from './release.mjs'

function summary(r){
 const {id,code,name,short,city,site,kind,parent,members,status,anchor,owner,responsibility,affiliations,floorCount,levelIds,municipal,successor}=r
 return {id,code,name,short,city,site,kind,parent,members,status,anchor,owner,responsibility,affiliations,floorCount,levelIds,municipal,successor}
}
export function directory(api){
 const pages=Array.from({length:256},(_,i)=>({release:api.revision,prefix:i.toString(16).padStart(2,'0'),ids:{},names:{}}))
 const page=key=>pages[parseInt(hash(key).slice(0,2),16)]
 const records=api.data.directory.filter(r=>r.status!=='excluded')
 for(const r of records)page(r.id).ids[hash(r.id)]=summary(r)
 for(const [key,hits] of postings(records)){
  page(key).names[hash(key)]={key,hits:hits.map(({r,rank})=>({r:summary(r),rank}))}
 }
 const files=new Map()
 const digests=pages.map(p=>{
  const raw=json(p)
  assert(Buffer.byteLength(raw)<=65536,'Directory bucket exceeds read budget')
  files.set(api.revision+'/'+p.prefix+'.json',raw)
  return hash(raw)
 })
 const header={version:1,release:api.revision,places:api.places.revision,entrances:api.entries.revision,digests}
 files.set('release.json',json({header,digest:hash(json(header))}))
 return files
}

export const assets='assets/things/'+owner
export async function pack(root,scratch,input=controls(),inputs){
 const work=mkdtempSync(join(scratch,'pack-'))
 try{
  const api=await publish(work,input)
  const dir=join(root,assets)
  const files=directory(api)
  if(inputs)cpSync(join(work,api.revision,'tools/things',owner,'placements'),inputs,{recursive:true})
  mkdirSync(join(dir,api.revision),{recursive:true})
  cpSync(join(work,api.revision,'public',assets,'placements'),join(dir,'placements'),{recursive:true})
  for(const [file,raw] of files)writeFileSync(join(dir,file),raw)
  return api
 }finally{rmSync(work,{recursive:true,force:true})}
}

// Check generated input against the current shared survey before shipping either build.
export async function verifyPack(root,scratch=root){
 const work=mkdtempSync(join(scratch,'.campus-check-'))
 try{
  const api=await publish(work,controls())
  const dir=join(root,assets)
  const read=file=>readFileSync(join(dir,file),'utf8')
  for(const [file,raw] of directory(api))assert(read(file)===raw,'Stale directory '+file)
  for(const family of ['places','entrances']){
   const path='placements/'+family+'/'
   const manifest=JSON.parse(read(path+'manifest.json'))
   assert.equal(manifest.revision,(family==='places'?api.places:api.entries).revision)
   const {revision,...body}=manifest
   assert.equal(hash(json(body)),revision)
   for(const {digest,file} of body.cells)assert.equal(hash(read(path+file)),digest)
  }
 }finally{rmSync(work,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const api=await pack('public',process.argv[2],controls(),'tools/things/'+owner+'/placements')
 console.log(api.revision,api.places.rows().length,api.entries.rows().length)
}
