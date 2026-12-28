import assert from 'node:assert/strict'
import test from 'node:test'
import {CENTER,edgeRadius} from '../src/geo.ts'
import {Hud} from '../src/hud.ts'

test('the minimap skips the distant world edge and still shows it at the boundary',t=>{
  const prior=globalThis.document
  t.after(()=>{if(prior)globalThis.document=prior;else delete globalThis.document})
  const boundary={}
  globalThis.document={getElementById:()=>boundary}
  let count=0,images=0
  const segments=[],noop=()=>{}
  const g={save:noop,restore:noop,fillRect:noop,translate:noop,scale:noop,rotate:noop,
    miterLimit:10,drawImage(){images++},arc:noop,fillText:noop,moveTo:noop,closePath:noop,
    beginPath(){count=0},lineTo(){count++},fill:noop,stroke(){segments.push(count)}}
  const h={title:'',labels:[],mini:{width:384,height:384,getContext:()=>g},atlas:{width:4096}}
  for(const yaw of [0,Math.PI/4,-.2]){
    const draw=(x,z)=>{
      segments.length=0
      Hud.prototype.draw.call(h,{x,z},yaw,'')
      return segments.some(n=>n>500)
    }
    assert.equal(draw(...CENTER),false)
    for(const a of [0,.22,Math.PI*1.25]){
      const u=Math.cos(a),v=Math.sin(a),r=edgeRadius(CENTER[0]+u,CENTER[1]+v)
      assert.equal(draw(CENTER[0]+u*(r-2),CENTER[1]+v*(r-2)),true)
    }
  }
  assert.equal(images,12)
})
