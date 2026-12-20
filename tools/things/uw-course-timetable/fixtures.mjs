// QA-only room limits and authorization. PHR 1008 has no durable ID in this draft.
import {readTerm} from './audit.mjs'
import {fromRows,standard} from '../../../src/things/uw-course-timetable/source.ts'
export const mc='room-000176',other='room-000177',lab='room-000510',phr='fixture/PHR-1008',office='room-000474'
export const day='2026-10-06'
const hall=(id,parent,number,limit,type='lecture hall')=>({
  id,parent,number,limit,physical:null,floor:parent==='MC'?2:null,
  site:parent==='PHR'?'Kitchener':'Waterloo',type,doors:[],admission:'yes',rule:'test only',teaching:'fixture/'+id
})
export function section(key,start,total,extra={}){
  return {key,term:'1269',level:'under',subject:'TEST',catalogue:key,component:'LEC',section:'001',
    number:key,association:'1',related:[],site:'Waterloo',cap:100,total,source:'fixture T',sourceDate:'2026-12-19',
    heldWith:[],patterns:[{id:'a',days:[2],start,end:start+80,first:day,last:day,room:mc}],...extra}
}
export function fixture(){
  const venues=[hall(mc,'MC','2065',100),hall(other,'MC','2066',100),hall(phr,'PHR','1008',130,'classroom'),
    {...hall(lab,'PHR','2019',42,'lab'),equipment:['flex']},hall(office,'office','1019',4,'office')]
  return {registry:'T',revision:'T1',term:'1269',year:2026,venues,sections:[section('A',510,40,{component:'TUT'}),section('B',600,51)]}
}
export function patterns(term='1269'){
  const data=fixture()
  data.term=term
  data.sections=[[1,3,5],[2,4]].flatMap(days=>standard(days[0]).map(({start,end})=>
    section(days[0]+'-'+start,start,1,{term,patterns:[{start,end,id:'regular',days,room:mc}]})))
  return data
}
export function samples(){
  const {rows,pages}=readTerm('1269')
  const examples=rows.filter(r=>['6365','7195','7388'].includes(r[3]))
  const cs=examples.find(r=>r[3]==='6365')
  cs[13].push(['09/09-12/08',''])
  cs[16]++
  const data=fixture()
  data.sections=fromRows('1269',[...examples,structuredClone(cs)],pages)
  for(const s of data.sections){
    if(s.number==='7388')s.equipment='flex'
    for(const p of s.patterns)p.room=({'6365':mc,'7195':phr,'7388':lab})[s.number]
  }
  return data
}
export function failures(){
  const variants={
    overflow:x=>{x.venues.find(v=>v.id===lab).limit=40},
    site:x=>{x.venues.find(v=>v.id===lab).site='Waterloo'},
    missing:x=>{x.venues=x.venues.filter(v=>v.id!==lab)},
    time:x=>{x.sections.find(s=>s.number==='7195').patterns[0].start=-1},
    overlap:x=>{x.sections.push(section('lock',690,1))},
    equipment:x=>{x.venues.find(v=>v.id===lab).equipment=['computing']}
  }
  const base=samples()
  return Object.fromEntries(Object.entries(variants).map(([k,f])=>{
    const x=structuredClone(base);x.revision=k;f(x);return [k,x]
  }))
}
export const errors={overflow:/insufficient capacity/,site:/wrong site/,missing:/missing room/,
  time:/Out of range/,overlap:/exclusive overlap/,equipment:/missing lab equipment/}

// Registry bindings from the pinned draft. Authorization and all seat limits
// below are controlled inputs, never corrections to the university records.
export const gym='room-000936',upstairs='room-000940',small='room-000935',main='room-000934'
export const dated={source:'QA controlled layout',issued:'2026-12-20'}
export const december='2026-12-10'
export function examFixture(counts=[900],rooms=['GYM','MC'],date=december,starts=[540]){
  const term=date[5]==='1'?'1269':date[6]==='4'?'1271':'1265'
  const venues=[],layouts=[]
  for(const [key,id,limit,numbers,offset] of [['GYM',gym,857,['1105','1106'],934],['AA',upstairs,138,['3001','3003','3004'],937]]){
    if(!rooms.includes(key))continue
    const members=numbers.map((number,i)=>{
      const id='room-000'+(offset+i)
      venues.push({...hall(id,'PAC',number,null,'recreation'),code:'PAC',exam:{use:true,limit:null,physical:null}})
      return id
    })
    venues.push({...hall(id,'PAC',null,null,'recreation'),code:'PAC',exam:{registryName:key,use:true,limit,physical:limit,members}})
    layouts.push({room:id,pac:key,...dated})
  }
  for(const [code,id] of [['MC',mc],['PHR',phr],['other',other]]){
    if(!rooms.includes(code))continue
    venues.push({...fixture().venues.find(v=>v.id===id),exam:{limit:50,physical:50}})
    layouts.push({room:id,rows:Array(10).fill(10),...dated})
  }
  const sections=counts.map((n,i)=>section('F'+i,510,n,{term,patterns:[],cap:n}))
  const notices=sections.map((s,i)=>({id:'paper'+i,sections:[s.key],...dated,when:{date,start:starts[i%starts.length]}}))
  return {registry:'T',revision:'exams-1',term,year:2026,venues,sections,finals:{layouts,notices}}
}
