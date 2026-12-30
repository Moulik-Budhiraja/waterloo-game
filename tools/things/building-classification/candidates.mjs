// Field estimates for review. A row here is a source observation, never an
// additional building or a unit inventory. Only approved identities may ship.
import {measure,classify} from './classify.mjs'
import {point} from '../../elevation.mjs'

const municipal={
 SHED:'shed',GARAGE:'garage',TOWNHOUSE:'row',APARTMENT:'apartment',BARN:'farm',
 'EDUCATION FACILITY':'education','PLACE OF WORSHIP':'worship',INDUSTRIAL:'industrial',
 'GOVERNMENT SERVICE':'civic',RECREATIONAL:'recreation',UTILITY:'utility',SHELTER:'shelter',
 'COMFORT STATION':'civic',School:'education','Academic Buildings':'education',
 'Administrative Buildings':'office','Student Residences':'student-residence'
}
const tags={
 detached:'detached',semidetached_house:'semi',apartments:'apartment',terrace:'row',dormitory:'student-residence',
 school:'education',college:'education',university:'education',library:'library',hotel:'hotel',industrial:'industrial',
 retail:'retail',office:'office',warehouse:'industrial',church:'worship',mosque:'worship',barn:'farm',garage:'garage',
 garages:'garage',parking:'parking',shed:'shed',hospital:'health',service:'utility',sports_hall:'recreation'
}
const forms=new Set(['flat','gable','hip','gambrel','mansard','mono-pitch','curved','stepped','compound'])
const materials=new Set(['brick','stone','concrete','wood','vinyl','metal','stucco','glass','composite'])
const positive=n=>Number.isSafeInteger(n)&&n>0?n:undefined
const dateOf=row=>row.date?.slice(0,10)
export function candidate(row,date){
 const osm=!!row.tags,a=row.attributes??{},t=row.tags??{}
 if(!row.geometry||row.pending||row.excluded||osm&&(row.cities.length!==1||t['building:part']||!t.building||
    ['construction','proposed','no','ruins'].includes(t.building)))return
 const city=osm?row.cities[0]:row.city
 const pieces=row.geometry.type==='Polygon'?[row.geometry.coordinates]:row.geometry.coordinates
 const shapes=pieces.map(r=>measure(osm?r.map(path=>path.map(p=>point(...p))):r))
 const largest=shapes.sort((a,b)=>b.area-a.area)[0]
 const area=shapes.reduce((n,p)=>n+p.area,0)
 const anchor=osm?point(...pieces[0][0][0]):pieces[0][0][0]
 const label=a.SUBCATEGORY??a.BUILDING_TYPE
 const type=osm?(Object.hasOwn(tags,t.building)?tags[t.building]:undefined):
  (Object.hasOwn(municipal,label)?municipal[label]:undefined)
 const source=osm?'osm':city.toLowerCase()
 const rawYear=osm?t.start_date:a.YEAR_BUILT??a.YEAR_BUILT_MPAC
 const estimated=/^(ESTIMATED|UNKNOWN)/.test(a.YEAR_BUILT_DESC)
 const year=!estimated&&/^\d{4}$/.test(String(rawYear))?Number(rawYear):undefined
 const rawStoreys=osm?Number(t['building:levels']):a.STORIES??a.FIRE_STOREYS
 const storeys=positive(rawStoreys)
 const units=osm?Number(t['building:flats']):a.UNITS
 const unitCount=['row','apartment','detached','semi'].includes(type)||label==='SINGLE/SEMI/DUPLEX'?positive(units):undefined
 const roof=({gabled:'gable',hipped:'hip',skillion:'mono-pitch'}[t['roof:shape']]??t['roof:shape'])
 const cladding=t['building:material']
 const land=label==='SINGLE/SEMI/DUPLEX'||a.CATEGORY==='RESIDENTIAL'||['house','residential','detached','apartments','terrace','semidetached_house'].includes(t.building)?'residential':undefined
 const allowed=label==='SINGLE/SEMI/DUPLEX'?['detached','semi','duplex']:
   ['house','residential'].includes(t.building)?['detached','semi','row','duplex','apartment']:undefined
 const proof={}
 const direct=(field,attribute,value)=>proof[field]={attribute,value,reason:'Source field '+attribute,meaning:osm?'edit':'snapshot'}
 if(type)direct('type',osm?'building':a.SUBCATEGORY?'SUBCATEGORY':'BUILDING_TYPE',osm?t.building:label)
 if(year)direct('era',osm?'start_date':a.YEAR_BUILT?'YEAR_BUILT':'YEAR_BUILT_MPAC',rawYear)
 if(storeys)direct('storeys',osm?'building:levels':a.STORIES?'STORIES':'FIRE_STOREYS',rawStoreys)
 if(unitCount)direct('unitCount',osm?'building:flats':'UNITS',units)
 if(forms.has(roof))direct('roof','roof:shape',t['roof:shape'])
 if(materials.has(cladding))direct('cladding','building:material',cladding)
 return {id:row.id,city,source,date:osm?dateOf(row):date,anchor,area,aspect:largest.aspect,priorEra:estimated&&rawYear?{year:rawYear,rejected:a.YEAR_BUILT_DESC}:undefined,type,allowed,land,year,
  roof:forms.has(roof)?roof:undefined,cladding:materials.has(cladding)?cladding:undefined,storeys,unitCount,proof,
  group:a.MAIN_PROPERTYUNITID?'parcel-'+a.MAIN_PROPERTYUNITID:undefined,
  frontage:Math.round(largest.long*100),collective:type==='student-residence',
  mixed:label==='COMMERCIAL RESIDENTIAL',subtype:osm?t.building:label}
}

export function estimate(raw,donors){
 if(raw.mixed)return {review:'mixed use requires floor allocation'}
 const r={...raw}
 // Explicitly named, observed examples from first.mjs. No colour sampling.
 const compact=r.area<250&&!['apartment','education','industrial','office'].includes(r.type)
 const prefix='building-classification/footprints/campus-'
 r.analog={roof:{id:prefix+(compact?'219960315':'466403500'),roof:compact?'gable':'flat',
    reason:compact?'Compact house span':'Broad flat span like Blair House'},
   cladding:{id:prefix+'133952430',cladding:'brick',reason:'Regional masonry envelope'}}
 const pools=donors(r)
 if(!r.type&&!r.land&&!pools.type().length)return {review:'unconstrained type needs imagery'}
 const result=classify(r,pools)
 for(const b of Object.values(result.basis)){
  if(b.reason.startsWith('Census'))Object.assign(b,{source:'Statistics Canada 2021',date:b.reason.includes('construction')?'2022-09-21':'2022-04-27',meaning:'publication',city:r.city})
 }
 if(raw.priorEra)result.basis.era.alternatives.push(raw.priorEra)
 if(result.basis.unitCount.cm)result.basis.unitCount.reason+=' using interpreted long footprint axis'
 return result
}
