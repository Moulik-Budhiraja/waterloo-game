// Match horizontal desk surfaces in a registered tour view to the actual
// drawn triangles. The two clicks are room corners, never furniture. Street
// and classroom reconstructions share no features in this check.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'

export function roomAxes([X,Z,U,V],[x,z,u,v]){
  const D=(U-X)**2+(V-Z)**2
  if(D<.001)throw Error('Two distinct corners required')
  const a=((u-x)*(U-X)+(v-z)*(V-Z))/D,b=((v-z)*(U-X)-(u-x)*(V-Z))/D
  return (i,j)=>[x+a*(i-X)-b*(j-Z),z+b*(i-X)+a*(j-Z)]
}

import {groups1229,groups1241} from '../../src/psychology-flex.ts'

const scans=[
  {floor:1,ref:'PAS',id:'1241',file:'pasX6.jpg',room:[25.31,-13.82,37.44,-13.82],image:[215.25,217.62,421.79,270.13],depth:10.932,min:172},
  {floor:1,ref:'PAS',id:'1229',file:'pasX7.jpg',room:[.016,-13.84,12.709,-13.84],image:[152,205.98,361.64,259.19],depth:10.978,min:199}
]
export function deskMask(m,ctx,project,range=[.711,.826]){
  let count=0
  const p=m.positions
  ctx.fillStyle='#fff'
  for(let k=0;k<m.indices.length;k+=3){
    const a=3*m.indices[k],b=3*m.indices[k+1],c=3*m.indices[k+2]
    const y=p[a+1]
    if(y<range[0]||y>range[1]||Math.abs(y-p[b+1])>.007||Math.abs(y-p[c+1])>.007)continue
    const [x,z]=project(p[a],p[a+2])
    ctx.beginPath()
    ctx.moveTo(x,z)
    ctx.lineTo(...project(p[b],p[b+2]))
    ctx.lineTo(...project(p[c],p[c+2]))
    ctx.closePath()
    ctx.fill()
    count++
  }
  return count
}

export async function compareTables(o,dir,out){
  const source=await loadImage(join(dir,o.file)),src=createCanvas(source.width,source.height)
  const img=src.getContext('2d')
  img.drawImage(source,0,0)
  const toPixel=roomAxes(o.room,o.image.map(v=>v*source.width/(o.baseWidth||564)))
  const [x,z,X]=o.room,step=.023
  const w=Math.round((X-x)/step),h=Math.round(o.depth/step),n=w*h
  const sheet=createCanvas(w,h),ctx=sheet.getContext('2d')
  const r=floor(where(o.ref),o.floor)
  deskMask(r.m,ctx,(a,b)=>[(a-x)/step,(b-z+o.depth)/step],o.range)
  const photo=img.getImageData(0,0,src.width,src.height).data
  const model=ctx.getImageData(0,0,w,h).data
  const frame=ctx.createImageData(w,h),rgba=frame.data,mask=new Uint8Array(w*h)
  let drawn=0,seen=0,same=0
  for(let k=0;k<n;k++){
    const u=(k%w+.5)*step,v=(Math.floor(k/w)+.5)*step
    const [i,j]=toPixel(x+u,z-o.depth+v)
    const at=(Math.round(i)+Math.round(j)*src.width)*4
    const red=photo[at],green=photo[at+1],blue=photo[at+2],brightness=(red+green+blue)/3
    const desk=model[4*k+3]>100
    // The laminate in these scans is pale and cool next to the warm
    // carpet. White wall caps and the crop edge are outside the score.
    const keep=u>.5&&u<w*step-.5&&v>.57&&v<h*step-.59
    const observed=brightness>o.min&&red-blue<22&&Math.abs(green-blue)<19
    if(keep){
      drawn+=desk;seen+=observed;same+=observed&&desk
      if(observed)mask[k]=1
    }
    const rgb=!keep?[red,green,blue]:desk?observed?[93,191,154]:[241,116,81]:observed?[68,174,237]:[red*.7,green*.7,blue*.7]
    rgba.set([...rgb,255],4*k)
  }
  if(process.env.FIT){
    const seeds=o.id==='1229'?groups1229:groups1241
    for(const [u,v,a,n] of seeds){
      const q=fitRadial((i,j)=>mask[Math.round((i-x)/step)+w*Math.round((j+o.depth-z)/step)]||0,u,v,a,n===18)
      console.log([q.x,q.z,q.a,n,q.r].map(y=>+y.toFixed(3)).join())
    }
  }
  if(out){ctx.putImageData(frame,0,0);writeFileSync(join(out,o.ref+o.id+'.png'),sheet.toBuffer('image/png'))}
  return {id:o.id,metres2:[seen,drawn,same].map(q=>+(q*step*step).toFixed(2)),dice:+(2*same/(seen+drawn)).toFixed(3)}
}
// Fit a rounded three-sided outline. Sample uniformly in *area* along
// rays from the seed, evaluating false additions and omissions equally.
export function fitRadial(inside,u,v,a,large){
  let best=-Infinity,p={x:u,z:v,a,r:large?2:.749}
  const test=(x,z,a,r)=>{
    if(Math.hypot(x-u,z-v)>.96||r<(large?1.6:.58)||r>(large?2.5:.977))return
    let score=0
    for(let i=0;i<63;i++){
      const theta=i*Math.PI*2/63,d=r*(1-(large?.137:.105)*Math.cos(3*theta))
      const X=d*Math.sin(theta+a),Z=d*Math.cos(theta+a)
      for(let j=0;j<25;j++){
        const s=Math.sqrt((j+.5)*.04)
        score+=(inside(x+s*X,z+s*Z)*2-1)*d*d
      }
    }
    if(score>best){best=score;p={x,z,a,r}}
  }
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)test(u+i*.156,v+j*.156,a,p.r)
  for(const d of [.108,.074,.047,.026,.014,.008,.005]){
    for(let k=0;k<2;k++){
      const q=p
      for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
        test(q.x+i*d,q.z+j*d,q.a,q.r)
        test(q.x,q.z,q.a+4*i*d,q.r+j*d)
      }
    }
  }
  return p
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const q of scans)console.log(await compareTables(q,process.argv[2],process.argv[3]))
}
