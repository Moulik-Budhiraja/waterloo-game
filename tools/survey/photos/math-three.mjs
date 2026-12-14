// Different cameras and different banner installations on the M3 west stair.
// Source pixels are scaled to 760x570 and 900x600. One fit per source keeps
// unknown poses and focal lengths independent. No banner corners are controls.
import {fitPose,project,ray} from '../pose.mjs'
import {towerGlass,tieAxis,tieProfile} from '../../../src/m3-skin.ts'
import {m3Rim} from '../../../src/m3-plan.ts'
export const photographs=['https://uwaterloo.ca/innovation60/sites/default/files/uploads/images/m3_june2011_0.jpg',
  'https://miro.medium.com/v2/1%2AkhWcsHyLlw2X5--LI-c7hw.jpeg']
const west=-22.232,south=23.464,peek=m3Rim,base=-.32
const a0=[[west,peek,south,405,65],[-18.618,peek,south,450,105],[west,peek,16.908,303,126],[west,base,16.908,285,516],[west,base,south,418,522],[-16,peek,23.408,473,127],[-6.532,peek,23.408,550,199],[-23.36,peek,8.082,198,174],[-23.36,peek,-1.19,125,221],[west,23.108,-16.847,67,240],[west,23.108,-23.4,41,259]]
const b0=[[west,peek,south,545,201],[west,peek,16.908,464,225],[west,base,16.908,461,511],[west,base,south,550,513],[-16,peek,23.408,593,227],[-23.36,peek,8.082,368,247],[-23.36,peek,-1.19,293,269],[-6.532,0,23.41,669,510],[-23.36,base,-1.19,278,501],[-19,23.108,-16.847,241,274],[west,19.354,-16.849,208,301]]

const samples=[[328,114,357,97,335,339,387,138,392,466,433,467],
  [485,224,508,217,497,399,533,256,535,482,561,482]]
const [low,top,z,x]=towerGlass
const measured=[
  [west,tieProfile[3][0],tieAxis-tieProfile[3][1]],
  [west,tieProfile[3][0],tieAxis+tieProfile[3][1]],
  [west,tieProfile[0][0],tieAxis],
  [west,top,z],[west,low,z],[x,low,south]
]
export function facadeFits(){
  return [a0,b0].map((points,i)=>{
    const [width,height]=i?[900,600]:[760,570]
    const heldOut=measured.map((p,j)=>p.concat(samples[i].slice(j*2,2*j+2)))
    const pose=fitPose({width,height,points,heldOut,radial:true})
    const inferred=heldOut.map(q=>{
      const d=ray(pose,q.slice(3)),k=q===heldOut[5]?2:0
      const t=(q[k]-pose.eye[k])/d[k]
      const p=d.map((u,j)=>u*t+pose.eye[j])
      const image=project(pose,p)
      if(t<=0||Math.hypot(image[0]-q[3],image[1]-q[4])>.001)throw Error('Wrong side of the camera')
      return p
    })
    return {pose,inferred}
  })
}
if(import.meta.main){
  for(const {pose:p,inferred}of facadeFits())
    console.log(p.width,'px, horizontal field',p.horizontalFov*180/Math.PI,'fit',p.rms,'check',p.heldRms,inferred)
}
