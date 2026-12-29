import test from 'node:test'
import assert from 'node:assert/strict'
import {Learning,enrol,circulate,advance} from '../src/learning.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {messages} from '../src/things/localized-text-system/messages.ts'
import {renderCatalogue} from '../tools/things/localized-text-system/branches.mjs'

const morning=Date.UTC(2026,11,31,10,5)/60000
function timetable(learning){
  const workers=['p0161','p0269'].map(id=>({id,duty:'student'}))
  const city={state:{data:{learning},save(){}},workers,life:{},workDay:()=>Math.floor(morning/1440),clock:()=>605,
    show(title,lines,choices){city.page={title,lines,choices}}}
  new Learning(city,{}).page()
  return city
}
function read(field,locale='fr-CA'){
  const result=resolve(field,locale)
  assert.equal(result.fallback,undefined,field.key)
  assert.equal(result.locale,locale)
  return result.text
}

test('the phone timetable stays in French through enrolment and reports the full civil date',()=>{
  const city=timetable()
  assert.equal(read(city.page.title),'Dernier cours au choix')
  const [enrol]=city.page.choices
  assert.equal(enrol[0],'Enrol')
  assert.equal(read(enrol.field),'S’inscrire')
  enrol[1]()
  assert.equal(read(city.page.title),'Chemins et nombres')
  assert.equal(read(city.page.lines[1]),'2026-12-31 10:05')
  assert.match(read(city.page.lines[2]),/MC 2054 à MC 2065/)
  assert.match(read(city.page.lines[3]),/Disponible/)
  for(const choice of city.page.choices)read(choice.field)
})

test('Davis due dates and holds change language without reopening the timetable',()=>{
  const term=enrol(morning)
  circulate(term)
  const status=()=>timetable(term).page.lines.at(-1)
  assert.equal(read(status()),'Dans le sac · À rendre le 2027-01-01 à 10:05')
  advance(term,morning+1441)
  const overdue=status()
  assert.equal(read(overdue),'Dans le sac · En retard depuis le 2027-01-01 à 10:05 · Isabel attend')
  assert.equal(read(overdue,'en-CA'),'In bag · Overdue 2027-01-01 10:05 · Isabel waiting')
  circulate(term)
  assert.equal(read(status()),'Isabel · Retour prévu le 2027-01-02 à 10:06')
  circulate(term)
  assert.match(read(status()),/Réservation en attente/)
  advance(term,term.due)
  assert.equal(read(status()),'À retirer au plus tard le 2027-01-09 à 10:06')
})

test('the course, study call, quiz and assigned reading have no English fallback',()=>{
  const rows=messages.filter(m=>m.owner==='learning'||m.id.startsWith('field-guides.numbers.'))
  assert.deepEqual(renderCatalogue(rows).untranslated,[])
})
