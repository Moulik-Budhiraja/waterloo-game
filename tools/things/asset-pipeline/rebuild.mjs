import {mkdirSync,copyFileSync,symlinkSync,readFileSync,existsSync,writeFileSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {differences} from './differences.mjs'
import {sha,unpack} from './measure.mjs'

const recipes=new Map()
function add(script,names){
  for(const name of names.split(' ')){
    const path=name==='cycles'?'cycles.glb':'assets/'+name+'.glb'
    if(recipes.has(path))throw Error('Duplicate recipe '+path)
    recipes.set(path,'tools/'+script+'.py')
  }
}
for(const name of 'arts-steps bike-cage campus-bench campus-lamp campus-notices carwash coutts-steps device-models dog door-control door-surround edge-stones fountain grass grt lounge-seating moss mower patio-post picnic porcellino racks repair-stand satchel self-check sink study-props waste-station'.split(' '))add(name,name)
add('models','barista pedestrian reader runner scholar server student varsity wordmark')
add('neighbours','Bea Books Ivo Maya Nora')
add('vehicles','hatch sedan sport utility')
const scenes='things/asset-pipeline/compatibility/scenes'
add(scenes,'bench cycles exchange practice trail watcard')
add('stop-sign','stop')
add('world/findings/fix-system-bus-shift-play-1/equipment','equipment')
add('world/findings/fix-system-fleet-play-1/make','fleet visitor-hatch visitor-sedan visitor-utility')
add('world/findings/fix-system-fleet-play-1/exchange','fleet-exchange')
add('world/findings/fix-routines-home-build-integration-1/shirt','shirt')

export {recipes}
// Files an item exports outside the pipeline, with the arguments for each one.
const held='assets/things/held-props-and-grips/',loads='tools/things/held-props-and-grips/loads.py'
const gym='tools/things/gym-equipment/'
export const loose=new Map([
  ...['treadmill','elliptical','bike','rower','power-rack','bench','dumbbell-rack','cable-machine','kettlebell','mat','punching-bag','rolled-mat'].map(name=>[
    'assets/things/gym-equipment/'+name+'.glb',
    {script:gym+'build.py',args:['--',name],inputs:[gym+'models/'+name+'.py']}
  ]),
  ['assets/things/door-handling/belt.glb',{script:'tools/things/door-handling/belt.py',args:[]}],
  [held+'cup-qa.glb',{script:'tools/things/held-props-and-grips/cup.py',args:[]}],
  [held+'loads-qa.glb',{script:loads,args:[]}],
  ...['pedestrian','scholar','student'].map(style=>[held+'pack-'+style+'.glb',{script:loads,args:['--',style]}])
])

export async function rebuild(out,signal,only){
  if(only)for(const path of only)if(!recipes.has(path)&&!loose.has(path))throw Error('Unknown model '+path)
  const results={}
  const jobs=Array.from(new Set(recipes.values()),script=>({script,dir:script.slice(6,-3),
    args:script.endsWith('/make.py')?['--',null]:[],paths:Array.from(recipes).filter(([,s])=>s===script).map(([p])=>p)}))
  for(const [path,recipe] of loose)jobs.push({...recipe,dir:path.slice(7,-4),paths:[path]})
  for(const {script,dir,args,paths,inputs:extra=[]} of jobs){
    if(only&&!paths.some(p=>only.has(p)))continue
    const inputs=[script,...extra]
    if(script==='tools/'+scenes+'.py'){
      const base='tools/'+scenes+'/'
      inputs.push(base+'oak.jpg',...paths.map(p=>base+p.split('/').pop().replace('.glb','.json.gz')))
    }
    if(script==='tools/arts-steps.py')inputs.push('src/arts-steps.ts')
    if(script==='tools/porcellino.py'||script===loads)inputs.push('tools/models.py')
    if(script.endsWith('/make.py'))inputs.push('tools/vehicles.py')
    if(inputs.includes('tools/vehicles.py'))inputs.push('tools/models.py')
    if(script==='tools/waste-station.py')inputs.push('tools/waste-labels.mjs')
    const digests=Object.fromEntries(inputs.map(p=>[p,sha(readFileSync(p))]))
    for(const attempt of ['first','second']){
      signal.throwIfAborted()
      const cwd=resolve(out,attempt,dir)
      mkdirSync(join(cwd,'public/assets'),{recursive:true})
      for(const p of inputs){
        const dest=join(cwd,p)
        mkdirSync(dirname(dest),{recursive:true})
        copyFileSync(p,dest)
      }
      if(script==='tools/waste-station.py')symlinkSync(resolve('node_modules'),join(cwd,'node_modules'))
      const child=spawn('blender',['-b','--factory-startup','--python-exit-code','1','-P',script,...args.map(a=>a??cwd)],
        {cwd,env:{...process.env,BLEND_OUT:'',TMPDIR:cwd},stdio:['ignore','pipe','pipe']})
      let log=''
      for(const stream of [child.stdout,child.stderr])stream.on('data',b=>log+=b)
      const stop=()=>child.kill('SIGKILL')
      signal.addEventListener('abort',stop,{once:true})
      const [code]=await once(child,'close')
      signal.removeEventListener('abort',stop)
      signal.throwIfAborted()
      writeFileSync(join(cwd,'build.log'),log)
      for(const path of paths){
        const file=join(cwd,path==='assets/shirt.glb'?'shirt.glb':'public/'+path)
        const row=results[path]??={script,dir,inputs:digests}
        try{
          if(code!==0||!existsSync(file))throw Error('Blender exit '+code+' or missing export')
          const b=readFileSync(file)
          row[attempt]={digest:sha(b),canonical:unpack(b,true).canonical}
          if(attempt==='second'){
            row.shipped=unpack(readFileSync('public/'+path),true).canonical
            if(row.first.canonical&&row.first.canonical!==row.second.canonical)
              row.changedStreams=differences(out,path,dir)
            row.matches=!!row.first.canonical&&row.first.canonical===row.second.canonical&&row.second.canonical===row.shipped
          }
        }catch(e){row[attempt]={error:e.message}}
      }
      writeFileSync(join(out,'rebuild.json'),JSON.stringify(results,null,2))
    }
  }
  return results
}
