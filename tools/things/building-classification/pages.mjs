import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {hash,json} from '../placement-data/records.mjs'
import {unpack} from '../../../src/things/placement-data/packed.ts'
const directory='assets/things/building-classification/placements/footprints'
export const base='public/'+directory
// One published file of the family as plain data: the manifest, a page or a cell.
// Any other JSON passes through `parse` unchanged.
export function parse(bytes){
 const data=JSON.parse(bytes)
 return data.packed===1?unpack(data):data
}
export const read=file=>parse(fs.readFileSync(join(base,file)))
export function pages(root,version,keys,check=false){
 return packPages(join(root,'public'),version,keys,check)
}
export function packPages(out,version,keys,check=false,from=out){
 const dir=join(from,directory),manifest=JSON.parse(fs.readFileSync(join(dir,'manifest.json')))
 assert(/^[a-f0-9]{64}$/.test(version))
 const refs=new Map(manifest.cells.map(c=>[c.x+'_'+c.z,c]))
 const path=join(out,directory,'pages')
 if(!check)fs.mkdirSync(path,{recursive:true})
 for(const key of new Set([...keys,...refs.keys()])){
  assert(/^-?\d+_-?\d+$/.test(key))
  const cell=refs.get(key)??null
  const payload={version,key,revision:manifest.revision,cell,bytes:cell?fs.statSync(join(dir,cell.file)).size:0}
  const bytes=json({payload,digest:hash(json(payload))})
  const file=join(path,key+'.json')
  if(check)assert.equal(fs.readFileSync(file,'utf8'),bytes)
  else fs.writeFileSync(file,bytes)
 }
}
