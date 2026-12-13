import {Grid,bounds,midpoint,clamp,local,distSq,along,segments,winding,inRing} from '../src/geo.ts'
import {terminal} from '../src/rail-line.ts'
import {clubPlace} from '../src/park-club-plan.ts'
import {center,offset} from './elevation.mjs'
import {fitRoof,sampleRoof,quantile} from './city-roofs.mjs'
import {batavia,finishes,surveyOutline,towers} from './city-landmarks.mjs'
import survey from './city-survey.json' with {type:'json'}

const round=x=>+x.toFixed(2)
const park=new Set([143668911,143668912,158979424,158979434,158979437,158979447,158979452,
  602291968,709513133,724631730,1499743146])
const housing=new Set(['residential','terrace','house','detached','semidetached_house','yes','garage','shed','apartments','dormitory'])
const other=new Set(['office','industrial','church','hotel','commercial','parking','public','school'])
function eligible(b,x,z){
  if(b.visit||b.shop||terminal(b.id)||clubPlace(b.id)||park.has(b.id))return false
  if(finishes.has(b.id))return true
  if(b.ref||b.lifted||Math.hypot(x-center[0],z-center[1])<456)return false
  return housing.has(b.kind)||other.has(b.kind)
}

// Three Village 1 compound outlines already include the individual wings
// and enclosed links. Keep those outer walls once. The three nested outlines
// at 50 Westmount instead describe progressively higher floors of one office.
function mergeBlocks(blocks){
  const byId=new Map(blocks.map(b=>[b.id,b])),retire=new Set()
  for(const [id,first,count,name] of [
    [141712447,293225023,4,'South 1–4'],[141712436,293225027,2,'South 5–6'],[141712451,293219225,4,'West 3–6']
  ]){
    const b=byId.get(id)
    if(!b||b.visit)continue
    b.kind='dormitory';b.name=name
    for(let i=0;i<count;i++){
      const wing=byId.get(first+i)
      if(wing&&!wing.visit)retire.add(wing)
    }
  }
  const main=byId.get(67691661),high=byId.get(149827767),core=byId.get(149827766)
  let office
  if(main&&high&&core&&![main,high,core].some(b=>b.visit||b.shop)){
    const roof=round(high.base+high.h-main.base),top=round(core.base+core.h-main.base)
    office={podium:[2,6.53],parts:[
      {p:high.p,from:6.53,h:roof,levels:4},
      {p:core.p,from:roof,h:top,levels:1,style:'plant'}
    ]}
    retire.add(high);retire.add(core)
  }
  for(let i=blocks.length-1;i>=0;i--)if(retire.has(blocks[i]))blocks.splice(i,1)
  return office
}

function approaches(streets){
  const grid=new Grid(36)
  for(const s of streets){
    const penalty={road:2,service:4,foot:1,steps:0,aisle:10,bike:12}[s.type]
    if(penalty===undefined||s.sky||s.bridge)continue
    for(const [a,b] of segments(s.p))grid.addBox({a,b,penalty},bounds([a,b]),42)
  }
  return grid
}
function frontage(b,grid,obstacles){
  let best,loss=Infinity
  for(const [a,c,d,yaw] of segments(b.p,true)){
    if(d<1.64)continue
    const [x,z]=local(...a,yaw,d*.5,0)
    const candidate=(u,v,len)=>{
      const [q,t]=local(0,0,-yaw,u-x,v-z)
      if(t<-.39||Math.abs(q)>d*.5+Math.max(2,t))return
      const shift=clamp(q,-d*.5+.81,d*.5-.81)
      const p=local(x,z,yaw,shift,0)
      const value=len+.08*Math.abs(shift)+.78*Math.abs(q-shift)+Math.max(0,5-d)
      if(value>loss)return
      const [r,s]=local(...p,yaw,0,1.27)
      if(inRing(r,s,b.p)||obstacles.at(r,s)?.some(a=>a!==b&&!a.lifted&&inRing(r,s,a.p)))return
      best=p;loss=value
    }
    for(const p of b.entries||[])if(distSq(...p,a,c)<.36)candidate(...p,-100)
    if(loss<0)continue
    for(const e of grid.at(x,z)||[]){
      const t=along(x,z,e.a,e.b)
      const u=e.a[0]+(e.b[0]-e.a[0])*t,v=e.a[1]+(e.b[1]-e.a[1])*t
      candidate(u,v,Math.hypot(u-x,v-z)+e.penalty)
    }
  }
  return best?.map(round)
}
const residential=[0x9b654f,0x965b43,0xa3795d,0xae7655,0x8b4e3a,0x845d4d,0xb88c69,0x9e6d55,0xad9a7b,0xb1a18c]
const apartments=[0xb39980,0xa87460,0xb5a18a,0xb58a71,0x937263,0xb6aca1]
function classify(b,x,z,n,s){
  const chosen=finishes.get(b.id)
  if(chosen)return chosen
  const {kind,id}=b,seed=Math.abs(Math.imul(id,2654435761)),area=Math.abs(winding(b.p))
  const tone=palette=>palette[seed%palette.length]
  if(kind==='dormitory'||x< -437&&x> -809&&z< -12&&z> -366&&kind==='yes')
    return {style:area<78?'link':'village',wall:0x986044}
  if(kind==='office'||kind==='commercial')return {style:'office',wall:0xbab7ad}
  if(['industrial','public','school','church','parking'].includes(kind)||kind==='garage'&&area>400)
    return {style:kind==='parking'?'parking':'civic',wall:kind==='industrial'?0x9b9fa1:0xa16e50}
  if(kind==='garage'||kind==='shed'||kind==='yes'&&area<58&&n<3)return {style:'garage',wall:tone(residential)}
  if(kind==='house'&&id>=837001084&&id<=837001130)return {style:'courtyards',wall:0x955a3d}
  if(kind==='apartments'||n>=4||n===3&&quantile(s,.4)>9.5||area>370&&kind!=='terrace'&&kind!=='house'&&quantile(s,.4)>10)
    return {style:n>6?'midrise':'apartments',wall:tone(apartments)}
  if(kind==='terrace'||area>421||x>33&&x<243&&z>676&&z<948)
    return {style:'terrace',wall:0x985d47}
  return {style:'home',wall:tone(residential)}
}

// Storey heights for student housing are substantially shorter than the
// research buildings along Columbia. Keep LiDAR where the building existed
// during acquisition. Several newer towers still read as vacant lots there.
function flatShape(b,n,s,style){
  const mid=quantile(s,.55)
  if(style==='link'||style==='village'||style==='rev'){
    b.levels=3;b.h=round(clamp(mid||8.55,8.11,10.02))
  }else if(style==='uwp'){
    b.levels=12;b.h=round(clamp(mid,36.33,37.44))
  }else if(style==='king'){
    b.levels=4;b.h=round(clamp(mid||11.26,10.91,13.14))
  }else if(style==='office'||style==='civic'||style==='parking'){
    b.levels=n||b.levels
    if(mid>3.25&&mid/b.levels>2.42&&mid/b.levels<6.25)b.h=round(mid)
    else if(b.h/b.levels<2.46||b.h/b.levels>6.4)b.h=round(3.68*b.levels)
  }else{
    const count=n||b.levels
    const hi=count*3.84+1.53,lo=count*2.43
    b.h=round(mid>=lo&&mid<hi?mid:count*3.04+1.35)
    b.levels=count
  }
  if(b.lifted&&b.h<b.lifted+2.54)b.h=round(b.lifted+2.54)
}

export function shapeCity({blocks,streets,dsm,dtm}){
  const office=mergeBlocks(blocks)
  for(const b of batavia()){
    const [x,z]=midpoint(b.p)
    if(blocks.some(q=>inRing(x,z,q.p)))continue
    blocks.push({...b,kind:'apartments',base:round(dtm[offset(x,z)]-329.95),h:19.6,levels:6})
  }
  const links=approaches(streets),obstacles=new Grid(24)
  for(const b of blocks){
    const shape=surveyOutline(b.id)
    if(shape&&!b.visit&&!b.shop)b.p=shape
    obstacles.addBox(b,bounds(b.p),1)
  }
  for(const b of blocks){
    const [x,z]=midpoint(b.p)
    if(!eligible(b,x,z))continue
    if(winding(b.p)>0)b.p.reverse()
    const [n=0,roof]=survey[b.id]||[]
    const s=sampleRoof(b,dsm)
    const {style,wall}=classify(b,x,z,n,s)
    const paint=/^#[0-9a-f]{6}$/i.test(b.colour)?parseInt(b.colour.slice(1),16):wall
    const c=b.city={style,wall:paint,roof:roof||(['home','garage','terrace'].includes(style)?0x544e48:0x878179)}
    if(!b.lifted&&style!=='link')c.front=frontage(b,links,obstacles)
    const stack=b.id===67691661?office:towers(b.id)
    if(stack){
      Object.assign(c,stack)
      b.h=Math.max(...c.parts.map(q=>q.h))
      b.levels=c.podium[0]+Math.max(...c.parts.map(q=>q.levels))
    }else if(style==='courtyards'){
      // At 250 Keats the garage and the short townhouse beside it have
      // similar widths, but the bedrooms extend over only the latter.
      const fit=fitRoof(b,s,false,false)
      c.form=fit?.form
      if(c.form){c.form.hip=0;c.form.rise=2.269}
      b.h=round(clamp(quantile(s,.82)||9.3,8.41,9.72))
      b.levels=2
    }else if(['home','garage','terrace'].includes(style)){
      const fit=fitRoof(b,s,style==='garage',style==='terrace')
      const eave=fit?.eave??(style==='garage'?2.62:5.46)
      c.form=fit?.form
      b.h=round(eave+(c.form?.rise??0))
      b.levels=style==='garage'?1:clamp(Math.round(eave/2.83),1,3)
    }else flatShape(b,n,s,style)
  }
}
