// Re-fetch the unaltered sources and redraw the measurement plates.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {earthWorld} from '../../../../src/eng-east-plan.ts'
import {photo,racks,aerial,marks,px,centre,probes,controls,cam,observed,predictions} from './check.mjs'
const get=async url=>{
  const r=await fetch(url,{signal:AbortSignal.timeout(30000)})
  assert.ok(r.ok,url)
  return Buffer.from(await r.arrayBuffer())
}
const bytes=await get(photo)
assert.equal(createHash('sha256').update(bytes).digest('hex'),'3761a4b8ed691ef0061f46d9c2f1b0a648dff6770a17ec6d8b2d918626a1c27b')
const raw=await loadImage(bytes)
const [spring25,spring26,summer,april,nov,health,tc]=await Promise.all(
  [aerial(42),aerial(44),aerial(8),...[ '73/62','73/393','155/206','43/32' ].map(s=>racks+'/'+s.replace('/','/attachments/'))]
    .map(async url=>loadImage(await get(url))))
const bg='#102536',white='#f6fbff',yellow='#ffdc69',cyan='#63f2fa',pink='#ffadb3'
let c,g
function label(x,y,s,color=white,size=19){
  g.font='bold '+size+'px sans-serif'
  assert.ok(x+g.measureText(s).width<c.width,s)
  g.fillStyle=color;g.fillText(s,x,y)
}
function plate(h,title){
  c=createCanvas(1360,h);g=c.getContext('2d')
  g.fillStyle=bg;g.fillRect(0,0,c.width,h)
  label(24,39,title,white,26)
}
function save(name){writeFileSync(new URL(name+'.jpg',import.meta.url),c.toBuffer('image/jpeg',95))}
function line(a,b,color,w=3){
  g.beginPath();g.moveTo(...a);g.lineTo(...b);g.strokeStyle=color;g.lineWidth=w;g.stroke()
}
function mark(x,y,s,color=yellow,dx=12,dy=-8,r=7){
  for(const [col,w] of [[bg,5],[color,2]]){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=w;g.strokeStyle=col;g.stroke()
  }
  g.fillStyle=bg;g.fillRect(x+dx-3,y+dy-18,s.length*13+9,24);label(x+dx,y+dy,s,color,17)
}
// Find the first dark seam in a fixed vertical band at each column.
// An accidental match to the parallel seam below cannot reverse the slope.
const strip=createCanvas(30,54).getContext('2d')
strip.drawImage(raw,-820,-725)
const data=strip.getImageData(0,0,30,54).data
const green=(x,y)=>data[4*(30*(y-580)+x)+1]
const ys=[]
for(let x=1;x<=23;x+=2){
  let y=589
  while(y<605&&green(x,y)>30)y++
  assert.ok(y<=599)
  ys.push(y)
}
const xx=ys.map((_,i)=>2*i+1-12)
const measured=ys.reduce((s,y,i)=>s+xx[i]*y,0)/xx.reduce((s,x)=>s+x*x,0)
console.log('First dark pixels',ys,'gradient',measured)
assert.ok(Math.abs(measured-observed)<.05)
assert.ok(green(3,618)>110&&green(7,618)>110&&green(1,618)<50)
assert.ok(Math.abs(measured-predictions[0].gradient)<.15&&Math.abs(measured-predictions[1].gradient)>.50)

plate(1220,'Physics    /    University exterior published 20 July 2023    /    capture date unknown')
g.drawImage(raw,820,145,1292,844,34,63,1292,844)
for(const [i,[s,,x]] of controls.entries()){
  const y=[553,553,553,465,597,633,675,708][i]
  mark(x+34,y+63,s,y===708?cyan:yellow,i===4?-39:11,i===4?20:-11)
}
mark(45,674,'end',pink,24,-34,15)
g.imageSmoothingEnabled=false
g.drawImage(raw,820,727,54,45,34,927,324,270)
line([40,946],[172,994],yellow,2)
mark(70,1143,'disc',cyan,27,-17,23)
g.drawImage(tc,0,280,176,180,377,927,264,270)
g.drawImage(health,700,490,200,150,656,927,360,270)
label(1032,960,'Left to right',yellow)
label(1032,994,'Physics, edge at 6×',white,17)
label(1032,1022,'Lid drops to the right.',white,17)
label(1032,1065,'Tatham 43, April 2025',cyan,17)
label(1032,1093,'Health 155, May 2025',cyan,17)
label(1032,1130,'Front slots and end discs',white,17)
label(1032,1156,'link height to facing only',white,17)
label(1032,1182,'on these other units.',white,17)
save('ground')

plate(1150,'Physics    /    City of Waterloo aerials    /    north up    /    circles mark independent landmarks')
for(const [i,img] of [spring25,spring26].entries()){
  const left=24+i*664
  label(left,80,i?'Spring 2026   •   layer 44':'Spring 2025   •   layer 42',cyan)
  g.drawImage(img,left,96,644,552)
  const plot=([x,y])=>[left+x*.46,96+y*.46]
  for(const [id,...p] of marks)mark(...plot(p[i]),id,id==='D'?pink:yellow)
  mark(...plot(px(centre)),'site',cyan,-64,-14,11)
  line([left+16,622],[left+108,622],white,4);label(left+116,628,'10 m')
  g.imageSmoothingEnabled=false
  g.drawImage(img,588,583,136,86,left,661,644,407)
  const zoom=p=>{const [x,y]=px(p);return [left+(x-588)*644/136,661+(y-583)*407/86]}
  mark(...zoom(probes[0]),'current',cyan,-108,18,9)
  mark(...zoom(probes[1]),'reversed',pink,18,-10,9)
  mark(...zoom([28.9,-26.01]),'pin',white,16,20)
  g.imageSmoothingEnabled=true
}
label(24,1105,'Each coloured point is 1 m from the centre. Turning the station 180° preserves all four footprint corners.')
label(24,1134,'A and C are lawn corners. B is a dark paving mark. D is the pale circle, excluded from the fit.',yellow,18)
save('plan')

plate(815,'Physics    /    Ground photo controls and rejected views')
g.drawImage(summer,300,0,800,800,24,68,672,672)
const plot=([x,y])=>[24+(x-300)*.84,68+y*.84]
for(const [s,p] of controls)mark(...plot(px(earthWorld(...p))),s,s==='T'?cyan:yellow,s==='K'?-34:10,s==='K'?24:-10)
const eye=plot(px(earthWorld(cam.u,cam.v))),target=plot(px(centre))
line(eye,target,pink,2)
mark(...eye,'camera',pink,-82,-10)
mark(...target,'site',pink,-63,-12)
for(const [i,img] of [april,nov].entries()){
  const x=716+i*318
  g.drawImage(img,x,68,302,403)
  label(x,502,i?'73 / 393   •   13 Nov 2025':'73 / 62   •   22 Apr 2025',cyan,18)
  label(x,533,i?'82° off target':'108° off target',white,18)
}
label(716,589,'The rack pin is about 17.4 m from the station.')
label(716,619,'Each angle uses the camera GPS and true heading.')
label(716,649,'Neither frame shows the station end.',yellow)
label(716,700,'The canopy and piers come from the building plan.',white,17)
label(716,729,'Piers sit under the roof. T uses spring 2025.',white,17)
label(24,787,'August 2023, layer 8   •   north up   •   G grate, L lawn bevel, T tree, K canopy foot, P1–4 piers',yellow)
save('sightlines')
