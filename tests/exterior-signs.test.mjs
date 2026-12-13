import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {MeshLambertMaterial} from 'three'
import {Architecture} from '../src/buildings.ts'
import {plan} from './world.mjs'

test('near and distant exteriors have baked lettering, including the non-public buildings',()=>{
  const index=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
  const checked=new Set(),missing=new Set()
  const poster={
    sign(m,title,x,y,z,w,h,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub=''){
      const key=[title,bg,fg,style,sub].join('|')
      if(!index[key])missing.add(key)
      checked.add(title)
    }
  }
  const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster})
  for(const l of plan.layouts)for(const near of [true,false])arch.make(l,near)
  assert.ok(checked.has('Graduate Apartments'))
  assert.deepEqual([...missing],[])
})
