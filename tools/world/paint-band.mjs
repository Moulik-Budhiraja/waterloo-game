import {writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {COVER_HALF,COVER_SIDE,bounds} from '../../src/geo.ts'

export async function paintBand(dir,data,cover,paint,patches,{underlay=false}={}){
  for(const key of data.tiles){
    const [x,z]=key.split('_').map(n=>256*n)
    const localLines=paint.filter(l=>{
      const [a,b,c,d]=bounds(l.p)
      return a<x+260&&b<z+260&&c>x-4&&d>z-4
    })
    if(!localLines.length&&!patches.some(({p})=>{
      const [a,b,c,d]=bounds(p)
      return a<x+260&&b<z+260&&c>x-4&&d>z-4
    }))continue
    const path=dir+'land/'+key+'.png',canvas=createCanvas(1540,1540),g=canvas.getContext('2d')
    g.drawImage(await loadImage(path),0,0)
    const small=createCanvas(512,512).getContext('2d')
    small.imageSmoothingEnabled=false
    const sample=()=>{
      small.clearRect(0,0,512,512);small.drawImage(canvas,2,2,1536,1536,0,0,512,512)
      return small.getImageData(0,0,512,512).data
    }
    const before=sample()
    const original=underlay&&g.getImageData(0,0,1540,1540)
    g.setTransform(6,0,0,6,2-x*6,2-z*6)
    g.lineJoin=g.lineCap='round'
    for(const l of localLines){
      g.beginPath();g.moveTo(...l.p[0])
      for(const q of l.p.slice(1))g.lineTo(...q)
      g.lineWidth=l.w;g.strokeStyle=l.surface==='asphalt'?'#f00':'#00f';g.stroke()
    }
    for(const {p,surface} of patches){
      g.beginPath();g.moveTo(...p[0])
      for(const q of p.slice(1))g.lineTo(...q)
      g.closePath()
      g.fillStyle={grass:'#000',parking:'#f00',concrete:'#00f'}[surface]
      g.fill()
    }
    // Infill beneath existing pavement and markings.
    // Keep the same material thresholds as the half-metre cover below.
    // Fill soft edges of grass and woodland too, to avoid unpaved slivers.
    if(original){
      const result=g.getImageData(0,0,1540,1540)
      const old=new Uint32Array(original.data.buffer),next=new Uint32Array(result.data.buffer)
      for(let i=0;i<old.length;i++){
        if(old[i]===next[i])continue
        const [r,v,b,a]=original.data.subarray(4*i,4*i+4)
        if(a!==255||v||r>208||b>204)next[i]=old[i]
        else{
          // A fully covered junction of concrete and asphalt must not
          // decode as woodland (purple) where the two strokes overlap.
          const red=result.data[i*4],blue=result.data[i*4+2]
          if(red+blue===255&&red<=208&&blue<=204){
            result.data[i*4]=red>blue?255:0
            result.data[i*4+2]=red>blue?0:255
          }
        }
      }
      g.resetTransform()
      g.putImageData(result,0,0)
    }
    const pixels=sample()
    for(let i=0;i<512*512;i++){
      const k=(2*(z+COVER_HALF)+(i>>9))*COVER_SIDE+2*(x+COVER_HALF)+(i&511),s=(k&1)*4
      const r=pixels[4*i],v=pixels[4*i+1],b=pixels[4*i+2]
      if(before[4*i]===r&&before[4*i+1]===v&&before[4*i+2]===b)continue
      const m=pixels[4*i+3]<185?8:v>202?b>180?r>188?7:6:r>197?7:4:r>208?b>124?2:5:b>204?3:r>49?2:1
      cover[k>>1]=(cover[k>>1]&~(15<<s))|(m<<s)
    }
    writeFileSync(path,canvas.toBuffer('image/png'))
  }
  // Both outer-band and restored-bay jobs have already appended their
  // new records. Compile the same complete revision as the full map build.
  const {refreshPlans}=await import('../things/ground-surfaces/build.mjs')
  refreshPlans(dir,data)
}
