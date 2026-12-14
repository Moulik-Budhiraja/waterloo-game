// node tools/survey/roof-section.mjs observations model image.png x z yaw width depth [scale] [split]
// Red is too high, blue too low, ivory is measured but absent. Keep
// uncovered cells in view even after replacing an old outline.
import {height,observation,roofFile,size,stride} from './roof-observations.mjs'
import {roofAt} from './roof-model.mjs'
import {createCanvas} from '@napi-rs/canvas'
import {existsSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {local} from '../../src/geo.ts'

export function section(sample,model,x,z,a,w,d,split='check'){
  const r=Math.hypot(w,d)*.5,rows=[]
  for(let i=Math.floor((x-r)/256);i<=(x+r)/256;i++)for(let j=Math.floor((z-r)/256);j<=(z+r)/256;j++){
    if(!existsSync(roofFile(sample,i,j)))continue
    const surveyed=observation(sample,i,j)[split]
    if(!surveyed)throw Error('Unknown observation set '+split)
    const grid=existsSync(roofFile(model,i,j))?roofAt(model,i,j):null
    for(let k=0;k<stride;k++){
      if(!(surveyed[k]||grid?.top[k]))continue
      const X=i*256+((k%size)+.5)*.5,Z=j*256+(Math.floor(k/size)+.5)*.5
      const [u,v]=local(0,0,-a,X-x,Z-z)
      if(Math.abs(u)>w*.5||Math.abs(v)>d*.5)continue
      const truth=surveyed[k]?height(surveyed[k]):null
      const estimate=grid?.top[k]?height(grid.top[k]):null
      rows.push({u,v,truth,estimate,id:grid?.ids[k]??0,residual:truth!==null&&estimate!==null?estimate-truth:null})
    }
  }
  return rows
}
export function figure(rows,w,d,k=6){
  const canvas=createCanvas(Math.round(w*k),Math.round(d*k)),c=canvas.getContext('2d')
  c.fillStyle='#111820';c.fillRect(0,0,w*k,d*k)
  c.translate(w*k*.5,d*k*.5)
  for(const {truth,estimate,u,v,residual:r} of rows){
    c.fillStyle=truth===null?'#2a3640':estimate===null?'#fff2d4':Math.abs(r)<.24?'#307765':Math.abs(r)<.6?'#82b495':
      r>0?r>3?'#fb3848':r>1?'#e57256':'#d1a665':r< -3?'#008cff':r< -1?'#36b2f1':'#87d9f4'
    const a=Math.max(.5,Math.round(k*.22))
    c.fillRect(Math.floor(u*k)-a,Math.floor(v*k)-a,2*a,2*a)
  }
  const gap=k<4?20:10
  c.fillStyle='#fbe597'
  for(let i=0;i<2;i++){
    const l=i?w:d,span=i?d:w
    for(let x=0;x<l*.5;x+=gap)for(const s of x?[-1,1]:[1]){
      const p=x*s*k
      c.fillText(String(x*s),i?p+2:-w*k/2+3,i?-d*k/2+11:p-2)
      c.strokeStyle='#ffedc346';c.beginPath()
      c.moveTo(i?p:-span*k*.5,i?-span*k*.5:p);c.lineTo(i?p:span*k*.5,i?span*k*.5:p);c.stroke()
    }
  }
  return canvas
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [sample,model,image,x,z,a,w,d,k,split]=process.argv.slice(2)
  const rows=section(sample,model,+x,+z,+a,+w,+d,split)
  writeFileSync(image,figure(rows,+w,+d,k?+k:6).toBuffer('image/png'))
}
