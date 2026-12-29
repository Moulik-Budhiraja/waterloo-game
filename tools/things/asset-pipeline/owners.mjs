import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {recipes,loose} from './rebuild.mjs'
import {solids} from '../../../src/things/crafting-interface/solids.ts'
import {inserts} from '../../../src/things/laser-cutting-and-cnc/exports.ts'
import {routers} from '../../../src/things/laser-cutting-and-cnc/routerAssets.ts'
import {exportsByKind} from '../../../src/things/makerspace-equipment/exports.ts'

export const things='assets/things/'
const folders=p=>existsSync(p)?readdirSync(p,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort():[]
// These exporters write pipeline manifests for several models in one Blender
// scene. They don't implement the per-model recipe/build.py CLI.
function familyScript(item,model,inputs){
  // A single item-local Python input identifies the authoring scene. Never
  // execute manifest paths or infer ownership from arbitrary files on disk.
  const names=inputs.flatMap(({path})=>{
    for(const prefix of ['../','tools/things/'+item+'/'])if(path.startsWith(prefix)){
      const name=path.slice(prefix.length)
      if(/^[a-z][a-z0-9_-]*\.py$/.test(name))return [name]
    }
    return []
  })
  if(names.length===1)return names[0]
  switch(item){
    case 'animal-rigs-and-locomotion':case 'bar-counters-and-taps':
    case 'checkout-counters-and-tills':case 'dog-breeds':case 'toys-and-kids-items':return 'build.py'
    case 'home-electronics':return ['tube','compact','full','standing'].includes(model)?'sets.py':'devices.py'
    case 'storefront-kit':return model==='lester'?'lester.py':'families.py'
  }
}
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
      const family=familyScript(item,model,asset.inputs)
      const script=[key+'/build.py',item+'/build.mjs',...family?[item+'/'+family]:[]].map(p=>join(tools,p)).find(p=>existsSync(p))
      if(!script)throw Error('Missing build script')
      models.push({key,script,asset,family:!!family&&script===join(tools,item,family)})
    }catch(e){errors.push({path,error:e.message})}
  }
  return {models,errors}
}
// Nonstandard item packs have their own validators. Declare expected outputs
// independently of the disk walk so missing and stray files remain detectable.
export function itemExports(tools='tools/things'){
  const groups=JSON.parse(readFileSync(new URL('./item-exports.json',import.meta.url)))
  const entries=[]
  function register(source,paths){
    const script=join(tools,source),base=things+source.split('/')[0]+'/'
    if(!existsSync(script))throw Error('Missing item exporter '+script)
    for(const path of paths)entries.push([base+path,script,'item'])
  }
  // These exporters already write the runtime inventory alongside the models.
  register('crafting-interface/solids.py',Object.values(solids).map(id=>id+'.glb'))
  for(const [source,models] of [
    ['makerspace-equipment/machines.py',exportsByKind],
    ['laser-cutting-and-cnc/inserts.py',inserts],
    ['laser-cutting-and-cnc/routers.py',routers]
  ])register(source,Object.entries(models).flatMap(([name,files])=>Object.keys(files).map(file=>name+'/'+file)))
  for(const [source,variants] of Object.entries(groups)){
    const paths=[]
    for(const [variant,names] of Object.entries(variants))for(const name of names.split(' ')){
      if(variant==='single')paths.push(name+'.glb')
      else for(const level of [0,1,2])paths.push(name+'/'+variant+'-l'+level+'.glb')
    }
    register(source,paths)
  }
  return entries
}
// Rows of path, script, kind and, for a published file, its model and level.
export function owners(models){
  return [...Array.from(recipes,([p,script])=>[p,script,'legacy']),
    ...Array.from(loose,([p,{script}])=>[p,script,'loose']),
    ...models.flatMap(({key,script,asset})=>asset.variants.flatMap(v=>v.outputs.map((name,level)=>
      [things+key+'/'+name,script,'published',{key,asset,level,file:asset.files[name]}])))]
}
