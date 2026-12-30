// Compare two independent QA runs at decoded resolution. Crowd and HUD pixels
// in the chase illustrations do not participate in the model comparison.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const roots=process.argv.slice(2).map(path=>resolve(path))
assert.equal(roots.length,2,'replay.mjs FIRST_GAME_DIR SECOND_GAME_DIR')
const json=(dir,key)=>JSON.parse(readFileSync(dir+'/'+key+'.json'))
for(const key of ['results','baseline','recovery','backend']){
  assert.deepEqual(json(roots[0],key),json(roots[1],key),key)
}
const ctx=createCanvas(1280,800).getContext('2d')
async function decode(dir,name){
  const img=await loadImage(readFileSync(dir+'/'+name))
  assert.equal(img.width,1280)
  assert.equal(img.height,800)
  ctx.clearRect(0,0,1280,800)
  ctx.drawImage(img,0,0)
  return Buffer.from(ctx.getImageData(0,0,1280,800).data.buffer)
}
let count=0
for(const {name,views} of json(roots[0],'results').records){
  for(const j of views.keys()){
    const file=name+'-'+j+'.png'
    const a=await decode(roots[0],file),b=await decode(roots[1],file)
    assert(a.equals(b),file+' changed')
    count++
  }
}
assert.equal(count,112)
console.log(count,'matching decoded RGBA8 frames')
