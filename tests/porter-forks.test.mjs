import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {bounds} from '../src/geo.ts'
import {Ground} from '../src/height.ts'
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
