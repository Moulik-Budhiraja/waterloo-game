// The pipeline's --calibration CLI is bench-only. Use its unchanged render worker
// with the provisional game STOP. Never write an approval or populate a photo slot.
import {resolve,join} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {render} from '../asset-pipeline/review.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const out=resolve(process.argv[2]),assets=resolve(process.argv[3]??'public/assets/things/sign-face-generator')
const signal=new AbortController().signal
const jobs=[['legacy',resolve('public/assets/stop.glb')],['blade',join(assets,'cw-611-610/daleside-l0.glb')],
  ['road',join(assets,'ra-1-758/stop-758-l0.glb')]]
mkdirSync(out,{recursive:true})
let radius=0
for(const [name,file] of jobs){
  const b=await render({file,out:join(out,name),measure:true,tint:{}},signal)
  radius=Math.max(radius,b.radius)
}
for(const [name,file] of jobs){
  const dir=join(out,name)
  await render({file,out:dir,radius,tint:{}},signal,i=>console.log(name,i))
  const sheet=createCanvas(6*256,5*256),ctx=sheet.getContext('2d')
  for(let i=0;i<26;i++){
    const img=await loadImage(join(dir,String(i).padStart(2,'0')+'.png'))
    ctx.drawImage(img,i%6*256,Math.floor(i/6)*256,256,256)
  }
  ctx.font='24px sans-serif';ctx.fillStyle='#777'
  ctx.fillText('Provisional • '+name+' • front and profile at left',535,1170)
  writeFileSync(join(out,name+'.png'),sheet.toBuffer('image/png'))
}
