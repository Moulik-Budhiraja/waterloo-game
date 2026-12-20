import {ref} from './things/localized-text-system/index.ts'
import {copy,phrase} from './things/localized-text-system/screen.ts'
import type {Pt} from './geo.ts'

// Distances are positive on opposite sides of the lens for real images.
// A negative image distance places a virtual image on the object's side.
export function lensImage(f:number,object:number){
  const image=object*f/(object-f)
  return {image,scale:-image/object}
}

const gold='#ffd55e',aqua='#70ebcf',ice='#8acaf7',paper='#faf9f2',muted='#afc2cf'
const bg='#11212b'
export function opticsLecture(g:CanvasRenderingContext2D,n:number,t:number,aspect=1024/544){
  g.save()
  g.fillStyle=bg
  g.fillRect(0,0,1024,544)
  // Use an isotropic scale on the very wide flat classroom boards too.
  const k=aspect*544/1024
  g.translate(512,272)
  g.scale(Math.min(1,1/k),Math.min(1,k))
  g.translate(-512,-272)
  g.lineCap='round'
  g.lineJoin='round'
  const line=(a:Pt,b:Pt,c:string,w=3,dash=false)=>{
    g.strokeStyle=c
    g.lineWidth=w
    if(dash)g.setLineDash([9,10])
    g.beginPath()
    g.moveTo(...a)
    g.lineTo(...b)
    g.stroke()
    if(dash)g.setLineDash([])
  }
  const text=(s:string,x:number,y:number,size:number,c=paper,align:CanvasTextAlign='left')=>{
    g.textAlign=align
    g.font='bold '+size+'px Arial'
    g.fillStyle=c
    g.fillText(s,x,y)
  }
  const dot=(x:number,y:number,r:number,c:string)=>{
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle=c
    g.fill()
  }
  const arrow=(x:number,y:number,h:number,c:string,dash=false)=>{
    line([x,y],[x,y-h],c,6,dash)
    for(const s of [-1,1])line([x,y-h],[x+11*s,y-h+Math.sign(h)*14],c,5)
  }
  const motion=(a:Pt,m:Pt,b:Pt,c:string,w:number)=>{
    line(a,m,c,w)
    line(m,b,c,w)
    const d=Math.hypot(m[0]-a[0],m[1]-a[1])
    const e=Math.hypot(b[0]-m[0],b[1]-m[1])
    const u=t*243%(d+e)
    const p=u<d?a:m,q=u<d?m:b,s=u<d?u/d:(u-d)/e
    dot(p[0]+(q[0]-p[0])*s,p[1]+(q[1]-p[1])*s,4.1,paper)
  }

  const x=n===1?297:n===2?592:515,y=293,f=n===1?118:123
  const subject=n===0?f*(2.51+.737*Math.cos(t*.84)):n===1?f*1.847:f*(.536+.092*Math.sin(t*.93))
  const {image,scale}=lensImage(f,subject)
  const title=[copy('display.optics-lesson.a-converging-lens'),copy('display.optics-lesson.finding-the-image-plane'),copy('display.optics-lesson.the-magnifying-glass')][n]
  text(title,43,70,48)
  text(phrase(ref('display.optics.number',{slide:n+1})),972,66,24,muted,'right')
  line([45,92],[974,92],'#35505e',2)
  line([45,92],[208,92],gold,4)
  const right=n===1?704:975
  line([52,y],[right,y],'#568191',2)
  for(const s of [-1,1]){
    const u=x+f*s
    dot(u,y,6,ice)
    text(copy('display.optics-lesson.f'),u,y+32,23,ice,'center')
  }
  g.beginPath()
  g.moveTo(x,y-128)
  g.quadraticCurveTo(x+54,y,x,y+128)
  g.quadraticCurveTo(x-54,y,x,y-128)
  g.fillStyle='#254855'
  g.fill()
  g.lineWidth=3
  g.strokeStyle='#a2e2fa'
  g.stroke()

  if(n===1){
    const plane=image+87*Math.sin(t*.917),blur=Math.abs(1-plane/image)*98
    for(let j=-3;j<=3;j++){
      const h=j*98/3
      motion([x-subject,y],[x,y+h],[x+plane,y+h*(1-plane/image)],gold,2.64)
    }
    dot(x-subject,y,7,gold)
    line([x+image,139],[x+image,441],ice,2,true)
    line([x+plane,156],[x+plane,425],paper,6)
    text(copy('display.optics-lesson.screen'),x+plane,140,25,paper,'center')
    dot(846,y,88,'#294354')
    dot(846,y,Math.max(4,blur*2.314),gold)
    text(copy('display.optics-lesson.spot-on-screen'),846,433,23,paper,'center')
    text(copy('display.optics-lesson.at-the-sharpest-focus-rays-from-one-point-meet-on-the-screen'),512,505,25,muted,'center')
  }else{
    const h=n===2?26:72
    const tip:Pt=[x-subject,y-h],formed:Pt=[x+image,y-scale*h]
    const u=n===2?258:image
    motion(tip,[x,y-h],[x+u,y-h+u*h/f],gold,3.7)
    motion(tip,[x,y],[x+u,y+u*h/subject],aqua,3.7)
    if(n===2){
      line([x,y-h],formed,gold,3,true)
      line([x,y],formed,aqua,3,true)
    }
    arrow(tip[0],y,h,gold)
    arrow(formed[0],y,h*scale,aqua,n===2)
    text(copy('display.optics-lesson.object'),tip[0],n===2?y+65:tip[1]-22,24,gold,'center')
    text(n===2?copy('display.optics-lesson.virtual-image'):copy('display.optics-lesson.real-image'),formed[0],formed[1]+(n===2?-18:38),24,aqua,'center')
    text(n===2?copy('display.optics-lesson.extend-the-rays-backwards-to-find-the-upright-image'):
      copy('display.optics-lesson.the-image-inverts-its-size-changes-with-the-object-distance'),512,505,25,muted,'center')
  }
  g.restore()
}
