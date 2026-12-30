// Inter Bold outline bounds from the same bundled face as the game UI.
// One byte per texel, empty four-pixel gutters and no private face maps.
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
const dest=resolve('public/assets/things/room-plates')
import {execFileSync} from 'node:child_process'
const {cap,rows}=JSON.parse(execFileSync('python3',['tools/things/room-plates/glyphs.py']))
const ctx=createCanvas(512,512).getContext('2d')
const cells={}
for(let code=33;code<127;code++){
  const c=String.fromCharCode(code),id=code-33
  const [[left,bottom,right,top],path]=rows[c],w=right-left,h=top-bottom
  assert(w>0&&h>0)
  const k=24/Math.max(w,h),x=id%16*32+4,y=Math.floor(id/16)*32+4
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(k,-k)
  ctx.translate(-left,-top)
  ctx.fillStyle='white'
  ctx.fill(new Path2D(path))
  ctx.restore()
  cells[c]=[w/cap,h/cap,x,y,k*w,k*h]
}
const alpha=ctx.getImageData(0,0,512,512).data.filter((_,i)=>i%4===3)
assert.equal(alpha.length,512**2)
writeFileSync(dest+'/glyphs.bin',alpha)
writeFileSync(dest+'/glyphs.json',JSON.stringify(cells)+'\n')
