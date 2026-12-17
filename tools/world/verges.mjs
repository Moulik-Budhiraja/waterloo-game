import {clearLaneTrees} from '../streets-trees.mjs'
import {canopyFit} from '../canopy.mjs'

// Existing crowns were fitted to walls at their original positions.
// Refit only relocated trees and preserve the order of the district inventory.
export function clearVerges(data){
 const {trees,blocks,streets,areas}=data
 const original=new Map(trees.map(t=>[t,[t[0],t[1]]]))
 const clearance=clearLaneTrees(trees,blocks,areas,streets,data)
 const moved=trees.filter(t=>t[0]!==original.get(t)[0]||t[1]!==original.get(t)[1])
 const changed=new Set(moved)
 for(const t of moved)t.length=4
 const crowns=canopyFit(moved,blocks,streets,areas)
 for(const tree of moved)changed.delete(tree)
 if(changed.size)data.trees=trees.filter(t=>!changed.has(t))
 return {clearance,crowns}
}
