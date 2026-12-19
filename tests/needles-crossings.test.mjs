import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {intervals} from '../src/streets-paint.ts'
import {COVER_HALF,COVER_SIDE,bounds} from '../src/geo.ts'
import {surfaces} from '../tools/surfaces.mjs'

const campus=JSON.parse(readFileSync('public/assets/campus.json'))
const cover=readFileSync('public/assets/cover.bin')
const canvas=()=>createCanvas(1540,1540).getContext('2d')
const stored=canvas(),fresh=canvas()
stored.drawImage(await loadImage('public/assets/land/-1_-1.png'),0,0)
fresh.fillStyle='#000'
fresh.fillRect(0,0,1540,1540)
fresh.setTransform(6,0,0,6,1538,1538)
surfaces(fresh,campus,a=>{
  const [x,z,u,v]=bounds(a.p)
  return u>=-274&&x<18&&v>=-274&&z<18
})
function check(x,z,channel){
  for(const g of [stored,fresh]){
    const pixel=g.getImageData(Math.floor(x*6)+1538,Math.floor(z*6)+1538,1,1).data
    assert.ok(pixel[channel]>190,`surface at ${x},${z}: ${pixel}`)
  }
}
test('both Ring Road crossings and the drive mouths stay paved',()=>{
  for(const start of [[-202.09,-41.38],[-195.56,-21.22],[-185.61,-46.42]]){
    const {p}=campus.streets.find(r=>r.cross&&r.p[0].every((n,i)=>n===start[i]))
    for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[u,v]=p[i],steps=Math.ceil(Math.hypot(u-x,v-z)*6)
      for(let j=0;j<=steps;j++)check(x+(u-x)*j/steps,z+(v-z)*j/steps,0)
    }
  }
  for(const [x,z] of [[-200,-42],[-193,-22],[-185,-44],[-181,-29]]){
    const k=Math.floor((z+COVER_HALF)*2)*COVER_SIDE+Math.floor((x+COVER_HALF)*2)
    assert.equal((cover[k>>1]>>((k&1)*4))&15,5)
  }
})
test('approach flares to eight metres and concrete stops at both rail ends',()=>{
  for(let j=0;j<=76;j++)check(-202,-32.4+j*.1,0)
  for(const z of [-33,-24])assert.ok(stored.getImageData(326,1538+6*z,1,1).data[0]<100)
  for(const [x,z] of [[-222.5,-24.8],[-217,-26],[-212.3,-26.84]])check(x,z,2)
  for(const [x,z] of [[-223.4,-24.6],[-211.4,-27]])check(x,z,0)
  for(const g of [stored,fresh])for(const [x,z] of [[-222.6,-22.8],[-211.8,-24.8],[-196,-34]]){
    const [r,green,blue]=g.getImageData(Math.floor(x*6)+1538,Math.floor(z*6)+1538,1,1).data
    assert.ok(Math.max(r,green,blue)<40,`bank or verge at ${x},${z}`)
  }
})
test('suppress only the verge stripe and retain both sets of ladder bars',()=>{
  const {paint}=campus.streetPlan
  const verge=paint.find(a=>a.p[0][0]===-195.92&&a.p[0][1]===-36.34)
  assert.deepEqual([...intervals(verge)],[])
  const bars=paint.filter(({kind,w,p:[[x,z]]})=>kind==='cross'&&w===.417&&x>-198&&x< -182&&z>-44&&z< -20)
  assert.equal(bars.length,10)
  for(const bar of bars)assert.ok([...intervals(bar)].length)
})
test('Needles drive ladder spans both lanes and meets both borders on asphalt',()=>{
  const near=campus.streetPlan.paint.filter(({p:[[x,z]]})=>x>-187&&x< -180&&z>-44&&z< -27)
  const bars=near.filter(a=>a.kind==='cross').sort((a,b)=>a.p[0][1]-b.p[0][1])
  const borders=near.filter(a=>a.kind==='white'&&a.w===.153).sort((a,b)=>a.p[0][0]-b.p[0][0])
  assert.equal(bars.length,12)
  assert.equal(borders.length,2)
  for(const [side,{p:[[x,z],[u,v]]}] of borders.entries()){
    const length=Math.hypot(u-x,v-z)
    assert.ok(length>16.4&&length<16.6)
    let last
    for(const {p,w} of bars){
      const [a,b]=p[side],along=((a-x)*(u-x)+(b-z)*(v-z))/length
      assert.ok(Math.abs((a-x)*(v-z)-(b-z)*(u-x))/length<.02)
      if(last===undefined)assert.ok(Math.abs(along-w/2)<.02)
      else assert.ok(along-last>1.3&&along-last<1.6)
      last=along
    }
    assert.ok(Math.abs(length-last-bars.at(-1).w/2)<.02)
    for(let i=0;i<=100;i++)check(x+(u-x)*i/100,z+(v-z)*i/100,0)
  }
})
