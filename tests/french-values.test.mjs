import test from 'node:test'
import assert from 'node:assert/strict'
import {start,miss} from '../src/duty.ts'
import {ref,literal,resolve} from '../src/things/localized-text-system/index.ts'
import {carBodies,planned} from '../src/things/localized-text-system/messages.ts'
import {names} from '../src/things/vehicle-framework/parking.ts'
import {mount,nested} from '../src/things/localized-text-system/screen.ts'

const say=(field,locale)=>resolve(field,locale).text.replaceAll('\u00a0',' ')

test('a rider’s saved plan reads the same in English and is French in French',()=>{
  const {residents}=start()
  const line=(r,locale)=>say(ref('bus.status.plan',{name:literal(r.name),plan:planned(r.plan)}),locale)
  for(const r of residents)assert.equal(line(r,'en-CA'),r.name+' · '+r.plan)
  assert.deepEqual(residents.map(r=>line(r,'fr-CA')),[
    'Ren · Rendez-vous à South Campus Hall','Jo · Rencontre avec son partenaire de labo','Sam · Visite à l’University Club',
    'Imani · Atelier à 8 h 15','Bea · Rencontre entre amis'])
  const imani=residents[3]
  miss(imani,'full')
  assert.equal(line(imani,'en-CA'),'Imani · '+imani.plan)
  assert.equal(say(ref('bus.desk.relief',{amount:900,plan:planned(imani.plan)}),'fr-CA'),
    'Ligne 30 · Relève · 9,00 $ · Imani · Autobus de 8 h 32 · EV3 à 8 h 37 · atelier de rattrapage à 9 h')
  imani.plan='09:00 make-up workshop'
  assert.equal(line(imani,'en-CA'),'Imani · 09:00 make-up workshop')
  assert.equal(line(imani,'fr-CA'),'Imani · Atelier de rattrapage à 9 h')
  // A plan nobody wrote a line for is left out, not shown in the wrong language.
  assert.equal(line({name:'Imani',plan:'something else'},'fr-CA'),'Imani')
})

test('a parked car and a battery level read in the player’s language',()=>{
  assert.deepEqual([...carBodies],names)
  const car=(value,locale)=>say(ref('connections.line.car-access',{value,direction:literal('↗ 40 m'),amount:1200}),locale)
  assert.deepEqual(carBodies.map(b=>car(b,'en-CA')),['Sedan','SUV','Hatchback','Sports car'].map(n=>n+' · ↗ 40 m · $12 access'))
  assert.deepEqual(carBodies.map(b=>car(b,'fr-CA')),['Berline','VUS','Voiture à hayon','Voiture sport'].map(n=>n+' · ↗ 40 m · Accès à 12 $'))
  assert.equal(say(ref('phone.network.battery',{level:.2}),'en-CA'),'Battery · 20%')
  assert.equal(say(ref('phone.network.battery',{level:.2}),'fr-CA'),'Batterie · 20 %')
})

test('a priced counter keeps the French its own prompt already has',t=>{
  let locale='fr-CA'
  t.after(mount({read:()=>({locale,revision:1,text:1}),resolve:field=>resolve(field,locale)}))
  const priced=()=>say(ref('interaction.action.price',{action:nested(ref('arts.counter.get-a-snack')),amount:300}),locale)
  assert.equal(priced(),'Prendre une collation · 3 $')
  locale='en-CA'
  assert.equal(priced(),'Get a snack · $3')
})
