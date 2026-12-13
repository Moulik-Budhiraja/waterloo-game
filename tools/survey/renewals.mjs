// Reconcile the as-built artwork and the older classroom list with the
// teaching centre's current active and flexible classroom inventory.
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import inventory from './inventory.json' with {type:'json'}

export const occupancyURL='https://uwaterloo.ca/centre-for-teaching-excellence/catalogs/tip-sheets/active-learning-and-flexible-classrooms'
export function capacities(html){
  const entries=[]
  for(const match of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)){
    const cells=[...match[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(a=>a[1].replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;/g,' ').trim().replace(/\s+/g,' '))
    const code=cells[0]?.match(/^([A-Z][A-Z\d]*)[ -]+(\d{2,4}[A-Z]?)$/),n=cells[2]?.match(/maximum\s*:\s*(\d+)/i)
    if(!n||!code)continue
    const layout=/active learning/i.test(cells[1])?'ALC':/flexible/i.test(cells[1])?'FLEX':undefined
    entries.push({ref:code[1],id:code[2],capacity:Number(n[1]),layout})
  }
  return entries
}
export function conflicts(entries,table=inventory){
  return entries.filter(({ref,id,capacity,layout})=>{
    const q=table[ref]?.[id]
    return !q||q[0]!==capacity||q[1]!==layout
  })
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const input=process.argv[2]
  const entries=capacities(input?readFileSync(input,'utf8'):await (await fetch(occupancyURL)).text())
  if(!entries.length)throw Error('No room capacities in teaching centre source')
  const issues=conflicts(entries)
  for(const q of issues)console.log(q.ref,q.id,'expected',q.capacity,q.layout,'model',inventory[q.ref]?.[q.id])
  console.log(entries.length,'current classroom records,',issues.length,'discrepancies')
  if(issues.length)process.exitCode=1
}
