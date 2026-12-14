// Inspect the connected components and the actual action selector together.
// node tools/survey/access-map.mjs output.png LIB 3 [left top right bottom]
import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {actions,rowRoutes} from '../../tests/activity.mjs'
import {interior,navigation,where} from '../../tests/world.mjs'
const [, ,out,name,n,...bounds]=process.argv
const l=where(name)??where(+name)
if(!l)throw Error('Pass the campus code, shop name or building number')
const r=interior(l,Number(n))
const grid=+(process.env.GRID||.148)
const [a,b,c,d]=bounds.length?bounds.map(Number):r.bounds
const scale=+(process.env.SCALE||Math.min(32,1340/Math.max(c-a,d-b)))
const w=Math.ceil((c-a)*scale),h=Math.ceil((d-b)*scale)
const canvas=createCanvas(w,h),ctx=canvas.getContext('2d')
const nav=navigation(r,grid)
const mask=ctx.createImageData(w,h),px=mask.data
const colors=[[213,211,204],[175,181,187],[162,171,192],[151,163,189],[133,149,185],[147,154,182]]
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(y*w+x),v=nav.component([x/scale+a,y/scale+b])
  const [R,G,B]=v===nav.main?[247,248,244]:v>0?colors[v%colors.length]:[56,65,72]
  px[i]=R;px[i+1]=G;px[i+2]=B;px[i+3]=255
}
ctx.putImageData(mask,0,0)
const X=x=>(x-a)*scale,Y=z=>(z-b)*scale
ctx.font='12px monospace'
ctx.strokeStyle='#50647142'
ctx.lineWidth=.6
ctx.fillStyle='#eeac18'
const step=+(process.env.TICKS||5)
for(let i=Math.ceil(a/step)*step;i<c;i+=step){
  ctx.fillText(i+'',X(i)+2,14)
  ctx.beginPath();ctx.moveTo(X(i),0);ctx.lineTo(X(i),h);ctx.stroke()
}
for(let i=Math.ceil(b/step)*step;i<d;i+=step){
  ctx.fillText(i+'',3,Y(i)-2)
  ctx.beginPath();ctx.moveTo(0,Y(i));ctx.lineTo(w,Y(i));ctx.stroke()
}
const dot=([x,z],color,R)=>{
  ctx.fillStyle=color
  ctx.beginPath();ctx.arc(X(x),Y(z),R,0,2*Math.PI);ctx.fill()
}
for(const [x,z,u,v,height] of r.marks){
  const p=r.toRoom([x,z]),q=r.toRoom([u,v])
  ctx.lineWidth=height>1.39?2.3:1
  ctx.strokeStyle='#152130'
  ctx.beginPath();ctx.moveTo(X(p[0]),Y(p[1]));ctx.lineTo(X(q[0]),Y(q[1]));ctx.stroke()
}
const routes=rowRoutes(r,actions(r),grid)
const bad=routes.filter(q=>!q.positions.length)
for(const t of nav.targets)dot(t,'#eaab0f',7)
for(const {point,centre,positions,via} of routes){
  const sit=point.seat!==undefined
  if(!positions.length)continue
  dot(centre,via.length?'#9f58d5':sit?'#0b9769':'#70beff',sit?3.7:4.1)
}
for(const q of bad)dot(q.centre,'#ff3c39',5.8)
console.log(name,n,'components',nav.components.filter(v=>v>4).sort((a,b)=>b-a).slice(0,8).map(v=>Math.round(v)),
  'main',Math.round(nav.components[nav.main]),'actions',routes.length,'review',bad.length)
writeFileSync(out,canvas.toBuffer('image/png'))
