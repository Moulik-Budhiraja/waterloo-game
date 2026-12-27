// Run from source with Node 24. Test the calendar, compact pitch survey and owner contracts.
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'
import {survey} from '../../../../src/things/fog-and-mist/survey.ts'
import {inRing} from '../../../../src/geo.ts'
import {resolve} from '../../../../src/things/perception/senses.ts'
import {offers} from '../../../../src/things/events-calendar/attendance.ts'
import {account,cash} from '../../../../src/things/economy/ledger.ts'
import {prices} from '../../../../src/things/economy/prices.ts'

const rows=edition(2026)
const group=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).sort(([x],[y])=>x.localeCompare(y)).map(([k,v])=>[k,v.length]))
const tickets=rows.filter(r=>r.admission==='ticket')
const users=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
  .flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f,'utf8')))
  .filter(r=>r.deps.includes('tickets-and-venue-entry')).map(r=>r.id).sort()
const field=tickets.filter(r=>r.fixtureId==='warriors-9407')
assert.equal(field.length,1)
assert.equal(field[0].open,Date.parse('2026-09-19T15:30:00Z'))
assert.equal(field[0].close,Date.parse('2026-09-19T20:00:00Z'))
assert.equal(new Set(tickets.map(r=>r.id)).size,tickets.length)
const profiles=group(tickets,r=>{
  if(r.series==='centre-in-the-square')return 'centre'
  if(r.series==='kitchener-rangers-fans')return 'rangers'
  if(r.series==='event-oktoberfest-festhallen')return 'club'
  if(r.series==='event-kitchener-blues-festival')return 'fundraiser'
  if(r.series==='event-convocation'||r.series==='event-perimeter-public-lecture')return 'invitation'
  if(r.site==='warrior-field'&&(r.series==='warriors-football'||r.series==='event-homecoming'))return 'football'
  if(/^warriors-.*(basketball|volleyball|ice-hockey)$/.test(r.series))return 'indoor'
  if((r.site==='university-stadium'&&r.series==='event-homecoming')||/^laurier-(football|[mw]hock.*|.*basketball)$/.test(r.series))return 'laurier-priced'
  if(/^laurier-(baseball|mens-soccer|wsoc|.*rugby|womens-lacrosse|swimming)$/.test(r.series))return 'laurier-open'
  return 'other-sport'
})
assert.equal(Object.values(profiles).reduce((n,v)=>n+v,0),tickets.length)
const report={
  profiles,venues:new Set(tickets.map(r=>r.site)).size,fixtures:tickets.filter(r=>r.fixtureId).length,
  rows:rows.length,admission:group(rows,r=>r.admission),tickets:tickets.length,
  cities:group(tickets,r=>r.city),sites:group(tickets,r=>r.site),series:group(tickets,r=>r.series),
  status:group(tickets,r=>r.status),capacity:group(tickets,r=>String(r.capacity)),
  price:group(tickets,r=>JSON.stringify(r.priceCADCents)),parcel:group(tickets,r=>r.parcel?'inferred':'absent'),
  homecoming:field[0].id,consumers:users
}
console.log(JSON.stringify(report,null,2))

// Exercise existing public data and pure game functions. No simulated issuer.
const pitch=survey.find(r=>r.id==='Warrior Field'&&r.kind==='pitch')
const poses=[[-625,-479],[-621,-479],[-625,-482],[-598.348,-542.084]]
const onPitch=poses.map(([x,z])=>inRing(x,z,pitch.rings[0]))
assert.deepEqual(onPitch,[true,true,true,false])
const actor={id:'guest',household:'home',age:31,assignments:[],conditions:[],values:{},personality:{interest:1}}
const residents={
  snapshot:()=>({people:[actor],households:[{id:'home',home:'active',unit:'origin'}]}),
  get:()=>actor,current:()=>({}),members:()=>[],household:()=>({home:'active'})
}
const decisions=[false,true].map(ticket=>offers(residents,field[0],12345,{guest:{ticket,draw:0}},new Set(),{}))
assert.equal(decisions[0].guests[0].reason,'admission')
assert.deepEqual(decisions.map(d=>d.groups.length),[0,1])
const eye={world:'waterloo',x:0,y:0,z:0,yaw:0}
const cue={world:eye.world,revision:1,points:[{role:'outside',detail:'print',normal:{x:0,y:0,z:1},x:0,y:1.58,z:-1}]}
const visible=[[],['clear'],['wall']].map(k=>!!resolve(eye,cue,{light:()=>1,hits:()=>k.map(kind=>({kind,id:'layer'}))}).visible)
assert.deepEqual(visible,[true,true,false])
const seller='fixture',key={seller,city:'Waterloo',unit:'place',variant:'adult',channel:'desk'}
const market=prices(()=>{},[])
const off=market.registerPrices(seller,['stand','service'].map((product,i)=>({...key,product,
  cents:i?100:1300,minimum:1,revision:1,start:field[0].open,end:field[0].close,tax:'final',
  url:'https://athletics.uwaterloo.ca/sports/2010/7/7/Ticket_Information.aspx?path=cheer',observed:'2026-12-27'})))
const basket={merchant:seller,place:'field',lines:['stand','service'].map(product=>({...key,product,quantity:1}))}
const quote=instant=>market.quote(basket,{method:'cash',source:cash,till:account(seller,'till','gate'),presented:2000},instant)
const q=quote(Date.parse('2026-09-19T16:00:00Z'))
assert.equal(q.total,1400)
assert.equal(q.change,600)
const atClose=quote(field[0].close).status
assert.equal(atClose,'missing')
off()
console.log({onPitch,groups:decisions.map(d=>d.groups.length),visible,total:q.total,change:q.change,atClose})
