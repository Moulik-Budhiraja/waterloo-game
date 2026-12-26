import {DataTexture,LinearFilter} from 'three'
import type {SurfaceStage} from '../surface-weather-layer/shader.ts'
import {paving} from './fissure.ts'
import {index,unit,type State} from './water.ts'

// Small fields retain the original layout. Larger fields put the sorted
// page directory in the last row of the same texture.
// RGBA8 linear data, no mipmaps. Keep the texture alive between revisions.
export function field(stage:SurfaceStage){
  const u=stage.uniforms
  let side=264
  const broken={value:0}
  let release:(()=>void)|undefined
  let texture:DataTexture|undefined
  function publish(s:State){
    release??=paving(stage,broken)
    const pages=new Map<string,[number,number,string]>()
    const active=Object.values(s.cells).filter(c=>c.I||c.L||c.T)
    for(const c of active){
      const i=Math.floor(c.x/16),j=Math.floor(c.z/16)
      pages.set(i+'/'+j+'/'+c.level,[i,j,c.level])
    }
    const directory=[...pages.values()].sort(([a,b],[x,y])=>a-x||b-y)
    if(pages.size>225)throw RangeError('Surface field page overflow')
    if(pages.size>16&&side===264){
      texture?.dispose();texture=undefined
      side=1024
    }
    u.swThin.value.fill(0)
    if(s.films){
      for(const [i,c] of s.films.entries())u.swThin.value.set([unit(c.L*4),unit(c.I*4)],2*i)
      u.swThin.value.set(s.sun??[0,0,0],6)
    }
    u.swFilmActive.value=Number(!!s.films)
    broken.value=+active.some(c=>c.crack)
    if(!pages.size){u.swCount.value=0;return}
    // A second sampler would put the terrain over WebGL's 16-unit limit.
    // Grow once at the first crack and read the extra rows with texelFetch.
    const pageBytes=side*side*4
    if(!texture||broken.value&&texture.image.height===side){
      texture?.dispose()
      const layers=broken.value?2:1
      texture=new DataTexture(new Uint8Array(layers*pageBytes),side,side*layers)
      texture.minFilter=texture.magFilter=LinearFilter
      texture.generateMipmaps=false
    }
    const data=texture.image.data
    data.fill(0)
    const rays=broken.value?data.subarray(pageBytes):null
    let n=0
    for(const [i,j,level] of directory){
      const across=Math.floor(side/66),x=n%across*66,y=Math.floor(n/across)*66
      if(side===264)u.swPages.value.set([i,j,x,y],4*n)
      let low=Infinity,high=-Infinity
      for(const c of active){
        if(c.level!==level)continue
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
      if(side===264)u.swHeights.value.set([low,high],2*n)
      else{
        // Signed tile coordinates, then the enclosing height interval in cm.
        const offset=4*side*(side-1)+8*n
        const values=[i,j,Math.floor(low*100),Math.ceil(high*100)]
        values.forEach((v,k)=>{data[offset+2*k]=(v+32768)>>8;data[offset+2*k+1]=v&255})
      }
      n++
    }
    texture.needsUpdate=true
    u.swLocal.value=texture
    u.swCount.value=n
  }
  return {publish,bytes:()=>texture?.image.data.byteLength??0,stop(){
    u.swCount.value=0;u.swLocal.value=null;u.swFilmActive.value=0;side=264
    release?.();release=undefined
    broken.value=0
    texture?.dispose();texture=undefined
  }}
}
