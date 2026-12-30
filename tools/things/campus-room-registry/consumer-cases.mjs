// Shared between the immutable disk reader and the live feature host.
// No rendered floor, current access state, occupant or reservation required.
export async function consumers(api,ids){
 const found=hit=>{
  if(hit.status!=='found')throw Error('Expected a room, got '+hit.status)
  return hit.record
 }
 const test=(ok,message)=>{if(!ok)throw Error(message)}
 const result={},doors=[],all=[],study=[],printed=[],maps=[]
 const space=(h,label)=>found(h.find(label))
 const select=(h,type,people,configuration='normal')=>h.select({type:new Set(type),people,configuration})
 const out=rows=>rows.map(r=>r.id)
 for(const b of api.coverage().buildings){
  const h=await api.open(b.id)
  try{
   const rows=h.select()
   test(rows.length===b.count,'Row count '+b.id)
   all.push(...out(rows))
   study.push(...out(h.select({channel:new Set(['study'])})))
   for(const r of rows){
    test(found(h.get(r.id)).id===r.id,'Saved assignment '+r.id)
    for(const d of r.doors){
     const adjacent=h.byDoor(d.id)
     test(adjacent.some(a=>a.id===r.id)===d.verified,'Door disagreement '+d.id)
     if(!d.verified)continue
     doors.push([d.id,r.id,d.level,d.side,d.corridor])
     printed.push([d.id,r.label,d.side])
    }
   }
   if(b.id===ids.DC){
    const hall=space(h,'1350'),event=space(h,'1568')
    test(event.capacity.event===45&&!event.booking.study,'Davis event rights')
    const fits=[1,252,253].map(people=>select(h,['lecture hall'],people).includes(hall))
    test(fits.join()==='true,true,false','DC group boundary')
    result.undergraduate=[found(h.get(hall.id)).label,hall.floor,fits]
    result.ambience=[found(h.at(1,-3.501784542,-332.446846123)).id,hall.type]
    result.plates=[printed,out(h.floor(1))]
    result.davisEvent=[event.id,event.capacity.event]
    maps.push(h.floor(1).filter(r=>r.polygons.length).map(r=>[r.id,r.polygons.length,r.levels]))
   }
   if(b.id===ids.LIB){
    const event=space(h,'323')
    test(event.capacity.event===35&&!event.booking.study,'Porter event rights')
    result.porterEvent=[event.id,event.capacity.event]
   }
   if(b.id===ids.MC){
    result.faculty=out(select(h,['lab'],15))
    const office=space(h,'6461')
    const ring=office.polygons[0].rings[0]
    const [x,z]=ring[0].map((a,i)=>(a+ring[2][i])/2)
    test(found(h.at(6,x,z)).id===office.id,'MC survey join')
    maps.push([office.id,ring])
   }
   if(b.id===ids.PAC){
    const groups=h.select({category:new Set(['venue'])})
    test(groups.length===2&&groups.flatMap(g=>g.members).length===5,'PAC groups')
    result.exam=groups.map(g=>[g.label,g.members,out(select(h,['recreation'],1,'exam'))])
   }
   if(b.id===ids.EC4){
    const room=space(h,'2907')
    test(room.admission==='conditional'&&!h.select({admission:new Set(['yes'])}).includes(room),'EC4 admission')
    result.operations=out(h.select({type:new Set(['washroom']),admission:new Set(['conditional'])}))
   }
   if(b.id===ids.ERC){
    test(h.sheet('2').some(r=>r.label==='2901'&&r.floor===null),'Nonplayable sheet')
    maps.push(out(h.sheet('2')))
   }
  }finally{h.release()}
 }
 result.maps=maps
 result.doors=doors
 result.rooms=all
 result.booking=study
 const seven=[]
 for(const [code,labels] of [['DC',['F']],['LIB',['3a','3b','3c','3d','3e','3f']]]){
  for(const label of labels){
   const room=found(await api.locate(code,label))
   test(study.includes(room.id),'No calendar link '+label)
   seven.push(room.id)
  }
 }
 test(new Set(seven).size===7,'Study collision')
 result.notice=seven
 const finder=[]
 for(const [code,label] of [['PHR','0013'],['IHB','1902'],['IA','2034'],['CGR','3409'],['REN','2106'],['SJ2','1004'],['EC5','1902A'],['TJB','1061'],['STP','105'],['E7','1914'],['DC','1350']]){
  const r=found(await api.locate(code,label))
  finder.push([r.id,r.label,r.doors.filter(d=>d.verified).map(d=>d.id)])
 }
 result.finder=finder
 result.teaching=out(await api.search([ids.DC,ids.MC,ids.M3,ids.DC],{
  type:new Set(['lecture hall','classroom','lab']),level:new Set([1,2,3]),people:15}))
 return result
}

export function offline(reader,ids){
 return {...reader,async locate(code,label){
  const h=reader.open(ids[code])
  try{return h.find(label)}finally{h.release()}
 },async search(buildings,filter){
  const rows=[]
  for(const id of new Set(buildings)){
   const h=reader.open(id)
   try{rows.push(...h.select(filter))}finally{h.release()}
  }
  return rows.sort((a,b)=>a.id<b.id?-1:1)
 }}
}

export function squares(indexDetail,template,day){
 const parent=template.parent
 const rows=[1,2].map(level=>{
  const id='square-'+level
  return {...structuredClone(template),id,level,floor:level,levels:[level],sheets:[String(level)],
   geometry:'verified',doors:[],admission:level===1?'no':'yes',rule:level===1?'Staff only':'Open to visitors',
   polygons:[{level,rings:[[[0,0],[4,0],[4,4],[0,4],[0,0]]]}]}
 })
 const ix=indexDetail({parent,rows},parent,2,day)
 return [ix.at(1,2,2).record.id,ix.at(2,2,2).record.id,ix.at(1,0,2).candidates,ix.at(2,5,2).status,
  ix.select({admission:new Set(['yes']),level:new Set([1])}).length]
}
