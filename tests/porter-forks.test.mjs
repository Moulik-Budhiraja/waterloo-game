import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {bounds} from '../src/geo.ts'
import {floorType} from '../src/sound.ts'
import {Ground} from '../src/height.ts'
import {coverMaterial} from '../tools/cover.mjs'
import {surfaces} from '../tools/surfaces.mjs'

const assets=new URL('../public/assets/',import.meta.url)
const campus=JSON.parse(readFileSync(new URL('campus.json',assets)))
const ground=new Ground(readFileSync(new URL('ground.bin',assets)).buffer,
  readFileSync(new URL('cover.bin',assets)).buffer)
const lawn=1,concrete=3,pavers=4,asphalt=5
for(const [name,tile,lines,other] of [
  ['north fork',-1,[
    [[-28.99,-51.78],[-25.86,-43.49],2],
    [[-28.79,-50.03],[-29.12,-43.96],1.5],
    [[-29.12,-43.96],[-32.62,-31.69],1]
  ],[[-38,-23,asphalt],[-35,-48,lawn]]],
  ['southeast connector',0,[
    [[86,68],[83.5,84],.65],
    [[83.5,84],[82.21,89.01],.8],
    [[80,85.89],[85,92.8],1.5]
  ],[[89,78,lawn],[87.25,63.75,concrete]]]
]){
  test(name+' has continuous paving across both approaches',async()=>{
    const g=createCanvas(1540,1540).getContext('2d')
    g.drawImage(await loadImage(readFileSync(new URL('land/'+tile+'_'+tile+'.png',assets))),0,0)
    const installed=g.getImageData(0,0,1540,1540).data
    g.fillStyle='black'
    g.fillRect(0,0,1540,1540)
    const origin=tile*256,index=q=>2+Math.floor((q-origin)*6)
    g.setTransform(6,0,0,6,2-origin*6,2-origin*6)
    surfaces(g,campus,feature=>{
      const [a,b,c,d]=bounds(feature.p)
      return c>=origin-18&&d>=origin-18&&a<origin+274&&b<origin+274
    })
    const rebuilt=g.getImageData(0,0,1540,1540).data
    for(const [[x,z],[a,b],radius] of lines){
      const length=Math.hypot(a-x,b-z),dx=(a-x)/length,dz=(b-z)/length
      for(let s=0;s<=length;s+=.1)for(const t of [-radius,0,radius]){
        const u=x+s*dx-t*dz,v=z+s*dz+t*dx
        const i=4*(index(u)+1540*index(v))
        for(const pixels of [installed,rebuilt])assert.ok(pixels[i]<15&&pixels[i+1]>240&&pixels[i+2]<15,'mask at '+[u,v])
        assert.equal(ground.surface(u,v),pavers,'footsteps at '+[u,v])
      }
    }
    for(const [x,z,m] of other)assert.equal(ground.surface(x,z),m,'neighbour at '+[x,z])
  })
}

test('Porter cross path uses the dominant pavement at both edges and keeps the lawns',()=>{
  for(const [x,z,m] of [[-38.75,-23.75,pavers],[-36.75,-24.25,asphalt],[-37.75,-21.75,asphalt],
    [-40.75,-20.25,pavers],[-55.75,-15.25,asphalt],[-42,-26,lawn],[-37,-19,lawn]]){
    assert.equal(ground.surface(x,z),m,'installed '+[x,z])
    assert.equal(floorType(ground,x,z),m===lawn?'grass':m===asphalt?'asphalt':'paving','sound '+[x,z])
  }
})

test('the entire cross path keeps mixed asphalt and paver pixels on hard ground',async()=>{
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadImage(readFileSync(new URL('land/-1_-1.png',assets))),0,0)
  const pixels=g.getImageData(0,0,1540,1540).data
  let mixed=0
  for(let z=-27.75;z< -12.5;z+=.5)for(let x=-56.25;x< -19;x+=.5){
    const i=4*(Math.floor(1538+6*x)+1540*Math.floor(1538+6*z))
    const [r,green,b,a]=pixels.subarray(i,i+4)
    if(!r||!green||r+green!==255||b||a!==255)continue
    mixed++
    const expected=r>green?asphalt:pavers
    assert.equal(coverMaterial(r,green,b,a,x,z),expected,'rebuilt '+[x,z])
    assert.equal(ground.surface(x,z),expected,'installed '+[x,z])
  }
  assert.ok(mixed>20)
})
