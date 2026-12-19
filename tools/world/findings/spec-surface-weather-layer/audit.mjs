// Run from the synchronized source root. This reads the current revision only.
import {readFileSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
const read=p=>readFileSync(p,'utf8')
const data=JSON.parse(read('public/assets/campus.json'))
const entries=readdirSync('design/wishlist').filter(p=>p.endsWith('.json')).sort().flatMap(p=>JSON.parse(read('design/wishlist/'+p)))
const users=entries.filter(t=>t.deps?.includes('surface-weather-layer')).map(t=>t.id)
console.log('Dependents',users.length,users.join(', '))
for(const key of ['tiles','blocks','streets','areas','props','trees','parking'])console.log(key,data[key].length)
console.log('Unique tile keys',new Set(data.tiles).size)
console.log('Tree rows within 12 m of E7 pose',data.trees.filter(([x,z])=>Math.hypot(x-165.0124,z+371.311)<12))
const groups={
  shaders:/\b(?:skyExposure|glints|raisedPaving|snowCover|snowpack|wetness|clearCoat|_wet|roadWet)\b/,
  clients:/\b(?:gfx|graphics)\??\.(?:walls|material)\b|\b(?:new (?:Woods|Motors|Grass|Graphics|Atmosphere)|\.motors\.weather)\b/,
  materials:/\b(?:Mesh(?:Standard|Basic|Physical|Lambert|Phong)Material|ShaderMaterial|onBeforeCompile)\b/,
  imports:/['"][^'"]*\/(?:graphics|trees|grass|park-planting|motors|light-rail|atmosphere|shelter|horizon|aerial|aerial-park)\.ts['"]/,
  capture:/\bwalk\.(?:freeze|go|render|environmentQA)\b|\bwithViewBuild\b|waterloo\.atmosphere\.v1/
}
for(const root of ['src','tests','tools']){
 const paths=readdirSync(root,{recursive:true,withFileTypes:true}).filter(e=>e.isFile()&&/\.(?:m?js|ts)$/.test(e.name)).map(e=>join(e.parentPath,e.name)).sort()
 const rows=[]
 for(const p of paths){
   const source=read(p)
   const tags=Object.keys(groups).filter(k=>groups[k].test(source))
   if(tags.length)rows.push(p+' '+tags.join(' '))
 }
 console.log(root,rows.length)
 console.log(rows.join('\n'))
}
