// Run from the project root with Node 24. No images or network needed.
// UW 1280 x 720 walk, top-left pixels. Times are keys in the registered
// shopIonUW clip, NOT seconds from the start of the YouTube upload.
import {readFileSync} from 'node:fs'
import {align,intersect} from '../../../survey/bundle.mjs'
import {ionWaterloo} from '../../../survey/photos/stations.mjs'
const views=JSON.parse(readFileSync(new URL('../../../survey/photos/views.json',import.meta.url)))
const {poses}=align(views[ionWaterloo.tag],ionWaterloo)
const points={
  leftFoot:[[149699,754,451],[151701,772,467],[153703,785,491],[155705,810,525],[158508,928,637]],
  rightFoot:[[155705,973,527],[158508,1212,642]],
  highLipLeft:[[149699,758,367],[151701,778,365],[153703,791,362],[155705,815,360],[158508,942,353],[160493,1215,348]],
  aperture:[[151701,801,380],[153703,822,380],[155705,856,383],[158508,1010,390]],
  pull:[[153703,849,399],[155705,891,408],[158508,1070,436]],
  doorTopLeft:[[153703,793,392],[155705,821,398],[158508,947,419],[160493,1230,476]],
  doorBottomLeft:[[153703,795,480],[155705,822,510],[158508,947,611]],
  doorBottomRight:[[155705,965,512],[158508,1195,613]]
}
const n=x=>+x.toFixed(3)
const hits={}
for(const [name,pixels] of Object.entries(points)){
  const {xyz:[u,y,v],span,rms}=intersect(poses,pixels)
  hits[name]={u,v,h:y-(6.102-.00149*u),spanDeg:span*180/Math.PI,rmsPx:rms}
}
console.table(Object.fromEntries(Object.entries(hits).map(([key,value])=>
  [key,Object.fromEntries(Object.entries(value).map(([k,x])=>[k,n(x)]))])))
const {leftFoot:L,rightFoot:R,highLipLeft:top,doorBottomLeft:A,doorBottomRight:B}=hits
const bias=(L.h+R.h)/2
console.log('m', {meanFootResidual:n(bias),postSpacing:n(R.v-L.v),lipOverFeet:n(top.h-bias),
  doorWidth:n(B.v-A.v),doorClearance:n((A.h+B.h)/2-bias)})
// Last view looks along the side. Its v is inferred from the high-left lip.
// Shift that plane to expose the sensitivity of the depth estimate.
for(const v of [top.v-.035,top.v,top.v+.035]){
  const rayAt=(x,y)=>intersect(poses,[[160493,x,y]],[0,0,1,v]).xyz
  const [u0,h0]=rayAt(1215,348),[u1,h1]=rayAt(1098,416)
  console.log('m',{sideV:n(v),depth:n(u1-u0),fall:n(h0-h1)})
}
