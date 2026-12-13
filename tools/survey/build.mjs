import {compareDrawings,seatAudit} from './stc.mjs'
import {scienceSurvey} from './science.mjs'
import {precinctSurvey} from './precinct.mjs'
import {academicSurvey} from './academic.mjs'
import {engineeringSurvey} from './engineering.mjs'
import {healthSurvey} from './health.mjs'
import {draft} from './draft.mjs'
import {sheets} from './placements.mjs'
import {massing,swings} from './fitments.mjs'
import {join} from 'node:path'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'

const [, ,folder,...only]=process.argv
if(!folder)throw Error('Supply the folder of floor references')
const target=process.env.ASSEMBLY_OUTPUT||'public/assets/assembly.json'
const data=only.length&&existsSync(target)?JSON.parse(readFileSync(target)):{} 
for(const [ref,levels] of Object.entries(sheets)){
  if(only.length&&!only.includes(ref))continue
  let count=0,leaves=0,lower
  for(const [n,key,...params] of levels){
    const d=draft(join(folder,key+'.pdf'))
    const {rect,doors,slants,rows,topics,glazing,fan,suites,seating}=scienceSurvey(d,params,ref,n)??precinctSurvey(d,params,ref,n)??healthSurvey(d,params,ref,n)??engineeringSurvey(d,params,ref,n)??academicSurvey(d,params,ref,n)??{...massing(d,params),doors:swings(d,params)}
    const encode=p=>p.map(v=>Math.round(v*100))
    const f=[...rect.flatMap(encode)]
    data[ref+'-'+n]=[f,doors.flatMap(([x,z,a,w,s,v])=>[...encode([x,z,w]),(a?2:1)*s,v])]
    if(slants)data[ref+'-'+n].push(slants.flatMap(encode),rows)
    if(topics)data[ref+'-'+n][4]=topics
    if(suites?.length)data[ref+'-'+n][7]=suites
    if(seating&&n===1)lower=seating
    else if(seating){
      if(n===2)console.log('STC chair registration',compareDrawings(lower,seating['1012']))
      data[ref+'-'+n][8]=seating
    }
    if(fan)data[ref+'-'+n][6]=fan
    if(glazing?.length)data[ref+'-'+n][5]=glazing.flatMap(encode)
    count+=rect.length+(slants?.length||0);leaves+=doors.length
  }
  if(ref==='STC')seatAudit(data)
  console.log(ref,levels.length,'levels',count,'wall components',leaves,'leaves')
}
writeFileSync(target,JSON.stringify(data))
