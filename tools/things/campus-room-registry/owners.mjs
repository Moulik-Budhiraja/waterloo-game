import assert from 'node:assert/strict'
import directory from './directory-rooms.json' with {type:'json'}
import {references} from './survey.mjs'
import {day} from './observations.mjs'
import {compare} from '../placement-data/records.mjs'
import {traceMath} from './mc-six.mjs'
import {sheets} from './sheets.mjs'

const uw='https://uwaterloo.ca/'
export const ownerSources={
 ...references,
 cgr:[day,uw+'grebel/abide/accessibility-grebel','Residence Building washrooms by floor. Exclude the separate administration building.'],
 sj2:['2025-11-08',uw+'st-jeromes/events/fall-open-house','Vanstone Lecture Hall location. Historical use, no admission implied.'],
 ren:[day,uw+'renison/about-us/facilities-and-services/external-conferencing-and-hoteling','Meeting Room Capacity. Combined configurations cannot supply individual limits.'],
 ia:[day,uw+'innovation-arena/core-facility/policies','Velocity Reception booking rule for the named meeting rooms.'],
 resource:['2026-12-15','https://subjectguides.uwaterloo.ca/preceptors/pharmacyresourcecentre','Location, hours and WatCard condition. Lower level matched to the sole below-grade sheet.'],
 health:[day,uw+'health/faculty-staff/room-booking-procedures','Controlled space table, capacities and booking rules by building and room.'],
 labs:[day,uw+'math-faculty-computing-facility/services/mfcf-computer-labs','Room, platform and seat columns and explicit floor statements.'],
 math:[day,uw+'combinatorics-and-optimization/events/room-request','Room choices. A booking form is not a resource ID or admission.'],
 pac:[day,uw+'odyssey/instruct/exams/layout-conventions','GYM and AA table. These codes refer to groups, not alternate room numbers.'],
 athletics:[day,uw+'accessibility/getting-around/building-accessibility/physical-activities-complex-pac','First floor courts and third floor activity area.'],
 handbook:[day,uw+'pharmacy/undergraduate-studies/current-pharmd-students/student-handbook-about-school','Prayer and quiet areas. A use within the library does not name a separate room.'],
 mc6:['2023-05','https://cs.uwaterloo.ca/~bwbecker/MC_06FLR.pdf','Sheet 017 p1, sixth floor. Vector labels reviewed by bank.'],
 hh2:['2023-05',uw+'school-of-accounting-and-finance/sites/default/files/uploads/documents/hagey-hall-second-floor-plan.pdf','Sheet 024 p1, second floor. Leader text includes separate closets.']
}

// Room tokens transcribed from the three on-campus sections and Kitchener.
// Ignore product detail and the unnumbered Turnkey location. Combined
// Health heading does not determine ownership of the five unlabeled sites.
const equity={
 AL:'122',B1:'162',B2:'117',CPH:'1329 3976',C2:'1011',COM:'111 114',DWE:'1508 2568',ESC:'1518',
 E2:'1942',E3:'2313',E5:'1902 3902',E6:'2906',E7:'1912 2912 1914',EV1:'239 216',EV2:'1901 2903',
 EV3:'1934 4937',EIT:'1903',FED:'1901 1902',HH:'167B 1903 121 157',HS:'1903 1904 1911 1916 1918 1919',
 NH:'1904 1903 1913 2913',RCH:'303 125',LIB:'305 307 134 607 135',M3:'1902 3902',MC:'2033 3074 4107 2001 2040 3069',
 ML:'251',PAC:'1048 2907 2918 1906 1044A 3902',PHY:'142 350',PAS:'1048 2005 2067 1105 1225',QNC:'2942 1917',
 STC:'1904 1906 0904 2904',SCH:'112 106 107 113',SLC:'0806 1802 1815 1816 1902 1903 2801 2903 3903 3902 3804 3805 2904 3904',
 TC:'1904 2903',DC:'1934 1935 1920 2932 3932 1929 1932',CIF:'1901 1902 1908 1912',OPT:'1906 2903',
 RAC:'1902',TJB:'1909',EC1:'1903 1912',EC3:'1904',EC5:'1901',ECH:'1518',IHB:'1902',PHR:'1907',LHI:'1665'
}

const meeting='meeting',lab='lab',classroom='classroom'
const health=[
 ['BMH','1005',classroom,50],['BMH','1016',classroom,61,'60 + 1 wheelchair station'],
 ['BMH','1019','office',4,'KIN TA room'],['BMH','1020','office',4,'KIN TA room'],
 ['BMH','1021',meeting,12],['BMH','1023',meeting,6],['BMH','1037',meeting,1,'Private virtual meetings'],
 ['BMH','1048',meeting,12],['BMH','2116',meeting,20],['BMH','2216',meeting,10],
 ['BMH','2217',meeting,4],['BMH','2219',meeting,4],['BMH','2402',lab,24,'Dry lab'],
 ['BMH','2420',lab,10,'Wet lab'],['BMH','3119',meeting,24,'Norm Ashton Seminar Room'],
 ['BMH','3104','office',null,'Dean’s Office reception'],
 ['LHS','1621','lecture hall',95,'Sun Life Financial Auditorium, 93 + 2 wheelchair stations'],
 ['LHS','1633',meeting,null,'Policy lists 24, table lists 20. Unresolved normal capacity.'],
 ['LHS','1656','recreation',null,'Lounge'],['LHN','1701',meeting,10],['LHN','1703',meeting,24],
 ['LHN','2703',meeting,30],['LHN','3725',meeting,6],['EXP','1686',meeting,50,'Graduate Seminar Room'],
 ['EXP','1689','lecture hall',344],['EXP','2677',meeting,18,'Classes 18, meetings 23'],
 ['TJB','1061',meeting,10,'Standard 10, up to 18'],['TJB','2001',meeting,12,'Standard 12, up to 20']
]

export function surveyRooms(input=directory){
 const observations=[],exceptions=[]
 function record(source,code,label,props={}){
  const {raw=code+' '+label,feature=raw,...facts}=props
  const key=source+':'+feature
  observations.push({key,source,raw,code:code==='E7'?'PSE':code,label,...facts})
 }
 function exclude(source,raw,reason,unresolved=false){exceptions.push({source,raw,reason,unresolved})}
 const washroom=(source,code,label,more)=>record(source,code,label,{type:'washroom',...more})
 for(const [id,b,n,raw,use] of input.inclusive){
  if(b==='DMS'){exclude('inclusive',raw,'Stratford, outside the parent catalogue');continue}
  // The shower directory explicitly separates EXP and LHI from BMH.
  const code=b!=='BMH'?b:n==='1665'?'LHI':['3903','3904'].includes(n)?'EXP':'BMH'
  const restriction=b==='EC4'&&n.includes('users only')
  washroom('inclusive',code,n.replace(/^CIM - /,'').split(' ')[0],{feature:String(id),raw,use,
   ...restriction?{admission:'conditional',rule:'EC4 building users only'}:{}})
 }
 for(const [id,raw,use,scope] of input.showers){
  const [,code,label]=/^(?:BMH \((\w+)\)|\w+) (\w+)$/.exec(raw)
  const kind=use==='Shower Only'?'other':use?'washroom':null
  record('showers',code??raw.split(' ')[0],label,{raw,feature:String(id),use,scope,type:kind})
 }
 for(const [code,sheet,label] of input.engineering){
  if(code==='ARCH'){exclude('engineering',code+' '+label,'Cambridge, outside the parent catalogue');continue}
  washroom('engineering',code,label,{sheet,raw:code+' - Floor '+sheet+' - '+label})
 }
 for(const [code,tokens] of Object.entries(equity))
  for(const label of tokens.split(' '))washroom('equity',code,label,{raw:(code==='LHI'?'BMH/LHI expansion':code)+' '+label})
 exclude('equity','1519 1663A 1807 1624 1903','Shared BMH/LHI/Expansion heading. Parent unresolved.',true)
 for(const label of input.pharmacy)record('pharmacy','PHR',label,{use:'Directory location'})
 record('handbook','PHR','0013',{type:'study room',use:'Pharmacy Library, quiet prayer area'})
 record('resource','PHR','0013',{sheet:'0',admission:'conditional',rule:'Current School of Pharmacy affiliation and WatCard',name:'Pharmacy Resource Centre'})
 record('ia','IA','2020',{type:meeting,name:'Stork Family Conference Room',use:'Book through Velocity Reception'})
 record('ia','IA','2034',{type:meeting,name:'Barton Collaboration Room',use:'Book through Velocity Reception'})
 for(const [sheet,label] of [['2','2943'],['2','2942'],['3','3846'],['3','3409'],['4','4439']])
  washroom('cgr','CGR',label,{sheet})
 record('sj2','SJ2','1004',{type:'lecture hall',name:'Vanstone Lecture Hall',decision:'2025 open house destination. Reconfirm against a current sheet.'})
 for(const label of ['2106','2107','3106','3107'])record('ren','REN',label,{type:meeting,
  use:['2106','2107'].includes(label)?'Combined classroom configuration 20 to 30':'Combined meeting configuration 35 to 80',
  ...label==='2106'?{event:10,decision:'Upper event limit for the single room listing of 5 to 10.'}:{}})
 record('notice','LIB','702',{type:'worship',use:'Reflection space',sheet:'7'})
 for(const [raw,n,type,normal,use] of health){
  const code=['LHS','LHN'].includes(raw)?'LHI':raw
  record('health',code,n,{raw:raw+' '+n,type,normal,use:use??type,...raw!==code?{wing:raw}:{}})
 }
 exclude('health','BMH 1502, EXP 1821, 2691 and 2891','Foyers and adjacent space, no independent enclosure established',true)
 exclude('health','BMH 1654','Corridor serving the LHS auditorium')
 for(const [code,sheet,rows] of [['MC','3',[['3004',null],['3008',32],['3010',15],['3011',null]]],
  ['M3','2',[['2102',22],['2103',null],['2119',16]]]]){
  for(const [label,normal] of rows)record('labs',code,label,{sheet,type:lab,normal,
   use:label==='3004'?'Rotman 20 and Bloomberg 6, configuration overlap unknown':normal?'Thin Client':'Wireless collaboration',
   decision:'Published lab seats. Nexus requirement applies to computers only.'})
 }
 for(const [label,type,normal,use] of [
  ['5417',classroom,30],['5479',classroom,30],['5489',lab,10],['5501',meeting,66,'54 chairs and 12 bench seats, standing 99'],
  ['6011',lab,null,'12 chairs, maximum unstated'],['6029',classroom,30],['6483',classroom,15],['6487',classroom,5,'TA tutorial']
 ])record('math','MC',label,{type,normal,use:use??type})
 for(const [group,sheet,labels] of [['GYM','1',['1105','1106']],['AA','3',['3001','3003','3004']]]){
  for(const label of labels){
   record('pac','PAC',label,{type:'recreation',use:'exam',group})
   record('athletics','PAC',label,{sheet,raw:group+' floor '+sheet,feature:label,decision:'Level via Odyssey group, no seat total inferred.'})
  }
 }
 for(const sheet of sheets){
  for(const [section,labels] of Object.entries(sheet.banks))for(const label of labels.split(' ')){
   const {source,code,level}=sheet
   record(source,code,label,{sheet:level,section,feature:'p1 '+section+' '+label,
    ...sheet.washrooms?.includes(label)?{type:'washroom'}:{},
    ...sheet.suites?.[label]?{suite:sheet.suites[label]}:{}})
  }
  for(const [reason,tokens] of Object.entries(sheet.exceptions))for(const token of tokens.split(' '))
   exclude(sheet.source,token,reason,reason.startsWith('Unresolved'))
 }
 exclude('qnc','0101/1102/1103','Unresolved combined lecture theatre and coffee label on event map',true)
 assert.equal(new Set(observations.map(o=>o.key)).size,observations.length,'Duplicate witness')
 return {observations:observations.sort((a,b)=>compare(a.key,b.key)),exceptions:exceptions.sort((a,b)=>compare(a.source+a.raw,b.source+b.raw))}
}

// Only a matching parent, part and label may enrich the reviewed row.
// A nonplayable sheet still has an owner key, never a made-up game level.
export function joinOwners({byCode,add,rooms,evidence},input){
 const {observations,exceptions}=surveyRooms(input)
 const grouped=Object.groupBy(observations,o=>o.code+' '+o.label)
 const links=[],suites=[]
 const mc=traceMath()
 evidence['mc6:fit']={source:'mc6',controls:mc.controls,checks:mc.checks,errors:mc.errors,
  decision:'Wall centre estimates on page 1. Local coordinates in src/math-plan.ts, transform through mathWorld once.'}
 for(const witnesses of Object.values(grouped)){
  const {code,label}=witnesses[0],b=byCode(code)
  const wing=code==='DC'&&['1931','1932'].includes(label)?'cim':
   witnesses.find(o=>o.wing)?.wing??'main'
  const previous=rooms.get([b.id,wing,label].join('|'))
  const unique=k=>{
   const values=[...new Set(witnesses.map(w=>w[k]).filter(v=>v!=null))]
   assert(values.length<=1,'Resolve '+k+' '+code+' '+label)
   return values[0]
  }
  const key=unique('sheet')
  const sheet=key&&b.levels.find(l=>l.key===key)
  assert(!key||sheet,'Missing owner level '+code+' '+key)
  const levels=sheet?.playable!=null?[sheet.playable]:[]
  const row=previous??add(code,label,levels,witnesses[0].key,{wing})
  if(sheet){
   if(row.sheets.length)assert(row.sheets.includes(key),'Conflicting level '+code+' '+label)
   else {row.sheets=[key];row.levels=levels;row.floor=levels[0]??null}
  }
  for(const obs of witnesses){
   assert(!evidence[obs.key],'Duplicate source '+obs.key)
   evidence[obs.key]={...obs,normalized:label,wing,decision:obs.decision??
    'Exact parent and label. Apply only stated fields. Access and capacity cannot follow from a directory hit.'}
   if(!row.evidence.includes(obs.key))row.evidence.push(obs.key)
   if(obs.source==='mc6'){
    const trace=mc.paths.get(label)
    assert(trace,'Missing MC enclosure '+label)
    mc.paths.delete(label)
    evidence[obs.key].trace=trace
    row.evidence.push('mc6:fit')
    if(mc.transform){
     row.geometry='survey'
     row.polygons.push({level:6,rings:[[...trace,trace[0]].map(mc.transform)]})
    }else row.gaps.push('Registration failed')
   }
   if(obs.event!=null)row.capacity.event=obs.event
   if(obs.name)row.names.push(obs.name)
   if(obs.use&&!row.uses.includes(obs.use))row.uses.push(obs.use)
   if(obs.suite)suites.push([row,[b.id,wing,obs.suite].join('|')])
   if(obs.group)row.operator.push(obs.group)
   if(obs.admission){row.admission=obs.admission;row.rule=obs.rule}
   links.push({key:obs.key,row})
  }
  const type=unique('type'),normal=unique('normal')
  if(type){
   assert(!row.type||type===row.type,'Type disagreement '+label)
   row.type=type
  }
  if(normal!==undefined){
   assert(row.capacity.normal===null||row.capacity.normal===normal,'Capacity disagreement '+label)
   row.capacity.normal=normal
  }
 }
 assert.equal(mc.paths.size,0,'Extra MC enclosure')
 return {links,exceptions,suites}
}
