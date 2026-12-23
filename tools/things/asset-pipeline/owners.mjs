import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {recipes,loose} from './rebuild.mjs'

export const things='assets/things/'
const folders=p=>existsSync(p)?readdirSync(p,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort():[]
// A model published through the pipeline owns the files its manifest lists, so
// a new one joins the catalogue without an entry here. Its source is its own
// build.py, or a build.mjs that its item shares between models.
export function published(root='public',tools='tools/things'){
  const models=[],errors=[]
  for(const item of folders(join(root,things)))for(const model of folders(join(root,things,item))){
    const key=item+'/'+model,path=things+key+'/manifest.json'
    if(!existsSync(join(root,path)))continue
    try{
      const data=JSON.parse(readFileSync(join(root,path)))
      if(data.item!==item||data.model!==model)continue
      const asset=readAsset(data)
      const script=[key+'/build.py',item+'/build.mjs'].map(p=>join(tools,p)).find(p=>existsSync(p))
      if(!script)throw Error('Missing build script')
      models.push({key,script,asset})
    }catch(e){errors.push({path,error:e.message})}
  }
  return {models,errors}
}
// Rows of path, script, kind and, for a published file, its model and level.
export function owners(models){
  return [...Array.from(recipes,([p,script])=>[p,script,'legacy']),
    ...Array.from(loose,([p,{script}])=>[p,script,'loose']),
    ...models.flatMap(({key,script,asset})=>asset.variants.flatMap(v=>v.outputs.map((name,level)=>
      [things+key+'/'+name,script,'published',{key,asset,level,file:asset.files[name]}])))]
}
