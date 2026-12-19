import {catalogue,bucket} from '../../../src/things/material-library/catalog.ts'
import {decode} from '../../../src/things/material-library/codec.ts'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const [a,b]=['base','detail'].map(name=>{
 const file=readFileSync('public/assets/things/material-library/'+name+'.ktx2.bin')
 return decode(file.subarray(Number(file.readBigUInt64LE(80))),512)
})
assert.deepEqual([0,19,20,84,85,99].map(bucket),['clean','clean','used','used','worn','worn'])
for(const r of catalogue){
 const N=512**2,sum=Array(7).fill(0),sq=sum.slice()
 for(let i=N*r.layer*4;i<N*(r.layer+1)*4;i+=4){
  const x=(b[i]/127.5-1)*r.scale,y=(b[i+1]/127.5-1)*r.scale
  ;[a[i],a[i+1],a[i+2],b[i+2]/255,x,y,Math.asin(Math.hypot(x,y))*180/Math.PI].forEach((v,k)=>{sum[k]+=v/N;sq[k]+=v*v/N})
 }
 const sd=sq.map((s,i)=>Math.sqrt(s-sum[i]**2)),tilt=Math.sqrt(sq[6])
 console.log(r.family,sum.slice(0,4).map(x=>x.toFixed(3)),sd.slice(0,6).map(x=>x.toFixed(4)),tilt)
 assert.ok(sum.slice(0,3).every((v,k)=>Math.abs(v-parseInt(r.hex.slice(2*k,2*k+2),16))<=3))
 assert.ok(Math.abs(sum[3]-r.roughness)<.02&&Math.abs(tilt/r.tilt-1)<.2)
 assert.ok(sd[0]>=2&&sd[3]>=.01&&sd[4]>0&&sd[5]>0)
}
