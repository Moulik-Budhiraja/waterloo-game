import {build} from '../asset-pipeline/asset.mjs'
import {readdirSync} from 'node:fs'
import {resolve} from 'node:path'

const [out,...keys]=process.argv.slice(2)
const all=readdirSync('tools/things/firearms',{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)
for(const key of keys.length?keys:all){
  console.log(key)
  try{const m=await build('firearms/'+key,resolve(out,key),{publish:true})
  console.log(Object.values(m.files).map(f=>f.triangles))}catch(e){console.error(e.message);process.exitCode=1}
}
