// Inspect the exact taps from check.mjs. Keep the listening reel outside the game.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
const out=resolve(process.argv[2])
const rate=48000,start=12000
const sheet=[]
function read(name){
  const b=readFileSync(resolve(out,name+'.f32'))
  return new Float32Array(b.buffer,b.byteOffset,b.length/4)
}
function projection(x,f,end){
  let a=0,b=0
  for(let i=start+480;i<end;i++){
    const t=2*Math.PI*(i-start)*f/rate
    a+=x[i]*Math.cos(t);b+=x[i]*Math.sin(t)
  }
  return Math.hypot(a,b)
}
for(const [name,ms,low,high,second] of [['glass',520,1530,3670,105],['sheet',430,112,293,95],['pipe',600,455,1140,95]]){
  const pair=read(name+'pair'),a=read(name+'0'),b=read(name+'1')
  const ends=[a,b].map(x=>x.findLastIndex(v=>v!==0)+1)
  assert(Math.abs(ends[0]-start-ms*48)<=1&&Math.abs(ends[1]-start-second*48)<=1)
  let error=0
  for(let i=0;i<pair.length;i++)error=Math.max(error,Math.abs(pair[i]-.6*a[i]-.4*b[i]))
  assert(error<1e-5)
  const peaks=[low,high].map(f=>{
    const candidates=Array.from({length:31},(_,i)=>f-15+i)
    return candidates.map(hz=>({hz,p:projection(a,hz,ends[0])})).sort((x,y)=>y.p-x.p)[0].hz
  })
  assert(Math.abs(low-peaks[0])<=2&&Math.abs(high-peaks[1])<=2)
  console.log(name,{peaks,ends,error})
  sheet.push(pair,a,b)
}
const reel=new Float32Array(sheet.length*rate)
sheet.forEach((x,i)=>reel.set(x,i*rate))
writeFileSync(resolve(out,'listen.f32'),reel)
