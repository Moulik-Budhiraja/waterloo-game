import {loadImage,createCanvas} from '@napi-rs/canvas'
import {join} from 'node:path'
const dir=process.argv[2]
const ctx=createCanvas(1280,720).getContext('2d')
async function pixels(label,mode){
  const img=await loadImage(join(dir,label+'-'+mode+'.png'))
  if(img.width!==1280||img.height!==720)throw Error('Recorder size changed')
  ctx.drawImage(img,0,0)
  return ctx.getImageData(0,0,1280,720).data
}
for(const label of ['broken-near','broken-wide','broken-top','winter-inside','winter-above']){
  const full=await pixels(label,'full')
  for(const mode of ['automatic','constrained']){
    const other=await pixels(label,mode)
    let peak=0,failed=0
    for(let i=0;i<full.length;i+=4){
      const d=Math.max(...[0,1,2].map(c=>Math.abs(full[i+c]-other[i+c])))
      if(d>2)failed++
      peak=Math.max(peak,d)
    }
    console.log(label,mode,{peak,failed})
    if(failed)process.exitCode=1
  }
}
