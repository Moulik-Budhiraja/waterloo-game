import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Texture,FloatType,NearestFilter} from 'three'
import {Graphics} from '../src/graphics.ts'
import {pavingMasks} from '../src/paving-rings.ts'

test('overlapping paving areas retain their projections, bounds and paint order',()=>{
  const tri=[[0,0],[2,0],[0,1]],quad=[[1,2],[3,2],[3,6],[1,6]]
  const build=area=>{
    const a=area('p.x>0.'),b=area('p.y>0.','p-origin')
    return a.paint(tri,'road')+a.paint(quad,'walk')+b.paint(quad,'bed',true)
  }
  const survey=pavingMasks(build),source=survey.body
  assert.deepEqual(pavingMasks(()=>''),{header:'',body:'',data:new Float32Array()})
  assert.deepEqual(pavingMasks(build),survey)
  assert.match(survey.header,/texelFetch\(pavingTex,ivec2\(index\/2,0\),0\)/)
  assert.match(source,/ivec2\(pavingPair\(11\+plot\)\)/)
  assert.deepEqual([...survey.data],[...tri.flat(),...quad.flat(),...quad.flat(),0,3,3,4,7,4])
  assert.match(source,/if\(p.x>0\.\).*min\(beginPlot,0\);endPlot=2;/)
  assert.match(source,/if\(p.y>0\.\).*min\(beginPlot,2\);endPlot=3;/)
  assert.match(source,/if\(plot>=2&&plot<3\)localP=p-origin;/)
  assert.match(source,/if\(lot.x>1.0000-soft&&lot.x<3.0000\+soft&&lot.y>2.0000-soft&&lot.y<6.0000\+soft\)bed=/)
  assert.deepEqual([...source.matchAll(/(\w+)=max\(\w+,smoothstep\(-soft,soft,pavingDistance\[(\d+)\]/g)]
    .map(([,name,index])=>[name,+index]),[['road',0],['walk',1],['bed',2]])
})

test('packed survey coordinates retain shader precision, alignment and the minimum WebGL 2 size limit',()=>{
  const tri=[[1.123462,-2.333312],[1,0],[0,1]]
  const masks=points=>pavingMasks(area=>area('true').paint(points,'walk'))
  const result=masks([...tri,[3,4]])
  assert.deepEqual(result.data,new Float32Array([1.1235,-2.3333,1,0,0,1,3,4,0,4,0,0]))
  assert.equal(masks(Array(4095).fill([0,1])).data.byteLength,32768)
  assert.throws(()=>masks(Array(4096).fill([0,1])),/minimum texture width/)
})

test('all terrain masks use a single edge loop and refer to complete surveyed rings',()=>{
  const gfx=new Graphics(),m=gfx.material(new Texture())
  const shader={...ShaderLib.lambert,uniforms:{}}
  m.onBeforeCompile(shader)
  const s=shader.fragmentShader
  assert.doesNotMatch(s,/vec2 ring\[|NaN|undefined/)
  assert.equal(s.match(/for\(int i=0;i<bounds.y;i\+\+\)/g)?.length,1)
  assert.doesNotMatch(s,/const vec2 pavingVertices|const ivec2 pavingBounds/)
  const map=shader.uniforms.pavingTex.value
  assert.equal(map.type,FloatType)
  assert.equal(map.minFilter,NearestFilter)
  assert.equal(map.magFilter,NearestFilter)
  assert.equal(map.generateMipmaps,false)
  assert.equal(map.image.height,1)
  const data=map.image.data
  assert.ok(data.every(Number.isFinite))
  assert.equal(map.image.width*4,data.length)
  const sample=material=>{
    const sh={...ShaderLib.lambert,uniforms:{}}
    material.onBeforeCompile(sh)
    return sh.uniforms.pavingTex?.value
  }
  assert.equal(sample(gfx.material(new Texture())),map)
  assert.equal(sample(gfx.material()),undefined)
  const n=Number(s.match(/ivec2\(pavingPair\((\d+)\+plot\)\)/)?.[1])
  const total=Number(s.match(/float pavingDistance\[(\d+)\]/)?.[1])
  assert.equal(data.length,4*Math.ceil((n+total)/2))
  let end=0,count=0
  for(let j=n*2;j<2*(n+total);j+=2){
    assert.equal(data[j],end)
    assert.ok(data[j+1]>=3&&Number.isInteger(data[j+1]))
    end+=data[j+1]
    count++
  }
  assert.equal(end,n)
  const painted=[...s.matchAll(/smoothstep\(-soft,soft,pavingDistance\[(\d+)\]/g)].map(m=>+m[1])
  assert.equal(painted.length,41)
  assert.deepEqual(painted,Array.from({length:count},(_,i)=>i))
})
