import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {COVER_HALF,COVER_SIDE} from '../src/geo.ts'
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
        const r=data[a],v=data[a+1],b=data[a+2]
        let material=data[a+3]<185?8:v>202?b>180?r>188?7:6:r>197?7:4:r>208?b>124?2:5:b>204?3:r>49?2:1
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
