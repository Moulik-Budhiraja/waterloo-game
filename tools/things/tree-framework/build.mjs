// node tools/things/tree-framework/build.mjs OUT [--publish]
// Grow the six rest trees twice in clean Blender processes, decode and check
// every level, and compare it with the shipped files. --publish replaces them.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {habits,SPRIGS} from '../../../src/things/tree-framework/growth.ts'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {measure,sha} from '../asset-pipeline/measure.mjs'

const item='tree-framework',art='tools/things/'+item+'/grow.py',shipped='public/assets/things/'+item
const publish=process.argv.includes('--publish'),out=resolve(process.argv[2])
// The height of the first survey tree that grows from a record.
const height=9.74,ceilings=[8192,2048,8]
const woods=['bark','bark','bark-far'],blades=['blade','blade-mid','blade-far']
const recipes=habits.flatMap(({key,knots,...h})=>[0,1].map(variant=>
  ({...h,model:key+'-'+'ab'[variant],variant,height,sprigs:SPRIGS,woods,blades})))
function manifest({model,variant,whorl},{axes,bounds,sockets,foot,sprigs}){
  const rotation=[0,0,0,1],sheet=(sprigs,reason)=>({sides:'both',boundaryEdges:4*sprigs,reason})
  const part=(id,slots,rest)=>({id,parent:null,slots,pivot:[0,0,0],mass:0,intact:id,replacement:null,...rest})
  return {version:1,item,model,budget:'section',seed:51071,reference:'campus-bench',origin:'grade',
    sources:[{url:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/ArcGIS/rest/services/Street_Tree_Inventory/FeatureServer/0',
      date:'2026-09-16',dimensions:bounds[0],inferred:true}],
    inputs:[{path:'../grow.py',sha256:sha(readFileSync(art))}],
    variants:[{id:model,tint:{},outputs:[0,1,2].map(i=>model+'-l'+i+'.glb')}],
    // The smaller levels wait for matched views from the flight milestone.
    levels:bounds.map((bounds,i)=>({bounds,maxInstances:16190,eligible:i===0})),
    parts:[
      part('stem',['bark','bark-far'],{anchor:'buried',status:'solid',
        shapes:[{id:'trunk',type:'capsule',center:[0,0,0],rotation,radius:foot,a:[0,foot,0],b:[0,height-foot,0]}]}),
      part('sprays',blades,{anchor:'rigid',status:'decorative',reason:'Leaves give way to a walker',shapes:[]})
    ],
    slots:[{id:'bark'},{id:'bark-far',sheet:sheet(1,'The distant stem is one cutout')},
      ...blades.map((id,i)=>({id,sheet:sheet(sprigs[i],'Blades are cut out of a folded print')}))],
    sockets:sockets.map(([id,center])=>({id,part:'stem',center,rotation,size:[.05,.05,.05]})),joints:[],clips:[],
    growth:{version:1,height,variant,axes}}
}
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep),'Build outside the source tree')
const plan=join(out,'recipes.json')
writeFileSync(plan,JSON.stringify(recipes))
const blender=args=>execFileSync('blender',args,{encoding:'utf8',maxBuffer:1<<26})
assert.equal(blender(['--version']).split('\n')[0],'Blender 5.3.1')
let prior
for(const pass of ['a','b']){
  const built={}
  blender(['-b','-t','2','--factory-startup','--python-exit-code','1','--python',art,'--',plan,join(out,pass)])
  for(const r of recipes){
    const root=join(out,pass,r.model),a=manifest(r,JSON.parse(readFileSync(join(root,'growth.json')))),files={}
    for(const [level,name] of a.variants[0].outputs.entries()){
      try{files[name]=await measure(a,root,name,level)}catch(e){throw Error(name+': '+e.message)}
      assert(files[name].triangles<=ceilings[level]&&files[name].colourDraws===2,name+' exceeds its budget')
    }
    built[r.model]=readAsset({...a,files})
    writeFileSync(join(root,'manifest.json'),JSON.stringify(built[r.model])+'\n')
  }
  if(prior)assert.deepEqual(built,prior,'The two builds differ')
  prior=built
}
let bytes=0
for(const [model,{files}] of Object.entries(prior))for(const name of ['manifest.json',...Object.keys(files)]){
  const made=join(out,'b',model,name),target=join(shipped,model,name)
  if(publish){mkdirSync(join(shipped,model),{recursive:true});cpSync(made,target)}
  assert.equal(sha(readFileSync(target)),sha(readFileSync(made)),target+' is out of date')
  bytes+=readFileSync(made).length
}
console.log(Object.values(prior).flatMap(a=>Object.entries(a.files)).map(([name,f])=>[name,f.triangles,f.bytes].join(' ')).join('\n'))
console.log('Built twice and matched',recipes.length,'trees,',bytes,'bytes')
