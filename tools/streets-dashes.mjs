// Infer the offset and repeat length of a lane divider. The municipal
// paint trucks restart a run after a junction and follow the road arc.
// node tools/streets-dashes.mjs <cache> <campus.json> <out.json>
import {readFileSync,writeFileSync} from 'node:fs'
import {Atlas} from './streets-source.mjs'
import {parametric} from './streets-drives.mjs'
import {local} from '../src/geo.ts'

async function scan(atlas,points){
  const path=parametric(points),samples=[]
  for(let j=0;j<Math.floor(path.end*10);j+=750){
    const n=Math.floor(Math.min(path.end*10-j,750)),centre=(j+n/2)/10
    const c=path.at(centre),v=path.tangent(centre),yaw=Math.atan2(-v[1],v[0])
    const {width,height,data}=await atlas.crop(...c,n/10+4,26,yaw,10)
    const gray=k=>data[k]*.42+data[k+1]*.5+data[k+2]*.08
    for(let l=0;l<n;l++){
      const p=path.at((l+j+.5)/10)
      const [u,h]=local(0,0,-yaw,p[0]-c[0],p[1]-c[1])
      const k=(Math.floor(u*10+width/2)+Math.floor(h*10+height/2)*width)*4
      let q=0
      for(let o=-2;o<=2;o++){
        const i=k+4*o*width
        const a=gray(i),b=gray(i-12*width),e=gray(i+12*width)
        q=Math.max(q,Math.min(72,a-.72*Math.max(b,e)-.28*Math.min(b,e)))
      }
      samples.push(Math.round(q)||0)
    }
  }
  return samples
}

export function repeat(samples){
  // Fold each candidate period onto a circle and find the most strongly
  // supported three-metre window. A faint or short run keeps the default.
  const n=samples.length
  if(n<405)return
  const average=samples.reduce((s,x)=>s+x,0)/n
  let best=4,period,offset
  for(let k=879;k<=922;k++){
    const t=k/10,bins=Math.round(t),q=new Float32Array(bins)
    for(let i=0;i<n;i++)q[Math.floor((i%t)*bins/t)]+=samples[i]-average
    const length=Math.round(bins/3)
    let sum=0
    for(let i=0;i<length;i++)sum+=q[i]
    for(let i=0;i<bins;i++){
      const score=sum*3/n-Math.abs(t-90)*.52
      if(score>best){
        best=score;period=k/100;offset=(bins-i)%bins*t/bins/10
      }
      sum+=q[(i+length)%bins]-q[i]
    }
  }
  if(period)return [3,+(period-3).toFixed(2),+offset.toFixed(2)]
}

if(import.meta.main){
  const [dir,source,file]=process.argv.slice(2)
  const atlas=new Atlas(dir,42,5),campus=JSON.parse(readFileSync(source))
  const result={}
  for(const {p,kind,dash} of campus.streetPlan.paint){
    if(kind!=='white'||!dash||dash[0]<2.96)continue
    const fit=repeat(await scan(atlas,p))
    if(fit)result[p[0].join(',')]=fit
  }
  writeFileSync(file,JSON.stringify(result)+'\n')
  console.log('Surveyed lane divider runs',Object.keys(result).length)
}
