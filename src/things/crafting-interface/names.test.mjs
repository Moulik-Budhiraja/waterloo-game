import test from 'node:test'
import assert from 'node:assert/strict'
import {products,materials} from '../crafting-system/catalogue.ts'
import {outcome,terms as offer} from '../crafting-system/thing.ts'
import {resolve} from '../localized-text-system/index.ts'
import {leads,partName,stockNames,terms,titles,verbs} from './french.ts'
import {ownerName,productName,slotName,toolNames} from './names.ts'

const craft={result:id=>products.find(p=>p.id===id),practice:()=>({points:3,level:1,toNext:22})}
function speak(t,lang){
  const before=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{lang}}})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'document',before);else delete globalThis.document})
}
const plain=text=>text.replaceAll('\u00a0',' ')

test('every design, part, material, tool and operation has a French name',()=>{
  const missing=[],has=(table,id)=>{if(!table[id])missing.push(id)}
  // Written the same way in both languages.
  const same=new Set(['aluminium','radio','lithium','lidar','denim','tofu'])
  for(const m of materials)has(stockNames,m.id)
  for(const p of products){
    has(titles,p.id)
    for(const r of p.routes){
      has(verbs,r.verb)
      for(const id of [...r.families,...r.needs.map(n=>n.capability)])has(terms,id)
      for(const s of r.slots){
        has(leads,s.source)
        if(partName(s)===s.name)missing.push(p.id+' '+s.id)
        for(const [k,v] of Object.entries(s.require)){
          has(terms,k)
          if(k!=='form'&&typeof v==='string'&&!same.has(v))has(terms,v)
        }
      }
    }
  }
  assert.deepEqual([...new Set(missing)],[])
})

test('the two kart builds and the four wheels keep different French names',()=>{
  const kart=craft.result('go-kart')
  const names=kart.routes.map(r=>r.slots.map(partName))
  assert.equal(names[0][0],'Châssis de kart en acier')
  assert.equal(names[1][0],'Châssis de kart en aluminium')
  assert.deepEqual(names[0].slice(1,5),['Roue avant gauche','Roue avant droite','Roue arrière gauche','Roue arrière droite'])
})

test('a French player reads French names in the bench prompt and its results',t=>{
  const route=JSON.stringify(['bike-tail-light','solder']),evidence={actor:'player',product:'bike-tail-light',route,
    discipline:'electronics',grade:'standard',quality:45,operation:'Solder',waste:160}
  const preview={product:'bike-tail-light',route,name:'bike tail light',verb:'Solder',seconds:2.4,grade:'standard',failure:10,stolen:[]}
  const said=(field,locale)=>plain(resolve(field,locale).text)
  assert.equal(said(offer(craft,preview),'en-CA'),'Solder a bike tail light (2.4 s, standard, 10% risk)')
  assert.match(said(outcome(craft,{...evidence,outcome:'failed'}),'en-CA'),/^Solder failed\. Lost the LED strip, 160 g\. /)
  speak(t,'fr-CA')
  assert.equal(said(offer(craft,preview),'fr-CA'),'Braser : Feu arrière de vélo (2,4 s, finition standard, risque de 10 %)')
  assert.match(said(outcome(craft,{...evidence,outcome:'made'}),'fr-CA'),/^Fabrication : Feu arrière de vélo, finition standard, /)
  assert.match(said(outcome(craft,{...evidence,outcome:'failed'}),'fr-CA'),/^Échec : Braser\. Perte : Ruban à DEL, 160 g\. /)
  assert.deepEqual(productName(craft,'bike-tail-light'),{literal:'Feu arrière de vélo',lang:'fr-CA'})
  assert.equal(slotName(craft,route,'battery-pack').literal,'Bloc-piles')
  assert.equal(toolNames(['laser-cutting','sewing']).literal,'découpe laser + couture')
})

test('an owner is a person, never an internal id',t=>{
  const people={get:id=>id==='p0001'?{name:'Ada Park'}:undefined}
  assert.equal(ownerName('player',people).literal,'Yours')
  assert.equal(ownerName('p0001',people).literal,'Ada Park')
  assert.equal(ownerName('team/store',people).literal,'Third-party stock')
  speak(t,'fr-CA')
  assert.equal(ownerName('player',people).literal,'À vous')
  assert.equal(ownerName('p0001',people).literal,'Ada Park')
  assert.equal(ownerName('team/store',people).literal,'Stock de tiers')
})
