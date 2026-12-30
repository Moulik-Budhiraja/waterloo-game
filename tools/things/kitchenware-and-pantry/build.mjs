import {catalogue} from '../../../src/things/kitchenware-and-pantry/index.ts'
import {measure,sha} from '../asset-pipeline/measure.mjs'
import {readAsset} from '../../../src/things/asset-pipeline/index.ts'
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
const item='kitchenware-and-pantry',art='tools/things/'+item+'/models.py'
const out=resolve(process.argv[2])
if((out+sep).startsWith(resolve('.')+sep))throw Error('external output required')
mkdirSync(out,{recursive:true})
const metres=v=>v.map(x=>x/1000),rotation=[0,0,0,1]
const recipes=catalogue().filter(r=>!r.food).map(unit=>{
 const {key:id,size,mass,grips,centre,lid,form}=unit,bounds=metres(form==='mug'?[100,100,74]:size)
 const socket=(id,xyz,size=[4,4,4])=>({id,part:'pantry',center:metres(xyz),rotation,size:metres(size)})
 const sockets=[socket('support',[0,0,0]),...grips.map((g,i)=>socket('grip-'+(i||grips.length===1?'right':'left'),g))]
 if(lid)sockets.push(socket('lid',[0,lid,0]))
 if(["tray","rack"].includes(form)){
  sockets.push(socket("stance",[0,0,440],[350,500,320]),socket("facing",[0,0,10]))
  for(let j=0;j<4;j++)sockets.push(socket("cell-"+j,[(j-1.5)*(form==="tray"?83:54),form==="tray"?27.5:61,0],form==="tray"?[75,45,240]:[49,110,53]))
 }
 const sources={purchase:'oftast-side-plate-white-60318939',mug:'faergklar-mug-glossy-beige-60479437',saucepan:'ikea-365-saucepan-with-lid-stainless-steel-20577915'}
 const url=sources[form]?'https://www.ikea.com/ca/en/p/'+sources[form]+'/':'https://uwaterloo.ca/campus-housing/movein-guide'
 return {unit,version:1,item,model:id,budget:'small',seed:421,reference:'campus-bench',origin:'support',
  sources:[{url,date:'2026-12-25',dimensions:bounds,inferred:true,measured:({purchase:'19 cm diameter',saucepan:'17 x 10 cm body, 35 cm overall',mug:'370 ml comparison only'})[form],axes:'mm x/up/front to metres',revision:1}],
  inputs:[{path:'../models.py',sha256:sha(readFileSync(art))}],
  variants:[{id,tint:{},outputs:[0,1,2].map(i=>id+'-l'+i+'.glb')}],
  levels:[128,512,4096].map((maxInstances,i)=>({maxInstances,bounds,eligible:!i})),
  parts:[{id:'pantry',parent:null,slots:['finish'],pivot:[0,0,0],mass:mass/1000,anchor:'free',
   status:'solid',shapes:[{id:'body',type:'box',center:metres([centre,size[1]/2,0]),rotation,size:metres(size)}],intact:'pantry',replacement:null}],
  slots:[{id:'finish'}],sockets,joints:[],clips:[]}
})
writeFileSync(out+'/recipes.json',JSON.stringify(recipes))
execFileSync('blender',['-b','-t','2','--factory-startup','--python-exit-code','1','--python',art,'--',out+'/recipes.json',out],{stdio:'inherit'})
let bad=0
for(const a of recipes){
 const dir=out+'/'+a.model,files={}
 try{
 for(const [i,name] of a.variants[0].outputs.entries()){
  files[name]=await measure(a,dir,name,i)
  if(files[name].triangles>[768,256,96][i])throw Error('detail limit')
 }
 writeFileSync(dir+'/manifest.json',JSON.stringify(readAsset({...a,files}))+'\n')
 if(process.argv.includes('--publish'))cpSync(dir,'public/assets/things/'+item+'/'+a.model,{recursive:true})
 }catch(e){bad++;console.error(a.model,e.message)}
}
if(bad)throw Error(bad+' failures')
