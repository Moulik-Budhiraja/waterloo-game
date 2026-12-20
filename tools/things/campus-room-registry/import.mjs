import assert from 'node:assert/strict'
import {dais,davisWorld,davisLocal,dcYaw,hallX,hallZ,davisPit} from '../../../src/davis-plan.ts'
import {readFileSync} from 'node:fs'
import {loadHeader} from '../../../src/things/campus-building-registry/directory.ts'
import {readFamily} from '../placement-data/cli.mjs'
import {json,hash,compare} from '../placement-data/records.mjs'
import {day,polygons,teaching,sources} from './observations.mjs'
import {ownerSources,joinOwners} from './owners.mjs'
import {normalize} from '../../../src/things/campus-room-registry/model.ts'

export async function parents(){
 const header=await loadHeader(new AbortController().signal,async url=>new Response(readFileSync('public'+url)))
 const places=readFamily('campus-building-registry','places')
 assert.equal(header.places,places.revision,'Stale place family')
 const all=places.rows().map(r=>({...r.attributes,geometry:r.geometry})).sort((a,b)=>compare(a.id,b.id))
 return {release:header.release,places:places.revision,buildings:all.filter(r=>r.kind==='building'),
  outdoors:all.filter(r=>r.kind==='outdoor').map(r=>r.id)}
}

// At the rear aisle the map puts the booth glass at u=46.33–46.35
// (1350), about half a metre into the built hall. Use the registered
// DC cut and the actual projection booth returns, mirrored for 1351.
// This adjusts only the point-query boundary. Retain raw marks and vertices.
function hallBoundary(label){
 const side=label.startsWith('1350')?1:-1
 const point=(x,z)=>davisWorld(hallX(x,side),hallZ+z)
 if(label.endsWith('A'))return [[42.726,-4.246],[43.774,-4.246],[43.774,-2.911],[dais.rear,-2.911],
  [dais.rear,2.911],[43.774,2.911],[43.774,4.246],[42.726,4.246]].map(p=>point(...p))
 return davisPit(side).map(([u,v],i)=>davisWorld(i===0||i===3?hallX(dais.rear,side):u,v))
}
// Read the vestibule opening from the existing registered hall. The
// corresponding OSM point must fall between the jambs and in the vestibule.
// It is an observation, not the centre of the built threshold. The drawing
// reads left to right along decreasing local v (library to Fishbowl).
function rearThresholds(row,observations){
 const s=row.label==='1350'?1:-1
 const seen=new Set()
 for(const d of row.doors){
  const [u,v]=davisLocal(d.east,d.south)
  const x=hallX(u,s),z=v-hallZ
  if(x<43.774||x>dais.rear||Math.abs(Math.abs(z)-dais.entry)>.89)continue
  const side=Math.sign(z)
  assert(!seen.has(side),'Ambiguous vestibule')
  seen.add(side)
  observations.push({...d})
  const [east,south]=davisWorld(hallX(dais.rear,s),hallZ+side*dais.entry)
  const corridor=s>0?'1842':'1841'
  // The plate side faces the corridor. Yaw zero points along +south.
  Object.assign(d,{east,south,side:'corridor',corridor:corridor+(side>0?'E':'F'),
   facing:dcYaw-s*Math.PI/2,height:0,verified:true})
 }
 assert.equal(seen.size,2,'Review Davis thresholds')
}
const empty=()=>({normal:null,exam:null,event:null,workstations:null})
const form=(label,source)=>({label,from:null,until:null,source})
const ascii=(a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b))
const aliases={HLTH:'EXP',STP:'UTD'}
const doubleHeight={'AL 105':1,'AL 113':1,'AL 116':1,'AL 124':1,'B1 271':2,'EIT 1015':1,
 'HLTH 1689':1,'OPT 1129':1,'RCH 101':1,'STC 1012':1,'STP 105':1}
const hagey={'1101':[1,2],'1102':[1],'1104':[1],'1106':[1],'1108':[1],'2107':[2]}
const priorLimits={'B2 350':[70,'STC'],'PAS 1229':[75,'FTSC'],'PAS 1241':[55,'STC'],'PHY 235':[92,'STC']}
const exams={'DC 1350':252,'DC 1351':250,'RCH 101':352}
const eventRooms=[['LIB','323',3,35,'Learning Lab','classroom'],['LIB','338',3,18,'Reading Room','study room'],
 ['DC','1568',1,45,'Meeting Room 1568','meeting']]

// These are the labels read on sheet 037, first floor, alongside the OSM
// enclosures. A leader in an open aisle does not establish a separate room.
const dcSheet={
 concourse:'1301 1301A 1301B 1301C 1302 1303 1304 1305 1317 1818 1934 1935 1936 1937 1307 1308 1309 1310 1311 1312 1313 1314 1315 1316',
 halls:'1350 1350A 1350C 1350D 1351 1351A 1351C 1351D',
 east:'1330 1332 1334 1336',
 cim:'1709 1705 1703B 1703 1703A 1933 1930 1702 1704 1708',
 library:'1924 1568 1566 1561 1559 1557 1555 1553 1551 1549 1547 1545 1543 1541 1560 1558 1554 1546A 1540 1922 1507 1923 1821 1826'
}
const dcLabels=new Map(Object.entries(dcSheet).flatMap(([part,s])=>s.split(' ').map(n=>[n,part])))
const features={
 '1818':'lift','1821':'corridor','1826':'corridor','1330':'open indoor area, enclosure not established',
 '1350C':'hall side landing','1350D':'hall side landing','1351C':'hall side landing','1351D':'hall side landing',
 '1301C':'leader at centre of Fishbowl, independent enclosure unresolved'
}
const dcUses={'1301':'meeting','1302':'meeting','1304':'lecture hall','1350A':'mechanical','1351A':'mechanical',
 '1934':'washroom','1935':'washroom','1566':'service'}
function allocate(records,allocations){
 const sorted=records.toSorted((a,b)=>ascii(a.parent,b.parent)||ascii(a.sheets[0]??'',b.sheets[0]??'')||
  ascii(a.label,b.label)||ascii(a.evidence[0],b.evidence[0]))
 const seen=new Set(),byKey=new Map(allocations.map(([id,key])=>[key,id]))
 assert.equal(byKey.size,allocations.length,'Duplicate allocation key')
 for(const row of sorted){
  // The assignment key is a first-import observation, never a runtime address.
  // A confirmed renumbering must retain that binding and add a dated form.
  const key=[row.parent,row.wing,row.sheets[0]??'?',row.label].join('|')
  const original=[row.parent,row.wing,'?',row.label].join('|')
  let id=byKey.get(key)??byKey.get(original)
  if(!id){
   id='room-'+String(allocations.length+1).padStart(6,'0')
   allocations.push([id,key])
  }
  assert(!seen.has(id),'Reused ID '+id)
  row.id=id
  seen.add(id)
 }
 for(const [id] of allocations)assert(seen.has(id),'Missing identity '+id)
 return sorted.sort((a,b)=>compare(a.id,b.id))
}

export function reconcile(parent,input){
 parent={...parent,buildings:parent.buildings.toSorted((a,b)=>compare(a.id,b.id)),outdoors:parent.outdoors.toSorted()}
 const {buildings}=parent
 const byCode=code=>{
  const hits=buildings.filter(b=>b.code===(aliases[code]??code))
  assert.equal(hits.length,1,'Ambiguous building '+code)
  return hits[0]
 }
 assert.equal(byCode('REV').block,43250590)
 assert.equal(byCode('STP').block,43250608)
 assert.equal(byCode('HLTH').block,382726586)
 assert.equal(byCode('RCH').entryLevel,3)
 const assembly=JSON.parse(readFileSync('public/assets/assembly.json'))
 const rooms=new Map(),inventory=[],indoor=[],evidence={}
 function add(code,label,levels,source,{wing='main',number=label,primary=levels[0]??null}={}){
  const b=byCode(code),key=[b.id,wing,label].join('|')
  const prior=rooms.get(key)
  if(prior){
   assert.equal(prior.floor,primary,'Floor conflict '+label)
   assert.deepEqual(prior.levels,levels)
   assert.equal(prior.number,number)
   prior.evidence.push(source)
   return prior
  }
  const sheets=levels.map(n=>{
   const matched=b.levels.filter(l=>l.playable===n)
   assert.equal(matched.length,1,'Missing or ambiguous sheet '+code+' '+n)
   return matched[0].key
  })
  if(primary!==null)assert(levels.includes(primary))
  const row={parent:b.id,wing,number,label,names:[],operator:[],aliases:[],history:[form(label,source)],
   retired:false,successors:[],floor:primary,levels,sheets,suite:null,type:null,uses:[],
   capacity:empty(),physical:empty(),admission:'unknown',rule:null,booking:{},evidence:[source],
   gaps:[],geometry:'unknown',polygons:[],doors:[]}
  rooms.set(key,row)
  return row
 }
 function note(r,k,detail){r.evidence.push(k);evidence[k]=detail}
 for(const obs of teaching(input.chairs)){
  const {ref,id,levels,expected,actual,type,terraces}=obs
  const name=ref+' '+id,key='inventory:'+name
  const surveyed=ref==='HH'?hagey[id]??[]:levels
  const primary=levels.length>1?doubleHeight[name]:surveyed[0]??null
  if(levels.length>1)assert(primary!==undefined,'Review primary level '+name)
  const row=add(ref,id,surveyed,key,{primary})
  evidence[key]={source:'inventory',ref,id,expected,type,normalized:normalize(id),decision:'Frozen teaching limit retained separately from seats.'}
  row.capacity.normal=expected
  row.type=type==='MM'?'lab':type==='THA'||type==='FTA'||terraces>=3||name==='HH 1101'?'lecture hall':'classroom'
  row.uses.push('teaching',type)
  row.physical.normal=actual||null
  const [old,format]=priorLimits[name]??[expected,type]
  note(row,'historical:'+name,{source:'historical',ref:ref==='HLTH'?'AHS':ref,id,old,format,
   decision:old===expected?'Same normal limit as inventory.':'Superseded layout. Preserve current inventory configuration.'})
  if(name==='B2 350')note(row,'b2:350',{source:'b2',from:70,to:48})
  if(name==='PAS 1241')note(row,'pas:1241',{source:'pas',use:'flexible'})
  if(old!==expected&&name!=='B2 350')row.gaps.push('Updated inventory agreed with game only. Confirm owner limit, 2018 listed '+old)
  if(name==='CPH 1346'){
   row.capacity.workstations=120
   row.admission='conditional'
   row.rule='Scheduled labs, tutorials or exams. No regular student access.'
   row.uses.push('tutorial','exam')
   note(row,'cph:1346',{source:'cph',workstations:120,decision:'Workstations distinct from 160 seats.'})
  }
  note(row,'chairs:'+name,{source:'chairs',...obs,decision:'Mapped game zones and distinct positions. Teaching type inferred from room format and stepped seating.',
   assembly:levels.flatMap(n=>{const k=ref+'-'+n;return assembly[k]?[{key:k,digest:hash(json(assembly[k]))}]:[]})})
  if(ref==='HH'&&surveyed.length)note(row,'hh:'+id,{source:'hh',levels:surveyed,unverifiedSymbols:id==='1101'?204:null})
  if(name in exams)note(row,'exam:'+name,{source:'exam',places:exams[name],decision:'Historic cross-check, no current exam limit inferred.'})
  if(name==='MC 4020')note(row,'course:'+name,{source:'course',use:'lecture'})
  if(!actual)row.gaps.push('No game seat match')
  inventory.push({name,key,row,expected,physical:actual||null,match:!actual?'unmatched':actual===expected?'equal':'different'})
 }

 const studies=new Map()
 for(const c of input.calendar.toSorted((a,b)=>compare(a.seat,b.seat))){
  const key=c.code+':'+c.seat
  const r=add(c.code,c.label,[c.code==='DC'?1:3],key,{number:null})
  evidence[key]={...c,source:c.code,decision:'Operator label and study maximum only. No numbered plan association.'}
  r.type='study room'
  r.operator.push(c.label)
  r.names.push(c.title)
  r.capacity.normal=c.max
  r.admission='conditional'
  r.rule='Study reservation for this resource'
  r.booking.study=c.seat
  if(c.code==='LIB'||c.label==='F'){
   const alias=c.code==='LIB'?c.label.slice(1).toLowerCase():'Study Room F'
   note(r,'notice:'+alias,{source:'notice',alias,decision:'Same library, floor and operator label. Keep calendar punctuation.'})
   r.aliases.push(form(alias,'notice:'+alias))
  }
  studies.set(c.code+' '+c.label,r)
 }

 const {matched,other}=polygons(input.rooms,input.raw)
 const numbered=new Set()
 for(const {id,t,feature,wing,r,doors,mapped} of matched){
  const key='osm:way/'+id,part=dcLabels.get(t.ref)
  const disposition={key,feature,ref:t.ref??null,wing,entries:doors,mapped}
  evidence[key]={source:'osm',id,tags:t,feature,part:part??null,decision:'Registered map polygon. OSM counts, privileges and door marks do not override owner evidence.'}
  if(t.ref){
   assert(part&&(wing==='cim')===(part==='cim'),'Review DC sheet '+t.ref)
   assert(!numbered.has(t.ref))
   numbered.add(t.ref)
  }
  const letter=/^(?:Quiet )?Study Room ([A-FMN])$/.exec(t.name??'')?.[1]
  const study=letter&&studies.get('DC '+letter)
  if((!t.ref&&!study)||features[t.ref]){
   const reason=features[t.ref]??t.room??t.name??'No printed label. Review enclosure against current sheet.'
   indoor.push({...disposition,reason,kind:features[t.ref]||['stairs','elevator','corridor'].includes(t.room)?'feature':'unresolved'})
   continue
  }
  const row=study||add('DC',t.ref,[1],key,{wing})
  if(study)row.evidence.push(key)
  if(t.ref){
   note(row,'dc:'+t.ref,{source:'dc',label:t.ref,part,decision:'2016 printed form confirmed by OSM level 0 and position. Geometry remains survey quality.'})
   row.type??=dcUses[t.ref]??null
  }
  if(t.name)row.names.push(t.name)
  if(t.room)row.uses.push(t.room)
  if(t.access==='private'){row.admission='no';row.rule='OSM private restriction, owner confirmation pending'}
  if(t.capacity&&Number(t.capacity)!==row.capacity.normal)row.gaps.push('OSM capacity '+t.capacity+' unconfirmed or conflicting')
  row.geometry='survey'
  let ring=r.p
  if(/^135[01]A?$/.test(t.ref)){
   ring=hallBoundary(t.ref)
   evidence[key].raw=r.p
   note(row,'booth:'+t.ref,{source:'booth',label:t.ref,decision:'Use measured projection wall and pit cut for game membership. Raw OSM booth extends into rear aisle.'})
  }
  row.polygons.push({level:1,rings:[[...ring,ring[0]]]})
  row.doors=r.entries.map(([east,south],i)=>({id:'osm:node/'+doors[i],level:1,east,south,
   height:null,facing:null,side:null,corridor:null,accessible:null,verified:false}))
  if(['1350','1351'].includes(t.ref)){
   const raw=[]
   rearThresholds(row,raw)
   note(row,'threshold:'+t.ref,{source:'booth',raw,plan:'dc:'+t.ref,way:key,
    decision:'Game threshold centres at dais.rear and ±dais.entry, paired by side with the two plan vestibules and observed hinges. No step-free or access claim.'})
  }
  indoor.push({...disposition,kind:'room',row})
 }
 assert.equal(numbered.size,dcLabels.size)
 for(const label of ['1501','1502','1506','1507']){
  const key='qnc:'+label,r=add('QNC',label,[1],key)
  evidence[key]={source:'qnc',label,decision:'First floor relative placement only. No schematic geometry used.'}
  if(label==='1501'){
   r.type='classroom'
   r.physical.normal=48
   note(r,'layout:1501',{source:'layout',rows:4,places:12,decision:'Counted game layout only.'})
  }else r.uses.push('breakout')
 }
 for(const [code,label,floor,limit,name,type] of eventRooms){
  const key='policy:'+code+' '+label,r=add(code,label,[floor],key)
  evidence[key]={source:'policy',label,name,limit,decision:'Event configuration only. No calendar resource in event request policy.'}
  r.type=type
  if(!r.names.includes(name))r.names.push(name)
  r.capacity.event=limit
  r.uses.push('events')
  r.gaps.push('No event resource key')
 }
 const {links,exceptions,suites}=joinOwners({byCode,add,rooms,evidence},input.directory)
 const venues=[]
 for(const [label,name,level] of [['GYM','PAC Gym',1],['AA','Activity Area',3]]){
  const key='pac:group '+label
  const venue=add('PAC',label,[level],key,{number:null})
  venue.names.push(name)
  venue.operator.push(label)
  venue.type='recreation'
  venue.uses.push('exam')
  venue.aliases.push(form(name,key))
  const members=[...rooms.values()].filter(r=>r.parent===venue.parent&&r.number&&r.operator.includes(label))
  evidence[key]={source:'pac',label,name,members:members.map(r=>r.number).sort(),decision:'Named exam group only. No extra room, capacity or booking.'}
  venues.push({venue,members})
 }
 for(const r of rooms.values()){
  if(!r.type)r.gaps.push('Use unknown')
  if(!r.sheets.length)r.gaps.push('Floor unknown')
  if(r.capacity.normal===null)r.gaps.push('Normal capacity unknown')
  if(r.admission==='unknown')r.gaps.push('Public entry unknown')
  if(!r.doors.some(d=>d.verified))r.gaps.push('No verified entrance')
  if(!r.number&&r.booking.study)r.gaps.push('No numbered plan association')
 }
 const allocations=structuredClone(input.allocations)
 const rows=allocate([...rooms.values()],allocations)
 for(const {venue,members} of venues)venue.members=members.map(r=>r.id).sort()
 for(const [row,key] of suites){
  const suite=rooms.get(key)
  assert(suite,'Missing suite '+key)
  row.suite=suite.id
 }
 const link=({row,...o})=>({...o,roomId:row?.id??null})
 return {parent,day,sources:{...sources,...ownerSources},evidence,allocations,rows,owners:links.map(link),exceptions,inventory:inventory.map(link),indoor:indoor.map(link),other}
}
