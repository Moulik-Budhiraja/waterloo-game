// Detached inspection for the loopback harness. Draft rows never become an
// installed term or enter a player save. Compare only to the pinned registry.
import type {GameClock} from '../game-clock/index.ts'
import type {Input,Timetable} from './index.ts'
import {calendar} from './calendar.ts'
import {catalogue,expand,resolveLabels} from './allocate.ts'
import {examTimes} from './exams.ts'
import {papers} from './papers.ts'

export function inspectTerm(clock:GameClock,live:Timetable,input:Input,complete:boolean){
  const {term,year,venues,registry,revision,finals}=input
  if(!finals||![registry,revision].every(k=>/^[a-f0-9]{64}$/.test(k)))throw Error('Unpinned term')
  const book=calendar(clock,term,year,input.changes)
  const sections=resolveLabels(catalogue(term,input.sections),venues)
  const groups=expand(sections,book)
  const boundaries=new Set<number>()
  let occurrences=0
  for(const g of groups)for(const slot of g.slots){
    occurrences++
    boundaries.add(book.instant(slot.date,slot.start))
    boundaries.add(book.instant(slot.date,slot.end))
  }
  const exams=papers(sections,finals)
  const slots=examTimes(book).slots
  for(const slot of slots){
    boundaries.add(slot.instant)
    boundaries.add(slot.until)
  }
  const ids=new Set(venues.map(v=>v.id))
  if(ids.size!==venues.length)throw Error('Duplicate room')
  let unavailable=0
  // There can be no truthful independent list if the release was refused.
  // Check every boundary still returns unknown, including from both sides.
  if(!live.status().ready){
    for(const id of ids)for(const t of boundaries)for(let ms=t-1;ms<=t+1;ms++){
      if(live.roomAt(id,ms).status!=='unknown')throw Error('Draft leaked into a room '+id)
      unavailable++
    }
  }
  return {registry,revision,term,year,complete,rooms:ids.size,occurrences,boundaries:boundaries.size,
    teaching:venues.filter(v=>v.teaching).length,papers:exams.length,writers:exams.reduce((n,p)=>n+p.count,0),
    unavailable,live:live.status().ready}
}
