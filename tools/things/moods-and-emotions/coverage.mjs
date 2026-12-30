// node tools/things/moods-and-emotions/coverage.mjs
// Who in the current population has an exam or a long shift on 15 December 2026.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {bored,lastExam,shiftMinute} from '../../../src/things/moods-and-emotions/background.ts'

export function coverage(people=JSON.parse(readFileSync(new URL('../../../public/assets/population.json',import.meta.url))).people){
  const students=people.filter(p=>p.duty==='student'),last=Array(14).fill(0)
  for(const p of students)last[lastExam(p.id,14)]++
  // The period starts on 10 December and exams end at 18:00.
  const writing=students.filter(p=>10+lastExam(p.id,14)>=15).length
  const shifts=people.map(p=>[p.id,shiftMinute(p.shift,840)]).filter(([,m])=>m!==undefined)
  return [people.length+' people '+students.length+' students',
    'last exam by day from 10 December '+last.join(' ')+' still writing at 14:00 on 15 December '+writing,
    'on shift at 14:00 '+shifts.length+' bored at 0.15 or more '+shifts.filter(([id,m])=>bored(id,m)>=.15).length,
    'Nora last exam '+lastExam('p0003',14)]
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)console.log(coverage().join('\n'))
