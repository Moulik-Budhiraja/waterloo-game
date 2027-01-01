// Turn the collected evidence for one footprint into the constraints and direct
// values classify() accepts. Only a recorded value is `observed`. A value read
// through a rule here is `interpreted` at best.
//
// Measured eaves / 3 m give the recorded storeys of 72% of 53,222 Kitchener
// houses, and are within one storey for 99.9%.
import {measure,era,classify,misread,storeysOf,floors,residential} from './classify.mjs'
import {comparables} from './comparables.mjs'

// The first download began at 2027-01-01T01:14Z.
export const taken='2027-01-01'
const prefix='building-classification/footprints/'
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const whole=n=>Number.isSafeInteger(n)&&n>0?n:undefined
const homes=new Set(['detached','semi','row','duplex','apartment'])

// Specific structural tags. A bare yes, residential or house never names a type.
const tagged={detached:'detached',semidetached_house:'semi',terrace:'row',apartments:'apartment',dormitory:'student-residence',static_caravan:'mobile',
  shed:'shed',garage:'garage',garages:'garage',carport:'garage',roof:'shelter',parking:'parking',parking_entrance:'parking',retail:'retail',supermarket:'retail',
  commercial:'retail',office:'office',hotel:'hotel',industrial:'industrial',warehouse:'industrial',manufacture:'industrial',school:'education',university:'education',
  college:'education',kindergarten:'education',church:'worship',chapel:'worship',mosque:'worship',temple:'worship',religious:'worship',kingdom_hall:'worship',
  hospital:'health',library:'library',civic:'civic',public:'civic',government:'civic',fire_station:'civic',toilets:'civic',train_station:'transport',transportation:'transport',
  service:'utility',storage_tank:'utility',silo:'farm',barn:'farm',farm_auxiliary:'farm',greenhouse:'farm',sports_hall:'recreation',sports_centre:'recreation',
  stadium:'recreation',grandstand:'recreation',guardhouse:'other-guardhouse',bridge:'other-building-bridge'}
// What a premises tag says about the structure around it.
function premises(t){
  if(t.shop||['restaurant','fast_food','cafe','bar','pub','bank','pharmacy','fuel'].includes(t.amenity))return 'retail'
  if(t.office||['clinic','dentist','doctors'].includes(t.amenity)||t.healthcare)return t.office?'office':'health'
  if(['school','university','college','kindergarten','childcare'].includes(t.amenity))return 'education'
  if(t.amenity==='place_of_worship')return 'worship'
  if(t.amenity==='parking')return 'parking'
  if(['hotel','motel'].includes(t.tourism))return 'hotel'
  if(['community_centre','library','fire_station','police','townhall'].includes(t.amenity))return 'civic'
  if(['sports_centre','ice_rink','swimming_pool'].includes(t.leisure))return 'recreation'
  if(t.craft||t.industrial)return 'industrial'
}
const permitted={'Single Detached Dwelling':'detached','Detached House (1 or 2 Units)':'detached','Detached House Infill (1 or 2 Units)':'detached',
  'Semi-Detached Dwelling':'semi','Semi-Detached House (1 or 2 Units)':'semi','Townhouse/Row House':'row','Duplex Dwelling':'duplex','Triplex Dwelling':'apartment',
  Apartment:'apartment','Multi-Unit Dwelling':'apartment','Multi-Unit Dwelling (10+ Units)':'apartment','Multi-Unit Dwelling (3 to 9 Units)':'apartment',
  'Industrial (Group F)':'industrial','Industrial Mall':'industrial','Manufacturing Building':'industrial','Storage Building (warehouse)':'industrial',
  'Mercantile (Group E)':'retail','Retail/WholeSale Store':'retail','Commercial Mall':'retail',Commercial:'retail',
  'Business and Personal Services (Group D)':'office','Commercial Office Building':'office','Office Building':'office','Hotel/Motel':'hotel',
  'Elementary School':'education','Post-Secondary Institution/College':'education',University:'education','Parking Garage':'parking',
  'Mercantile/Residential':'mixed','Multi-Use (Non-Res)/Residential':'mixed','Assembly/Residential':'mixed','Business and Personal Services/Residential':'mixed','Residential/Commercial':'mixed'}
// Every name the permit register has had for a building of homes.
const housing=s=>/Dwelling|House|Apartment|Terrace|(^|\/)Residential/.test(s)&&!/Septic/.test(s)
const shapes={gabled:'gable',hipped:'hip',flat:'flat',pyramidal:'hip',skillion:'mono-pitch',gambrel:'gambrel',mansard:'mansard',round:'curved',half_hipped:'hip'}
const materials=new Set(['brick','stone','concrete','wood','vinyl','metal','stucco','glass'])

const extent=parts=>parts.reduce((s,g)=>s+g.reduce((n,r,i)=>n+(i?-1:1)*Math.abs(r.reduce((a,[x,y],j)=>j?a+r[j-1][0]*y-x*r[j-1][1]:a,0))/2e4,0),0)
// The last flight over open ground, and the newest later one that measured enough of the roof.
// Ground across half of a larger outline is open too, as trees or a crane hide the rest.
// Kitchener dates 184 buildings after such a flight and 2 before it.
function cleared(e){
  const large=extent(e.parts)>=90
  return e.flights.filter(f=>f[1]>=9&&(f[2]<15||large&&f[5]<100)).at(-1)?.[0]??''
}
const flight=(e,since)=>e.flights.filter(f=>f[1]>=12&&f[2]>=60&&f[0]>since).at(-1)
const lidar=date=>'lidar-'+date.slice(0,4)
// The eave is read from the lowest tenth of the outline. Under 1.5 m that is open
// ground inside it, so use the median height less the same pitch. That gives the
// recorded storeys of 78 in 127 such buildings, and the low eave those of 59. Under
// 90 m² the low eave is better, as the median is often a tree over a shed.
const sunken=(f,area)=>area>=90&&f[8]>0&&f[8]<150
const eaveOf=(f,area)=>!sunken(f,area)?f[8]:Math.round(f[5]-(f[9]!=null&&f[10]<50?Math.min(.9,f[9]/100)*110:0))
// Agrees with 77% of 443 mapped roof shapes. Most misses are hips read as gables.
function roofOf([,,,,,,,,,slope,flat,along,across]){
  if(slope==null)return
  if(flat>=50||slope<16)return 'flat'
  return Math.min(along??0,across??0)>=33?'hip':'gable'
}
// A register can repeat one property total on every building of the property.
export function shared(rows){
  const groups=new Map()
  for(const {register:a} of rows)if(a?.units>=7&&a.property)for(const k of [a.property+'/'+a.units])groups.set(k,(groups.get(k)??0)+1)
  return ({register:a},floors)=>!!a?.property&&groups.get(a.property+'/'+a.units)>1&&floors/a.units<45
}
// A flight from before the building measured whatever stood there then. The year may
// itself rest on the measured height, so read the evidence again without that flight.
export function describe(e,repeated=()=>false){
  const first=reading(e,repeated,cleared(e)),{year,interval,estimate}=first.r,built=String(year??(interval?'':estimate?.year??''))
  return first.flown&&first.flown<built?reading(e,repeated,built):first
}
function reading(e,repeated,since){
  const k=e.register,at=(source,reason,extra={})=>({source,date:taken,meaning:'snapshot',reason,...extra})
  const shape=measure(e.parts[0].map(r=>r.slice(0,-1).map(([x,y])=>[x/100,y/100])))
  const size=extent(e.parts)
  const own=e.links.filter(l=>['same','offset'].includes(l[2])).map(l=>[l[0],l[5],l[6]]).concat(e.tags.map(t=>['osm/'+t[1],t[2],t[3]])).filter(t=>t[1]).sort(([a],[b])=>a<b?-1:1)
  const wide=e.links.filter(l=>l[2]==='coarse'&&l[5]).map(l=>[l[0],l[5],l[6]])
  const tag=(key,list=own)=>list.find(t=>t[1][key]!=null)
  const city=e.city==='both'||!e.city?(e.source==='waterloo'?'Waterloo':'Kitchener'):e.city
  const r={id:prefix+e.id,source:e.source==='kitchener'?'kitchener':e.source==='waterloo'?'waterloo-outlines':'osm',date:taken,city,
    anchor:e.anchor.map(v=>v/100),area:Math.round(size*100)/100,aspect:Math.round(shape.aspect*1000)/1000,long:shape.long,short:shape.short,
    neighbourhood:e.hood?slug(e.hood):undefined,census:e.census?{area:e.census[0],periods:e.census[1]}:undefined,proof:{},minimum:{}}
  // Some register names are editing notes.
  const titled=k?.name&&!/ORTHO|REVIEW|ADDED|DELETED|UPDATED?\b/i.test(k.name)?k.name:null
  const a={name:titled??tag('name')?.[1].name??e.place?.[1]??null,code:null,edge:e.source==='osm'?'roof':'outline',parts:[],subtype:null,uses:[],condition:'standing',
    collective:false,addresses:[],entrances:[],facing:null,cityStyle:null,neighbourhood:r.neighbourhood??null,group:null,area:r.area,aspect:r.aspect}
  const set=(field,value,proof,confidence='observed')=>{r[field==='era'?'year':field]=value;r.proof[field]={...proof,confidence}}
  const numbers=[...new Set(e.civic.map(c=>c[0]))],suites=new Set(e.civic.filter(c=>c[1]).map(c=>c.slice(0,2).join(' '))).size
  a.addresses=k?k.address?[k.address]:[]:numbers.length?numbers:tag('addr:housenumber')?[[tag('addr:housenumber')[1]['addr:housenumber'],tag('addr:housenumber')[1]['addr:street']].filter(Boolean).join(' ')]:[]
  if(e.place){r.place=e.place;a.references={[e.place[0]]:e.place[1]}}

  // Measured heights first: several readings below need a storey estimate.
  const m=flight(e,since)
  if(m&&eaveOf(m,r.area)>0){r.eave=eaveOf(m,r.area)/100;a.lidar={date:m[0],eave:r.eave,ridge:m[7]/100,pitch:m[9]==null?null:m[9]/100,...sunken(m,r.area)&&{from:'median height'}}}
  const guess=Math.max(1,Math.round((r.eave??5)/3)),flats=whole(Number(tag('building:flats')?.[1]['building:flats']))

  // The heritage inventory can describe a building that is gone.
  const done=p=>p[1]!=='Issued',clear=cleared(e),listed=e.heritage?.[0]?.match(/(\d{4})/)?.[1]
  const razed=e.permits.some(p=>p[3]==='Demolition'&&done(p)&&!/Garage|Accessory|Portables|Deck/.test(p[2]))
  const replaced=clear.slice(0,4)>listed||razed&&e.permits.some(p=>p[3]==='New'&&done(p)&&p[0]>listed&&(housing(p[2])||Object.hasOwn(permitted,p[2])))
  const heritage=replaced?null:e.heritage
  const stood=e.flights.find(f=>f[1]>=9&&f[2]>=80&&f[0]>clear)?.[0],mapped=own.map(t=>t[2]).filter(d=>d>clear).sort()[0]
  // A pending permit describes the building that stands only on ground that was open before.
  const current=p=>done(p)||clear&&+clear.slice(0,4)<=p[0]&&+[stood,mapped].filter(Boolean).sort()[0]?.slice(0,4)>=p[0]

  if(k)register(k)
  else open()
  structure()
  year()

  // Heights, counts and finishes recorded by mappers fill what a register lacks.
  const levels=tag('building:levels'),n=whole(Number(levels?.[1]['building:levels']))
  if(k&&whole(k.storeys))set('storeys',k.storeys,at('kitchener','Register STORIES',n&&n!==k.storeys?{alternatives:[{source:'osm',field:'building:levels',value:n}]}:{}))
  else if(n)set('storeys',n,at('osm','building:levels tag'))
  // Mappers count the homes in a building. Suites and permits only imply them. Two
  // tags leave 17 and 28 m² a home, so they count the whole site. The rest leave 52 or more.
  if(flats&&r.proof.unitCount?.source!=='kitchener'&&(homes.has(r.type)||r.type==='mixed')){
    if(r.area*(r.storeys??floors(r.eave,true))/flats<45)a.propertyUnits=flats
    else set('unitCount',flats,at('osm','building:flats tag',r.unitCount&&r.unitCount!==flats?{alternatives:[{source:r.proof.unitCount.source,value:r.unitCount}]}:{}))
  }
  const top=tag('roof:shape'),form=Object.hasOwn(shapes,top?.[1]['roof:shape']??'')?shapes[top[1]['roof:shape']]:undefined,fit=m&&roofOf(m)
  if(form)set('roof',form,at('osm','roof:shape tag',fit&&fit!==form?{alternatives:[{source:lidar(m[0]),fit}]}:{}))
  else if(fit)set('roof',fit,at(lidar(m[0]),'Lidar roof pitch',{date:m[0],meaning:'capture',extent:'main roof'}),'interpreted')
  const finish=tag('building:material')?.[1]['building:material']
  if(materials.has(finish))set('cladding',finish,at('osm','building:material tag'))
  else if(heritage?.[3])set('cladding',heritage[3],at('waterloo-heritage','Wall material named in the heritage inventory'),'interpreted')
  if(heritage?.[1]&&/^[A-Z][A-Za-z ]{3,40}$/.test(heritage[1]))set('style',slug(heritage[1]),at('waterloo-heritage','Style named in the heritage inventory'))

  a.uses=r.collective?['collective']:homes.has(r.type)||r.land==='residential'&&!r.type?['residential']:r.type==='mixed'?['residential','commercial']:r.type?[r.type]:[]
  a.collective=!!r.collective
  a.group=r.group??null
  // Each numbered bay of one outline is a part with its single home.
  if((r.bays===numbers.length&&numbers.length>1||r.pair&&numbers.length===2)&&(r.unitCount??numbers.length)===numbers.length)a.parts=numbers.map(n=>({key:'bay-'+slug(n),address:n,units:1}))
  // An individual bay fronts its narrow side. A whole terrace fronts its long one.
  r.frontage=Math.round(100*(r.area<=130?r.short:r.long))
  return {r,attributes:a,flown:m?.[0]}

  function structure(){
    if(r.type||r.allowed)return
    const label=tag('building')?.[1].building,shop=own.map(t=>premises(t[1])).find(Boolean),broad=tag('building',wide)?.[1].building
    if(Object.hasOwn(tagged,label??'')){
      set('type',tagged[label],at('osm','building='+label))
      a.subtype=label
      if(label==='roof')r.noFloor=true
      if(r.type==='student-residence')r.collective=true
    }else if(shop)set('type',shop,at('osm','Premises tag on the outline'),'interpreted')
    else if(Object.hasOwn(tagged,broad??'')&&!['shed','garage'].includes(tagged[broad])){set('type',tagged[broad],at('osm','building='+broad+' on an outline over several footprints'),'interpreted')}
    else if(label==='house'||label==='residential'){
      r.land='residential'
      r.allowed=label==='house'?['detached','semi','duplex','row']:['detached','semi','duplex','row','apartment']
    }else if(r.area<90&&(r.land==='residential'||!r.land))r.allowed=['shed','garage']
    else if(numbers.length===1&&r.land==='residential')r.allowed=['detached','duplex','apartment','row']
    if(r.type==='mixed')storeyUses()
    if(r.type==='semi')r.pair??=numbers.length>=2||r.area>=150
  }
  // Ground floor for business, the rest for homes. One level means a shared one.
  // classify() asks for the floors once it has settled how many there are.
  function storeyUses(){
    r.levels=storeys=>Array.from({length:storeys},(_,level)=>({level,area:r.area,use:level?'residential':'business'}))
    r.minimum={unitCount:1,businessUnits:1}
  }
  function year(){
    // No building here is older than the first settlers, and none is from the future.
    const valid=k?.year>=1800&&!!era(k.year),y=valid?k.year:undefined,note=k?.yearNote,dated=()=>r.year!=null
    if(k?.year&&!valid)r.typo=k.year
    // Two thirds of the sheds given a year after 2021 already stood in the May 2018
    // flight. On an outbuilding the year tells when it was first mapped.
    const outbuilding=['SHED','GARAGE'].includes(k?.sub)&&note!=='CONFIRMED'&&y
    const first=[stood,mapped,outbuilding&&y+'-12-31'].filter(d=>d&&d>clear).sort()[0],by=+first?.slice(0,4)
    if(y&&!outbuilding){
      if(note==='CONFIRMED')set('era',y,at('kitchener','Register year CONFIRMED'))
      else if(note==null&&!(by<y))set('era',y,at('kitchener','Register year without a qualifier'),'interpreted')
      else r.estimate={year:y,reason:'Register year '+(note??'without a qualifier')}
    }
    const tagYear=tag('start_date')?.[1].start_date?.match(/^(\d{4})/)?.[1],built=heritage&&listed
    if(!dated()&&built&&era(+built))set('era',+built,at('waterloo-heritage','Construction date in the heritage inventory'),/^\d{4}$/.test(heritage[0])?'observed':'interpreted')
    if(!dated()&&tagYear&&era(+tagYear))set('era',+tagYear,at('osm','start_date tag'))
    const names=new Set(Object.keys(permitted).filter(p=>permitted[p]===r.type||r.type==='apartment'&&permitted[p]==='mixed'))
    const plans=e.permits.filter(p=>p[3]==='New'&&era(p[0])&&(names.has(p[2])||housing(p[2])))
    const fresh=plans.filter(p=>(names.has(p[2])||residential(r.type))&&current(p)).sort((a,b)=>a[0]-b[0]).at(-1)
    if(!dated()&&fresh)set('era',fresh[0],at('waterloo-permits',(done(fresh)?'Completed new-building permit':'New-building permit for ground that was open before')+', by year of issue'),'interpreted')
    if(dated())return
    // Open ground on one flight and a roof on a later survey bound the year.
    // In census areas with at most one home in ten from before 2001, 5% of the detached
    // houses have no permit. 38% of the rows and 40% of the apartments have none either,
    // so there it only makes a later period less likely.
    const unlisted=city==='Waterloo'&&numbers.length&&!plans.some(p=>!(by<p[0])),until=unlisted&&['detached','semi','duplex',undefined].includes(r.type)
    if(unlisted&&!until&&residential(r.type))r.unlisted=.4
    if(clear){
      r.interval=[+clear.slice(0,4),by||+taken.slice(0,4)]
      r.bounds={absent:clear,present:first??taken}
    }else if(until&&!(by<1999)){
      r.interval=[0,1999]
      r.bounds={present:'1999-12-31',reason:plans.length?'Older than the only new-building permit at this address':'No new-building permit at this address since the permit register begins in 2000'}
    }else if(first&&!(r.estimate?.year<=by)){
      r.interval=[0,by]
      r.bounds={present:first}
    }
  }
  function register(k){
    const proof=at('kitchener','Register subcategory'),occupancy=k.occupancy??'',sub=k.sub??''
    const use=(type,confidence='observed',reason=occupancy?'Register subcategory and occupancy':'Register subcategory')=>set('type',type,{...proof,reason},confidence)
    a.subtype=sub?slug(sub):null
    if(k.property)r.group='parcel-'+k.property
    r.land={RESIDENTIAL:'residential',COMMERCIAL:'commercial','COMMERCIAL RESIDENTIAL':'commercial',INDUSTRIAL:'industrial',INSTITUTIONAL:'institutional',
      RECREATIONAL:'recreation',AGRICULTURAL:'farm',UTILITY:'utility'}[k.category]??e.land??undefined
    const lodging=/ROOMING|LODGING/.test(occupancy),few=/OCCUPANCIES 2-6/.test(occupancy),many=/>=7/.test(occupancy)
    if(sub==='SINGLE/SEMI/DUPLEX'){
      if(lodging){use('lodging','interpreted');r.collective=true}
      else if(/RESIDENTIAL SINGLE$/.test(occupancy))use('detached')
      else if(/RESIDENTIAL SEMI$/.test(occupancy))use('semi')
      else if(few||k.units===2){use('duplex','interpreted','Two or more registered homes in a single, semi or duplex outline');r.minimum={unitCount:2}}
      else if(e.run===1)use('detached','interpreted','Free-standing outline in the single, semi or duplex subcategory')
      else if(e.run===2)use('semi','interpreted','Two outlines sharing a wall in the single, semi or duplex subcategory')
      else if(e.run>2)use('row','interpreted','Run of outlines sharing walls in the single, semi or duplex subcategory')
      else r.allowed=['detached','semi','duplex']
    }else if(sub==='TOWNHOUSE')use('row')
    else if(sub==='APARTMENT')use('apartment')
    else if(sub==='MULTIPLE'){
      if(lodging){use('lodging','interpreted');r.collective=true}
      else if((k.units||flats)===2||few&&!k.units&&!flats&&guess<=2&&r.area<160)use('duplex','interpreted','Small multiple dwelling with two to six homes')
      else use('apartment',many||k.units>=3?'observed':'interpreted','Register subcategory MULTIPLE and its count of homes')
      if(few)r.minimum={unitCount:2}
    }else if(sub==='ADU')use('accessory-dwelling')
    else if(sub==='COMMERCIAL RESIDENTIAL')use('mixed')
    else if(sub==='COMMERCIAL'){
      if(/HOTEL/.test(occupancy))use('hotel')
      else if(/Business|BUSINESS AND PERSONAL/.test(occupancy))use('office')
      else if(/RESIDENTIAL OCC/.test(occupancy))use('mixed','interpreted')
      else if(/Industrial/.test(occupancy))use('industrial')
      else if(/MERCANTILE|Mercantile/.test(occupancy))use('retail')
      else if(/ssembly|ASSEMBLY/.test(occupancy))use('retail','interpreted','Commercial premises with an assembly occupancy, such as a restaurant')
      else{r.allowed=['retail','office'];r.land='commercial'}
    }else{
      const fixed={SHED:'shed',GARAGE:'garage',INDUSTRIAL:'industrial',BARN:'farm','EDUCATION FACILITY':'education','PLACE OF WORSHIP':'worship',RECREATIONAL:'recreation',
        SHELTER:'shelter','GOVERNMENT SERVICE':'civic','EMERGENCY SERVICE':'civic','COMMUNITY RESOURCE':'civic','COMFORT STATION':'civic',UTILITY:'utility',
        UNDERGROUND:'parking','NURSING AND RETIREMENT HOME':'health'}[sub]
      if(fixed)use(fixed)
      else use({UTILITY:'utility',INDUSTRIAL:'industrial',AGRICULTURAL:'farm',RECREATIONAL:'recreation',COMMERCIAL:'retail',INSTITUTIONAL:'civic',RESIDENTIAL:'shed'}[k.category]??'utility','interpreted','Register category '+k.category)
      if(sub==='NURSING AND RETIREMENT HOME')r.collective=true
      if(sub==='UNDERGROUND')r.noFloor=true
    }
    if(r.type==='mixed')storeyUses()
    const home=homes.has(r.type)||['accessory-dwelling','mixed'].includes(r.type)
    if(home&&k.units>0){
      if(repeated(e,r.area*(whole(k.storeys)??guess)))a.propertyUnits=k.units
      else set('unitCount',k.units,at('kitchener','Register UNITS'))
      if(r.type==='duplex'&&r.unitCount===1)delete r.unitCount
    }else if(k.units>0)a.propertyUnits=k.units
  }
  function open(){
    r.land=e.land??undefined
    const kinds=new Map()
    for(const p of e.permits)if(Object.hasOwn(permitted,p[2])&&(p[3]!=='New'||current(p)))kinds.set(permitted[p[2]],(kinds.get(permitted[p[2]])??0)+(p[3]==='New'?10:1))
    const main=[...kinds].sort(([a,x],[b,y])=>y-x||(a<b?-1:1)),label=main[0]?.[0]
    const permit=at('waterloo-permits','Structure named on the permits for this address',main.length>1?{alternatives:main.slice(1).map(([type,weight])=>({type,weight}))}:{})
    const point=at('waterloo-addresses','')
    const direct=tagged[tag('building')?.[1].building]
    if(e.place&&r.area>=150){set('type',e.place[2],at('waterloo-'+e.place[0],'City list of '+e.place[0]),'interpreted');return}
    if(direct&&!['shed','garage'].includes(direct))return
    const residential=r.land==='residential'||homes.has(label)||numbers.length&&!r.land
    if(numbers.length>=3&&residential&&(!label||['row','semi','detached'].includes(label))){
      set('type','row',{...point,reason:'Three or more civic numbers along one outline'},'interpreted')
      r.bays=numbers.length
    }else if(numbers.length===2&&residential&&(!label||['row','semi','detached'].includes(label))){
      set('type','semi',{...point,reason:'Two civic numbers in one outline'},'interpreted')
      r.pair=true
    }else if(suites>=2&&residential&&(!label||homes.has(label))){
      // Suites that each have room for a ground floor are townhouse bays.
      const bay=r.area/suites>=45&&guess<=3&&label!=='apartment'&&label!=='duplex'
      set('type',bay||label==='row'?'row':label==='duplex'&&suites===2?'duplex':'apartment',{...point,reason:bay?'Numbered suites side by side':'Numbered suites stacked in one outline'},'interpreted')
      if(r.type==='row')r.bays=suites
      else set('unitCount',suites,{...point,reason:'Numbered suites at this address'},'interpreted')
    }else if(label){
      set('type',label,permit,numbers.length===1?'observed':'interpreted')
      if(label==='mixed')storeyUses()
    }else if(numbers.length===1&&r.land==='residential'&&r.area>=45&&r.area<500)set('type','detached',{...point,reason:'One civic number in a free-standing outline on residential land'},'interpreted')
    if(numbers.length&&['retail','office','industrial'].includes(r.type))set('businessUnits',Math.max(numbers.length,suites),{...point,reason:'Numbered suites and civic numbers in this outline'},'interpreted')
    const planned=e.permits.filter(p=>p[3]==='New'&&p[1]!=='Issued'&&whole(p[4])&&permitted[p[2]]===r.type).map(p=>p[4])
    if(['apartment','mixed'].includes(r.type)&&r.unitCount==null&&planned.length===1)set('unitCount',planned[0],at('waterloo-permits','Homes on the completed new-building permit'),'interpreted')
  }
}

// Classify every new footprint. Published campus decisions stay as they are and
// only their independent observations act as donors.
export function city(rows,published){
  const repeated=shared(rows),inputs=rows.map(e=>describe(e,repeated))
  // Mixed use needs its own floor evidence, so it dates neighbours but never names them.
  const basis={},unnamed={type:{confidence:'inferred'}}
  const roof=r=>misread(r,storeysOf(r))?undefined:r.roof
  const donors=[...published,...inputs.map(({r})=>({...r,era:era(r.year),roof:roof(r),basis:r.type==='mixed'?unnamed:basis}))]
  // A donor needs a known form, and that form must be observed or interpreted.
  const pools=comparables(donors.filter(d=>d.type)),examples=Object.fromEntries(published.map(d=>[d.id,d]))
  const pick=n=>examples[prefix+'campus-'+n]
  // One decision at a time. Two cities of them would fill several gigabytes.
  return inputs.map(({r,attributes},i)=>()=>{
    const small=r.area<250&&!['apartment','education','industrial','office'].includes(r.type)
    const light=['shed','garage','shelter','farm'].includes(r.type)||!r.type&&r.allowed?.includes('shed')
    r.analog={roof:{...pick(small?219960315:466403500),reason:small?'Compact house span':'Broad flat span like Blair House'},
      cladding:light?{...pick(158979447),reason:'Light frame outbuilding like the wood campus portable'}:{...pick(133952430),reason:'Regional masonry apartment envelope'}}
    const result=classify(r,pools(r))
    if(r.propertyUnits)attributes.propertyUnits=r.propertyUnits
    return {e:rows[i],r,attributes,result}
  })
}
