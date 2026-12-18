// Run from checkout with Node 24. Pixels in original 1280x720 passenger frames.
// Intersect rays with the raised slab plane, never the asphalt below the lip.
import {readFileSync} from 'node:fs'
import {align} from '../../../survey/bundle.mjs'
import {archive} from '../../../survey/registration-3d.mjs'
import {busTerminal} from '../../../survey/photos/bus-terminal.mjs'
import {ray} from '../../../survey/pose.mjs'
import {busway} from '../../../../src/rail-line.ts'
const {poses}=align(JSON.parse(readFileSync(archive))[busTerminal.tag],busTerminal)
for(const [t,pixels] of [
  [59793,[[1064,584],[1098,566],[1000,554],[964,568]]],
  [99799,[[798,568],[812,603],[954,609],[916,569]]]
]){
  const pose=poses[t],[u,y,v]=pose.eye
  const hit=p=>{
    const [a,b,c]=ray(pose,p)
    const k=(busway.y(u,v)+.160-y)/(b-.00205*a+.01217*c)
    return [u+k*a,v+k*c]
  }
  const corners=pixels.map(hit)
  const span=i=>Math.hypot(...corners[i].map((x,j)=>x-corners[(i+1)%4][j]))
  console.log(t,corners,[0,1,2,3].map(span))
}
