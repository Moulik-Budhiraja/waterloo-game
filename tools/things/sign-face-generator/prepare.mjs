import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {join,relative,resolve} from 'node:path'
import {sha} from '../asset-pipeline/measure.mjs'
import {compileSet,pins} from './compile.mjs'
import {entries,sources} from './entries.mjs'

const dir=import.meta.dirname
export const item='sign-face-generator'
const write=(file,data)=>writeFileSync(file,JSON.stringify(data,null,2)+'\n')
export function prepare(){
  const faces=compileSet(entries)
  const models=Object.groupBy(faces,x=>x.recipe.model)
  models['qa-clamp']=[{entry:{id:'clamp',source:sources.ontario},recipe:{bounds:[.108,.044,.018]},layout:null}]
  for(const [model,rows] of Object.entries(models)){
    const folder=join(dir,model),{bounds}=rows[0].recipe
    const {url,accessed:date}=rows[0].entry.source
    mkdirSync(folder,{recursive:true})
    writeFileSync(join(folder,'build.py'),"from pathlib import Path\nimport runpy\nrunpy.run_path(str(Path(__file__).resolve().parents[1]/'mesh.py'))\n")
    writeFileSync(join(folder,'curves.json'),JSON.stringify(Object.fromEntries(rows.map(f=>[f.entry.id,f.layout])))+'\n')
    const paths=['mesh.py','profile.mjs','panels.mjs','patterns.mjs','patterns.json','patterns.br','patterns.py','manual.py','manual.json','compile.mjs','prepare.mjs','verify.mjs','entries.mjs','street-names.json','shape.py','requirements.txt','fonts.json',...Object.keys(pins),
      model+'/curves.json',model+'/build.py','../../../src/things/sign-face-generator/finish.ts','../../../src/things/material-library/index.ts','../../../src/things/material-library/shader.ts','../../../src/things/asset-pipeline/index.ts']
    const inputs=paths.sort().map(name=>{
      const source=resolve(dir,name)
      return {path:relative(folder,source),sha256:sha(readFileSync(source))}
    })
    write(join(folder,'recipe.json'),{version:1,item,model,budget:Math.max(...bounds)<=.5?'small':'prop',seed:713,reference:'stop',
      origin:'mount',sources:[{url,date,dimensions:bounds,qualification:'undated installation, access date used'}],inputs,
      variants:rows.map(({entry:{id}})=>({id,tint:{},outputs:[0,1,2].map(i=>id+'-l'+i+'.glb')})),
      levels:[0,1,2].map(i=>({bounds,maxInstances:4,eligible:i===0})),
      parts:[{id:'panel',parent:null,slots:['sheet'],pivot:[0,0,0],mass:0,anchor:'bolted',status:'decorative',
        shapes:[],reason:'Collision belongs to the existing host post',intact:'panel',replacement:null}],
      slots:[{id:'sheet'}],sockets:[{id:'mount',part:'panel',center:[0,0,0],rotation:[0,0,0,1],size:[.108,.044,.001]}],
      clips:[],joints:[]})
  }
  return {models,faces}
}
if(process.argv[1]===import.meta.filename)console.log(Object.keys(prepare().models))
