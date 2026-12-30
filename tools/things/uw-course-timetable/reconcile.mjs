// An independent census over the compact extract. Do not call the importer's
// disposition, time parser, recurrence expansion or room index to build the oracle.
import assert from 'node:assert/strict'
import {terms} from '../../../src/things/uw-course-timetable/source.ts'

function readCell(cell,year){
  const [range,bounds]=cell.split(' ')
  const [,start,end,letters]=/^(\d+:\d+)-(\d+:\d+)([A-Za-z]+)$/.exec(range)
  const [a,b]=[start,end].map(s=>s.split(':').map(Number))
  const military=[a[0],b[0]].some(h=>h===0||h>12)
  const minutes=([h,m])=>h*60+m
  let first=minutes(a),last=minutes(b)
  if(!military){
    first%=720;last%=720
    if(first<510)first+=720
    while(last<=first)last+=720
    assert(last<=1310)
  }
  const days=[...letters.replaceAll('Th','R')].map(x=>'UMTWRFS'.indexOf(x)).sort()
  const [lo,hi]=bounds?.split('-').map(s=>year+'-'+s.replace('/','-'))??[]
  return {start:first,end:last,days,first:lo,last:hi}
}

export function compare(clock,term,rows,sections,groups){
  const {year,season}=terms[term]
  const calendar=clock.calendar('uw',year+'-01-01',year+'-12-31')
    .filter(d=>d.term===season&&d.phase==='classes'&&!d.closed&&d.teachingWeekday!==null)
  const id=r=>[r[0],r[1],r[2],r[3],r[4]].join('/')
  const byId=new Map(sections.map(s=>[[s.level,s.subject,s.catalogue,s.number,s.component+' '+s.section].join('/'),s]))
  const entries=new Set(),counts={headers:rows.length,timed:0,nonempty:0,closed:0,dateOnly:0,ranges:0,
    expanded:0,sites:{},activity:{},levels:{}}
  const occurrences=new Map()
  for(const g of groups)for(const {s,id} of g.members){
    const k=s.key+'#'+id
    if(!occurrences.has(k))occurrences.set(k,[])
    occurrences.get(k).push(...g.slots.map(d=>[d.date,d.start,d.end]))
  }
  const add=(obj,k)=>obj[k]=(obj[k]??0)+1
  for(const r of rows){
    const name=id(r)
    assert(!entries.has(name),'Repeated source row '+name)
    entries.add(name)
    const [level,subject,,,kind,location]=r
    const site=['UW U','BLND U'].includes(location)?'main':
      ['G','J','R','UTD'].includes(location.split(' ').at(-1))?'affiliated':
      subject==='PHARM'&&location.endsWith(' KITCHENER')?'Pharmacy':null
    const component=kind.split(' ')[0]
    const s=byId.get(name)
    const eligible=!r[15]&&!!site&&['LAB','LEC','TUT'].includes(component)&&r[13].some(([c])=>c.includes(':'))
    assert.equal(!!s,eligible,name)
    if(!s)continue
    byId.delete(name)
    assert.equal(s.site,site==='Pharmacy'?'Kitchener':'Waterloo')
    assert.deepEqual([s.cap,s.total,s.heldWith],[r[9],r[10],r[14]])
    counts.timed++;add(counts.sites,site);add(counts.activity,component);add(counts.levels,level)
    if(r[17]==='section'){counts.closed++;counts.nonempty++}
    const seen=new Set()
    let i=0
    for(const [j,[cell,label]] of r[13].entries()){
      if(!cell)continue
      counts.nonempty++
      if(!cell.includes(':')){counts.dateOnly++;continue}
      counts.ranges++
      const p=s.patterns[i++],expected=readCell(cell,year)
      const {start,end,days,first,last}=p
      assert.deepEqual({start,end,days,first,last},expected,name)
      assert.equal(p.id,String(j))
      assert.equal(p.roomLabel??'',label)
      const list=calendar.filter(d=>days.includes(d.teachingWeekday)&&(!first||d.date>=first&&d.date<=last))
        .map(d=>[d.date,start,end])
      const key=s.key+'#'+p.id,signature=JSON.stringify([list,label])
      const expectedDates=seen.has(signature)?[]:list
      assert.deepEqual((occurrences.get(key)??[]).sort(),expectedDates,key)
      occurrences.delete(key)
      counts.expanded+=expectedDates.length
      seen.add(signature)
    }
    assert.equal(i,s.patterns.length)
  }
  assert.equal(byId.size+occurrences.size,0)
  assert.equal(counts.nonempty-counts.closed-counts.dateOnly,counts.ranges)
  if(term==='1269'){
    assert.deepEqual([counts.timed,counts.nonempty,counts.closed,counts.ranges],[3149,5146,12,5134])
    assert.deepEqual(counts.sites,{main:2936,affiliated:187,Pharmacy:26})
    assert.deepEqual(counts.activity,{LEC:1757,TUT:750,LAB:642})
    assert.deepEqual(counts.levels,{under:2894,grad:255})
  }
  return counts
}
