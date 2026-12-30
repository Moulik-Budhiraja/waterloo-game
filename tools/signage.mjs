import {install} from './things/campus-building-registry/install.mjs'
import {verifyTiles} from './things/campus-building-registry/projection.mjs'
import {fixed,tiles} from '../src/things/campus-building-registry/fixed.ts'
import {tileKey} from '../src/things/campus-building-registry/presentation.ts'
import {hash,json} from './things/placement-data/records.mjs'
import {mkdirSync,existsSync,rmSync,mkdtempSync} from 'node:fs'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
import {section} from '../src/light-rail.ts'
// Draw all venue lettering in one offline pass so loading a room never blocks on font measurements or texture uploads.
import {storefront} from './plaza-signs.mjs'
import {healthSign} from './health-signs.mjs'
import {lazeezRoundel,lazeezWordmark} from './shop-logos.mjs'
import {shopMark} from './shop-marks.mjs'
import {drawPosters} from './posters.mjs'
import {createCanvas,GlobalFonts} from '@napi-rs/canvas'
import {readFileSync,writeFileSync} from 'node:fs'
import {Group,MeshLambertMaterial} from 'three'
import {Ground} from '../src/height.ts'
import {Plan} from '../src/layout.ts'
import {Architecture} from '../src/buildings.ts'
import {Room,storeys} from '../src/room.ts'
import {buildInterior} from '../src/interiors.ts'
import {CampusProps} from '../src/site.ts'
import {Physics} from '../src/physics.ts'
import {Batch} from '../src/mesh.ts'
import {clamp,random} from '../src/geo.ts'

const out='public/assets/'
const data=JSON.parse(readFileSync(out+'campus.json'))
data.assembly=JSON.parse(readFileSync(out+'assembly.json'))
const land=readFileSync(out+'ground.bin')
const plan=new Plan(data,new Ground(land.buffer.slice(land.byteOffset,land.byteOffset+land.length)))
const list=new Map(),bindings=new Map()
let context
const scope=l=>{context=l?.b.ref||l?.b.id}
const gfx={walls:new MeshLambertMaterial(),poster:{
  sign(batch,title,x,y,z,w,h,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub='',place,room){
    // Match Signs.sign: tinted civic number plates sample the neutral digits.
    if(style==='civic'&&fg===0x17191c){bg=0x282e30;fg=0xfff7dd}
    const key=tileKey(title,bg,fg,style,sub,place,room)
    if(context!==undefined){
      const keys=bindings.get(context)??new Set()
      keys.add(key)
      bindings.set(context,keys)
    }
    if(key!==[title,bg,fg,style,sub].join('|'))title=key.split('|')[0]
    if(!list.has(key)||list.get(key).h<h)list.set(key,{key,title,w,h,bg,fg,style,sub})
  }
}}
const arch=new Architecture(plan,gfx)
for(const l of plan.layouts)if(l.b.visit){
  scope(l)
  const part=arch.make(l,true)
  arch.live.set(l,part)
  if(l.doors.length)arch.doors(l.doors[0],1)
  arch.live.clear()
  for(const floor of storeys(l)){
    const r=new Room(l,plan,gfx,floor)
    buildInterior(r)
  }
}
// Exterior signs also appear on residences and standalone wings without
// a public room. Build each exterior and let the renderer select its skin.
for(const l of plan.layouts)if(!l.b.visit){scope(l);arch.make(l,true)}
scope()
for(let i=0;i<5;i++)for(const south of [true,false])section(gfx,gfx.walls,i,south)
const site=new CampusProps(new Physics(plan),gfx,new Group())
for(const cell of site.cells.values())for(const fn of cell.work)fn(new Batch())
for(const [k,v] of Object.entries(Object.groupBy([...list.values()],q=>q.style))){
  const p=v.reduce((s,q)=>s+q.w*q.h,0)
  console.log(k,v.length,Math.round(p),Math.max(...v.map(q=>q.w)),Math.max(...v.map(q=>q.h)))
}

for(const family of ['inter','barlow-condensed']){
  const font='node_modules/@fontsource/'+family+'/files/'+family+'-latin-700-normal.woff2'
  GlobalFonts.registerFromPath(font,family==='inter'?'Inter':'Barlow Condensed')
}
for(const family of ['Bradley Hand Bold','Brush Script']){
  try{GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/'+family+'.ttf',family.replace(' Bold',''))}catch{}
}
for(const font of ['Arial Black.ttf','Georgia.ttf','Georgia Bold.ttf','Georgia Italic.ttf','Chalkduster.ttf','Arial Unicode.ttf']){
  try{GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/'+font)}catch{}
}
for(const font of ['Hiragino Sans GB','STHeiti Medium','AppleSDGothicNeo']){
  try{GlobalFonts.registerFromPath('/System/Library/Fonts/'+font+'.ttc',font)}catch{}
}
// Retain standalone callers absent from the current Plan traversal.
for(const [title,bg,fg,style,w,h] of [
  ['HH   Lecture theatre',2439234,15000023,'uw',4,.59],
  ['HH   Seminar room',2439234,15000023,'uw',4,.59],
  ['GH   Graduate House',1515040,16775920,'uw',4,.59],
  ['COMMON GROUND',5454377,15000023,'plain',1.5,.24],
  ['UNIVERSITY OF WATERLOO',15845942,2370609,'plain',1.5,.24],
  ['iXpress',16053486,1331859,'rail',1.3,.23],
  ['Elevators',2370609,15000023,'plain',1,.23],
  ['STOP',11935772,16052446,'plain',.63,.23]
])gfx.poster.sign(null,title,0,0,0,w,h,0,bg,fg,style)
const size=4096
const units=[...list.values()].filter(v=>v.style!=='art')
const shops=new Set(['shop','deli','coffee','grill','cafe','letters'])
const important=/^(Phở Anh Vũ|Banh Mi Saigon|Rani Chettinad|S E O U L|i POTATO|Lazeez|CAMPUS PIZZA|Williams|Sweet Dreams|SE OUL|STARBUCKS|University of Waterloo)/i
const quant=x=>Math.ceil(x/4)*4
function arrange(f){
  for(const v of units){
    const exterior=v.h>=.88&&shops.has(v.style)
    let height=40
    let width=250
    if(shops.has(v.style)){
      height=exterior?91:v.h>.29?60:47
      width=exterior?710:v.h>.29?461:282
      if(important.test(v.title)&&v.h>.4){height*=1.42;width*=1.49}
    }
    if(v.style==='menu'){height=82;width=540}
    if(v.style==='letters'){height=226;width=680}
    if(v.title==='COFFEE AGRICULTURE'){height=257;width=1559}
    if(v.title==='Coffee seal'){height=169;width=257}
    if(v.title.startsWith('Coffee menu ')){height=236;width=452}
    if(v.style==='blade'){height=152;width=158}
    if(v.style==='uw'){height=60;width=440}
    if(v.style==='art'||v.style==='food'){height=310;width=506}
    if(v.style==='plain'&&v.h>.59){height=57;width=401}
    const h=height*f
    const ratio=clamp(v.w/v.h,v.style==='civic'||v.style==='blade'?.48:1.5,14)
    v.width=quant(Math.min(width*f,h*ratio))
    v.height=quant(Math.min(h,width*f/ratio*1.54))
    v.pad=4
  }
  units.sort((a,b)=>b.height-a.height||b.width-a.width)
  let left=0,top=0,line=0
  for(const t of units){
    if(left+t.width+t.pad*2>size){left=0;top+=line;line=0}
    t.x=left+t.pad;t.y=top+t.pad
    left+=t.width+t.pad*2
    line=Math.max(line,t.height+t.pad*2)
  }
  return top+line
}
let scale=1.3
while(arrange(scale)>size){
  scale-=.0125
  if(scale<.45)throw Error('Not enough space on the signage atlas')
}
// Pin the original UVs for a text-only bake. A genuinely new mount falls
// through to the ordinary packer. Never rescale other pages for a rename.
const previous=existsSync(out+'signs.json')?JSON.parse(readFileSync(out+'signs.json')):{}
const slots=new Map(Object.entries(previous).map(([key,rect])=>[tiles[key]??key,rect]))
if(units.every(v=>slots.has(v.key))){
  for(const v of units)[v.x,v.y,v.width,v.height]=slots.get(v.key)
}
console.log('Signage',units.length,'scale',scale.toFixed(3))
const c=createCanvas(size,size),g=c.getContext('2d')
const hex=n=>'#'+n.toString(16).padStart(6,'0')
const coords=Object.create(null)
g.fillStyle='#1b262a';g.fillRect(0,0,size,size)
function draw(v){
  const {title,sub,style,x,y,width:w,height:h,pad}=v
  const ink=hex(v.fg),base=hex(v.bg)
  g.save()
  g.beginPath();g.rect(x-pad,y-pad,w+pad*2,h+pad*2);g.clip()
  g.fillStyle=base;g.fillRect(0,0,size,size)
  g.translate(x,y)
  const sx=w/h*100
  g.scale(h/100,h/100)
  const center=sx/2
  g.textAlign='center';g.textBaseline='middle'
  const text=(s,a,b,font='bold 67px "Barlow Condensed"',col=ink,width=sx-18)=>{
    g.font=/[\u3000-\u9fff\uac00-\ud7af]/.test(s)?font.replace(/px.+$/,'px "Arial Unicode MS"'):font;g.fillStyle=col
    const inkWidth=g.measureText(s).width
    const fit=Math.min(1,width/(inkWidth||1))
    const marker=v.key===fixed.PSE.code+'|2040357|15185695|plain|'
    g.save();g.translate(a,b);g.scale(fit,marker?fit:1)
    g.fillText(s,0,0);g.restore()
  }
  const line=(a,b,d,e,color=ink,width=1.5)=>{
    g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.strokeStyle=color;g.lineWidth=width;g.stroke()
  }
  const rect=(a,b,d,e,col=ink)=>{g.fillStyle=col;g.fillRect(a,b,d,e)}
  const disk=(x,y,r,col=ink)=>{
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  const ring=(x,y,r,col=ink,width=1.4)=>{
    g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()
  }
  const outline=(p,color=ink,weight=1.2)=>{
    g.strokeStyle=color;g.lineWidth=weight;g.strokeRect(p,p,sx-p*2,100-2*p)
  }
  if(style==='blade'){
    g.textAlign='right'
    text(title,sx-5,29,'bold 42px Inter',ink,sx-10)
    const parts=sub.split(' '),label=['']
    g.font='bold 12px Inter'
    for(const word of parts){
      const value=(label.at(-1)+' '+word).trim()
      if(g.measureText(value).width>sx-9&&label.at(-1))label.push(word)
      else label[label.length-1]=value
    }
    label.forEach((line,j)=>text(line,sx-5,73+j*13,'bold 12px Inter','#f9f9f9',sx-9))
  }else if(style==='yard'){
    text(title,center,52,'bold 119px "Arial Black"',ink,sx-13)
  }else if(style==='rail'){
    if(title==='Region of Waterloo'){
      line(15,18,48,85,'#1e4591',16)
      line(49,85,81,18,'#22569b',15)
      line(30,28,48,68,'#4a7b56',10)
      disk(49,23,11,'#f5c02b')
      text(title,center+48,54,'bold 58px Inter',ink,sx-103)
    }else if(title==='ION'||title==='GRT'){
      g.transform(1,0,-.143,1,7,0)
      if(title==='ION'){
        g.scale(1,1.19)
        text('ıon',center,43,'bold 119px "Barlow Condensed"',ink,sx-6)
        disk(center-44,16,7,'#6fa35a')
      }else{
        text('GRT',center,52,'bold 118px "Arial Black"',ink,sx-9)
        line(12,93,sx-6,76,'#648d57',5)
      }
    }else text(title,center,50,'bold 84px Inter',ink,sx-6)
  }else if(style==='menu'){
    line(3,6,sx-3,6,'#eebf67',1.7)
    const dishes=title.split('|')
    for(const [j,dish] of dishes.entries()){
      const dw=sx/dishes.length,u=(j+.5)*dw
      text(dish,u,37,'bold 27px "Barlow Condensed"',ink,dw-18)
      for(let q=0;q<4;q++){
        const d=dw*(.12+.06*((j+q*7)%4)/4)
        rect(u+dw*(q-2)*.199,71,d,4.55,'#ebcea3')
      }
      if(j)line(u-dw/2,23,u-dw/2,81,'#8d7958',1.4)
    }
  }else if(style==='uw'){
    for(let j=0;j<3;j++)rect(6+j*12,5,12.1,90,['#fff09b','#ffd549','#fcbd26'][j])
    text(title,center+23,51,'bold 62px "Barlow Condensed"',ink,sx-75)
  }else if(shops.has(style)){
    const fitted=(str,x,y,font,w,col=ink)=>{
      g.font=/[\u3000-\u9fff\uac00-\ud7af]/.test(str)?font.replace(/px.+$/,'px "Arial Unicode MS"'):font
      g.save();g.translate(x,y);g.scale(w/Math.max(.01,g.measureText(str).width),1)
      g.fillStyle=col;g.fillText(str,0,0);g.restore()
    }
    const tools={fitted,text,rect,ring,disk,line,ink,base}
    if(healthSign(g,title,sx,tools)||storefront(g,title,sx,tools)||shopMark(g,title,sx,tools)){
      // The rest of the plaza uses the same sign atlas.
    }else if(title==='Michaels'){
      g.shadowBlur=3;g.shadowColor='#6c5655';g.shadowOffsetX=-1;g.shadowOffsetY=2
      fitted(title,center,36,'italic bold 79px "Brush Script MT",Georgia',sx*.94)
      g.shadowBlur=0;g.shadowColor='transparent';g.shadowOffsetX=0;g.shadowOffsetY=0
      fitted('the arts and crafts store',center,82,'bold 19px Inter',sx*.932)
    }else if(title==='Rani Chettinad'){
      const x=sx*.187
      ring(x,50,34,'#ec433f',12)
      disk(x+22,47,23,base);disk(x+24,17,8,'#c4c056')
      line(x-7,23,x+5,9,'#f07920',5)
      line(x+6,21,x+19,24,'#1e9179',6)
      fitted('Rani',sx*.693,19,'bold 32px "Arial Rounded MT Bold",Inter',sx*.402)
      fitted('hettinad',sx*.596,50,'bold 43px "Arial Rounded MT Bold",Inter',sx*.666)
      fitted('The Indian Kitchen',sx*.596,84,'bold 17px Inter',sx*.582,'#ed5b48')
      disk(sx*.531,22,4.4,ink);disk(sx*.51,16,3.1,'#e44245')
    }else if(title==='S E O U L  S O U L'){
      // A rooster silhouette and the two upturned/downturned discs in SEOUL SOUL.
      g.save();g.translate(sx*.122,46);g.scale(sx*.00197,1)
      for(const dy of [2,0]){
        g.translate(0,dy)
        g.beginPath();g.moveTo(2,31);g.bezierCurveTo(-9,20,-29,23,-32,4);g.bezierCurveTo(-47,0,-53,-14,-41,-29)
        g.bezierCurveTo(-26,-36,-24,-4,-5,-6);g.bezierCurveTo(5,-4,9,-31,21,-32)
        g.lineTo(16,-39);g.lineTo(26,-34);g.lineTo(29,-42);g.lineTo(34,-33);g.lineTo(43,-27);g.lineTo(36,-26)
        g.bezierCurveTo(43,-1,31,28,2,31);g.closePath()
        if(dy){g.lineWidth=5;g.strokeStyle='#f4dfdf';g.stroke()}
        const grad=g.createLinearGradient(0,-34,9,29)
        grad.addColorStop(0,'#c93f4c');grad.addColorStop(.58,'#8c466a');grad.addColorStop(1,'#206097')
        g.fillStyle=grad;g.fill()
      }
      line(1,26,-5,44,ink,2.7);line(11,23,15,41,ink,2.7)
      g.restore()
      const q=sx*.062,cx=sx*.289
      fitted('SE',cx,46,'bold 53px "Inter"',q*1.94)
      fitted('UL  S',cx+q*4.16,46,'bold 53px "Inter"',q*4.02)
      fitted('UL',cx+q*8.38,46,'bold 53px "Inter"',q*1.979)
      for(const [u,b,c] of [[cx+q*1.564,0,'#e1373c'],[cx+q*6.81,1,'#f0bd56']]){
        disk(u,45,18.98,c);disk(u,b?26:63,17.75,base)
      }
      fitted('Korean Restaurant    519.884.6053',sx*.741,84,'bold 14px Inter',sx*.387,'#e1d6ca')
    }else if(title==='i POTATO'||title==='iPotato'){
      const x=sx*.128
      g.shadowColor='#332822';g.shadowBlur=4;g.shadowOffsetY=2;g.shadowOffsetX=-3
      fitted('ı',x,62,'italic bold 86px Georgia',sx*.05,'#ba1320')
      g.beginPath()
      for(const [u,z] of [[-1,13],[-13,6],[-10,5],[-13,0],[-6,2],[-7,-6],[-3,-3],[0,-11],[3,-3],[7,-6],[6,3],[14,0],[10,5],[13,6],[1,13],[1,20],[-1,20]])g.lineTo(u+x+9,z+21)
      g.closePath();g.fillStyle='#d11f1c';g.fill()
      fitted('POTATO',sx*.549,54,'bold 83px "Georgia"',sx*.728,'#543b23')
      g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=g.shadowOffsetY=0
      fitted('POTATO',sx*.549+2,51,'bold 83px "Georgia"',sx*.728,'#ecb934')
      fitted('POTATO',sx*.549+2,49,'bold 83px "Georgia"',sx*.728,'#ffdc62')
    }else if(title==='Lazeez'){
      outline(4,ink,1.2)
      lazeezRoundel(g,sx*.079,50,40,ink,base)
      lazeezWordmark(g,sx*.31,49,sx*.292,73,ink)
      fitted('MEDITERRANEAN GRILL',sx*.725,55,'bold 33px Inter',sx*.501)
    }else if(sub==='Lazeez'){
      outline(4,ink,1.2)
      fitted('FALAFEL · WRAPS · SALADS',sx*.301,52,'bold 43px Inter',sx*.55)
      lazeezWordmark(g,sx*.725,49,sx*.247,67,ink)
      lazeezRoundel(g,sx*.921,50,40,ink,base)
    }else if(title.includes('Saigon')){
      fitted('BÁNH MÌ SAIGON',sx*.413,52,'bold 78px Georgia',sx*.663,'#902330')
      fitted('Vietnamese sandwiches',sx*.872,61,'italic 19px Georgia',sx*.201,'#51272f')
    }else if(title==='Phở Anh Vũ'){
      g.shadowBlur=3;g.shadowColor='#282128';g.shadowOffsetX=-3;g.shadowOffsetY=4
      fitted(title,center,56,'italic bold 76px "Brush Script","Bradley Hand",Georgia',sx*.944,'#5b2e0c')
      g.shadowColor='transparent';g.shadowBlur=0;g.shadowOffsetX=g.shadowOffsetY=0
      fitted(title,center+1,52,'italic bold 76px "Brush Script","Bradley Hand",Georgia',sx*.944,'#f4ad1c')
    }else{
      const font=style==='deli'?'bold 65px "Georgia"':style==='grill'?'italic bold 62px "Arial"':style==='coffee'?'italic bold 59px "Georgia"':'bold 53px Inter'
      const variant=(title.charCodeAt(0)+title.length)%6
      if(variant%2===0||style==='coffee')outline(5)
      if(variant===3)for(const j of [-1,1]){
        line(center+j*sx*.476,37,center+j*sx*.387,37,ink,2)
        line(center+j*sx*.476,51,center+j*sx*.414,51,ink,3)
        line(center+j*sx*.476,66,center+j*sx*.387,66,ink,2)
      }
      if(variant===4||variant===2){
        ring(54,50,33,ink,2.6)
        text(title.charAt(0),54,51,'italic bold 48px Georgia',ink,47)
        text(title,center+47,sub?37:52,font,ink,sx-130)
      }else text(title,center,sub?37:52,font,ink,variant===3?sx*.731:sx-32)
      if(sub)text(sub,center+17,79,'bold 17px Inter',ink,sx-122)
    }
  }else if(title==='OPEN'){
    g.beginPath();g.ellipse(center,50,center-11,43,0,0,Math.PI*2)
    g.strokeStyle='#72a4d2';g.lineWidth=3.1;g.stroke()
    text(title,center,52,'bold 63px "Barlow Condensed"','#ff634e',sx*.611)
  }else if(/[←↑→↓]$/.test(title)){
    const t=title.slice(0,-1).trimEnd()
    const dir=title.at(-1)
    g.font='bold 66px "Barlow Condensed"'
    const width=Math.min(sx-116,g.measureText(t).width)
    text(t,center-47,52,'bold 66px "Barlow Condensed"',ink,width)
    g.save();g.translate(center+width/2+21,50);g.rotate('→↓←↑'.indexOf(dir)*Math.PI/2)
    g.lineCap='round'
    line(-25,0,24,0,ink,8);line(24,0,4,-20,ink,8);line(24,0,4,20,ink,8)
    g.restore()
  }else{
    text(title,center,52,'bold 66px "Barlow Condensed"',ink,sx-16)
  }
  g.restore()
  coords[v.key]=[x,y,w,h]
}
for(const v of units)draw(v)
// Stage all outputs. A missing mount fails before touching the live pair.
const stage=mkdtempSync(join(resolve(process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'..'),'lettering-'))+'/'
try{
  writeFileSync(stage+'signs.webp',c.toBuffer('image/webp',97))
  const posters=[...list.values()].filter(v=>v.style==='art')
  const preserveArt=process.argv.includes('--lettering-only')&&existsSync(out+'posters.webp')&&posters.every(v=>previous[v.key])
  if(preserveArt)for(const v of posters)coords[v.key]=previous[v.key]
  else drawPosters(posters,coords,stage)
  for(const [old,key] of Object.entries(tiles)){
    assert(coords[key],'Missing replacement '+key)
    assert(!coords[old],'Legacy lettering was rendered '+old)
    coords[old]=coords[key]
  }
  const mounts=Object.fromEntries([...bindings].filter(([k])=>typeof k==='string').map(([k,v])=>[k,[...v].sort()]))
  for(const keys of Object.values(mounts))for(const key of keys)assert(coords[key],key)
  const stamp={version:1,labels:hash(json({aliases:tiles,fixed})),keys:hash(json(coords)),
    texture:hash(readFileSync(stage+'signs.webp')),mounts}
  writeFileSync(stage+'signs.json',JSON.stringify(coords))
  writeFileSync(stage+'signage.json',json(stamp))
  verifyTiles(coords,stamp,readFileSync(stage+'signs.webp'),tiles,fixed)
  const changes=[]
  const registry=out+'things/campus-building-registry/'
  mkdirSync(registry,{recursive:true})
  for(const file of ['signs.json','signs.webp',...preserveArt?[]:['posters.webp'],'signage.json']){
    const target=(file==='signage.json'?registry:out)+file
    changes.push([stage+file,target])
  }
  install(stage,changes)
}finally{rmSync(stage,{recursive:true,force:true})}
