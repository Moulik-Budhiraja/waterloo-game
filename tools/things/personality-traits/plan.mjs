// node tools/things/personality-traits/plan.mjs [DATE] [WORLD_SEED]
// Counts the people each activity selects, without and with traits. The draws
// repeat design/specs/daily-routine-planner.md, so this runs without the planner.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {random} from '../../../src/geo.ts'
import {createResidents,seed} from '../../../src/things/resident-model/index.ts'
import {offsets,personalities} from '../../../src/things/personality-traits/index.ts'

export const cutoffs={household:695,shopping:263,social:340,sport:199,active:258,passive:592}
const draw=(...key)=>random(seed(JSON.stringify(key)))()
/** Minutes after midnight, 07:00 plus a stable offset from −30 to 30. */
export const habit=(id,world=1)=>420+Math.floor(61*draw(world,id,'habit','sleep',0,'wake'))-30
export function count(town,service,date='2026-09-17',world=1){
  const people=town.people.filter(p=>p.age>=15),result={}
  for(const [activity,base] of Object.entries(cutoffs)){
    const row=result[activity]={without:0,with:0,least:Infinity,most:-Infinity,mean:0}
    for(const {id} of people){
      const bucket=Math.floor(1000*draw(world,id,date,activity,0,'eligibility')),cutoff=service.cutoff(id,activity,base)
      row.without+=bucket<base
      row.with+=bucket<cutoff
      row.least=Math.min(row.least,cutoff);row.most=Math.max(row.most,cutoff)
      row.mean+=service.modifiers(id)[activity]/people.length
    }
  }
  return {people:people.length,offsets,activities:result}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const town=JSON.parse(readFileSync(new URL('../../../public/assets/population.json',import.meta.url)))
  const [date,world]=process.argv.slice(2),{people,activities}=count(town,personalities(createResidents(1023,town)).service,date,world?+world:1)
  console.log(people,'people aged 15 or older')
  console.table(activities)
}
