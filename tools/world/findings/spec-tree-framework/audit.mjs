// Run from source. Keep incidental references so new users of the old data are visible.
import {readFileSync,readdirSync} from 'node:fs'
const paths=['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(p=>root+'/'+p))
 .filter(p=>/\.(?:[cm]?js|ts|html|py)$/.test(p)&&!p.includes('/spec-tree-framework/')).sort()
console.log('# Tree callers and regression probes\n')
console.log('Rebuild this index with node tools/world/findings/spec-tree-framework/audit.mjs. Line numbers include comments and test fixtures. Keep all existing entry points.\n')
for(const [title,match] of [
 ['Trees, placement and clearance',/\b(?:trees|Woods|woods|canopyFit|treeOffsets|trunkRadius|stemSpread|youngWidth|checkTrees|clearVerges|treeCorridors|cityTrees|clearLaneTrees|Street_Tree_Inventory|removeLotATrees)\b|(?:canopy|tree-data|tree-survey|streets-trees|city-trees)\.(?:ts|mjs)|\bBARK\b|\btextures\.canopy/],
 ['Flight, camera and replay',/\b(?:Aerial|aerial|leafView|cameraLimit|leaf-view|prepareNear|railFlight|lastYaw|lastLook)\b|\.travel\(|\.reveal\(|\b(?:flying|flight-trees)\b/],
 ['Staging and material sources',/\b(?:withViewBuild|catalogPlugin|treeOffsets|pack\(out|canopy\.webp|bark\.webp)|['"](?:canopy|bark)['"]/]
]){
 console.log('## '+title+'\n')
 for(const path of paths){
  const lines=readFileSync(path,'utf8').split('\n').flatMap((line,i)=>match.test(line)?[i+1]:[])
  if(lines.length)console.log('- `'+path+'` ('+lines.join(', ')+')')
 }
 console.log()
}
