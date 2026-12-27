import test from 'node:test'
import assert from 'node:assert/strict'
import {coarse,pack,shader} from '../src/things/night-light-rendering/field.ts'

test('shadow traversal compiles one blocker search for lamp walls, masked bodies and ordinary cells',()=>{
  const begin=shader.indexOf('float nightMask('),rays=shader.indexOf('vec2 shadowRay(')
  const mask=shader.slice(begin,rays),body=shader.slice(rays,shader.indexOf('float nightGain('))
  // ANGLE inlines each call. Keep the wall and body loops on one call
  // site, preserving fractional lamp transmission and binary body shadows.
  assert.equal(body.match(/\bnightMask\s*\(/g)?.length,1)
  assert.equal(mask.match(/\bnightDist\s*\(/g)?.length,4)
  assert.equal(body.match(/\bmovingCandidates\s*\(/g)?.length,1)
  assert.match(mask,/\bnightSection\s*\(/)
  assert.match(mask,/bits\s*&\s*-bits/)
  assert.match(body,/power\s*\*=\s*gain/)
  assert.match(body,/if\(gain==0\.\)return vec2\(power,0\.\)/)
})

test('moving cell references remain positive and ordered even for floors and apertures',()=>{
  const body={a:[1,1],b:[1,1],base:0,top:1.7,r:.21}
  const wall={a:[2,0],b:[2,8],base:0,top:4,r:.15,apertures:[{left:1,right:3,base:1,top:2,transmission:.8}]}
  const floor={a:[0,0],b:[8,8],base:1,top:1,r:0,slab:[
    [[0,0],[0,8],[8,8],[8,0]],[[3,3],[5,3],[5,5],[3,5]]]}
  for(const count of [2,3,24,25,47]){
    const objects=Array.from({length:count},(_,i)=>[wall,floor,body][i%3])
    const field=pack([],undefined,objects)
    assert.deepEqual(field.grid.slice(2),[1,1])
    const i=4*field.headers+2,start=field.data[i]
    const n=field.data[i+1]
    assert.equal(n<0,count>=3&&count<=24)
    assert.equal(n<0?field.data[-4*n+2]:n,count)
    const refs=field.data.slice(start,start+count)
    for(const [j,k] of refs.entries()){
      const w=objects[j]
      assert.ok(k>0&&Number.isInteger(k))
      assert.equal(k,refs[j%3])
      assert.deepEqual(field.data.slice(4*k,4*k+7),Float32Array.of(...w.a,...w.b,w.base,w.top,w.r))
      const mask=field.data[4*k+7]
      assert.equal(Math.sign(mask),w===wall?1:w===floor?-1:0)
      if(mask){
        const row=4*(Math.abs(mask)+1)
        assert.equal(field.data[row+1],w===wall?1:4)
      }
    }
    coarse(field)
    assert.deepEqual(field.data.slice(start,start+count),refs)
  }
})
