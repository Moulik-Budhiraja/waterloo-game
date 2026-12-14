// Renison University College south approach, qIwQyxjQRrE. Time in ms.
// The moving title obscures part of the later frames. Solve each camera
// independently using surveyed landmarks rather than tracking the overlay.
import {local} from '../src/geo.ts'
import {renLocal,bede,linkDirectory,linkSouth,renRoofs,south} from '../src/west-renison-plan.ts'
import {sjWorld} from '../src/west-jerome-plan.ts'
import {renIslands} from './west-renison-lot.mjs'
import {fitPose} from './survey/pose.mjs'

const measured={
 0:{A:[319,223],B:[470,225],C:[594,226],D:[712,228],E:[287,259],F:[230,275],G:[952,324],H:[1069,323],I:[1060,439],S:[439,139],T:[636,139],U:[268,168],
  W:[326,287],V:[659,285],P:[773,392],Q:[831,396],R:[623,449],L:[349,493]},
 5172:{A:[307,211],B:[481,214],C:[617,216],D:[754,218],E:[273,254],F:[210,273],G:[1056,333],H:[1197,332],I:[1188,463],S:[445,124],T:[651,124],U:[265,155],
  W:[316,285],V:[695,281],P:[843,411],Q:[912,418],R:[668,485],L:[337,542]},
 6673:{A:[302,209],B:[485,213],C:[626,214],D:[768,216],E:[267,252],F:[197,273],G:[1097,339],H:[1245,341],I:[1235,481],S:[447,121],T:[658,121],U:[263,153],
  P:[869,421],Q:[942,429],R:[682,506],L:[332,567]},
 8842:{A:[301,212],B:[493,216],C:[638,217],D:[787,219],E:[263,257],F:[184,280],S:[450,124],T:[669,124],U:[264,156],
  W:[310,293],V:[725,289],P:[903,437],Q:[983,447],R:[709,527],L:[329,599]}
}

const point=([x,z],y)=>[x,y,z]
const sj=(x,z,y=29.483)=>point(renLocal(...sjWorld(x,z)),y)
// The island and the signboard datum are independent checks on scale.
const board=(side,grade)=>{
  const {x,z,yaw,width,height}=linkDirectory
  return point(local(x,z,yaw,side*width/2,.071),grade+height)
}
const windowHead=j=>{
  const [x,z]=linkSouth[1],w=linkSouth[2][0]-x
  return [x+w*(j+.5)/8,15.164,z+.147]
}
const markers={
  A:[-.286,18.836,33.063],B:[9.891,18.836,33.063],C:[18.305,18.836,33.159],D:[27.843,18.836,33.159],
  E:point(linkSouth[1],renRoofs.link),F:point(bede[6],renRoofs.chapel),
  G:point(south[0],15.139),H:point(south[2],15.54),I:point(south[2],9.696),
  S:sj(-81.947,5.397),T:sj(-56.135,24.758),U:sj(-105.828,-12.047,24.992),
  W:windowHead(0),V:windowHead(6),
  P:board(-1,9.342),Q:board(1,9.342),
  L:point(renLocal(...renIslands[3][3]),9.041),
  R:point(renLocal(...renIslands[0][1]),9.041)
}
export function linkSurvey(){
  return Object.entries(measured).map(([ms,observed])=>{
    const points=[],heldOut=[]
    for(const [key,p] of Object.entries(observed)){
      const group='WVPQLU'.includes(key)?heldOut:points
      group.push([...markers[key],...p])
    }
    const camera=fitPose({width:1280,height:720,points,heldOut,fixedFocal:968.96})
    return {ms:+ms,points,heldOut,camera}
  })
}
