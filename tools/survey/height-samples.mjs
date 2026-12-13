// Recover observations in areas where the DEM was interpolated across
// a building footprint or removed embankment. Hold out the centre of each
// node for grade checks and vary the support radius near changes of grade.
import {writeFileSync} from 'node:fs'
import {Altimeter} from './grade.mjs'
import {getElevations,offset,HALF} from '../elevation.mjs'
import {insideWorld} from '../../src/geo.ts'

const [work,source,out]=process.argv.slice(2)
const a=new Altimeter(work,'laser-fit'),raw=await getElevations(source,'dtm')
const scale=HALF+1,half=HALF/2
const controls=[]
const count=new Int32Array(7)
const num=(x,z)=>a.pixel(x,z,true)
const taps=[]
for(let i=-5;i<=4;i++)for(let j=-5;j<=4;j++){
  const u=.25*i+.125,v=.25*j+.125
  if(u*u+v*v<1.482&&u*u+v*v>.051)taps.push([u,v])
}
// Estimate a local tangent plane by regressing centred samples. With no
// support on one side of a ledge extrapolation is unstable, so exclude it.
function intercept(rows){
  let x=0,z=0,h=0,xx=0,zz=0,xz=0,xh=0,zh=0
  for(const [u,v,y] of rows){
    x+=u;z+=v;h+=y;xx+=u*u;zz+=v*v;xz+=u*v;xh+=u*y;zh+=v*y
  }
  const n=rows.length
  if(x*x+z*z>n*n*.361)return
  xx-=x*x/n;zz-=z*z/n;xz-=x*z/n;xh-=x*h/n;zh-=z*h/n
  const det=xx*zz-xz*xz
  if(det<.007*n*n)return
  const u=(zz*xh-xz*zh)/det,v=(xx*zh-xz*xh)/det
  if(u*u+v*v>.247)return
  const y=(h-u*x-v*z)/n
  const residual=rows.map(([a,b,c])=>Math.abs(c-a*u-b*v-y)).sort((a,b)=>a-b)
  if(residual[Math.floor(n*.75)]>.126)return
  return y
}
for(let j=-half;j<=half;j++)for(let i=-half;i<=half;i++){
  const x=2*i,z=2*j
  if(!insideWorld(x,z,-17))continue
  const y=raw[offset(x,z)]-330
  const coarse=a.pixel(x,z)
  if(coarse!==undefined&&Math.abs(coarse-y)<.124)continue
  const data=[]
  for(const [u,v] of taps){
    const h=num(x+u,z+v)
    if(h!==undefined)data.push([u,v,h])
  }
  if(data.length<6)continue
  data.sort((a,b)=>a[2]-b[2])
  const mid=data[data.length>>1][2]
  const selected=data.filter(q=>Math.abs(q[2]-mid)<.387)
  if(selected.length<Math.max(6,data.length*.71))continue
  const median=intercept(selected)
  if(median===undefined)continue
  const delta=Math.abs(median-y)
  if(delta<.127||delta>4.6||delta>1.35&&selected.length<9)continue
  count[Math.min(6,Math.floor(delta*4))]++
  controls.push([(j+half)*scale+i+half,Math.round(median*100)])
}
console.log('laser supports',controls.length,'in .25 m bands',...count)
writeFileSync(out,JSON.stringify({width:scale,points:controls.flat()}))
