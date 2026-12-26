// Run from the source root with Node 24. No game files are written.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {lotAt,lotGround,lotRings} from '../../../../src/tatham-lot.ts'
import {driveGround} from '../../../../src/tatham-drive.ts'
import {declarations} from '../../../../src/things/seasonal-phenology/catalogue.ts'
import {resolveRecords} from '../../../../src/things/seasonal-phenology/profiles.ts'

export const keys=['iris','peony','lavender','hosta','daylily','ornamental-grass','coneflower','black-eyed-susan','sedum']
const profiles=resolveRecords('',declarations(),new Map())
for(const key of keys){
  const {flowers,showy}=profiles.get(key)
  console.log(key,JSON.stringify(flowers),showy)
}
const map=JSON.parse(readFileSync('public/assets/campus.json'))
const gardens=map.areas.filter(a=>a.type==='garden')
console.log('date, tiles, areas, gardens, garden keys',map.date,new Set(map.tiles).size,map.areas.length,gardens.length,
  [...new Set(gardens.flatMap(a=>Object.keys(a)))].sort())
console.log('dependents',load().filter(x=>x.deps.includes('perennial-flower-beds')).map(x=>x.id).sort())
console.log('lot bed rings',lotRings.beds.length,lotRings.turfBeds.length)
const point=(u,v)=>lotAt(u,v).map(x=>Math.round(100*x)/100)
const row=v=>keys.map((_,i)=>point(8.7+.6*i,v))
export const roots=row(28.85)
for(const v of [29.4,28.85]){
  const distances=row(v).map(([x,z])=>Math.hypot(x-107.97,z-152.42))
  console.log("lamp",v,Math.min(...distances),keys.filter((_,i)=>distances[i]<.30+.25))
}
for(const p of [point(8,27.65),...roots,point(14,27.5)]){
  const nearest=Math.min(...map.trees.map(([x,z])=>Math.hypot(p[0]-x,p[1]-z)))
  console.log(p,driveGround(...p)??lotGround(...p),nearest.toFixed(3))
}
console.log('minimum spacing',Math.min(...roots.slice(1).map(([x,z],i)=>Math.hypot(x-roots[i][0],z-roots[i][1]))))
