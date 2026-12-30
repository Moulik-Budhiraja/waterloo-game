// node tools/things/patio-and-outdoor-furniture/pack.mjs ../raw
import {readFileSync as read,writeFileSync as write,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {define} from '../../../src/things/furniture-asset-contract/definition.ts'
import {extension,models,item} from '../../../src/things/patio-and-outdoor-furniture/catalogue.ts'
const digest=b=>createHash('sha256').update(b).digest('hex')
const input='tools/things/'+item+'/models.py',inputs=[{path:input,sha256:digest(read(input))}]
const palette=['#e7e2d2','#386886','#aa3937','#86b940']
const metals=['#393d40','#898f92','#725342','#d4c6ac']
const fabric=['#c4b99d','#314762','#823c43','#315e53']
const links={
 shell:'www.ikea.com/ca/en/p/skarpoe-armchair-outdoor-white-70234185/',
 family:'www.ikea.com/ca/en/p/vaermansoe-table-outdoor-dark-gray-90515684/',
 muskoka:'crpproducts.com/product/classic-adirondack-chair/',
 wicker:'www.ikea.com/ca/en/p/jutholmen-modular-corner-sofa-3-seat-outdoor-dark-gray-kuddarna-light-gray-beige-s49579829/',
 shade:'www.ikea.com/ca/en/p/hoegoen-patio-umbrella-gray-60515751/',
 gas:'amer.weber.com/en-us/products/spirit-e-210-gas-grill-liquid-propane-black-1501000',
 kettle:'amer.weber.com/en-us/products/original-kettle-charcoal-grill-22-black-741001',
 tower:'www.canadiantire.ca/en/pdp/for-living-ardens-patio-heater-0851554p.0851554.html'}
for(const name of models)for(const form of [0,1]){
 const model=name+'-'+form,dir='public/assets/things/'+item+'/'+model
 mkdirSync(dir,{recursive:true})
 const path=process.argv[2]+'/'+model+'-'
 const raw=JSON.parse(read(path+'0.json')),size=raw.model.slice(0,3),bounds=size.map(n=>n/1000)
 const parts=Object.entries(raw.parts).map(([id,{slots,shapes}])=>{
   const lid=id==='lid',parent=id==='frame'?null:['handle','disc'].includes(id)?'lid':id.startsWith('pillow')?'back-'+id.at(-1):'frame'
   const pivot=lid?(name==='gas'?[0,.9,-.25]:[0,.76,-.275]):id.startsWith('rib')?[0,2.39,0]:[0,0,0]
   return {id,slots,shapes,parent,pivot,mass:0,anchor:'free',status:'solid',intact:id,replacement:null}
 })
 const slots=[...new Set(parts.flatMap(p=>p.slots))].map(id=>({id}))
 const files={},levels=[0,1,2].map(i=>({bounds,maxInstances:64,eligible:i===0}))
 const variants=[0,1,2,3].map(i=>{
   const id='finish-'+i,tint={}
   for(const {id:k} of slots){
     const colour=({resin:palette,wood:palette,paint:metals,weave:metals,cloth:fabric})[k]
     if(colour)tint[k]=colour[i]
   }
   const outputs=levels.map((_,level)=>{
     const file=id+'-l'+level+'.glb',body=read(path+level+'.glb'),{cost}=JSON.parse(read(path+level+'.json'))
     write(dir+'/'+file,body)
     // Batches charge each surface once, to the first contributing part.
     const seen=new Set(),charges={}
     for(const p of parts){
       const before=seen.size
       for(const s of p.slots)seen.add(level?'batch':s)
       const draws=seen.size-before
       charges[p.id]={triangles:cost[p.id],colourDraws:draws,shadowDraws:draws}
     }
     files[file]={bytes:body.length,sha256:digest(body),textureBytes:0,parts:charges}
     return file
   })
   return {id,tint,outputs}
 })
 const asset={version:1,item,model,reference:'campus-bench',origin:'floor',seed:12345,budget:'prop',inputs,
   sources:[{date:'2026-12-25',url:'https://'+(links[name]??links.family),dimensions:bounds}],
   variants,levels,parts,slots,sockets:[],clips:[],joints:[],files}
 const data=extension(name,asset,raw)
 for(const p of parts)p.mass=data.roles.find(r=>r.id===p.id).grams/1000
 for(const v of variants){
   const check=define(asset,{...data,variant:v.id})
   if(!check.ok)throw Error(JSON.stringify(check.errors))
 }
 write(dir+'/manifest.json',JSON.stringify({asset,data})+'\n')
 console.log(model,parts.length,asset.sockets.length)
}
