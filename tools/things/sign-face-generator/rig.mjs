// The pipeline's --calibration CLI is bench-only. Use its unchanged render worker
// with the provisional game STOP. Never write an approval or populate a photo slot.
import {resolve,join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {render} from '../asset-pipeline/review.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const out=resolve(process.argv[2]),assets=resolve(process.argv[3]??'public/assets/things/sign-face-generator')
const signal=new AbortController().signal
const gallery=process.argv.includes('--gallery')
const jobs=gallery?['locations','roads','parks','blades'].map(name=>[name,join(out,name+'.glb')]):[['legacy',resolve('public/assets/stop.glb')],['blade',join(assets,'cw-611-610/daleside-l0.glb')],
  ['road',join(assets,'ra-1-758/stop-758-l0.glb')]]
mkdirSync(out,{recursive:true})
// Standard front, departure, rear and edge views. Select only angles for
// the batch sheets. Camera, lights, seed, samples and resolution are unchanged.
const frames=gallery?[24,1,12,25]:Array.from({length:26},(_,i)=>i)
const script=join(out,'views.py')
if(gallery){
  const rig=readFileSync('tools/things/asset-pipeline/rig.py','utf8')
  if(!rig.includes('for i in range(26):'))throw Error('Unknown rig version')
  writeFileSync(script,rig.replace('for i in range(26):','for i in '+JSON.stringify(frames)+':'))
}
let radius=0
if(!gallery)for(const [name,file] of jobs){
  const b=await render({file,out:join(out,name),measure:true,tint:{}},signal)
  radius=Math.max(radius,b.radius)
}
for(const [name,file] of jobs){
  const dir=join(out,name)
  if(gallery){
    const path=join(out,name+'.json')
    writeFileSync(path,JSON.stringify({file,out:dir,tint:{}}))
    execFileSync('blender',['-b','-t','4','--factory-startup','--python-exit-code','1','--python',script,'--',path],{stdio:'inherit'})
  }else await render({file,out:dir,radius,tint:{}},signal,i=>console.log(name,i))
  const size=gallery?512:256,cols=gallery?2:6
  const sheet=createCanvas(cols*size,gallery?1080:1280),ctx=sheet.getContext('2d')
  for(const [i,frame] of frames.entries()){
    const img=await loadImage(join(dir,String(frame).padStart(2,'0')+'.png'))
    ctx.drawImage(img,i%cols*size,Math.floor(i/cols)*size,size,size)
  }
  ctx.font='24px sans-serif';ctx.fillStyle='#777'
  if(gallery)ctx.fillText('Provisional STOP • '+name+' • front, oblique, reverse, edge',25,1062)
  else ctx.fillText('Provisional • '+name+' • front and profile at left',535,1170)
  writeFileSync(join(out,name+'.png'),sheet.toBuffer('image/png'))
}
