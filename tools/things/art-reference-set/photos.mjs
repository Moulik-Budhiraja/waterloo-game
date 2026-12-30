import {createCanvas,loadImage} from '@napi-rs/canvas'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {sha} from '../asset-pipeline/measure.mjs'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2])
mkdirSync(out,{recursive:true})
for(const [id,p] of Object.entries(JSON.parse(readFileSync(new URL('photos.json',import.meta.url))))){
  const path=out+'/'+id+'.source'
  if(!existsSync(path))execFileSync('curl',['-fsSL','--max-time','60','-o',path,p.url])
  assert.equal(sha(readFileSync(path)),p.sha256,id+' source changed')
  if(p.page)execFileSync('pdftoppm',['-scale-to','2400','-singlefile','-png','-f',String(p.page),path,path])
  const image=await loadImage(readFileSync(path+(p.page?'.png':'')))
  const [x,y,w,h]=p.crop.map((v,i)=>Math.round(v*(i%2?image.height:image.width)))
  const canvas=createCanvas(720,Math.round(720*h/w))
  canvas.getContext('2d').drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height)
  writeFileSync(out+'/candidate-'+id+'.png',canvas.toBuffer('image/png'))
}
