import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadImage} from '@napi-rs/canvas'
import {Room,storeys} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {venues,plan} from './world.mjs'

test('shop interiors use their own baked signs and the close-up menu has a readable tile',async t=>{
  const atlas=JSON.parse(readFileSync(new URL('../public/assets/signs.json',import.meta.url)))
  const image=await loadImage(readFileSync(new URL('../public/assets/posters.webp',import.meta.url)))
  const {width,height}=image
  assert.equal(width,4096)
  assert.equal(height,4096)
  const active=[],seen=new Set(),missing=[]
  // Mipmap bleed protection writes eight pixels on every edge. Unless
  // both borders fit, adjacent tiles can silently overwrite each other.
  for(const [name,[x,y,w,h]]of Object.entries(atlas).filter(([name])=>name.includes('|art|')).sort((a,b)=>a[1][1]-b[1][1])){
    assert.ok(x>=8&&y>=8&&x+w+8<=width&&y+h+8<=height,name+' outside poster image')
    for(let j=active.length-1;j>=0;j--){
      const b=active[j]
      if(b.bottom<=y-8){active.splice(j,1);continue}
      assert.ok(x+w+8<=b.left||x-8>=b.right,name+' overlaps '+b.name)
    }
    active.push({name,left:x-8,right:x+w+8,bottom:y+h+8})
  }
  const poster={
    sign(m,title,x,y,z,w,h,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub=''){
      const key=[title,bg,fg,style,sub].join('|')
      if(!atlas[key])missing.push(key)
      else if(title==='Nuri menu'){
        const [,,width,height]=atlas[key]
        assert.ok(width>=400&&height>=235,'Menu too small to inspect')
      }
      seen.add(title)
    }
  }
  let floors=0
  for(const l of venues)if(l.b.shop)for(const n of storeys(l)){
    buildInterior(new Room(l,plan,{poster},n))
    floors++
  }
  assert.deepEqual([...new Set(missing)],[])
  assert.ok(seen.has('Nuri menu')&&seen.has('Nuri cooler'))
  assert.ok(floors>=124)
  t.diagnostic(floors+' floors, '+seen.size+' distinct shop graphics')
})
