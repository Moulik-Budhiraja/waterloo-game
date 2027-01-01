import test from 'node:test'
import assert from 'node:assert/strict'
import {products} from '../src/things/crafting-system/catalogue.ts'
import {useName} from '../src/things/crafting-interface/names.ts'
import {recipes} from '../src/things/food-and-drink-items/catalogue.ts'
import {foodName} from '../src/things/food-and-drink-items/names.ts'
import {promptMessages} from '../src/things/interaction-arbitration/messages.ts'
import {formats} from '../src/things/localized-text-system/formats.ts'
import {literal,ref,resolve} from '../src/things/localized-text-system/index.ts'

function speak(t,lang){
  const before=Object.getOwnPropertyDescriptor(globalThis,'document')
  Object.defineProperty(globalThis,'document',{configurable:true,value:{documentElement:{lang}}})
  t.after(()=>{if(before)Object.defineProperty(globalThis,'document',before);else delete globalThis.document})
}
const say=(field,locale='fr-CA')=>resolve(field,locale).text.replaceAll('\u00a0',' ')
const prompt=(key,args)=>ref('interaction.prompt.'+key,args)

test('every food and drink has its own French name',t=>{
  const english=recipes.map(r=>foodName(r.key))
  assert.deepEqual(english,recipes.map(r=>({literal:r.name,lang:'en-CA'})))
  speak(t,'fr-CA')
  const missing=recipes.filter(r=>foodName(r.key).lang!=='fr-CA').map(r=>r.key)
  assert.deepEqual(missing,[])
  assert.equal(say(prompt('pick-up-food',{food:foodName('wedge-1')})),'Prendre · Sandwich aux œufs')
})

test('everything made at the electronics bench has a French verb for its use',t=>{
  speak(t,'fr-CA')
  const made=products.filter(p=>p.routes.some(r=>r.families.includes('electronics-bench')))
  assert.ok(made.length>20)
  const missing=[...new Set(made.map(p=>p.use))].filter(use=>useName(use).lang!=='fr-CA')
  assert.deepEqual(missing,[])
  assert.equal(say(prompt('use',{use:useName('fasten')})),'Attacher')
})

test('no prompt reads the same in both languages',()=>{
  // A name or the player's own word, and words both languages share.
  const same=promptMessages.filter(m=>JSON.stringify(m['en-CA'])===JSON.stringify(m['fr-CA'])).map(m=>m.id)
  assert.deepEqual(same,['interaction.prompt.use'])
})

test('a saved prompt or record from an older version still shows',()=>{
  const old=[
    [ref('city.dialog.original',{value:literal('Care complete')}),'Care complete'],
    [ref('interaction.action.original',{action:literal('Turn on')}),'Turn on'],
    [ref('shifts.response.value-biryani-please',{value:literal('Sam: “')}),undefined],
    [ref('custody.event.property-returned-amount',{amount:literal(' · $12')}),undefined]
  ]
  for(const [field,text] of old)for(const locale of ['en-CA','fr-CA']){
    const said=say(field,locale)
    assert.ok(said)
    if(text)assert.equal(said,text)
  }
})

test('a short day is written the way each language writes it',()=>{
  const t=Date.parse('2027-01-05T17:00:00Z'),first=Date.parse('2027-01-01T17:00:00Z')
  assert.deepEqual([formats('en-CA').format('day',t),formats('en-CA').format('day',first)],['Jan 5','Jan 1'])
  assert.deepEqual([formats('fr-CA').format('day',t),formats('fr-CA').format('day',first)],['5 janv.','1er janv.'])
})
