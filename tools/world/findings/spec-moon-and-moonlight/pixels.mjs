// Measure the unmodified PNGs from replay.mjs. All rectangles use top-left origins.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const ctx=createCanvas(960,540).getContext('2d')
function green(x,y,w,h){
  const {data}=ctx.getImageData(x,y,w,h)
  let sum=0
  for(let i=1;i<data.length;i+=4)sum+=data[i]
  return sum/(w*h)
}
for(const id of ['day','night','below','snow','covered','recovery']){
  for(const view of ['sky','feet']){
    const frame=await loadImage(join(process.argv[2],id+'-'+view+'.png'))
    assert.equal(frame.width,960)
    assert.equal(frame.height,540)
    ctx.drawImage(frame,0,0)
    if(view==='sky'){
      const row=Array.from({length:24},(_,i)=>green(468+i,270,1,1))
      console.log(id,'central green row',row.join(' '),'codes')
    }else{
      console.log(id,'green field, shadow, adjacent',green(100,100,64,64),green(421,325,12,8),green(421,225,12,8))
    }
  }
}
