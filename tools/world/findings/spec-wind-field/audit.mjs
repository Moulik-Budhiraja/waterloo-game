// Run from the synchronized source root. Line references include fixtures and incidental matches.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const items=load(),deps=items.filter(i=>i.deps.includes('wind-field'))
const data=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
console.log('# Wind integration inventory\n')
console.log(items.length+' entries have '+deps.length+' direct wind consumers. They are '+deps.map(i=>i.id).join(', ')+'.\n')
console.log('The '+data.date+' map has '+new Set(data.tiles).size+' distinct tiles, '+data.trees.length+' tree rows, '+data.blocks.length+' blocks, '+data.blocks.filter(b=>b.h>=24).length+' blocks at least 24 m tall and '+data.blocks.filter(b=>b.holes?.length).length+' blocks with holes.\n')
for(const [x,z] of [[-705,-654],[-695,-654],[379.68,-977.52],[-705,-694],[-299.89,-6.46]]){
 const edges=[]
 for(const b of data.blocks){
  for(const [i,[u,v]] of b.p.entries()){
   const [a,c]=b.p[(i+1)%b.p.length],dx=a-u,dz=c-v
   const t=Math.min(1,Math.max(0,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)))
   const d=Math.hypot(u+t*dx-x,v+t*dz-z)
   edges.push({d,id:b.id,h:b.h,top:b.h+b.base,i})
  }
 }
 const near=edges.sort((a,b)=>a.d-b.d).filter((e,i,all)=>all.findIndex(f=>f.id===e.id)===i).slice(0,4)
 console.log('At ('+x+', '+z+') the closest block boundaries in metres are '+near.map(e=>e.id+' edge '+e.i+' at '+e.d.toFixed(4)+' (height '+e.h+', roof '+e.top.toFixed(2)+')').join(', ')+'.\n')
}
const files=['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))
 .filter(n=>/\.(?:[cm]?js|ts|html|py)$/.test(n)&&!n.includes('/spec-wind-field/')).sort()
for(const [name,pattern] of [
 ['Weather, time and recording',/\bwind(?:X|Z|East|South)?\b|\b(?:breeze|gust|outlook|waterlooSun|weatherFeed|registerCapture)\b|waterloo\.(?:set|value|report)|waterloo\.atmosphere|\/conditions\b|environmentQA/],
 ['Consumers and geometry',/\b(?:Woods|Atmosphere|Air|meadow|lawnAt|canopyFit|trunkRadius|steam|skyExposure|rainHeight|condensation)\b|\b(?:woods|grass|atmosphere)\.(?:update|view|mesh|drops|set)|\b(?:flags|fly)\(|(?:west-flags|park-spray|park-water|park-planting|vapour|horizon|grass|trees|canopy|atmosphere|environment-state|game-clock)\.(?:glb|ts|mjs)|\bWind flags\b/],
 ['Construction, setup and view builds',/withViewBuild|catalogPlugin|\b(?:build|pack|project|createEnvironment|installThings|prime|settle|capture\.prepare)\(|\b(?:gfx|site\.gfx)\.(?:time|air)\b/]
]){
 console.log('## '+name+'\n')
 for(const path of files){
  const lines=readFileSync(path,'utf8').split('\n').flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(lines.length)console.log('- `'+path+'` ('+lines.join(', ')+')')
 }
 console.log()
}
