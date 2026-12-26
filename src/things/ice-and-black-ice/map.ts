import {DataTexture,LinearFilter} from 'three'
import type {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {paving} from './fissure.ts'
import {index,unit,type State} from './water.ts'

// One world allocation shared by both approaches, including their seams.
// RGBA8 linear data, no mipmaps. Keep the texture alive between revisions.
const side=264
export function field(stage:SurfaceStage){
  const u=stage.uniforms
  const strikes={value:null as DataTexture|null},broken={value:0}
  let release:(()=>void)|undefined
  let texture:DataTexture|undefined
  function publish(s:State){
    release??=paving(stage,strikes,broken)
    const pages=new Map<string,[number,number]>()
    const active=Object.values(s.cells).filter(c=>c.level==='ground'&&(c.I||c.L||c.T))
    for(const c of active){
      const i=Math.floor(c.x/16),j=Math.floor(c.z/16)
      pages.set(i+'/'+j,[i,j])
    }
    if(pages.size>16)throw RangeError('Surface field page overflow')
    broken.value=+active.some(c=>c.crack)
    if(broken.value&&!strikes.value)strikes.value=new DataTexture(new Uint8Array(side*side*4),side,side)
    const rays=strikes.value?.image.data
    rays?.fill(0)
    if(!pages.size){u.swCount.value=0;return}
    if(!texture){
      texture=new DataTexture(new Uint8Array(side*side*4),side,side)
      texture.minFilter=texture.magFilter=LinearFilter
      texture.generateMipmaps=false
    }
    const data=texture.image.data
    data.fill(0)
    let n=0
    for(const [i,j] of pages.values()){
      const x=n%4*66,y=Math.floor(n/4)*66
      u.swPages.value.set([i,j,x,y],4*n++)
      let low=Infinity,high=-Infinity
      for(const c of active){
        const a=index(c.x)-64*i,b=index(c.z)-64*j
        if(a< -1||a>64||b< -1||b>64)continue
        low=Math.min(low,c.y);high=Math.max(high,c.y)
        const k=4*((y+b+1)*side+x+a+1)
        if(rays&&c.pool&&c.I){
          rays[k+3]=128
          if(c.crack){
            const {x,z,yaw}=c.crack
            rays[k]=Math.round((4*x-index(x))*255)
            rays[k+1]=Math.round((4*z-index(z))*255)
            rays[k+2]=Math.round(255*((yaw/(2*Math.PI)%1+1)%1))
            rays[k+3]=255
          }
        }
        data[k]=Math.round(255*unit(c.L*4))
        data[k+1]=Math.round(255*unit(c.I*4))
        data[k+2]=Math.round(255*c.T)
      }
      u.swHeights.value.set([low,high],2*(n-1))
    }
    if(strikes.value)strikes.value.needsUpdate=true
    texture.needsUpdate=true
    u.swLocal.value=texture
    u.swCount.value=n
  }
  return {publish,bytes:()=>(+!!texture+ +!!strikes.value)*side*side*4,stop(){
    u.swCount.value=0;u.swLocal.value=null
    release?.();release=undefined
    broken.value=0;strikes.value?.dispose();strikes.value=null
    texture?.dispose();texture=undefined
  }}
}
