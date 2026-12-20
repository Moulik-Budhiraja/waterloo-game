// Reviewed physical crosswalk. Point observations remain search evidence even
// when the marker lies in a courtyard or names part of a larger structure.
import {controls} from './controls.mjs'
import {id} from './census.mjs'
import {storeys,entranceLevel} from '../../../src/levels.ts'
import {openings} from './openings.mjs'
import access from './access.json' with {type:'json'}
import field from './field.json' with {type:'json'}
import survey from './directory.json' with {type:'json'}
import campus from '../../../public/assets/campus.json' with {type:'json'}

const blocks=new Map(campus.blocks.map(b=>[b.id,b]))
const colleges={STJ:"St. Jerome's University",CGR:'Conrad Grebel University College',UTD:'United College',REN:'Renison University College'}
const faculties={
 arts:'AL HH ML PAS ECH',engineering:'DWE E2 E3 PSE E5 E6 CPH RCH AVR ERC EIT',
 mathematics:'MC M3 M4 DC',environment:'EV1 EV2 EV3',health:'EXP BMH LHI TJB',
 science:'B1 B2 C2 EIT ESC OPT PHR PHY STC IHB',
}
const shortNames={DC:'Davis Centre',MC:'Mathematics & Computer',LIB:'Dana Porter Library',
 PSE:'Pearl Sullivan Engineering',M4:'Mathematics 4',WFF:'Warrior Field',TC:'Tatham Centre',QNC:'Quantum-Nano Centre',
 RCH:'Coutts Lecture Hall',LHI:'Lyle S. Hallman Institute',OPT:'School of Optometry & Vision Science'}
const lotCampus={CGR:'CGR',UTD:'UTD',STJ:'STJ',REN:'REN'}
const north='BAU COG CIF WFF OPT RAC RA2 TJB BRH BSC RIA BEG WFE CLV CLN'.split(' ')
const site=c=>north.includes(c)?'north':/^EC[1-5H]$|^AVR$/.test(c)?'east':'main'
function assign(r,parent,block){
 const code=r.code
 const institution=parent?.code??code??(block?.ref==='DLR'?'STJ':lotCampus[r.name.replace(/^Lot /,'')])
 const college=colleges[institution]??(r.name.startsWith('United College ')?colleges.UTD:r.name.startsWith('Conrad Grebel ')?colleges.CGR:null)
 const wusa=code==='SLC'
 const park=[28196791,39277289,117549202,133938872,133938873,170097693,299688727,306589233,306589249,731803684].includes(r.block)
 r.site??=college?'college':site(institution)
 if(college)r.site='college'
 if(r.site==='uwp')r.site='main'
 r.owner=wusa?'Waterloo Undergraduate Student Association':college??(park?'David Johnston Research + Technology Park':'University of Waterloo')
 r.responsibility={name:r.owner,id:wusa?'wusa':college?Object.keys(colleges).find(k=>colleges[k]===college).toLowerCase():park?'rt-park':'uw',
  role:wusa?'operator':park?'site administration':'campus operator'}
 if(!r.basis||college||wusa)r.basis=wusa?'SLC About, management and operation only':college?'Affiliation from UW campus directory, operation inferred':'Campus area assignment, operation inferred. Title and tenants unverified.'
 r.affiliations=Object.keys(faculties).filter(f=>faculties[f].split(' ').includes(code))
 r.affiliationBasis=r.affiliations.length?'Inferred from current teaching or research use':'Shared or unconfirmed, no specific affiliation asserted'
 if(block?.ref)r.layoutRef=block.ref
 if(!r.code)r.reason='No official code in UW directory. Use the name.'
 if(r.status==='construction'){
  r.name=r.name.replace(' (Under Construction)','')
  if(r.originalName)r.aliases.push(r.originalName)
 }
 if(shortNames[code])r.short=shortNames[code]
 if(r.oid===121)r.short='Mackenzie King Village Community Centre'
 if(r.oid===308)r.short='United College Main Building'
 if(r.oid===314)r.short='Conrad Grebel Residence'
 if(block?.ref&&block.ref!==code&&!['UWP','V1'].includes(block.ref))r.aliases.push(block.ref)
 if(block?.name&&block.ref&&block.name!==r.name&&![308,314].includes(r.oid))r.aliases.push(block.name)
 if(r.code==='DC')r.aliases.push('CIM','Davis Centre · CIM')
 r.aliases=[...new Set(r.aliases)].sort()
}

const plans=new Map(survey.plans.map(p=>[p.heading.split(' ')[0].replace(/-$/,''),p.links]))
function indexLinks(r,parent){
 const c=r.code
 if(c==='LHI')return plans.get('BMH')
 if(!parent)return plans.get(c)??[]
 const links=plans.get(parent.code)??[]
 if(parent.code==='V1'){
  if(c==='V1C')return links.filter(([l])=>l.startsWith('Central Complex'))
  return links.filter(([l])=>l.startsWith({N:'North',S:'South',W:'West',E:'East'}[c[1]])&&l.split(' ')[3]?.split(',').includes(c.slice(2)))
 }
 if(parent.code==='REV')return links.filter(([l])=>l.startsWith(c==='REV'?'Central':r.name.split(' ').at(-1)))
 if(parent.code==='CLV')return links.filter(([l])=>l.startsWith('Block '+c.slice(-1)+' '))
 if(parent.code==='UWP')return links.filter(([l])=>l.startsWith(c==='UCC'?'Commons':r.name.slice(9)))
 return links
}
function floors(r,parent,b){
 const playable=b?.visit&&r.status==='open'?storeys({b}):[]
 const links=indexLinks(r,parent)
 const indexed=links.map(([label,url])=>{
  const n=Number(label.match(/(\d+)(?:st|nd|rd|th) floor/i)?.[1])
  const key=/Midlevel/.test(label)?'mb':/Basement|Lower Level/.test(label)?'0':/Mezzanine/.test(label)?'mezz':
   /Penthouse/.test(label)?'ph':Number.isFinite(n)?String(n):label.toLowerCase()
  return {label,key,part:'main',use:/^\d+$/.test(key)?key==='0'?'basement':'numbered':key==='mezz'?'mezzanine':key==='ph'?'penthouse':key,
   url,belowGrade:['mb','0'].includes(key),playable:playable.includes(Number(key))?Number(key):null}
 })
 const planned=b?.levels??null
 r.floorCount=r.kind==='outdoor'?0:r.status==='construction'?null:r.municipal?.FIRE_STOREYS??r.municipal?.STORIES??planned
 r.floorBasis=r.status==='construction'?'Unopened. Planned from authored model only':r.municipal?.FIRE_STOREYS||r.municipal?.STORIES?'City storey observation':planned?'Model estimate':'Unconfirmed'
 if(parent?.code==='CLN'||parent?.code==='CLV'){
  const north=parent.code==='CLN',url=north?sourceURLs.north:sourceURLs.south
  r.floorCount??=2
  r.floorBasis='Campus Housing typical townhouse plan, block application inferred'
  r.typicalPlan=url
  if(!indexed.length)for(const n of north?[0,1,2]:[1,2])indexed.push({key:String(n),part:'main',
   label:['Basement','Main floor','Second floor'][n],use:n?'numbered':'basement',url,belowGrade:n===0,playable:null})
 }
 if(r.status==='construction'){
  r.plannedStoreys=({M4:5,'RES-NRB':12,WFE:2})[r.code]??null
  r.plannedSource=r.code==='WFE'?sourceURLs.waterfel:sourceURLs.construction
  r.floorBasis='Planned only. UW construction account 2026-11-09 or facility description, snapshot 2026-12-20'
  if(r.code==='WFE')r.plannedLevels=['Basement','First floor','Second floor']
 }
 r.levels=indexed
 for(const n of playable){
  const key=n===-1?'basement':String(n)
  if(!indexed.some(l=>l.playable===n))r.levels.push({key,part:'main',label:'Level '+n,url:null,
   use:'game',belowGrade:n<1,playable:n})
 }
 if(b)r.entryLevel=entranceLevel({b})
 r.levelIds=r.levels.map(l=>l.key)
}
const sourceURLs={
 construction:'https://uwaterloo.ca/news/three-new-spaces-shaping-future-waterloo',
 waterfel:'https://uwaterloo.ca/waterloo-free-electron-laser-facility/waterfel-facility-description',
 north:'https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-north',
 south:'https://uwaterloo.ca/campus-housing/suite-style/columbia-lake-village-south',
 stj:'https://uwaterloo.ca/st-jeromes/location-and-maps',
 slc:'https://uwaterloo.ca/student-life-centre/about',
 gathering:'https://uwaterloo.ca/news/recognizing-national-day-truth-and-reconciliation',
 former:'https://uwaterloo.ca/news/10-waterloo-landmarks-shape-student-experience',
 m4:'https://uwaterloo.ca/math-alumni-newsletter/news/m4-update-fall-2026',
 health:'https://uwaterloo.ca/pharmacy/about-school-pharmacy/directions-school-pharmacy',
 ...field.sources
}
export function inventory(){
 const data=controls(),{directory,places,entrances,audit}=data
 const byOid=new Map(directory.map(r=>[r.oid,r]))
 const byId=new Map(directory.map(r=>[r.id,r]))
 audit.field={day:field.retrieved,sources:sourceURLs,perimeter:field.perimeter,areas:field.areas,zones:field.zones}
 audit.osm={date:access.retrieved,queries:access.queries,other:access.other,gates:access.gates}
 audit.lots=audit.lots.map(row=>{
  const {LotName:name}=row
  return {...row,decision:name==='P'?'access or payment marker':row.OBJECTID>=97?'Cambridge campus outside scope':'section',
   place:name==='P'||row.OBJECTID>=97?null:id(name.startsWith('Innovation')?'lot-ia':name.toLowerCase().replace(' ','-'))}
 })
 for(const oid of [298,299]){
  const r=byOid.get(oid)
  r.status='excluded'
  r.reason='Pavement test site outside main, north, east and downtown Health Sciences campuses'
 }
 for(const [oid,target] of Object.entries(field.parts)){
  const r=byOid.get(+oid)
  r.kind='part'
  r.building=byOid.get(target).id
 }
 const shared=new Set([54,61,68,75,123,124])
 for(const [key,v] of Object.entries(field.shapes)){
  const r={id:id(key),name:v.name,kind:v.kind??'outdoor',city:v.site==='health-sciences'?'Kitchener':'Waterloo',
   code:null,site:v.site,anchor:v.anchor,status:'open',aliases:[],source:v.source+'/'+v.feature,
   block:v.block,municipal:v.municipal,outlineSource:v.source,features:v.feature,originalNames:v.originalNames}
  if(v.block===2146362000){
   const stj=byOid.get(198)
   r.parent=stj.id
   stj.members.push(r.id);stj.members.sort()
  }
  directory.push(r)
 }
 for(const r of directory){
  if(r.status==='excluded')continue
  const key=r.id.split('/').at(-1),v=field.crosswalk[r.oid]??field.shapes[key]
  const parent=byId.get(r.parent)
  if(v){
   if(r.oid)r.marker=r.anchor
   r.anchor=v.anchor
   if(v.block)r.block=v.block
   if(v.municipal)r.municipal=v.municipal
   r.positionConfidence=v.inferred?'inferred':'interpreted'
   r.outlineBasis=r.oid===318?'Estimated 17 m works envelope at UW marker. Actual limits unknown.':
    v.inferred?'Estimated part, site or paved limits. See field notes.':v.area||v.block?'Campus plan boundary':v.source??'City roof outline. Ground edge unconfirmed.'
  }
  // The city merged adjacent sites into the neighbour's named roof.
  // Keep the observation for review, never transfer the neighbour's storeys.
  if(r.oid===97||r.oid===121||r.block===2146362000){
   r.overlappingRoof=r.municipal
   r.municipal=null
  }
  const b=blocks.get(r.block)
  r.aliases??=[]
  if(r.block===133938874){
   r.status='construction'
   r.basis='Waterloo Eye Institute project. Construction reported 2026-11-09.'
  }
  if(r.code==='SH')r.aliases.push('Sweeny Hall')
  if(r.code==='FR')r.aliases.push('J.R. Finn')
  if(r.code==='RC')r.aliases.push('Ryan Hall','Siegfried Hall')
  assign(r,parent,b)
  if(r.block===133938874){
   r.affiliations=['science']
   r.affiliationBasis='Optometry affiliation. Project status from UW, 9 November 2026.'
  }
  if(v?.source==='osm'){
   r.outlineBasis='OpenStreetMap way '+v.feature+' v'+v.version+', edit '+v.edited+'. Ground fit unverified.'
   r.descriptiveName=r.kind==='building'||key.startsWith('court-')
  }
  if(['part','group'].includes(r.kind)){r.levelIds=[];continue}
  if(r.oid===100)r.parts=[{key:'cim',block:-43250595,name:'CIM'}]
  if(r.oid===178)r.aliases.push('Warrior Field')
  if(r.oid===294)r.aliases.push('Waterloo Tennis Club')
  if(r.kind==='outdoor')r.boundary??='Interpreted site limits. Gate and restriction survey incomplete.'
  floors(r,parent,b)
  if(!v){
   if(r.city==='Kitchener')r.footprints=[{source:'kitchener',feature:String(r.municipal.BUILDINGID),part:''}]
   else r.footprints=[{source:'areas',feature:String(campus.areas.findIndex(a=>a.name===r.name)),part:''}]
   continue
  }
  const part=shared.has(r.oid)?r.code.toLowerCase():''
  const src=v.source==='osm'?'osm':v.source==='lots'?'lots':v.source==='parking'?'parking':v.source==='greenspace'?'greenspace':
   !b&&r.municipal?'waterloo':r.oid===318?'works':'campus'
  const feature=src==='osm'?'way/'+v.feature:b?.id??(src==='waterloo'?r.municipal.OBJECTID:key)
  const row={id:String(feature)+(part?'-'+part:''),geometry:v.geometry,anchor:r.anchor,
   properties:{key,city:r.city,variant:r.kind,attributes:r,source:src,confidence:r.positionConfidence}}
  const n=places.findIndex(p=>p.properties.key===key)
  if(n<0)places.push(row)
  else places[n]=row
  r.footprints=[{source:src,feature:String(feature),part}]
  if(src==='lots')for(const lot of v.feature)r.footprints.push({source:'lots',feature:String(lot),part:''})
  if(v.area)r.footprints.push({source:'areas',feature:String(v.area),part:''})
  if(['areas','streets'].includes(v.source))for(const feature of v.feature)
   r.footprints.push({source:v.source,feature:String(feature),part:''})
  if(r.municipal&&src!=='waterloo')r.footprints.push({source:'waterloo',feature:String(r.municipal.OBJECTID),part})
  if(r.oid===100)r.footprints.push({source:'campus',feature:'-43250595',part:''})
 }
 for(const [way,w] of Object.entries(access.buildings))for(const key of w.parents){
  const r=directory.find(r=>r.id===id(key))
  const part=w.parents.length>1?r.code.toLowerCase():''
  if(!r.footprints?.some(f=>f.source==='osm'&&f.feature==='way/'+way))
   (r.footprints??=[]).push({source:'osm',feature:'way/'+way,part})
 }
 openings(data)
 return data
}
