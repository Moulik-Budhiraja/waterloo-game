// Read-only transects. The two centre pixels and approach angles are from audit.mjs.
import {execFileSync} from 'node:child_process'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'

const endpoint='https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export'
const views=[
  ['Albert','537732,4813695,537792,4813755',295.46,295.77,-2.65215],
  ['Columbia','536234,4813392,536294,4813452',300.17,296.47,-1.11539]
]
for(const [name,bbox,x,z,a] of views)for(const layer of [44,43]){
  const url=endpoint+'?bbox='+bbox+'&bboxSR=26917&imageSR=26917&size=600,600&layers=show:'+layer+'&format=jpg&f=image'
  const src=await loadImage(execFileSync('curl',['-fsSL','--max-time','20',url]))
  assert.equal(src.width,600)
  assert.equal(src.height,600)
  const c=createCanvas(600,600).getContext('2d')
  c.drawImage(src,0,0)
  const brightness=step=>{
    const u=Math.round(x+step*Math.cos(a)),v=Math.round(z-step*Math.sin(a))
    const [r,g,b]=c.getImageData(u,v,1,1).data
    return Math.round((r+g+b)/3)
  }
  const ends=[-1,1].map(sign=>{
    for(let i=0;i<=40;i+=2)if(brightness(i*sign)>=(name==='Albert'?145:130))return i*sign
    throw Error('Unresolved transition '+name)
  })
  console.log(name,layer,ends,ends.map(brightness),'midpoint span m',(ends[1]-ends[0]-2)/10)
}
