// Compare the station geometry against returns over the two islands.
// Run with node tools/stations-verify.mjs <packed LiDAR folder>.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {Cloud,quantile} from './survey/cloud.mjs'
import {platforms} from '../src/rail-line.ts'
import {station} from '../src/stations.ts'
import {Batch} from '../src/mesh.ts'
import {renderedTop} from './city-geometry.mjs'

const round=x=>Math.round(x*1000)/1000
function report(errors){
  if(!errors.length)throw Error('No survey returns in target')
  const abs=errors.map(Math.abs)
  return {n:errors.length,bias:round(quantile(errors,.5)),median:round(quantile(abs,.5)),p90:round(quantile(abs,.9))}
}
export function stationTop(s){
  const mesh=new Batch(),gfx={poster:{sign(){}}},physics={outdoor:{box(){}},headers:{box(){}}}
  station(physics,gfx,s,mesh)
  station(physics,gfx,s,undefined,mesh)
  return renderedTop(mesh)
}
export function checkStations(cloud){
  return platforms.map(s=>{
    const top=stationTop(s)
    const {cx,cz,theta,deck,wall}=s,ground=[],roof=[],high=[],long=[[],[]],rails=[]
    const centres=[]
    let wings=0,hits=0
    cloud.strip(cx,cz,88,11,theta,(u,v,y,tag)=>{
      const h=y-deck(u),side=Math.sign(v)
      if(Math.abs(u)<25&&Math.abs(v)<1.773&&tag===2)ground.push(h)
      if(Math.abs(u)<25&&Math.abs(Math.abs(v)-3.88)<.519&&tag===2)rails.push(h+.334)
      if(Math.abs(v)>2.266||u>2||u< -33)return
      // Include both sides of the anchor chicane in the observation
      // window, including places where the model predicts no roof at all.
      if(h>4&&h<5.47&&Math.abs(u-wall)<3.67){
        high.push(y-top(...s.world(wall,0)))
        centres.push(u)
      }
      if(h<2.666||h>3.429||Math.abs(v)<.686)return
      const pred=top(...s.world(u,v))
      wings++
      if(pred>deck(u)+2.566){
        hits++
        roof.push(y-pred)
      }
      if(u<wall-1.926)long[side>0?1:0].push(u)
    })
    return {station:s.name,deck:report(ground),trackBed:report(rails),roof:report(roof),
      wingSamples:wings,wingCoverage:round(hits/wings),northExtension:long.map(a=>a.length),
      anchor:report(high),anchorOffset:round(quantile(centres,.5)-wall)}
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  const all=checkStations(new Cloud(process.argv[2],6))
  console.log(JSON.stringify(all,null,2))
  for(const [i,m]of all.entries()){
    if(m.wingSamples<80||m.deck.n<1400||m.deck.p90>.047||m.trackBed.p90>.059||m.roof.p90>.12||
      m.wingCoverage<.905||Math.abs(m.anchorOffset)>.1||m.northExtension[i]<7)
      throw Error('Unexpected station discrepancy at '+m.station)
  }
}
