import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {data,ground} from './world.mjs'
import {reconstruct} from '../tools/streets.mjs'

const near=q=>q.kind==='cross'&&q.w===.42&&Math.hypot(q.p[0][0]-642,q.p[0][1]+329)<6
const bars=data.streetPlan.paint.filter(near)
const bike=data.streetPlan.paint.find(q=>q.kind==='green'&&Math.hypot(q.p[0][0]-651,q.p[0][1]+327)<1)

test('north Lester bars match the spring 2026 endpoints and survive regeneration',()=>{
  assert.equal(bars.length,11)
  const {streetPlan}=reconstruct({streets:[],props:[]})
  const rebuilt=streetPlan.paint.filter(near)
  for(const s of ['parking','concrete']){
    const west=q=>q.surface===s&&q.p.some(([x,z])=>Math.hypot(x-636,z+326)<.6)
    const patch=streetPlan.patches.find(west)
    assert.ok(patch)
    assert.deepEqual(data.streetPlan.patches.find(west),patch)
  }
  assert.deepEqual(bars,JSON.parse(JSON.stringify(rebuilt)))
  assert.deepEqual(bike.p,[[651.09,-327.45],[639.89,-321.91]])
  assert.equal(bike.w,1.62)
  for(const [i,x,z] of [[0,646.64,-329.55],[10,638.33,-325.62]]){
    const [[a,b],[c,d]]=bars[i].p
    assert.ok(Math.hypot((a+c)/2-x,(b+d)/2-z)<.1)
  }
})

test('both the rendered asphalt and footstep grid cover every bar edge and gap',async()=>{
  const tile=await loadImage('public/assets/land/2_-2.png')
  const g=createCanvas(tile.width,tile.height).getContext('2d')
  g.drawImage(tile,0,0)
  const pixels=g.getImageData(0,0,tile.width,tile.height).data
  // Sweep the complete crossing at 5 cm including the outer half-widths.
  const [[a,b],[c,d]]=bars[0].p,[[e,f],[h,k]]=bars.at(-1).p
  for(let i=-5;i<=205;i++)for(let j=0;j<=56;j++){
    const t=i/200,u=j/56
    const x=(a+(e-a)*t)*(1-u)+(c+(h-c)*t)*u
    const z=(b+(f-b)*t)*(1-u)+(d+(k-d)*t)*u
    const p=4*((2+Math.floor((z+512)*6))*tile.width+2+Math.floor((x-512)*6))
    assert.equal(ground.surface(x,z),5,'footstep at '+[x,z])
    assert.ok(pixels[p]>240&&pixels[p+1]<15&&pixels[p+2]<15,'texture at '+[x,z])
  }
  for(const xz of [[635,-324],[649,-331]])assert.equal(ground.surface(...xz),3)
})
