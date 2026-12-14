// node tools/survey/east-campus-check.mjs path/to/laser/tiles
// Compare the rendered roof, including the fans, with all class-six
// laser returns inside the outline. Door stations are ground returns
// in front of the two entrances and are not part of the roof fit.
import {pathToFileURL} from 'node:url'
import {Vector3} from 'three'
import {where,labels} from '../../tests/world.mjs'
import {Batch} from '../../src/mesh.ts'
import {inRing} from '../../src/geo.ts'
import {ecThreeSkin} from '../../src/ec-three-skin.ts'
import {ecThreeOrigin,ecThreeOutline,ecThreePoint,ecThreeYaw} from '../../src/ec-three-plan.ts'
import {Cloud,quantile} from './cloud.mjs'
import {geometry} from './sight.mjs'

export function ecThreeCast(near=true){
  const body=new Batch(),glass=new Batch()
  ecThreeSkin(body,glass,where('EC3'),labels,near)
  const ray=geometry([body,glass].map(m=>({m,level:2,y:0})))
  const a=new Vector3(),b=new Vector3()
  return (u,v)=>{
    const [x,z]=ecThreePoint(u,v)
    return ray(a.set(x,33,z),b.set(x,2,z),0)?.p.y
  }
}
export const ecThreeStations=[
  [-22.5,-2.48],[-22.5,11.472],[-12.1,2.44],[-9.1,14.71],[3.8,10.4],[1.71,-8.91],
  [16.18,1.512],[8.147,-17.42],[19.43,-11.5],[23.48,-4.49],
  [21.73,19.374],[26.159,14.186],[24.441,17.596],[22.491,5.371],
  [-3.76,8.488],[-17.17,8.831],[12.604,-6.93],[12.61,-14.176]
]
const round=x=>+x.toFixed(3)
function scores(a){
  const abs=a.map(Math.abs)
  return {count:a.length,bias:round(quantile(a)),median:round(quantile(abs)),
    p90:round(quantile(abs,.9)),p95:round(quantile(abs,.95))}
}
export function surveyEcThree(folder){
  const cloud=new Cloud(folder),cast=ecThreeCast()
  const roof=[],plant=[],front=[],south=[],samples=ecThreeStations.map(()=>[])
  cloud.strip(...ecThreeOrigin,65,56,ecThreeYaw,(u,v,y,type)=>{
    if(type===2){
      if(v>20&&v<21.41&&Math.abs(u-21.7)<1.18)front.push(y)
      if(u< -25.98&&u> -27.47&&Math.abs(v-18.48)<1.21)south.push(y)
    }
    if(type!==6||!inRing(u,v,ecThreeOutline))return
    const error=(cast(u,v)??0)-y
    roof.push(error)
    if(y>16.88)plant.push(error)
    for(const [i,[x,z]]of ecThreeStations.entries())if((x-u)**2+(z-v)**2<.612**2)samples[i].push(y)
  })
  if(roof.length<11000||samples.some(a=>!a.length)||!front.length||!south.length)
    throw Error('Incomplete EC3 laser strip')
  return {all:scores(roof),plant:scores(plant),front:scores(front),south:scores(south),
    controls:ecThreeStations.map(([x,z],i)=>[x,z,round(quantile(samples[i],.8)),round(cast(x,z))])}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(surveyEcThree(process.argv[2]))
