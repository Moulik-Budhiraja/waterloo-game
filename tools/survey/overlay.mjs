import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {draft} from './draft.mjs'
import {placement,swings,massing} from './fitments.mjs'
import {fileURLToPath} from 'node:url'

export function overlay(d,b,params={}){
  const {x=0,z=0,w=110,h=85,scale=10,grid=5,filter=0,outline,recipe}=params
  const c=createCanvas(Math.round(w*scale),Math.round(h*scale)),g=c.getContext('2d')
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height)
  g.translate(c.width/2,c.height/2);g.scale(scale,scale);g.translate(-x,-z)
  const tr=placement(b)
  function poly(pts,outline=false){
    g.beginPath()
    for(const [u,v] of pts)g.lineTo(u,v)
    if(outline)g.closePath()
  }
  g.strokeStyle='#525158'
  if(filter!==2)for(const line of d.vectors){
    if(Array.isArray(filter)&&!filter.includes(line[0]))continue
    const pts=tr(line,1)
    g.lineWidth=Math.max(.63/scale,line[0]/b[0])
    poly(pts);g.stroke()
  }
  if(!Array.isArray(filter)){
    g.fillStyle='#181c24';g.strokeStyle='#181c24';g.lineWidth=.015
    for(const p of d.walls){poly(tr(p),true);g.fill();g.stroke()}
  }
  if(outline){
    g.strokeStyle='#1988e4';g.lineWidth=1.9/scale
    poly(outline,true);g.stroke()
  }
  if(filter>0&&filter!==3){
    const {rect}=recipe||massing(d,b)
    g.fillStyle='#e03d42ae'
    for(const [x,z,r,t] of rect)g.fillRect(x,z,r-x,t-z)
    for(const [x,z,rev,w,s,dir] of swings(d,b)){
      g.save()
      g.translate(x,z)
      if(rev)g.transform(0,1,1,0,0,0)
      g.lineWidth=1.61/scale
      g.strokeStyle='#05a149'
      poly([[-w*.5,0],[w*.5,0]])
      g.stroke()
      g.strokeStyle='#1887bd';g.lineWidth=1.2/scale
      poly([[dir*w*.5,0],[dir*w*.5,s*w]])
      g.stroke();g.restore()
    }
  }
  if(grid>0){
    const ox=c.width/(2*scale),oz=c.height/(2*scale)
    g.font='bold '+(11.3/scale)+'px Arial';g.textAlign='center';g.fillStyle='#004681'
    g.lineWidth=.8/scale;g.strokeStyle='#1454a44a'
    for(let u=Math.ceil((x-ox)/grid)*grid;u<=x+ox;u+=grid){poly([[u,z-oz],[u,z+oz]]);g.stroke();g.fillText(u,u,z-oz+12/scale);g.fillText(u,u,z+oz-3/scale)}
    for(let v=Math.ceil((z-oz)/grid)*grid;v<=z+oz;v+=grid){poly([[x-ox,v],[x+ox,v]]);g.stroke();g.fillText(v,x-ox+14/scale,v-.02);g.fillText(v,x+ox-14/scale,v-.02)}
  }
  return c
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [, ,pdf,transform,params,out]=process.argv
  const d=draft(pdf)
  writeFileSync(out,overlay(d,JSON.parse(transform),JSON.parse(params)).toBuffer('image/png'))
}
