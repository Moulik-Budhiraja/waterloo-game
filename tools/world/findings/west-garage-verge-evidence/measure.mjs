import assert from 'node:assert/strict'
import {data} from '../../../../tests/world.mjs'
import {distSq} from '../../../../src/geo.ts'
import {trunkRadius} from '../../../../src/canopy.ts'
import {cover,W,H,P} from './cover.mjs'
import {round,photo,world,utm,align,lot} from './register.mjs'
// Deliberately stay inside the textured crowns on both 44 and 8.
// All corners in the rotated strip grid, metres.
export const fringe=[2,11.5,7,13.5],middle=[11,9,30,12],core=[2,11.5,6,13.5]
export const poses=[[-778,1061],[-824,1061],[-880,1061]]
export const plots=poses.map(p=>cover(...p))
export const corners=([l,t,r,b])=>[[l,t],[r,t],[r,b],[l,b]]
function stats(mask,[l,t,r,b]){
  let n=0,min=Infinity
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(!mask[j*W+i])continue
    const x=(i+.5)/P,y=(j+.5)/P
    const d=Math.hypot(Math.max(l-x,x-r,0),Math.max(t-y,y-b,0))
    min=Math.min(min,d)
    if(d===0)n++
  }
  return {percentage:+(100*n/(P*P*(r-l)*(b-t))).toFixed(1),clearance:min}
}
if(import.meta.main){
  assert.ok(Math.hypot(...align(lot[2]).map((v,i)=>v-[424,513][i]))<15)
  const tree=data.trees.find(([x,z])=>x===-770.85&&z===1057.52)
  const path=data.streets.find(s=>s.p[0][0]===-767.99&&s.p[0][1]===1062.74)
  console.log('trunk to concrete',Math.sqrt(distSq(tree[0],tree[1],...path.p))-path.w/2-trunkRadius(tree))
  for(const p of corners(fringe)){
    const q=photo(...p)
    console.log('strip',p,'UTM',round(utm(q)),'game',round(world(q)))
  }
  for(const [i,{mask,cards,trees}] of plots.entries()){
    const m=stats(mask,middle),f=stats(mask,fringe),c=stats(mask,core)
    console.log(poses[i],{middle:m,fringe:f,core:c,fullCards:stats(cards,fringe),fullCore:stats(cards,core)})
    const central=trees.filter(([s,d])=>s>12&&s<30&&d>7&&d<13)
    assert.equal(central.length,3)
    assert.ok(central.every(t=>t[2]===i))
    assert.ok(m.percentage>95)
    assert.ok(f.clearance>1.8)
  }
}
