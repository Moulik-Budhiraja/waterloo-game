import assert from 'node:assert/strict'
import {compare} from '../placement-data/records.mjs'

export const bands=['through-1960','1961-1980','1981-1990','1991-2000','2001-2005','2006-2010','2011-2015','2016-2021','2022-onward']
const ends=[1960,1980,1990,2000,2005,2010,2015,2021,2026]
const census={
 Waterloo:[[23145,2125,5375,1015,15275,20,95],[4530,10955,8310,7715,4830,2410,3065,5215]],
 Kitchener:[[47405,5420,12900,3185,30800,90,15],[19090,29425,12795,10355,7510,6865,6025,7755]]
}
const homes=['detached','semi','row','duplex','apartment','other-attached','mobile']
export const residential=t=>homes.includes(t)||['mixed','accessory-dwelling'].includes(t)
export const era=y=>Number.isSafeInteger(y)&&y>0?bands[ends.findIndex(n=>n>=y)]:undefined
const count=n=>Number.isSafeInteger(n)&&n>=0
function rounded(n){
 const v=Math.max(1,Math.round(n))
 assert(count(v))
 return v
}
export const floors=(h,home)=>Number.isFinite(h)&&h>0?rounded(h/(home?3:4)):undefined
// A laser measures the tree over a small roof. One storey is right for 99% of 10,699
// recorded sheds and 69% of 5,339 garages, and the measured eave for 82% and 65%.
const outbuilding=t=>['shed','garage','shelter'].includes(t)
export const storeysOf=r=>r.storeys??(outbuilding(r.type)?1:floors(r.eave,residential(r.type)))
export const bays=cm=>Number.isSafeInteger(cm)&&cm>0?rounded(cm/770):undefined
export const suites=m=>m===0?0:Number.isFinite(m)&&m>0?rounded(m/90):undefined
export function dominant(faces){
 const totals=new Map()
 for(const [key,area] of faces){
   assert(area>0&&Number.isFinite(area))
   totals.set(key,(totals.get(key)??0)+area)
 }
 return [...totals].sort(([a,x],[b,y])=>y-x||compare(a,b))[0]?.[0]
}
// Each allocation is a net union on one level. A shared part must not
// cause the same level to be counted twice.
export function allocation(levels){
 const seen=new Set()
 return levels.reduce((sum,{level,area,use})=>{
   assert(Number.isInteger(level)&&!seen.has(level)&&Number.isFinite(area)&&area>=0)
   seen.add(level)
   return sum+(use==='residential'?area:0)
 },0)
}
export function measure([outline,...holes]){
 const area=p=>Math.abs(p.reduce((s,[x,y],i)=>s+x*p[(i+1)%p.length][1]-y*p[(i+1)%p.length][0],0))/2
 const net=area(outline)-holes.reduce((s,h)=>s+area(h),0)
 const sorted=[...outline].sort(([x,y],[a,b])=>x-a||y-b)
 function chain(points){
  const path=[]
  for(const [x,y] of points){
   while(path.length>1){
    const [a,b]=path.at(-2),[c,d]=path.at(-1)
    if((c-a)*(y-b)>(d-b)*(x-a))break
    path.pop()
   }
   path.push([x,y])
  }
  return path.slice(0,-1)
 }
 const hull=[...chain(sorted),...chain(sorted.reverse())]
 let best
 for(const [i,[x,y]] of hull.entries()){
  const [a,b]=hull[(i+1)%hull.length],u=a-x,v=b-y
  const span=(p,q)=>{
   const values=hull.map(([X,Y])=>X*p+Y*q)
   return (Math.max(...values)-Math.min(...values))/Math.hypot(p,q)
  }
  const w=span(u,v),d=span(-v,u),size=w*d,bearing=(Math.atan2(u,-v)*180/Math.PI+180)%180
  if(!best||size<best.size-1e-8||Math.abs(size-best.size)<1e-8&&bearing<best.bearing)
   best={size,bearing,aspect:Math.max(w,d)/Math.min(w,d),long:Math.max(w,d),short:Math.min(w,d)}
 }
 assert(net>0&&Number.isFinite(best?.aspect))
 return {...best,area:net}
}
const distance=(a,b)=>Math.hypot(a.anchor[0]-b.anchor[0],a.anchor[1]-b.anchor[1])
const same=(a,b)=>!!a.neighbourhood&&a.neighbourhood===b.neighbourhood
const median=list=>list[(list.length-1)>>1]
const housingRank=(r,t)=>census[r.city][0][homes.indexOf(t)]??0
function vote(r,key,pool){
 const values=pool.map(d=>d[key])
 if(key==='era')return median(values.sort((a,b)=>bands.indexOf(a)-bands.indexOf(b)))
 if(['storeys','businessUnits','unitCount'].includes(key))return median(values.sort((a,b)=>a-b))
 const tally=v=>values.filter(x=>x===v).length
 const tied=values.filter(v=>tally(v)===Math.max(...values.map(tally)))
 if(key==='type'&&tied.every(residential))tied.sort((a,b)=>housingRank(r,b)-housingRank(r,a))
 return tied[0]
}
export function choose(r,key,donors){
 const eligible=donors.filter(d=>d.city===r.city&&d.id!==r.id&&(!r.group||d.group!==r.group)&&
  !r.aliases?.includes(d.id)&&!d.aliases?.includes(r.id)&&d[key]!=null&&d.basis?.[key]?.confidence!=='inferred'&&
  (key!=='era'||!r.periods||r.periods.includes(d.era))&&
  (key!=='type'||(!r.allowed||r.allowed.includes(d.type))&&(!r.land||r.land===d.land)))
 const form=d=>d.type===r.type
 const tiers=key==='type'?[['compatible',()=>true]]:
 key==='roof'||key==='cladding'?[['style',d=>r.style&&r.style===d.style],['form-era',d=>form(d)&&d.era===r.era],['form',form]]:
 key==='era'?[['neighbourhood',d=>form(d)&&(!r.neighbourhood||same(r,d))],...residential(r.type)?[]:[['all',()=>true]]]:[['form',form]]
 const diff=(d,k)=>Math.abs(r[k]-d[k])
 const rank=(a,b)=>Number(same(r,b))-Number(same(r,a))||diff(a,'area')-diff(b,'area')||diff(a,'aspect')-diff(b,'aspect')||distance(a,r)-distance(b,r)||compare(a.id,b.id)
 for(const local of [true,false]){
  if(!local&&key==='era'&&residential(r.type))break
  for(const [tier,test] of tiers){
   if(!local&&key==='era'&&tier!=='all')continue
   const pool=eligible.filter(d=>(!local||distance(d,r)<=500)&&test(d)).sort(rank).slice(0,7)
   if(pool.length)return {value:vote(r,key,pool),donors:pool.map(d=>d.id),tier:(local?'local-':'city-')+tier}
  }
 }
}
// Plant rooms and stepped tops read as slopes, so a laser pitch says nothing about a
// tower. Nine of the ten towers whose roof a mapper recorded are flat.
const tower=6
export const misread=(r,storeys)=>storeys>=tower&&!!r.roof&&r.roof!=='flat'&&r.proof?.roof?.confidence==='interpreted'
const date='2026-12-19'
export function classify(r,observations){
 const basis={},homeSource='Census 2021 '+r.city
 function set(k,value,reason,extra={}){
  assert(value!=null&&value!==''&&!['yes','unknown'].includes(value),r.id+' '+k)
  r[k]=value
  basis[k]={source:r.source,extent:'whole',date:r.date??date,meaning:'snapshot',confidence:'inferred',
   reason,alternatives:[],decision:value,rule:1,seed:12345,...extra}
 }
 function borrow(k){
  const pool=observations[k]??[]
  const pick=choose(r,k,typeof pool==='function'?pool():pool)
  if(!pick)return false
  set(k,pick.value,'Comparable survey observations',pick)
  return true
 }
 function direct(k,value){
  set(k,value,'Recorded '+k,{confidence:'observed',...r.proof?.[k]})
 }
 const ranked=(keys,values)=>keys.slice().sort((a,b)=>(values[b]??0)-(values[a]??0))[0]
 if(r.type&&r.type!=='yes')direct('type',r.type)
 else if(!borrow('type')){
  assert(r.land==='residential')
  const candidates=homes.filter(t=>!r.allowed||r.allowed.includes(t))
  set('type',candidates.sort((a,b)=>housingRank(r,b)-housingRank(r,a))[0],homeSource+' structural type')
 }
 const home=residential(r.type),business=r.business??['office','retail','mixed','hotel','industrial'].includes(r.type)
 const [absent,present]=r.interval??[0,2026]
 const possible=bands.filter((_,i)=>ends[i]>absent&&(ends[i-1]??0)<present)
 assert(possible.length)
 // Kitchener's register dates 59 buildings of six or more storeys, and only a hospital
 // is from before 1961. It takes a date of its own to put a tower there.
 const tall=storeysOf(r)>=tower&&possible.length>1&&possible[0]===bands[0]
 r.periods=tall?possible.slice(1):possible
 const periodIds=r.periods.map(p=>bands.indexOf(p))
 if(era(r.year)){
  direct('era',era(r.year))
  basis.era.originalYear=r.year
  if(r.priorEra)basis.era.alternatives.push(r.priorEra)
 }
 else if(r.interval&&possible.length===1)set('era',possible[0],'Dated presence interval',{confidence:'interpreted'})
 // A register's own estimate stays an estimate. It never dates a neighbour.
 else if(possible.includes(era(r.estimate?.year)))set('era',era(r.estimate.year),r.estimate.reason,r.estimate.year>present?{}:{originalYear:r.estimate.year})
 // The commonest period of the census area beats dated neighbours, which are mostly
 // recent. Of 11,758 assessed Kitchener homes it is right for 67% and they for 42%.
 else{
  if(home&&Math.max(...periodIds.map(i=>r.census?.periods[i]??0))>0){
   const i=ranked(periodIds,r.census.periods.map((n,i)=>ends[i]>2000?n*(r.unlisted??1):n))
   set('era',bands[i],'Census 2021 dissemination area modal construction period',{area:r.census.area,frequency:r.census.periods[i],...r.unlisted&&{unlisted:r.unlisted}})
  }else if(!borrow('era'))
   set('era',home?bands[ranked(periodIds,census[r.city][1])]:r.periods[0],home?homeSource+' modal construction period':'Earliest compatible period')
  if(tall)basis.era.alternatives.push({value:bands[0],rejected:'Six or more storeys without a date of its own'})
 }
 if(r.year!=null&&!era(r.year))basis.era.alternatives.push({year:r.year,rejected:'Invalid original year'})
 if(r.estimate&&basis.era.originalYear!==r.estimate.year)basis.era.alternatives.push({year:r.estimate.year,rejected:r.estimate.reason+'. '+(r.year?'A recorded year replaces it':'Dated surveys exclude it')})
 if(r.interval)Object.assign(basis.era,{interval:r.interval},r.bounds&&{bounds:r.bounds})
 if(r.storeys!=null){assert(count(r.storeys));direct('storeys',r.storeys)}
 else if(r.noFloor)set('storeys',0,'No above-grade floor')
 else if(outbuilding(r.type))set('storeys',1,'Usual height of a recorded outbuilding')
 else if(floors(r.eave,home))set('storeys',floors(r.eave,home),'Measured eave in metres',{eave:r.eave})
 else if(!borrow('storeys'))set('storeys',2,'Enclosure fallback')
 if(typeof r.levels==='function')r.levels=r.levels(r.storeys)
 const area=r.levels?allocation(r.levels):r.area*r.storeys
 if(r.type==='mixed')assert(r.levels)
 // Six permits leave 4 to 23 m² a home, so they count a whole site. The next leaves 61.
 if(r.proof?.unitCount?.source==='waterloo-permits'&&r.area*r.storeys/r.unitCount<45){
  r.propertyUnits=r.unitCount
  delete r.unitCount
 }
 const supplied=r.unitCount
 if(supplied!=null&&!count(supplied))throw Error('Invalid dwelling count')
 if(r.businessUnits!=null&&!count(r.businessUnits))throw Error('Invalid business count')
 if(count(r.unitCount)&&!(r.occupied&&r.unitCount===0)&&!r.unfinished&&!r.ruin)direct('unitCount',r.unitCount)
 else if(!home||r.unfinished||r.ruin||r.collective)set('unitCount',0,'No completed private housing')
 else if(['detached','semi','duplex','accessory-dwelling','mobile'].includes(r.type)||r.bays)
  set('unitCount',r.bays??(r.type==='duplex'||r.pair?2:1),'Independent dwelling divisions')
 else if(!borrow('unitCount')){
  if(r.type==='row')set('unitCount',bays(r.frontage),'Survey frontage / 770 cm',{cm:r.frontage})
  else set('unitCount',suites(area),'Net residential m² / 90',{area})
 }
 if(supplied!=null&&supplied!==r.unitCount)basis.unitCount.alternatives.push({value:supplied,reason:'Occupancy or completion conflict'})
 if(count(r.businessUnits))direct('businessUnits',r.businessUnits)
 else if(!business||!borrow('businessUnits'))set('businessUnits',business?1:0,'Undivided business premises')
 for(const k of ['unitCount','businessUnits']){
  const min=r.minimum?.[k]??0
  if(r[k]<min)set(k,min,'Confirmed independent minimum',{alternatives:[basis[k]]})
  assert(count(r[k]))
 }
 for(const k of ['roof','cladding']){
  const pitched=k==='roof'&&misread(r,r.storeys)
  if(r[k]&&!pitched)direct(k,r[k])
  else if(k==='roof'&&r.storeys>=tower)
   set('roof','flat','Six or more storeys without a mapped roof',pitched?{alternatives:[{source:r.proof.roof.source,date:r.proof.roof.date,fit:r.roof,reason:r.proof.roof.reason}]}:{})
  else if(!borrow(k)){
   const analog=r.analog[k]
   set(k,analog[k],'No same-class survey. '+analog.reason,{donors:[analog.id],tier:'analogue'})
  }
 }
 if(r.style)direct('style',r.style)
 else set('style',[r.type,r.era,r.roof,r.cladding].join('/'),'Derived from type, era, roof and cladding')
 const confidence=['inferred','interpreted','observed'].find(c=>Object.entries(basis).some(([k,b])=>k!=='businessUnits'&&b.confidence===c))
 return {basis,confidence,seed:12345,...Object.fromEntries(Object.keys(basis).map(k=>[k,r[k]]))}
}
