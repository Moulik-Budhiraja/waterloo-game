// Read-only trace. Run from the source root with Node 24. No network or build.
import {globSync,readFileSync} from 'node:fs'
import {CENTER,edgeRadius,insideWorld,winding} from '../../../../src/geo.ts'
import {key,select} from '../../../../src/things/world-streaming/index.ts'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const item='seagram-lofts-and-barrel-warehouse-park'
const wishlist=globSync('design/wishlist/*.json').flatMap(json)
console.log('Direct dependants',wishlist.filter(i=>i.deps?.includes(item)).map(i=>i.id))
const map=json('public/assets/campus.json')
const near=([x,z])=>x>=1350&&x<1466&&z>=780&&z<859
console.log('Snapshot',map.date,'trees',map.trees.filter(near).length,'props',map.props.filter(near).length)
console.log('Blocks with a corner in the warehouse box',map.blocks.filter(b=>b.p.some(([x,z])=>x>=1315&&x<=1423&&z>=816&&z<=871)))
for(const i of [607,608,609]){
 const a=map.areas[i]
 console.log('Area',i,a.name??a.type,a.p.length,Math.abs(winding(a.p)).toFixed(2))
}
for(const i of [651,652,654,655,656,657,659,661,662,742,1869,2419,2420,2421,2654]){
 const {p,w,surface}=map.streets[i]
 console.log('Street',i,w,surface,p.slice(1).map(([x,z],j)=>Math.hypot(x-p[j][0],z-p[j][1]).toFixed(2)))
}
const origin=[1258.27,740.17]
for(const [x,z] of [origin,[1453.99,798.73],[1416.79,820.79],[1372,825],[1441.4,788.76],[1380.34,854.75]]){
 const excess=Math.hypot(x-CENTER[0],z-CENTER[1])-edgeRadius(x,z)
 console.log('Pose',x,z,insideWorld(x,z),excess.toFixed(2),key(x,z),select(...origin).includes(key(x,z)))
}
// Keep the full matching paths and line numbers, including standalone fixtures
// and older replays. Hits identify review sites, not necessarily live bindings.
const groups={
 identity:/\b67691658\b|\b797596285\b|Barrel Warehouse Park|seagram-lofts-and-barrel-warehouse-park/,
 shell:/\bArchitecture\b|\bCitySkyline\b|\bcityOutline\b|\bexteriorRange\b|\bsceneBlocks\b|\barch\.(live|make|doors|update|skyline|viewCast|upstairs)\b/,
 collision:/\bshells\(|\bLocalScene\b|\bnearEntrance\(|\bplan\.(blocks|layout|layouts)\b/,
 aerial:/\bAerial\b|\bflightData\b|\bpaintPlans\b/,
 surface:/\bstageGround\b|\bgroundRegion\b|\bfloorType\b|\blawnAt\b/,
 map:/campus\.json|\b(data|map|campus)\.(blocks|streets|areas)\b/
}
const files=globSync(['{src,tools,tests}/**/*.{ts,mjs,js,py,html}','package.json'],{exclude:['**/node_modules/**']}).sort()
for(const path of files){
 if(path.endsWith('/spec-'+item+'/trace.mjs'))continue
 const lines=readFileSync(path,'utf8').split('\n')
 for(const [group,re] of Object.entries(groups)){
  const matches=[]
  for(const [i,line] of lines.entries())if(re.test(line))matches.push(i+1)
  if(matches.length)console.log(group,path,matches.join(','))
 }
}
