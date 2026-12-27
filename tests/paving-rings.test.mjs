import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Texture} from 'three'
import {Graphics} from '../src/graphics.ts'
import {pavingMasks} from '../src/paving-rings.ts'

test('overlapping paving areas retain their projections, bounds and paint order',()=>{
  const tri=[[0,0],[2,0],[0,1]],quad=[[1,2],[3,2],[3,6],[1,6]]
  const build=area=>{
    const a=area('p.x>0.'),b=area('p.y>0.','p-origin')
    return a.paint(tri,'road')+a.paint(quad,'walk')+b.paint(quad,'bed',true)
  }
  const source=pavingMasks(build)
  assert.equal(pavingMasks(()=>''),'')
  assert.equal(pavingMasks(build),source)
  assert.match(source,/pavingBounds\[3\].*ivec2\(0,3\),ivec2\(3,4\),ivec2\(7,4\)/)
  assert.match(source,/if\(p.x>0\.\).*min\(beginPlot,0\);endPlot=2;/)
  assert.match(source,/if\(p.y>0\.\).*min\(beginPlot,2\);endPlot=3;/)
  assert.match(source,/if\(plot>=2&&plot<3\)localP=p-origin;/)
  assert.match(source,/if\(lot.x>1.0000-soft&&lot.x<3.0000\+soft&&lot.y>2.0000-soft&&lot.y<6.0000\+soft\)bed=/)
  assert.deepEqual([...source.matchAll(/(\w+)=max\(\w+,smoothstep\(-soft,soft,pavingDistance\[(\d+)\]/g)]
    .map(([,name,index])=>[name,+index]),[['road',0],['walk',1],['bed',2]])
})

test('all terrain masks use a single edge loop and refer to complete surveyed rings',()=>{
  const gfx=new Graphics(),m=gfx.material(new Texture())
  const shader={...ShaderLib.lambert,uniforms:{}}
  m.onBeforeCompile(shader)
  const s=shader.fragmentShader
  assert.doesNotMatch(s,/vec2 ring\[|NaN|undefined/)
  assert.equal(s.match(/for\(int i=0;i<bounds.y;i\+\+\)/g)?.length,1)
  const n=Number(s.match(/const vec2 pavingVertices\[(\d+)\]/)?.[1])
  const bounds=s.match(/const ivec2 pavingBounds.*;/)?.[0]
  let end=0,count=0
  for(const [,first,size] of bounds.matchAll(/ivec2\((\d+),(\d+)\)/g)){
    assert.equal(+first,end)
    assert.ok(+size>=3)
    end+=+size
    count++
  }
  assert.equal(end,n)
  const painted=[...s.matchAll(/smoothstep\(-soft,soft,pavingDistance\[(\d+)\]/g)].map(m=>+m[1])
  assert.ok(painted.length>=52)
  assert.deepEqual(painted,Array.from({length:count},(_,i)=>i))
})
