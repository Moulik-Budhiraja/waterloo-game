// Run from the source root. The grid is a test of clearance, not a botanical survey.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {lotAt,lotUv,lotGround,lotRings} from '../../../../src/tatham-lot.ts'
import {driveGround} from '../../../../src/tatham-drive.ts'
import {beds,courtTrees} from '../../../../src/arts-quad.ts'
import {Ground} from '../../../../src/height.ts'

const data=JSON.parse(readFileSync('public/assets/campus.json'))
const buf=name=>new Uint8Array(readFileSync('public/assets/'+name+'.bin')).buffer
const terrain=new Ground(buf('ground'),buf('cover'))
console.log(data.date,'tiles blocks trees gardens parking shrubs quadBeds quadTrees',
  data.tiles.length,data.blocks.length,data.trees.length,...['garden','parking'].map(k=>data.areas.filter(a=>a.type===k).length),
  data.props.filter(p=>p[2]==='shrub').length,beds.length,courtTrees.length)
console.log('readers',load().filter(x=>x.deps.includes('institutional-shrub-beds')).map(x=>x.id))
const round=n=>Math.round(n*100)/100
const dist=([x,z],[a,b])=>Math.hypot(x-a,z-b)
const lamp=[107.97,152.42]
console.log('nearby props',data.props.filter(p=>dist(p,lamp)<4),'lamp uv',lotUv(...lamp))
const area=r=>Math.abs(r.reduce((s,[x,z],i)=>{const [a,b]=r[(i+1)%r.length];return s+x*b-z*a},0))/2
console.log('lot bed areas',lotRings.beds.map(area))
export const keys=['juniper','spirea','sumac','dogwood','ornamental-grass']
export const roots=[]
const counts=keys.map(()=>0)
for(let i=0;i<8;i++)for(let j=0;j<2;j++){
  const p=lotAt(7.35+.90*i,29+.90*j).map(round)
  const [u,v]=lotUv(...p)
  const gap=Math.min(u-6.9,14.1-u,v-28.55,30.35-v)
  const tree=Math.min(...data.trees.map(t=>dist(p,t)))
  const d=dist(p,lamp)
  const k=[0,0,1,1,3,3,2,4][i]
  const ok=gap>=.4&&tree>=.7&&d>=.7
  console.log(i,j,p,driveGround(...p)??lotGround(...p,terrain),gap.toFixed(4),tree.toFixed(4),d.toFixed(4),ok?keys[k]:'omit')
  roots.push(p)
  if(ok)counts[k]++
}
console.log('counts',counts,'minimum root spacing',Math.min(...roots.flatMap((p,i)=>roots.slice(i+1).map(q=>dist(p,q)))))
for(const p of [[105.045,151.667],[110.378,148.913],[112.4,152.5],[113.4,150.3],[102.71,124.54]]){
  console.log(p,terrain.surface(...p),driveGround(...p),lotGround(...p,terrain))
}
