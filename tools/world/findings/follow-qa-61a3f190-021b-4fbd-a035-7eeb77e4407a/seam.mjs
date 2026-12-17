// Run on the two unscaled player-eye JPEGs at 1440 x 960, clear at 13:00.
// Camera (u,v,eye height) -> target (u,v,height above camera ground)
// (-60.9468,217.9125,1.55) -> (-59.779,218.9985,-.02)
// (-58.665,220.058,1.58) -> (-59.779,218.9985,0)
// node seam.mjs seam.jpg seam-return.jpg
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'

const files=process.argv.slice(2)
assert.equal(files.length,2)
for(const file of files){
  const image=await loadImage(file)
  assert.deepEqual([image.width,image.height],[1440,960])
  const ctx=createCanvas(1440,960).getContext('2d')
  ctx.drawImage(image,0,0)
  // Exclude the two real grass shoulders. The green halo used to cover
  // more than 15,000 pixels in this central strip in each direction.
  const {data}=ctx.getImageData(518,0,403,960)
  let green=0
  for(let i=0;i<data.length;i+=4)if(data[i+1]-data[i]>6)green++
  console.log(file,green)
  assert.ok(green<400,'green fringe across the Physics path')
}
