import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {COVER_HALF,COVER_SIDE} from '../src/geo.ts'
import {Ground} from '../src/height.ts'
import {floorType} from '../src/sound.ts'

const root='public/assets/'
const {streetPlan}=JSON.parse(readFileSync(root+'campus.json'))
const cover=readFileSync(root+'cover.bin')
const tiles={}
for(const j of [-2,-1]){
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadImage(root+'land/0_'+j+'.png'),0,0)
  tiles[j]=g.getImageData(0,0,1540,1540).data
}
function channel(x,z,c){
  const j=Math.floor(z/256)
  const pixel=1540*(2+Math.floor((z-256*j)*6))+2+Math.floor(x*6)
  return tiles[j][pixel*4+c]
}
test('Path 2 East and the nearest bars across Ring Road stay on asphalt',()=>{
  const bars=streetPlan.paint.filter(({kind,w,p:[[x,z]]})=>kind==='cross'&&
    ((w===.507&&Math.hypot(x-93,z+263)<5)||Math.hypot(x-90.97,z+272.99)<.1||Math.hypot(x-101.34,z+260.58)<.1))
  assert.equal(bars.length,9)
  for(const {p:[[x,z],[u,v]],w} of bars){
    const dx=u-x,dz=v-z,d=Math.hypot(dx,dz)
    for(let i=0;i<=30;i++)for(const side of [-.5,0,.5]){
      const a=x+dx*i/30-dz*w*side/d,b=z+dz*i/30+dx*w*side/d
      assert.ok(channel(a,b,0)>127,`paint off asphalt at ${a}, ${b}`)
    }
  }
})
test('both returns and service apron agree with footstep and vegetation cover',()=>{
  for(const [x,z,c,material] of [
    [91.25,-269.25,2,3],[99.25,-260.75,2,3],
    [91.25,-266.75,0,5],[95.75,-260.75,0,5],
    [17.25,-218.25,0,5],[8.25,-214.25,0,5],
    [40.25,-232.75,0,1]
  ]){
    const k=Math.floor((z+COVER_HALF)*2)*COVER_SIDE+Math.floor((x+COVER_HALF)*2)
    assert.equal((cover[k>>1]>>((k&1)*4))&15,material,`cover at ${x}, ${z}`)
    if(material===1)for(const i of [0,1,2])assert.ok(channel(x,z,i)<128)
    else assert.ok(channel(x,z,c)>200,`surface at ${x}, ${z}`)
  }
})

test('mixed E3 and Ring Road edges sound like their dominant hard surface',()=>{
  const ground=new Ground(new ArrayBuffer(2),cover)
  const edges=[
    [88.75,-269.75],[89.25,-272.25],[93.25,-259.25],[96.25,-260.25],
    [98.25,-259.25],[101.75,-258.25],[8.75,-212.75],[21.75,-216.75],
    [22.25,-218.25],[22.75,-219.25],
    [92.75,-268.25],[93.25,-268.25],[91.25,-267.25],[85.75,-264.25],[100.25,-261.75],
    [90.75,-272.75],[92.25,-259.25],[94.25,-268.75],[103.25,-258.25]
  ]
  const expected=edges.map(([x,z])=>{
    const [r,g,b]=[0,1,2].map(c=>channel(x,z,c))
    assert.ok(r+g+b>127&&r+g+b<=255)
    return r>127?'asphalt':'paving'
  })
  assert.deepEqual(edges.map(([x,z])=>floorType(ground,x,z)),expected)
  assert.equal(floorType(ground,91.25,-269.25),'paving')
  assert.equal(floorType(ground,17.25,-218.25),'asphalt')
  assert.equal(floorType(ground,40.25,-232.75),'grass')
  assert.equal(floorType(ground,102.75,-257.75),'grass')
})

test('rebuilding the returns agrees with installed cover at every half-metre centre',async()=>{
  const {coverMaterial}=await import('../tools/cover.mjs')
  const ground=new Ground(new ArrayBuffer(2),cover)
  for(const [left,top,right,bottom] of [[84,-274,105,-257],[5,-225,24,-212]]){
    for(let x=left+.25;x<right;x+=.5)for(let z=top+.25;z<bottom;z+=.5){
      const rgba=[0,1,2,3].map(c=>channel(x,z,c))
      assert.equal(coverMaterial(...rgba,x,z),ground.surface(x,z),`rebuild at ${x}, ${z}`)
    }
  }
})
