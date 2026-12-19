import {calendarBook,freeze,iso,key} from '../game-clock/calendar.ts'

// Demand and conditional bookings have no public inventory. An owner can supply
// a dated interval without creating a public programme or authorising admission.
const conditions:Record<string,string>={
  'event-first-snow':'weather','event-garage-sales':'household','event-wedding-in-the-park':'booking',
  'event-protest-march':'public notice','comp-cardboard-boat-race':'heat registration',
  'event-big-game-watch-parties':'venue booking','event-blood-donor-clinic':'Canadian Blood Services',
  'event-student-elections':'student union','event-cultural-festivals':'organising community',
  'playoffs':'team schedule','arena-shows':'arena','centre-in-the-square':'theatre','club-trivia':'venue'
}
const holidays:Record<string,string>={
  'Thanksgiving':'thanksgiving-dinners','Family Day':'family-day','Victoria Day':'victoria-day',
  'Good Friday':'easter','Christmas Day':'winter-holidays','Boxing Day':'boxing-day','Labour Day':'move-in'
}
export function signals(year:number){
  const days=calendarBook().calendar('uw',year+'-01-01',year+'-12-31')
  const rows:{owner:string,source:string,date:string|null,places:number}[]=[]
  const add=(owner:string,source:string,date:string|null)=>rows.push({owner,source,date,places:0})
  for(const [owner,source] of Object.entries(conditions))add(owner,source,null)
  for(const day of days){
    const tag=(name:string,offset=0)=>add('event-'+name,'game-clock/uw',iso(key(day.date)+offset))
    if(day.phase==='exams')tag('exam-season')
    if(day.reading)tag('reading-week')
    for(const h of day.holidays)if(Object.hasOwn(holidays,h)){
      tag(holidays[h])
      if(h==='Good Friday')tag('easter',2)
      if(h==='Labour Day')for(const offset of [-2,-1])tag('move-in',offset)
    }
    if(day.month===4&&day.day>=28)tag('move-out')
    if(day.month===2&&day.day===14)tag('valentines-day')
    if(day.month===10&&day.day===31)tag('halloween')
  }
  return freeze(rows)
}
