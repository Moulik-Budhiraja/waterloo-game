import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export function cohort(people,{shops,foods,blocks}){
  const ids=new Set(shops.map(s=>s.id))
  const extra=[133953481,143668911,157650799,158979428,255578645,731803684]
  const desks=blocks.filter(b=>b.name&&!ids.has(b.id)&&
    (extra.includes(b.id)||'office commercial industrial hotel clinic sports_hall museum public'.split(' ').includes(b.kind)))
  const byId=(a,b)=>a.id-b.id
  const row=source=>({id,p,name})=>[JSON.stringify([source,'Waterloo',id??p,id??p]),name]
  assert.deepEqual([people.length,shops.length,foods.length,desks.length],[2493,126,45,46])
  return [['player','You'],...people.map(p=>p.id).sort().map(id=>[id,'']),
    ...shops.sort(byId).map(row('shops')),...foods.sort((a,b)=>a.p[0]-b.p[0]||a.p[1]-b.p[1]).map(row('foods')),
    ...desks.sort(byId).map(row('blocks'))]
}
if(import.meta.main){
  const read=name=>JSON.parse(readFileSync('public/assets/'+name+'.json'))
  const rows=cohort(read('population').people,read('campus'))
  writeFileSync('src/things/phone-network-and-numbers/v1.ts','// Frozen survey. Generate new revisions separately.\nexport const rows:string[][]='+JSON.stringify(rows)+'\n',{flag:'wx'})
}
