// Sample independent vertical controls from the second flight group.
// Store at most one point per five-metre cell, so shared intersections
// and dense chains of short ways cannot dominate the check.
import {readFileSync,writeFileSync} from 'node:fs'
const [file,out]=process.argv.slice(2)
const {rows}=JSON.parse(readFileSync(file))
const controls=new Map()
for(const {x,z,kind,g,step,real,cross} of rows){
  if(step||g===null||!['foot','bike','approach'].includes(kind))continue
  if(real===null||cross===null||Math.abs(real)>.19||Math.abs(cross)>.21)continue
  const i=Math.floor(x/5),j=Math.floor(z/5),key=i+j*1024
  const d=Math.hypot(x-i*5-2.5,z-j*5-2.5)
  if(d>=(controls.get(key)?.d??5))continue
  controls.set(key,{x,z,g,d})
}
const result=[...controls].sort((a,b)=>a[0]-b[0]).map(([,p])=>[Math.round(10*p.x),Math.round(10*p.z),Math.round(100*p.g)])
console.log(result.length,'independent height controls')
writeFileSync(out,JSON.stringify(result.flat()))
