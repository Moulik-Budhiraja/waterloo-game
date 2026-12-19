// Run from the synchronized source root.
import {readdirSync,readFileSync} from 'node:fs'
import {data,plan} from '../../../../tests/world.mjs'
import {cleared} from '../../../../src/edge-stones.ts'
import {Woods} from '../../../../src/trees.ts'
import {MeshLambertMaterial} from 'three'
const rows=data.trees
const entrance=rows.filter(([x,z])=>plan.nearEntrance(x,z,.55))
const removed=rows.filter(([x,z])=>cleared(x,z))
const woods=new Woods(plan,{textures:{canopy:null},material:()=>new MeshLambertMaterial()})
const active=[...woods.grid.cells.values()].flat()
console.log({total:rows.length,entrance,removed:removed.length,active:active.length})
for(const k of [0,1,2]){
 const a=active.filter(t=>t.type===k),h=a.map(t=>t.h)
 console.log({kind:k,count:a.length,first:a.filter(t=>!t.variant).length,second:a.filter(t=>t.variant).length,min:Math.min(...h),max:Math.max(...h),fitted:rows.filter(t=>t[3]===k&&t.length>4&&!entrance.includes(t)&&!removed.includes(t)).length})
}
for(const [x,z] of [[-728.98,-692.6],[1074,-643.57],[1066.89,-658.98]])console.log(rows.findIndex(t=>t[0]===x&&t[1]===z),rows.find(t=>t[0]===x&&t[1]===z))
const dependents=readdirSync('design/wishlist').flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(i=>i.deps.includes('tree-framework'))
console.log(dependents.length,dependents.map(i=>i.id).join(' '))
