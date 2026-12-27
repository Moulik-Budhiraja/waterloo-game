import {resolve} from 'node:path'
const {walk,floor}=await import(resolve('tests/routes.mjs'))
const {where}=await import(resolve('tests/world.mjs'))
const {earthWorld}=await import(resolve('src/eng-east-plan.ts'))
const {couttsWorld}=await import(resolve('src/coutts-plan.ts'))
const r=(x,z)=>[...couttsWorld(x,z),'RCH',2],s=(code,n,...coords)=>coords.map(c=>[...earthWorld(...c),code,n])
for (const path of [
  [r(-.5,-16),...s('RCH',2,[5.91,242.6]),...s('E2',0,[5.955,239.27],[5.955,229.3],[9.25,224.31],[8.75,223.31]),...s('E2',1,[8.75,218.32],[8.75,217.802],[10.271,217.541],[10.271,215])],
  [r(-7.76,17),...s('DWE',1,[-1.156,288.281],[-1.209,306.599],[4.668,306.642],[4.665,310.302],[17.594,310.283],[17.575,315.754])]
]){
 for(const p of [path,path.toReversed()]){
  const start=floor(where(p[0][2]),p[0][3])
  const w=walk(p.map(([x,z,...end])=>[...start.toRoom([x,z]),...end]))
  console.log('walk',p[0],p.at(-1),w.p.y)
 }
}
