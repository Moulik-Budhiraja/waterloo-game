import test from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {coverMaterial} from '../tools/cover.mjs'
import {floorType} from '../src/sound.ts'
import {Ground} from '../src/height.ts'
import {readFileSync} from 'node:fs'

const asset=name=>readFileSync(new URL('../public/assets/'+name,import.meta.url))
const ground=new Ground(asset('ground.bin').buffer,asset('cover.bin').buffer)

const g=createCanvas(1540,1540).getContext('2d')
g.drawImage(await loadImage(asset('land/0_0.png')),0,0)
// Six texels per metre with two guard pixels. Sample the full span up
// to the east planting, including partial paver coverage.
function concrete(x,z){
  const [r,v,b]=g.getImageData(2+Math.floor(x*6),2+Math.floor(z*6),1,1).data
  assert.deepEqual([r,v,b],[0,0,255],String([x,z]))
  assert.equal(ground.surface(x,z),3)
  assert.equal(floorType(ground,x,z),'paving',String([x,z]))
}
for(const z of [146.17,146.50,146.83])test('garden walk at z='+z,()=>{
  for(let i=0;i<27;i++)concrete(112.5+(i+.5)/6,z)
})
test('west branch to the crossing',()=>{
  for(let x=109;x<115;x+=.125)concrete(x,146.1+(115-x)*.62)
})
test('pavers on the approach stay intact',()=>{
  for(const [x,z] of [[114.75,144.75],[115.75,145.25],[116.75,145.25]]){
    assert.equal(g.getImageData(2+Math.floor(x*6),2+Math.floor(z*6),1,1).data[1],255)
    assert.equal(ground.surface(x,z),4)
    assert.equal(floorType(ground,x,z),'paving',String([x,z]))
  }
})

// A two-by-two box filter approximates the first mip. The paver
// weight must fall only once along each cut, without a second stripe.
test('filtered joint is continuous across the south walk',()=>{
  for(let x=114.5;x<=116.75;x+=.125){
    let last=255
    for(let j=868;j<=880;j++){
      const a=g.getImageData(2+Math.floor(x*6)-1,2+j,2,2).data
      const weight=(a[1]+a[5]+a[9]+a[13])/4
      if(j===868)assert.equal(weight,255)
      assert.ok(weight<=last,String([x,j/6,weight,last]))
      last=weight
    }
    assert.equal(last,0)
  }
})

test('the garden fork has concrete at the nose and soft ground on either side',()=>{
  for(const point of [[114.75,148.25],[115.25,147.75],[117.25,147.75],[111.25,149.25]])concrete(...point)
  for(const [x,z,material] of [[118.25,146.75,1],[118.25,148.25,1],[113.75,149.75,2],[118.75,145.75,2]]){
    assert.equal(ground.surface(x,z),material,String([x,z]))
    assert.equal(floorType(ground,x,z),'grass')
  }
  for(let z=145.5;z<=152;z+=.05)assert.equal(floorType(ground,115.25,z),'paving',String(z))
})

test('mixed paver and concrete cells stay hard only with full coverage at the fork',()=>{
  const material=(r,g,b,x=115.25)=>coverMaterial(r,g,b,255,x,147.75)
  assert.equal(material(0,108,147),3)
  assert.equal(material(0,181,74),4)
  assert.equal(material(0,108,0),1)
  assert.equal(material(255,0,255),2)
  assert.equal(material(0,108,147,125),1)
})

test('no paver fragments between the joint and the loop',()=>{
  const {data}=g.getImageData(2+109*6,2+146*6,11*6,27)
  for(let i=1;i<data.length;i+=4)assert.equal(data[i],0,'green channel at texel '+((i-1)/4))
})

test('footsteps cross five concrete cells between the former brick strips',()=>{
  for(const z of [148.75,149.25,149.75]){
    for(const [x,material] of [[114.25,2],[117.25,1]]){
      assert.equal(ground.surface(x,z),material,String([x,z]))
      assert.equal(floorType(ground,x,z),'grass',String([x,z]))
    }
    for(let x=114.75;x<=116.75;x+=.5){
      assert.equal(ground.surface(x,z),3,String([x,z]))
      assert.equal(floorType(ground,x,z),'paving',String([x,z]))
    }
  }
})
