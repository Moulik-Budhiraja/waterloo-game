import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshLambertMaterial} from 'three'
import {Architecture} from '../src/buildings.ts'
import {Signs} from '../src/graphics.ts'
import {plan} from './world.mjs'

const index=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
function checkAtlas(atlas){
  const checked=new Set(),missing=new Set()
  const poster=new Signs()
  // Exercise the same material and glyph selection as the live renderer.
  poster.tile=(title,bg,fg,style='plain',sub='')=>{
    const key=[title,bg,fg,style,sub].join('|')
    if(!atlas[key])missing.add(key)
    checked.add(title)
    return atlas[key]??[0,0,0,0]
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
test('tinted civic lettering at 308 Lester still needs every original digit',()=>{
  for(const digit of '308'){
    const key=[digit,0x282e30,0xfff7dd,'civic',''].join('|')
    const incomplete={...index}
    delete incomplete[key]
    const {poster,missing}=checkAtlas(incomplete)
    for(const title of '308')poster.sign({face(){}},title,0,0,0,1,1,0,0xffffff,0x17191c,'civic')
    assert.deepEqual([...missing],[key])
  }
})
