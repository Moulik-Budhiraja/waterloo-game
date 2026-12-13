// Recover observations in areas where the DEM was interpolated across
// a building footprint or removed embankment. Hold out the centre of each
// node for grade checks and vary the support radius near changes of grade.
import {writeFileSync} from 'node:fs'
import {Altimeter} from './grade.mjs'
import {getElevations,offset,HALF} from '../elevation.mjs'
import {CENTER} from '../../src/geo.ts'

const [work,source,out]=process.argv.slice(2)
const a=new Altimeter(work),raw=await getElevations(source,'dtm')
const scale=HALF+1,half=HALF/2
const controls=[]
const count=new Int32Array(7)
const num=(x,z)=>a.pixel(x,z,true)
const direction=Array.from({length:12},(_,i)=>[Math.cos(i/6*Math.PI),Math.sin(i/6*Math.PI)])
for(let j=-486;j<=525;j++)for(let i=-517;i<=496;i++){
  const x=2*i,z=2*j
  if((x-CENTER[0])**2+(z-CENTER[1])**2>1017**2)continue
  const y=raw[offset(x,z)]-330
  const coarse=a.pixel(x,z)
  if(coarse!==undefined&&Math.abs(coarse-y)<.124)continue
  const data=[]
  let pairs=0
  for(let k=0;k<6;k++){
    const [u,v]=direction[k]
    for(const d of [.397,.719,1.083]){
      const s=num(x+d*u,z+d*v),t=num(x-d*u,z-d*v)
      if(s!==undefined&&t!==undefined)pairs++
      if(s!==undefined)data.push(s)
      if(t!==undefined)data.push(t)
    }
  }
  if(data.length<7||pairs<1)continue
  data.sort((a,b)=>a-b)
  const median=data[data.length>>1]
  const delta=Math.abs(median-y)
  const span=data[Math.floor(data.length*.79)]-data[Math.floor(data.length*.21)]
  if(delta<.16||span>.31||delta>4.6||delta>1.35&&pairs<2)continue
  count[Math.min(6,Math.floor(delta*4))]++
  controls.push([(j+half)*scale+i+half,Math.round(median*100)])
}
console.log('laser supports',controls.length,'in .25 m bands',...count)
writeFileSync(out,JSON.stringify(controls.flat()))
