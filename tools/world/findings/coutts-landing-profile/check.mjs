import assert from 'node:assert/strict'
import fs from 'node:fs'
import {couttsTread,flights,high,middle,riser} from '../../../../src/coutts-steps.ts'
import {couttsWorld} from '../../../../src/coutts-plan.ts'
const file=process.argv[2]??new URL('sections.csv',import.meta.url)
const [head,...lines]=fs.readFileSync(file,'utf8').trim().split('\n')
const rows=lines.map(l=>Object.fromEntries(l.split(',').map((v,i)=>[head.split(',')[i],isNaN(+v)?v:+v])))
const maxError=(actual,expected)=>Math.max(...actual.map((n,i)=>Math.abs(n-expected[i])))
const flag=(a,b)=>maxError(a,b)>.05
const series=(x,n)=>Array.from({length:n},(_,i)=>x+i*.05)
const sample=u=>couttsTread(...couttsWorld(u,middle))
const flat=series(-5.95,21).map(sample),datum=flat.map(()=>high)
assert(!flag(flat,datum))
assert(flag(flat.map((y,i)=>y+.1*Math.max(0,1-Math.abs(i-10)/5)),datum))
const [a,b,n]=flights[0],pitch=(b-a)/(n-1)
const stair=series(a-pitch/2,43)
const design=stair.map(u=>high-riser*(u-a+pitch/2)/pitch)
assert(!flag(stair.map(sample),design))
assert(flag(stair.map(sample),stair.map(()=>high)))
console.log('Flat landing, 100 mm hump and designed stair controls passed')
for(const v of [.5,1,1.5,2,3])for(const sign of [-1,1]){
 const line=rows.filter(p=>p.v===v&&p.u*sign>=2&&p.u*sign<=2.5).sort((p,q)=>sign*(p.u-q.u))
 assert.equal(line.length,11)
 line.forEach((p,i)=>{assert(Math.abs(sign*p.u-2-i*.05)<1e-6);assert.equal(p.push,0);assert.equal(p.kind,'terrain')})
 const delta=k=>Math.round(1000*(line.at(-1)[k]-line[0][k]))
 const residual=k=>maxError(line.map(p=>p[k]),line.map(p=>p.walk))
 console.log(v,sign,...['raw','grade','top','walk'].map(delta),+(1000*residual('top')).toFixed(2))
 assert(residual('top')<.02)
}
