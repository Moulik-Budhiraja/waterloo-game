// Batch sibling recipes in one Blender process per clean pass on low-memory machines.
// The export and validators are shared with asset.mjs. Bottle also has a standalone
// pipeline entry for the standard CLI and review rig.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync,realpathSync,cpSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import {families,physical,anchor} from '../../../src/things/food-and-drink-items/catalogue.ts'
import {measure,sha} from '../asset-pipeline/measure.mjs'
import {readAsset,peakCost} from '../../../src/things/asset-pipeline/index.ts'

const item='food-and-drink-items',base='tools/things/'+item,pub='public/assets/things/'+item
const art=base+'/servings.py'
const put=(p,v)=>writeFileSync(p,JSON.stringify(v)+'\n')
function recipe(rows){
 const r=rows[0],{form:model,net,tare,body,drink,round}=r
 const [w,h,d]=r.size,metres=mm=>mm.map(x=>x/1000),bounds=metres(r.size)
 const {grip:[gx,gy,gz]}=physical(r,r.count),rotation=[0,0,0,1]
 const socket=(id,...pos)=>({id,part:'serving',center:metres(pos),rotation,size:[.004,.004,.004]})
 const sockets=[socket('grip-left',-gx,gy,gz),socket('grip-right',gx,gy,gz),socket('support',0,0,0),
  socket('label',0,body/2,d/2),socket(drink?'lip':'bite',0,h,model==='straw'?0:drink?d*.43:0)]
 if(drink||['hinge','dome','tin','tub'].includes(model))sockets.push(socket('lid',0,model==='hinge'||model==='dome'?32.2:drink?body:h-3,drink?0:-d/2))
 if(['takeout','bowl','plate'].includes(model))sockets.push(socket('utensil',w*.32,h*.85,0))
 const shapes=round?[{id:'body',type:'hull',center:[0,0,0],rotation,vertices:[0,h].flatMap(y=>
  Array.from({length:16},(_,i)=>metres([Math.sin(i*Math.PI/8)*w/2,y,Math.cos(i*Math.PI/8)*d/2])))}]:
  [{id:'body',type:'box',center:metres([0,h/2,0]),size:bounds,rotation}]
 const pack=['hinge','dome'].includes(model)
 return {version:1,item,model,budget:'small',seed:421,reference:'campus-bench',origin:'support',
  sources:[{url:pack?anchor:model==='takeout'?'https://lazeezshawarma.com/menu?category=half-half':'https://wusa.ca/services/food-retail/',
   date:pack?'2024-01-01':'2026-12-20',dimensions:bounds,inferred:!pack}],
  inputs:[{path:'../servings.py',sha256:sha(readFileSync(art))}],
  variants:rows.map(({key:id,print,name,variant})=>({id,print,name,variant,tint:{},outputs:[0,1,2].map(i=>id+'-l'+i+'.glb')})),
  levels:[128,512,4096].map((maxInstances,i)=>({maxInstances,bounds,eligible:i===0})),
  parts:[{id:'serving',parent:null,slots:['finish'],pivot:[0,0,0],mass:(tare+net)/1000,anchor:'free',
   status:'solid',shapes,intact:'serving',replacement:null}],slots:[{id:'finish'}],sockets,joints:[],clips:[],
  food:{size:r.size,net,tare,count:r.count,body,drink,fold:r.fold,round,under:r.under}}
}
const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const recipes=families.map(recipe)
put(join(out,'recipes.json'),recipes)
const run=(args)=>execFileSync('blender',args,{encoding:'utf8'})
const blender=run(['--version']).split('\n').slice(0,8)
assert.equal(blender[0],'Blender 5.3.1')
let prior
for(const pass of ['a','b']){
 const dir=join(out,pass)
 mkdirSync(dir,{recursive:true})
 console.log(run(['-b','-t','2','--factory-startup','--python-exit-code','1','--python',art,'--',join(out,'recipes.json'),dir]))
 const summary={}
 for(const a of recipes){
  const root=join(dir,a.model),files={}
  for(const v of a.variants)for(const [i,name] of v.outputs.entries()){
   try{files[name]=await measure(a,root,name,i)}
   catch(e){throw Error(name+': '+e.message)}
   assert(files[name].triangles<=[768,256,96][i],name+' '+files[name].triangles)
  }
  const manifest=readAsset({...a,files,sections:JSON.parse(readFileSync(root+'/sections.json'))})
  const peak=Object.fromEntries(a.variants.map(v=>[v.id,peakCost(manifest,v.id)]))
  put(root+'/manifest.json',{...manifest,peak})
  summary[a.model]={files,sections:manifest.sections}
 }
 if(prior)assert.deepEqual(summary,prior)
 prior=summary
}
const publish=process.argv.includes('--publish')
for(const a of recipes){
 const root=join(out,'b',a.model)
 if(publish)mkdirSync(join(pub,a.model),{recursive:true})
 for(const name of ['manifest.json',...Object.keys(prior[a.model].files)]){
  const target=join(pub,a.model,name)
  if(publish)cpSync(join(root,name),target)
  assert.equal(sha(readFileSync(target)),sha(readFileSync(join(root,name))))
 }
 if(publish&&a.model==='bottle')put(base+'/bottle/recipe.json',{...a,sections:prior[a.model].sections})
}
put(join(out,'build.json'),{blender,platform:process.platform,arch:process.arch,summary:prior})
console.log('Decoded and matched',recipes.length,'families',recipes.flatMap(a=>a.variants).length,'recipes')
