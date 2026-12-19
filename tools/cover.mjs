import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {COVER_HALF,COVER_SIDE,distSq} from '../src/geo.ts'
import {e3Returns} from './surfaces.mjs'

// The E3 returns blend concrete, pavers and asphalt at shared edges.
// At these edges the RGB sum is paved coverage. Keep the lawn where it wins.
const radiusSq=2*(.5/6)**2
export function coverMaterial(r,g,b,alpha,x,z){
  if(alpha<185)return 8
  // Craigleith north house walk. A partially covered concrete texel
  // falls below the global threshold in the middle of the narrow walk.
  if(x===-1011.75&&z===752.75&&r===0&&g===0&&b>127)return 3
  // South Campus Hall garden fork. Both sides of the slab/paver joint
  // are hard. Exclude the red channel of the bed and partial lawn pixels.
  if(x>113&&x<119&&z>143&&z<151&&r===0&&g+b===255)return g>b?4:3
  // The Porter cross path cuts across a paved apron. Filtered red and
  // green split one fully covered pixel between asphalt and pavers.
  if(x> -56.5&&x< -19&&z> -28&&z< -12.5&&b===0&&r+g===255)return r>g?5:4
  if(x>5&&x<105&&z> -274&&z< -212&&r+g+b>127&&r+g+b<=255&&Math.max(r,g,b)<255&&
    e3Returns.some(([,ring])=>ring.some((a,i)=>distSq(x,z,a,ring[(i+1)%ring.length])<=radiusSq))){
    return r>=Math.max(g,b)?5:g>b?4:3
  }
  return g>202?b>180?r>188?7:6:r>197?7:4:r>208?b>124?2:5:b>204?3:r>49?2:1
}

// Classify the mapped surfaces for vegetation, ambient effects and footsteps.
export async function classify(dir,tiles) {
  const c=createCanvas(512,512),g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  const raw=new Uint8Array(COVER_SIDE*COVER_SIDE/2)
  for(const key of tiles){
    const [i,j]=key.split('_').map(Number)
    const x0=(i*256+COVER_HALF)*2,y0=(j*256+COVER_HALF)*2
    if(x0>=COVER_SIDE||x0+512<0||y0>=COVER_SIDE||y0+512<0)continue
    const tex=await loadImage(dir+'/land/'+key+'.png')
    g.clearRect(0,0,512,512)
    g.drawImage(tex,2,2,1536,1536,0,0,512,512)
    const data=g.getImageData(0,0,512,512).data
    for(let y=Math.max(-y0,0);y<Math.min(512,COVER_SIDE-y0);y++){
      for(let x=Math.max(-x0,0);x<Math.min(512,COVER_SIDE-x0);x++){
        const a=(y*512+x)*4
        const material=coverMaterial(data[a],data[a+1],data[a+2],data[a+3],i*256+x*.5+.25,j*256+y*.5+.25)
        const k=(y0+y)*COVER_SIDE+x0+x
        raw[k>>1]|=material<<((k&1)*4)
      }
    }
  }
  writeFileSync(dir+'/cover.bin',raw)
}
if(import.meta.main) {
  const dir='public/assets'
  await classify(dir,JSON.parse(readFileSync(dir+'/campus.json')).tiles)
}
