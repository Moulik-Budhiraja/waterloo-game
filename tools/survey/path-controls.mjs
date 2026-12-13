// Independent cross sections. Old map centre and heading give the search
// window only. Locate the two peaks from the 2022 and 2023 photographs,
// neither of which is an input to the pavement model. The same ground
// points can be tested against future terrain atlases without the photos.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {segments,local,insideWorld,CENTER} from '../../src/geo.ts'
import {ground} from '../../tests/world.mjs'
import {Ground} from '../../src/height.ts'
import {tileKey,tiles,scale,side,cacheFile} from './path-source.mjs'
import {cm} from './path-fit.mjs'
import {walk} from '../walks.mjs'

const [dir,target,previousControls]=process.argv.slice(2)
const old=JSON.parse(readFileSync(join(dir,'baseline.json')))
function survey(id){
  const photos=[]
  for(const tile of tiles())photos[tileKey(tile.i,tile.j)]=readFileSync(cacheFile(join(dir,'tiles'),id,tile.id))
  return (x,z,c,s)=>{
    const profile=new Float64Array(64*3)
    for(let k=0;k<64;k++){
      const d=(k-31.5)*.125
      for(const u of [-.69,-.355,0,.355,.69]){
        const i=Math.floor((x+d*s+u*c+1040)*scale),j=Math.floor((z+d*c-u*s+992)*scale)
        const tile=photos[tileKey(i>>10,j>>10)]
        if(!tile)return
        const m=3*((i&1023)+(j&1023)*side)
        for(let channel=0;channel<3;channel++)profile[k*3+channel]+=tile[m+channel]*.2
      }
    }
    const peaks=[]
    for(let k=4;k<61;k++){
      let power=0,mean=0
      for(let ch=0;ch<3;ch++){
        let a=0
        for(let n=0;n<4;n++)a+=profile[3*(k+n)+ch]-profile[3*(k-1-n)+ch]
        mean+=a/12
        power+=a*a/48
      }
      if(power<444||Math.abs(mean)<18.5)continue
      peaks.push({edge:(k-32)*.125,power:Math.sqrt(power),mean})
    }
    let best=49,choice
    for(const a of peaks)if(a.mean>0&&a.edge<.5)for(const b of peaks)if(b.mean<0&&b.edge>-.5){
      const mid=(a.edge+b.edge)*.5,w=b.edge-a.edge
      if(w<1.25||w>5.74||Math.abs(mid)>1.72)continue
      const score=Math.min(a.power,b.power)*1.53+.26*(a.power+b.power)-Math.abs(mid)*9.63
      if(score>best){best=score;choice=[a.edge,b.edge]}
    }
    return choice
  }
}
const early=survey(9),later=survey(8),controls=[]
const existing=new Set()
for(const path of old.streets.filter(walk))for(const [a,,len,yaw] of segments(path.p)){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  for(let i=3.55;i<len-2.733;i+=6.513){
    const [x,z]=local(...a,yaw,i,0)
    const k=Math.floor(x/7)+'/'+Math.floor(z/7)
    if(existing.has(k)||!insideWorld(x,z,8))continue
    const p=early(x,z,c,s),q=later(x,z,c,s)
    if(!p||!q||Math.abs(p[0]-q[0])>.376||Math.abs(p[1]-q[1])>.376)continue
    const left=(p[0]+q[0])*.5,right=(p[1]+q[1])*.5
    const center=local(x,z,yaw,0,(left+right)*.5)
    controls.push([...center.map(cm),Math.round(yaw*1000)/1000,cm(right-left)])
    existing.add(k)
  }
}
const base=join(dir,'basecover.bin')
const previous=existsSync(base)?new Ground(readFileSync(join(dir,'baseline.bin')).buffer,readFileSync(base).buffer):undefined
function check(g,sample){
  const total=sample.length*2
  let inside=0,edge=0,off=0
  for(const [x,z,yaw,w] of sample)for(const sign of [-1,1]){
    const hit=q=>[2,3,4,5].includes(g.surface(...local(x,z,yaw,0,sign*q)))
    const inner=hit(.5*w-.48),outer=hit(.5*w+.48)
    if(inner)inside++
    if(inner&&!outer)edge++
    if(!inner&&outer)off++
  }
  return [total,inside,edge,off].join('/')
}
// Preserve the previous sample when a map update moves the seed of a transect.
const prior=previousControls?JSON.parse(readFileSync(previousControls)):[]
const combined=[...new Map([...prior,...controls].map(p=>[p.join(),p])).values()]
for(const r of [0,500,1000,1200]){
  const part=combined.filter(([x,z])=>Math.hypot(x-CENTER[0],z-CENTER[1])>r)
  console.log(r,previous?check(previous,part):'',check(ground,part))
}
writeFileSync(target,JSON.stringify(combined))
