// Run under Node 24 at source root. No real voices are loaded by this audit.
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {audit} from '../../../things/subtitles-and-captions/inventory.mjs'
import {originals} from '../../../things/subtitles-and-captions/coverage.mjs'
import {messages} from '../../../../src/things/localized-text-system/messages.ts'
import {resolver} from '../../../../src/things/localized-text-system/index.ts'
import {session} from '../../../../src/things/subtitles-and-captions/session.ts'
import {seed} from '../../../../src/things/resident-model/index.ts'
import town from '../../../../public/assets/population.json' with {type:'json'}

const {people}=town
const counts=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,g])=>[k,g.length]))
const consumers=load().filter(i=>i.deps.includes('voice-pipeline')).map(i=>i.id)
const speech=messages.filter(m=>m.channel==='speech')
const {rows,cities}=audit(originals)
console.log({
  consumers,dependencies:consumers.length,stations:consumers.filter(id=>id.startsWith('radio-station-')).length,
  people:people.length,unique:new Set(people.map(p=>p.id)).size,
  ages:counts(people,p=>p.age<13?'0-12':p.age<18?'13-17':p.age<65?'18-64':'65+'),
  languages:counts(people.flatMap(p=>p.languages),k=>k),perPerson:counts(people,p=>p.languages.length),
  supplied:people.filter(p=>['gender','accent','voiceKey'].some(k=>k in p)).length,
  noraSeed:seed('p0003'),speech:speech.length,byOwner:counts(speech,m=>m.owner),
  missingFrench:speech.filter(m=>!m['fr-CA']).length,producers:counts(rows,r=>r.channel??'excluded'),
  entrances:[cities.Waterloo.entrances,cities.Kitchener.entrances]
})

// With a stationary radio, interrupt one occurrence and advance the same playing track.
// This exercises real session code with a synthetic clock and mixer event.
const book=resolver()
let seconds=0,locale='en-CA'
const state=session({resolve:r=>book.resolve(r,locale),read:()=>({locale}),describe:book.describe},
  undefined,()=>seconds*1000,()=>{})
state.start()
const cc=state.service
const key='fixture',owner='probe',textKey='subtitles-and-captions.speech.arrival'
const lease=cc.attach(owner,key,{role:'radio',programme:()=>seconds,segments:[
  {id:'a',onset:0,end:1,textKey,language:'cmn',original:originals[0][1]},
  {id:'b',onset:1,end:2,textKey,language:'ar',original:originals[1][1]}
]})
state.receive({owner,key,bus:'radio',sequence:1,time:0,active:true,phase:'start',gain:1,right:0,forward:0,elevation:0})
const current=()=>cc.read().active[0]
assert.equal(current().original.lang,'zh')
const first=lease.current(1),token=current().token
locale='fr-CA'
state.refresh()
assert.equal(current().token,token)
assert.equal(current().runs.at(-1).lang,locale)
seconds=.5
assert.equal(lease.interrupt(1,'missing occurrence'),false)
assert.equal(lease.interrupt(1,'skip',first),true)
state.tick()
assert.equal(current(),undefined)
seconds=1
state.tick()
assert.equal(current().original.lang,'ar')
assert.equal(lease.interrupt(1,'late',first),false)
seconds=.5
assert(lease.seek(1,1))
assert.equal(lease.seek(1,1),false)
assert.equal(lease.current(1).occurrence,3)
assert.equal(lease.interrupt(1,'stale',first),false)
lease.dispose()
seconds=1.5
state.tick()
assert.equal(current(),undefined)
assert.equal(cc.recent().length,3)
console.log('Fixture: cmn → zh, stable translation token, interrupt A, next B, seek A occurrence 3, no revival after disposal.')
state.stop()
