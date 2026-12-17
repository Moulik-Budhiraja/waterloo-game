import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshLambertMaterial} from 'three'
import {Architecture} from '../src/buildings.ts'
import {addressPlate} from '../src/city-entries.ts'
import {POSTER} from '../src/mesh.ts'
import {Signs} from '../src/graphics.ts'
import {plan} from './world.mjs'

const index=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
function uv([x,y,w,h]){
  return [x/4096,1-(y+h)/4096,(x+w)/4096,1-y/4096]
}
function checkAtlas(atlas){
  const checked=new Set(),missing=new Set()
  const poster=new Signs()
  // Exercise the same material and glyph selection as the live renderer.
  poster.tile=(title,bg,fg,style='plain',sub='')=>{
    const key=[title,bg,fg,style,sub].join('|')
    if(!atlas[key])missing.add(key)
    checked.add(title)
    return atlas[key]?uv(atlas[key]):[0,0,0,0]
  }
  return {poster,checked,missing}
}
test('near and distant exteriors have baked lettering, including the non-public buildings',()=>{
  const {poster,checked,missing}=checkAtlas(index)
  const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster})
  for(const l of plan.layouts)for(const near of [true,false])arch.make(l,near)
  assert.ok(checked.has('Graduate Apartments'))
  assert.deepEqual([...missing],[])
})
function lesterDigits(poster,batch){
  for(const title of '308')poster.sign(batch,title,0,0,0,1,1,0,0xeeeae2,0x17191c,'civic')
}
test('308 Lester tints the same baked digits as an ordinary civic plate',()=>{
  const {poster,missing}=checkAtlas(index)
  const faces=[]
  const batch={box(){},face(x,y,z,w,h,color,surface,yaw,coords){faces.push({color,surface,coords})}}
  const digits=Array.from('308',digit=>uv(index[[digit,0x282e30,0xfff7dd,'civic',''].join('|')]))
  lesterDigits(poster,batch)
  assert.deepEqual(faces,digits.map(coords=>({color:0x17191c,surface:172,coords})))
  faces.length=0
  addressPlate(batch,{poster},'308')
  assert.deepEqual(faces,digits.map(coords=>({color:0xffffff,surface:POSTER,coords})))
  assert.deepEqual([...missing],[])
})
test('tinted civic lettering at 308 Lester still needs every original digit',()=>{
  for(const digit of '308'){
    const key=[digit,0x282e30,0xfff7dd,'civic',''].join('|')
    const incomplete={...index}
    delete incomplete[key]
    const {poster,missing}=checkAtlas(incomplete)
    lesterDigits(poster,{face(){}})
    assert.deepEqual([...missing],[key])
  }
})
test('missing ordinary exterior lettering is still reported',()=>{
  const key='Graduate Apartments|14802902|3290170|plain|'
  assert.ok(index[key])
  const incomplete={...index}
  delete incomplete[key]
  const {poster,missing}=checkAtlas(incomplete)
  poster.sign({face(){}},'Graduate Apartments',0,0,0,1,1,0,0xe1dfd6,0x32343a)
  assert.deepEqual([...missing],[key])
})
