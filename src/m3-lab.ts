import {ref} from './things/localized-text-system/index.ts'
import {copy,phrase} from './things/localized-text-system/screen.ts'
import {display} from './things/localized-text-system/displays.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {STEEL,PAINT} from './mesh.ts'
import {ink,pi} from './furniture.ts'
import type {Room} from './room.ts'

// A live sampling exercise on the monitor above the Data Science lab desks.
export const trials=10
export function sample(rate:number,draw:()=>number){
  const path=[0]
  for(let j=0;j<trials;j++)path.push(path[j]+Number(draw()<rate))
  return path
}
function plot(g:CanvasRenderingContext2D,rate:number,hist:number[],paths:number[][],t:number){
  const n=hist.reduce((a,b)=>a+b,0),hi=Math.max(...hist,6)
  g.fillStyle='#13212d'
  g.fillRect(0,0,960,540)
  const text=(s:string,x:number,y:number,size:number,c='#f4f7fb')=>{
    g.fillStyle=c;g.font='bold '+size+'px Arial';g.fillText(s,x,y)
  }
  text(copy('display.lab.title'),39,63,39)
  text(phrase(ref('display.lab.rate',{rate})),698,60,26,'#ffc254')
  text(phrase(ref('display.lab.trials',{count:n})),833,60,20)
  const x=(j:number)=>97+j*76
  for(let r=0;r<trials;r++)for(let k=0;k<=r;k++){
    g.fillStyle='#647582'
    g.beginPath();g.arc(x(k+(trials-r)/2),98+20*r,3.5,0,Math.PI*2);g.fill()
  }
  for(const [i,p]of paths.entries()){
    const f=Math.min(trials,Math.max(0,(t-i/paths.length*.188)*12.5)),k=Math.floor(f)
    const v=p[k]+(f-k)*((p[k+1]??p[k])-p[k])
    g.fillStyle='#ffd465'
    g.beginPath();g.arc(x(v+(trials-f)*.5),98+20*f,7,0,Math.PI*2);g.fill()
  }
  const mode=hist.indexOf(Math.max(...hist))
  hist.forEach((h,j)=>{
    const height=h*136/hi,u=x(j)
    g.fillStyle=j===mode&&h?'#ffd465':'#51bfb4'
    g.fillRect(u-29,469-height,58,height)
    text(String(j),u-8,505,21,'#cdd7db')
    if(h)text(String(h),u-(h>9?13:7),458-height,22)
  })
}
export function mathLab(r:Room){
  const x=.877,z=8.369,y=2.267,m=r.m
  m.box(x,y,z,2.688,1.56,.091,ink,STEEL)
  m.face(x,y,z-.051,2.576,1.453,0x152737,PAINT,pi)
  r.label('Data Science',x,y+.083,z-.058,1.493,.291,pi,0x152737,0xf1eee6)
  r.label('Probability Lab',x,y-.234,z-.059,1.112,.171,pi,0x152737,0x72d7c4)
  const [u,v]=r.world(x,z-.916)
  const rates=[.5,.75,.25]
  let cell=-1,time=0,paths:number[][]=[],batch=0
  const counts:number[]=Array(trials+1).fill(0)
  let material:T.MeshBasicMaterial|undefined,g:CanvasRenderingContext2D|undefined
  const act=r.activity.interact(u,r.y,v,words('m3-lab.action.run-coin-toss-experiment'),play=>{
    if(!material&&typeof document!=='undefined'){
      const canvas=document.createElement('canvas')
      canvas.width=960;canvas.height=540
      g=canvas.getContext('2d',{alpha:false})!
      const map=new T.CanvasTexture(canvas)
      display(map,()=>{
        if(g&&cell>=0){plot(g,rates[cell],counts,paths,time);map.needsUpdate=true}
      })
      map.colorSpace=T.SRGBColorSpace
      map.anisotropy=4
      material=new T.MeshBasicMaterial({map})
      const geo=new T.PlaneGeometry(2.575,1.45)
      const surface=new T.Mesh(geo,material)
      surface.rotation.y=pi
      surface.position.set(x,y,z-.083)
      r.group.add(surface)
      r.cleanup.push(()=>{geo.dispose();material?.dispose();map.dispose()})
    }
    cell=(cell+1)%rates.length;time=0;batch=0
    counts.fill(0)
    paths=Array.from({length:12},()=>sample(rates[cell],Math.random))
    relabel(act,words((['m3-lab.action.try-a-75-chance-of-heads','m3-lab.action.try-a-25-chance-of-heads','m3-lab.action.try-a-fair-coin'] as const)[cell]))
    play(495+cell*90,.03,.33,0)
  },2.387)
  act.repeat=true
  r.activity.animate(dt=>{
    if(!material||!g||batch>=32)return
    time+=dt*1.86
    if(time>=1){
      for(const p of paths)counts[p[trials]]++
      time-=1
      paths=++batch===32?[]:Array.from({length:12},()=>sample(rates[cell],Math.random))
    }
    plot(g,rates[cell],counts,paths,time)
    material.map!.needsUpdate=true
  })
}
