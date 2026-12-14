import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {Cloud} from './cloud.mjs'
import {draft} from './draft.mjs'
import {hageyRegister} from './hagey-roof.mjs'
import inventory from './inventory.json' with {type:'json'}
import {hhPlate} from '../../src/hagey-plan.ts'
import {structure} from './structure.mjs'
import {compileRooms} from './precinct.mjs'
import {hageySeats} from './hagey-seats.mjs'

export const hhSheets=[
  [1,'HH-01',6.791435,443.4633,386.2071,0],
  [2,'HH-02',6.784017,444.26255,381.77997,0],
  [3,'HH-03',6.773821,428.32657,401.64257,0]
]
export function hageySurvey(page,b,n){
  const clip=(x,z)=>x>=-53.54&&x<=54.87&&z>=-50.09&&z<=50.36
  const draft=structure(page,b,{clip,gaps:true,sectors:true,projectLeaf:true})
  const plan=compileRooms(draft,hhPlate(n),'HH',n)
  plan.topics=plan.topics.filter(({id})=>+id<1000)
  if(n<=2)plan.seating=hageySeats(page,b,n)
  return plan
}

// A room label can occur on two sections through the same theatre.
// Retain those observations without counting the room or its chairs twice.
export function reconcileHagey(levels,expected=inventory.HH){
  const chairs=Object.assign({},...levels.map(m=>m.seating))
  const ids=new Set([...Object.keys(expected),...Object.keys(chairs)])
  return [...ids].map(id=>{
    const sheets=levels.flatMap((m,i)=>m.text.some(t=>t.word===id)?[i+1]:[])
    const nominal=expected[id]?.[0]??null
    const rows=[]
    for(const [,,row] of chairs[id]||[])rows[row]=(rows[row]||0)+1
    const drawn=chairs[id]?.length??null
    return {id,nominal,sheets,rows,drawn,delta:drawn===null||nominal===null?null:drawn-nominal}
  })
}
export function surveyHagey(dir,cloud){
  const levels=hhSheets.map(([n,key,...b])=>hageySurvey(draft(join(dir,key+'.pdf')),b,n))
  const floors=levels.map((m,i)=>({level:i+1,wallSegments:m.rect.length+m.slants.length,
    swingCandidates:m.doors.length,suites:m.suites.length}))
  return {roof:hageyRegister(cloud),floors,rooms:reconcileHagey(levels),levels}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dir,output,tiles]=process.argv.slice(2)
  if(!dir||!output)throw Error('Usage: node tools/survey/hagey.mjs DRAWINGS REPORT.json [LASER_TILES]')
  const result=surveyHagey(dir,tiles?new Cloud(tiles):undefined)
  writeFileSync(output,JSON.stringify(result)+'\n')
  const {roof,floors,rooms}=result
  console.log('Roof fit',roof.rms,'m RMS, largest omitted wing residual',Math.max(...roof.omitted).toFixed(3),'m')
  console.table(floors)
  console.table(rooms.map(({id,nominal,sheets,rows,drawn,delta})=>({id,nominal,sheets:sheets.join(', '),rows:rows.length,drawn,delta})))
  console.log(rooms.filter(q=>q.sheets.length&&q.nominal!==null).length,'inventory rooms identified,',
    rooms.reduce((s,q)=>s+(q.drawn??0),0),'chair symbols')
}
