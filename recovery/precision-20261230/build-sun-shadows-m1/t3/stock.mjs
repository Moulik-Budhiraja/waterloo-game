import {withViewBuild} from './source-ehIk7A/tools/build.mjs'
import {renameSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const keep=resolve('../views-stock')
await withViewBuild(resolve('..'),root=>{
 const bundle=readFileSync(resolve(root,'main.js'),'utf8')
 const packed=bundle.match(/packedData/g)?.length
 console.log({packed,sha256:createHash('sha256').update(bundle).digest('hex'),bytes:Buffer.byteLength(bundle)})
 assert(packed>=3,'Paving adapter absent!')
 assert(bundle.includes('walkVisibility'),'shadow filter absent')
 renameSync(root,keep)
})
console.log('Stock private view:',keep)
