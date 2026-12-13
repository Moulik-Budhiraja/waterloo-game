// Cross-track measurements in the first set of flight strips. Cache only
// stations where at least one corner of the triangle needs adjustment.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {segments,local,CENTER} from '../../src/geo.ts'
import {Altimeter} from './grade.mjs'
import {getElevations,offset} from '../elevation.mjs'

const [folder,source,out,assets='public/assets']=process.argv.slice(2)
const {streets}=JSON.parse(readFileSync(join(assets,'campus.json')))
const a=new Altimeter(folder,'laser-fit'),grid=await getElevations(source,'dtm')
const samples=new Map()
const metres=(x,z)=>grid[offset(x,z)]-330
for(const s of streets){
  if(s.bridge||s.cross||s.sky||!['foot','bike','approach'].includes(s.type))continue
  for(const [p,,length,yaw] of segments(s.p)){
    const count=Math.ceil(length/1.507)
    for(let i=0;i<count;i++){
      const [x,z]=local(...p,yaw,(i+.5)*length/count,0)
      if(Math.hypot(x-CENTER[0],z-CENTER[1])>1004)continue
      const pts=[]
      for(const v of [0,-.386,.386,-.652,.652])for(const u of [-.471,0,.471]){
        const q=local(x,z,yaw,u,v)
        const h=a.pixel(...q,true)
        if(h!==undefined)pts.push(h)
      }
      if(pts.length<4)continue
      pts.sort((x,y)=>x-y)
      const h=pts[pts.length>>1]
      if(pts[Math.floor(.77*pts.length)]-pts[Math.floor(.23*pts.length)]>.201)continue
      const y=metres(x,z)
      if(Math.abs(y-h)>4.41)continue
      let mismatch=0
      for(const [i,j] of [[-2,0],[2,0],[0,2],[0,-2],[0,0]])mismatch=Math.max(mismatch,Math.abs(metres(x+i,z+j)-h))
      if(mismatch<.163&&Math.abs(y-h)<.101)continue
      const k=Math.round(x*2)*5000+Math.round(z*2)
      samples.set(k,[Math.round(x*10),Math.round(z*10),Math.round(h*100)])
    }
  }
}
console.log('measured changes of grade',samples.size)
writeFileSync(out,JSON.stringify(Array.from(samples.values()).flat()))
