// node tools/things/soft-furnishings/verify.mjs ../game
import {loadImage,createCanvas} from '@napi-rs/canvas'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {compare} from './pair.mjs'
const dir=process.argv[2],report=JSON.parse(readFileSync(join(dir,'report.json')))
const canvas=createCanvas(960,540),g=canvas.getContext('2d')
const file=key=>readFileSync(join(dir,key+'.png'))
async function pixels(key){
 const im=await loadImage(file(key))
 assert.equal(im.width,960);assert.equal(im.height,540)
 g.drawImage(im,0,0)
 return g.getImageData(0,0,960,540).data
}
function mask(a,base){
 const m=new Uint8Array(a.length/4)
 for(let i=0;i<a.length;i+=4)m[i>>2]=+(a[i]!==base[i]||a[i+1]!==base[i+1]||a[i+2]!==base[i+2])
 return m
}
const pairs=Object.entries(report).filter(([,v])=>v?.equal!==undefined)
for(const view of ['follow','wide']){
 const bed=await pixels('bed-4-'+view),sofa=await pixels('sofa-38-'+view)
 const patterns=new Set()
 let min=Infinity
 for(const [key,result] of pairs.filter(([k])=>k.endsWith('-'+view))){
  assert(!result.blocked&&result.equal,key)
  if(/^(bed-|sofa-|reset-)/.test(key))continue
  const base=/^(cushion-|folded-)/.test(key)?sofa:bed
  const a=await pixels(key),b=await pixels(key+'-auto'),m=mask(a,base)
  const delta=compare(a,b,m,mask(b,base))
  assert(delta.ok&&delta.peak===0,key)
  const area=m.reduce((s,v)=>s+v,0)
  assert(area>0,key)
  if(key.startsWith('pattern-')){
   patterns.add(key)
   min=Math.min(min,area)
  }
 }
 assert.equal(patterns.size,192)
 for(const [a,b] of [['restart','drape'],['exit','reload'],['double','made'],['double','cancel'],['make','rest'],['village-0','village-4']]){
  assert(file(a+'-'+view).equals(file(b+'-'+view)),a+' vs '+b)
 }
 console.log(view,patterns.size,'patterns, minimum changed pixels including rail',min)
}
console.log(pairs.length,'pairs')
