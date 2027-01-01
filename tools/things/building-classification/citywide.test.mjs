import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {prepare,link,relate,inverse,Index,shared,displacement} from './crosswalk.mjs'
import {reconcile} from './ledger.mjs'
import {area,loops,wall,material,civic} from './evidence.mjs'
import {city,describe,shared as repeated} from './city.mjs'
import {comparables,similar,suits} from './comparables.mjs'
import {choose,classify,bands} from './classify.mjs'
import {compose,derive,freeze,open,packed} from './citywide.mjs'
import {layerSource} from './gather.mjs'
import {run,readFamily} from '../placement-data/cli.mjs'

// Integer centimetres, as every frozen outline is stored.
const box=(x,y,w=1000,h=1000)=>[[[[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]]]]
const item=(key,parts,extra={})=>({key,id:key.slice(key.indexOf('/')+1),parts,...prepare(parts),...extra})

test('shared ground is measured on the filled outline',()=>{
  const ring=[[...box(0,0,2000,2000)[0],[[500,500],[500,1500],[1500,1500],[1500,500],[500,500]]]]
  const court=item('a/court',ring)
  assert.equal(court.area,3e6)
  assert.equal(shared(court,item('a/inside',box(600,600,500,500))),0)
  assert.equal(shared(court,item('a/edge',box(0,0,500,500))),250000)
  assert.equal(shared(item('a/1',box(0,0)),item('a/2',box(200,0))),800000)
  // Neighbours that only touch share nothing.
  assert.equal(shared(item('a/1',box(0,0)),item('a/2',box(1000,0))),0)
})
test('80% each way is one building, anything less needs a reason',()=>{
  const relation=(a,...targets)=>{
    const index=new Index()
    for(const t of targets)index.add(t)
    const links=link([a],index)
    return relate(links.get(a),inverse(links))
  }
  const home=item('k/1',box(0,0))
  assert.equal(relation(item('o/a',box(200,0)),home),'same')
  assert.equal(relation(item('o/a',box(201,0)),home),'offset')
  assert.equal(relation(item('o/a',box(0,0,300,1000)),home),'offset')
  assert.equal(relation(item('o/a',box(700,0)),home),'conflict')
  assert.equal(relation(item('o/a',box(990,0)),home),'separate')
  assert.equal(relation(item('o/a',box(0,0,2000,1000)),home,item('k/2',box(1000,0))),'coarse')
})
function sources(){
  const row=(key,parts,extra)=>item(key,parts,{status:'ACTIVE',edited:'2020-01-01',tags:{building:'yes'},...extra})
  return {
    campus:[{...item('campus/hall',box(-9000,0)),id:'hall',legacy:5}],
    kitchener:[row('kitchener/1',box(0,0)),row('kitchener/2',box(1000,0)),row('kitchener/3',box(10,0)),
      row('kitchener/4',box(40000,0),{status:'APPROVED SITE PLAN'}),row('kitchener/5',box(0,0),{status:'PERMIT ISSUED'})],
    waterloo:[row('waterloo/1',box(60000,0)),row('waterloo/2',box(50,0))],
    osm:[row('osm/way/1',box(0,0,2000,1000)),row('osm/way/5',box(-9000,0)),row('osm/way/7',box(80000,0)),row('osm/way/8',box(90000,0)),
      row('osm/way/9',box(95000,0),{tags:{building:'construction'}}),row('osm/way/10',box(60000,0,400,1000),{tags:{'building:part':'yes'}}),
      row('osm/way/11',box(99000,0),{tags:{'building:part':'yes'}})],
    // A flight after the last edit finds open ground at way 8.
    lidar:key=>key==='osm/way/8'?[{date:'2025-11-14',row:[key,90,0]}]:key==='osm/way/7'?[{date:'2025-11-14',row:[key,90,100]}]:[]
  }
}
test('every source outline gets one disposition, whatever the order',()=>{
  const {active,ledger}=reconcile(sources()),how=Object.fromEntries([...ledger].map(([k,v])=>[k,[v.how,...v.to]]))
  assert.deepEqual(how,{
    'kitchener/1':['active','kitchener-1'],'kitchener/2':['active','kitchener-2'],'kitchener/3':['same','kitchener-1'],
    'kitchener/4':['pending'],'kitchener/5':['superseded','kitchener-1'],
    'waterloo/1':['active','waterloo-outline-1'],'waterloo/2':['same','kitchener-1'],
    'osm/way/1':['parts','kitchener-1','kitchener-2'],'osm/way/5':['same','hall'],'osm/way/7':['active','osm-way-7'],
    'osm/way/8':['pending'],'osm/way/9':['pending'],'osm/way/10':['division','waterloo-outline-1'],'osm/way/11':['excluded']})
  assert.deepEqual(active.map(r=>r.id).sort(),['hall','kitchener-1','kitchener-2','osm-way-7','waterloo-outline-1'])
  const other=sources()
  other.osm.reverse();other.waterloo.reverse()
  const again=reconcile(other)
  assert.deepEqual(Object.fromEntries([...again.ledger].map(([k,v])=>[k,[v.how,...v.to]])),how)
  // Losing one input must show, never pass as an empty list.
  const twice=sources()
  twice.osm.push({...twice.osm[0]})
  assert.throws(()=>reconcile(twice),/two dispositions/)
})
test('the imagery offset comes from neighbours, never from the outline itself',()=>{
  const index=new Index(),items=[]
  for(let i=0;i<8;i++){
    index.add(item('k/'+i,box(i*2000,0)))
    items.push(item('o/'+i,box(i*2000+(i===3?400:150),0)))
  }
  const wide=new Index(),odd=items.map((r,i)=>item(r.key,box(i*2000+150,0,1001,1000)))
  for(let i=0;i<8;i++)wide.add(item('k/'+i,box(i*2000,0)))
  for(const move of displacement(link(odd,wide)).values())assert(move.every(Number.isInteger),'half a centimetre')
  const moves=displacement(link(items,index))
  assert(items.every(r=>String(moves.get(r))==='-150,0'))
})
test('evidence readings',()=>{
  const ring=[[0,0],[10,0],[10,10],[0,10],[0,0]],hole=[[4,4],[6,4],[6,6],[4,6],[4,4]]
  const land=area([ring,hole],'school')
  assert.deepEqual([[1,1],[5,5],[11,1]].map(land.has),[true,false,false])
  assert.deepEqual(loops([ring.slice(0,3),[[0,0],[0,10],[10,10]]]).map(r=>r.length),[5])
  assert.equal(loops([ring.slice(0,3)]),null)
  assert.equal(loops([]),null)
  assert.equal(wall(box(0,0),box(1000,200)),800)
  assert.equal(wall(box(0,0),box(1000,1000)),0)
  assert.equal(wall(box(0,0),box(1031,0)),0)
  assert.deepEqual(civic({CIVIC_ADDR:'12 KING ST N 304',STREET_NM:'KING ST N'}),['12 KING ST N','304'])
  assert.deepEqual(civic({CIVIC_ADDR:'12A KING ST N',STREET_NM:'KING ST N'}),['12A KING ST N',''])
  assert.deepEqual(['Buff brick house','Frame house covered with stucco','Log house covered with vinyl siding','Two storey frame house','Fieldstone farmhouse','Queen Anne'].map(material),
    ['brick','stucco',null,'wood','stone',null])
})
const register={status:'ACTIVE',category:'RESIDENTIAL',sub:'SINGLE/SEMI/DUPLEX',occupancy:null,storeys:null,units:null,year:null,yearNote:null,name:null,address:null,property:null}
const evidence=({register:k,...e}={})=>({id:'x',source:k?'kitchener':'waterloo',feature:'1',parts:box(0,0),anchor:[500,500],city:k?'Kitchener':'Waterloo',hood:null,land:'residential',
  register:k?{...register,...k}:null,tags:[],links:[],flights:[],civic:[],permits:[],heritage:null,place:null,run:null,...e})
const flight=(date,covered,pixels=90)=>[date,pixels,covered,300,300,300,300,300,300,40,0,80,5,20]
test('a shed year tells when the shed was first mapped',()=>{
  const shed={sub:'SHED',year:2024,yearNote:null}
  let {r}=describe(evidence({register:shed}))
  assert.equal(r.year,undefined)
  assert.deepEqual(r.interval,[0,2024])
  ;({r}=describe(evidence({register:shed,flights:[flight('2018-05-08',100,12)]})))
  assert.deepEqual([r.interval,r.bounds],[[0,2018],{present:'2018-05-08'}])
  ;({r}=describe(evidence({register:shed,flights:[flight('2018-05-08',0,12)]})))
  assert.deepEqual(r.interval,[2018,2024])
  ;({r}=describe(evidence({register:{...shed,yearNote:'CONFIRMED'}})))
  assert.equal(r.year,2024)
})
test('only a confirmed or uncontradicted year dates a house',()=>{
  const house=(year,yearNote,flights=[])=>describe(evidence({register:{occupancy:'RESIDENTIAL SINGLE',year,yearNote},flights})).r
  assert.deepEqual([house(2019,'CONFIRMED')].map(r=>[r.year,r.proof.era.confidence])[0],[2019,'observed'])
  assert.deepEqual([house(2019,null)].map(r=>[r.year,r.proof.era.confidence])[0],[2019,'interpreted'])
  const estimated=house(1975,'ESTIMATED SAP')
  assert.deepEqual([estimated.year,estimated.estimate.year],[undefined,1975])
  // The roof stands a year before the register says it was built.
  const early=house(2019,null,[flight('2018-05-08',100)])
  assert.deepEqual([early.year,early.estimate.year,early.interval],[undefined,2019,[0,2018]])
  for(const year of [1,218,2033]){
    const r=house(year,'CONFIRMED')
    assert.deepEqual([r.year,r.estimate,r.typo],[undefined,undefined,year])
  }
})
test('addresses divide an outline, and one property total is not a count per building',()=>{
  const two=describe(evidence({civic:[['10 ELM ST','',0],['12 ELM ST','',0]]}))
  assert.deepEqual([two.r.type,two.r.pair],['semi',true])
  assert.deepEqual(two.attributes.parts.map(p=>p.units),[1,1])
  const three=describe(evidence({civic:['10','12','14'].map(n=>[n+' ELM ST','',0])}))
  assert.deepEqual([three.r.type,three.r.bays,three.attributes.parts.length],['row',3,3])
  const block={sub:'APARTMENT',units:120,property:'P',storeys:2},rows=['a','b'].map(id=>({...evidence({register:block}),id}))
  const {r,attributes}=describe(rows[0],repeated(rows))
  assert.deepEqual([r.unitCount,attributes.propertyUnits],[undefined,120])
  assert.equal(describe(rows[0],repeated([rows[0]])).r.unitCount,120)
})
test('a flight from before the building says nothing about it',()=>{
  const tower={sub:'APARTMENT',year:2022,yearNote:'CONFIRMED',storeys:39},low=flight('2018-05-08',100)
  const old=describe(evidence({register:tower,flights:[low]}))
  assert.deepEqual([old.r.year,old.r.eave,old.r.roof,old.attributes.lidar],[2022,undefined,undefined,undefined])
  const new_=describe(evidence({register:tower,flights:[low,flight('2025-11-14',100)]}))
  assert.equal(new_.attributes.lidar.date,'2025-11-14')
  // A flight in the year itself may show the finished building.
  assert.equal(describe(evidence({register:{...tower,year:2018},flights:[low]})).r.eave,3)
  // The same outline was open ground after the old roof was measured.
  const cleared=describe(evidence({flights:[flight('2014-11-03',100),flight('2018-05-08',0)]}))
  assert.deepEqual([cleared.r.eave,cleared.r.interval[0]],[undefined,2018])
  // Without a known year the same reading counts.
  assert.equal(describe(evidence({flights:[low]})).r.eave,3)
})
test('open ground inside an outline does not lower the eave of a tower',()=>{
  // 155 Caroline St S in May 2018: 28.6 m at the median, 0.6 m at the lowest tenth.
  const {r,attributes}=describe(evidence({flights:[['2018-05-08',2138,80,59,882,2858,3142,3264,16,39,25,49,51,28]]}))
  assert.deepEqual([r.eave,attributes.lidar.from],[28.15,'median height'])
  const porch=describe(evidence({flights:[['2018-05-08',90,100,200,300,400,450,500,151,40,0,80,5,20]]}))
  assert.deepEqual([porch.r.eave,porch.attributes.lidar.from],[1.51,undefined])
  // Over a shed the median is the tree above it.
  const shed=describe(evidence({parts:box(0,0,800,600),flights:[['2018-05-08',40,80,20,69,1211,1300,1350,69,8,70,80,5,20]]}))
  assert.deepEqual([shed.r.eave,shed.attributes.lidar.from],[.69,undefined])
})
test('a home count that cannot fit its own floors is not lent',()=>{
  // One permit for a whole site sits on this outline: 167 homes in 675 m².
  const site={type:'mixed',area:225,storeys:3,unitCount:167},next={type:'mixed',area:217,storeys:3}
  assert(similar(next,site)&&!suits(next,'unitCount',site)&&suits(next,'storeys',site))
  assert(suits(next,'unitCount',{...site,unitCount:26}))
  // It has to fit the smaller borrower as well.
  assert(!suits(next,'unitCount',{...site,unitCount:27}))
})
test('a tower is flat unless a mapper says otherwise',()=>{
  const high=[['2025-11-14',90,100,300,300,300,300,300,300*14,40,0,80,50,50]],tower=(id,x,extra)=>evidence({id,parts:box(x,0,4000,4000),anchor:[x+500,500],flights:high,
    register:{sub:'APARTMENT',storeys:14,units:100,occupancy:'RESIDENTIAL OCCUPANCIES >=7'},...extra})
  const rows=[tower('read',0),tower('unread',6000,{flights:[]}),tower('mapped',12000,{tags:[['self','way/1',{'roof:shape':'hipped','building:material':'brick'},'2025-01-01']]}),
    tower('walkup',18000,{register:{sub:'APARTMENT',storeys:3,units:20}})]
  const [read,unread,mapped,walkup]=city(rows,[]).map(decide=>decide().result)
  assert.deepEqual([read.roof,read.basis.roof.confidence],['flat','inferred'])
  assert.deepEqual(read.basis.roof.alternatives.map(a=>a.fit),['hip'])
  assert.deepEqual([unread.roof,unread.basis.roof.confidence],['flat','inferred'])
  assert.deepEqual([mapped.roof,mapped.basis.roof.confidence],['hip','observed'])
  assert.deepEqual([walkup.roof,walkup.basis.roof.confidence],['hip','interpreted'])
})
test('a mapped number of flats counts after the register and before neighbours',()=>{
  const flats=(n,source='way/1')=>[['self',source,{building:'apartments','building:flats':String(n)},'2025-01-01']],block={sub:'APARTMENT',storeys:14}
  const tower=extra=>evidence({parts:box(0,0,6000,3000),...extra})
  const {r}=describe(tower({register:block,tags:flats(224)}))
  assert.deepEqual([r.unitCount,r.proof.unitCount.source,r.proof.unitCount.confidence],[224,'osm','observed'])
  assert.equal(describe(tower({register:{...block,units:152},tags:flats(224)})).r.unitCount,152)
  // Suites and permits only imply a count, so the tag replaces them.
  const suites=describe(evidence({tags:flats(21),civic:[1,2,3].map(n=>['10 ELM ST','UNIT '+n,0])}))
  assert.equal(suites.r.unitCount,21)
  // Six flats are no duplex, and numbered bays of one home each cannot hold 40.
  const few={sub:'MULTIPLE',occupancy:'RESIDENTIAL OCCUPANCIES 2-6'}
  assert.deepEqual([describe(evidence({register:few})).r.type,describe(evidence({register:few,tags:flats(6)})).r.type],['duplex','apartment'])
  const row=describe(evidence({tags:[['self','way/1',{'building:flats':'40'},'2025-01-01']],civic:['10','12','14'].map(n=>[n+' ELM ST','',0])}))
  assert.deepEqual([row.r.type,row.r.unitCount,row.attributes.parts],['row',40,[]])
  // 1 High St is a terrace of two 290 m² floors. Its 21 flats, at 28 m² each, are
  // the whole site's.
  const site=describe(evidence({parts:box(0,0,2900,1000),tags:[['self','way/1',{'building:flats':'21','building:levels':'2'},'2025-01-01']],civic:['10','12','14'].map(n=>[n+' ELM ST','',0])}))
  assert.deepEqual([site.r.unitCount,site.attributes.propertyUnits,site.attributes.parts.length],[undefined,21,3])
  for(const bad of ['0','2.5','1A,1,2'])assert.equal(describe(tower({register:block,tags:flats(bad)})).r.unitCount,undefined)
})
const at=['10 ELM ST','',0],permit=(year,state,structure,homes=null,kind='New')=>[year,state,structure,kind,homes]
test('a permit for a whole site does not fill one small outline',()=>{
  const shop=(area,levels)=>{
    const {attributes,result}=city([evidence({land:'commercial',civic:[at],permits:[permit(2014,'Complete','Mercantile/Residential',167)],parts:box(0,0,area*10,1000),
      tags:[['osm','way/1',{building:'yes','building:material':'brick','roof:shape':'flat',...levels&&{'building:levels':levels}},'2020-01-01']]})],[])[0]()
    return [result.type,result.storeys,result.unitCount,result.basis.unitCount.source,attributes.propertyUnits]
  }
  // 158 King St N: 167 homes on 225 m² and three storeys.
  assert.deepEqual(shop(225,'3'),['mixed',3,5,'waterloo-outlines',167])
  // A height that nobody recorded is settled first, and then the count has to fit it.
  assert.deepEqual(shop(225),['mixed',2,3,'waterloo-outlines',167])
  assert.deepEqual(shop(900,'20'),['mixed',20,167,'waterloo-permits',undefined])
})
test('the floors of a mixed building add up to its storeys',()=>{
  const split=(levels,eave)=>{
    const f=flight('2018-05-08',100);f[8]=eave
    const {properties:{attributes:a}}=compose([evidence({land:'commercial',civic:[at],permits:[permit(2005,'Complete','Mercantile/Residential')],parts:box(0,0,3000,1000),flights:[f],
      tags:[['osm','way/1',{building:'yes','building:material':'brick','roof:shape':'flat',...levels&&{'building:levels':levels}},'2020-01-01']]})],[])[0]()
    return [a.storeyUses.join(' '),a.storeys,a.unitCount]
  }
  // Mapped as three storeys, and the eave alone would give two.
  assert.deepEqual(split('3',600),['business residential residential',3,7])
  // Without a mapper the eave gives the storeys, and the same number of floors.
  assert.deepEqual(split(undefined,1200),['business residential residential residential',4,10])
  assert.deepEqual(split('1',300),['business',1,1])
})
test('a pending permit does not name the building it would replace',()=>{
  const type=(state,flights)=>{
    const {r}=describe(evidence({land:'commercial',civic:[at],flights,permits:[permit(2012,'Complete','Commercial',null,'InteriorWork'),permit(2023,state,'Mercantile/Residential',90)]}))
    return [r.type,r.proof.type.alternatives]
  }
  const old=[flight('2014-11-03',100),flight('2025-11-14',100)],open=[flight('2018-05-08',0),flight('2025-11-14',100)],shop=[{type:'retail',weight:1}]
  assert.deepEqual(type('Issued',old),['retail',undefined])
  assert.deepEqual(type('Issued',[]),['retail',undefined])
  // The ground was open before and holds a roof now, so the new building stands.
  assert.deepEqual(type('Issued',open),['mixed',shop])
  assert.deepEqual(type('Complete',old),['mixed',shop])
})
test('any housing permit dates a home, and none is overlooked',()=>{
  const home=(permits,e={})=>describe(evidence({civic:[at],permits,...e})).r,none=/^No new-building permit/
  assert.deepEqual([home([]).interval,none.test(home([]).bounds.reason)],[[0,1999],true])
  for(const name of ['Townhouse/Row House','Terrace Units','Semi-Detached House Infill (1 or 2 Units)','Residential','Group E/Multi-Unit Dwelling (10+ Units)'])
    assert.equal(home([permit(2010,'Complete',name)]).year,2010,name)
  for(const name of ['Residential Septic System','Garage/Carport','Accessory Structure'])assert.equal(home([permit(2010,'Complete',name)]).year,undefined,name)
  const pending=home([permit(2025,'Issued','Single Detached Dwelling')])
  assert.deepEqual([pending.year,pending.bounds],[undefined,undefined])
  // It stands on ground that an earlier flight found open, so the permit is its own.
  const open=[flight('2018-05-08',0),flight('2025-11-14',100)]
  assert.equal(home([permit(2023,'Issued','Single Detached Dwelling')],{flights:open}).year,2023)
  // An old roof on every flight keeps a pending permit for the house to come.
  const old=[flight('2014-11-03',100),flight('2025-11-14',100)],kept=home([permit(2026,'Issued','Detached House Infill (1 or 2 Units)')],{flights:old})
  assert.deepEqual([kept.year,kept.interval,none.test(kept.bounds.reason)],[undefined,[0,1999],false])
  // Trees on a wooded lot look like a roof, so a completed permit still counts.
  assert.equal(home([permit(2021,'Complete','Single Detached Dwelling')],{flights:old}).year,2021)
  // The register lacks two in five new rows and apartments.
  const tag=building=>home([],{tags:[['osm','way/1',{building},'2020-01-01']],flights:old})
  assert.deepEqual(['semidetached_house','terrace','apartments'].map(t=>[tag(t).interval,tag(t).unlisted]),[[[0,1999],undefined],[[0,2014],.4],[[0,2014],.4]])
  const look={type:'row',storeys:2,roof:'flat',cladding:'brick'},mode=(before,after,extra)=>classify({...tag('terrace'),...look,census:{area:'a',periods:[before,0,0,0,after,0,0,0]},...extra},{}).era
  assert.deepEqual([mode(100,200),mode(100,300),mode(100,200,{unlisted:undefined})],['through-1960','2001-2005','2001-2005'])
})
test('an outline that is mostly ground was open, and a tower is never taken for prewar',()=>{
  const ground=(covered,median,parts)=>{const f=flight('2018-05-08',covered);f[5]=median;return describe(evidence({flights:[f],...parts&&{parts}})).r.interval}
  // 108 Garment St: 15% of the outline rises above the ground, and the median is 4 cm.
  assert.deepEqual([ground(15,4),ground(40,4)].map(i=>i[0]),[2018,2018])
  assert.equal(ground(40,300),undefined)
  assert.equal(ground(40,4,box(0,0,500,500)),undefined)
  const old={area:1,periods:[300,40,5,0,0,20,0,0]},donor=(id,era)=>({id,city:'Kitchener',anchor:[1,0],type:'office',era,year:1950,storeys:2,area:400,aspect:1,basis:{}})
  const decide=(extra,donors=[])=>{
    const {r}=describe(evidence({register:{sub:'APARTMENT'}}))
    Object.assign(r,{census:old,analog:{roof:{id:'a',roof:'flat',reason:'-'},cladding:{id:'a',cladding:'brick',reason:'-'}}},extra)
    return classify(r,{era:donors}).basis.era
  }
  assert.equal(decide({storeys:3}).decision,'through-1960')
  const tall=decide({storeys:26})
  assert.deepEqual([tall.decision,tall.alternatives],['1961-1980',[{value:'through-1960',rejected:'Six or more storeys without a date of its own'}]])
  assert.equal(decide({eave:20}).decision,'1961-1980')
  assert.equal(decide({type:'office',storeys:9},[donor('d1','through-1960'),donor('d2','2006-2010')]).decision,'2006-2010')
  // A date of its own stands. So does a survey that leaves no other period.
  assert.equal(decide({storeys:7,year:1929}).decision,'through-1960')
  assert.equal(decide({storeys:9,estimate:{year:1955,reason:'Register year ESTIMATED SAP'}}).decision,'through-1960')
  assert.equal(decide({storeys:9,interval:[0,1955]}).decision,'through-1960')
  assert.equal(decide({storeys:9,interval:[0,1975]}).confidence,'inferred')
})
test('a heritage date does not outlive its building',()=>{
  const listed=e=>describe(evidence({civic:[at],heritage:['Circa 1877','Gothic Revival',null,'brick'],...e})).r,was=r=>[r.year,r.style,r.cladding]
  assert.deepEqual(was(listed()),[1877,'gothic-revival','brick'])
  // 181 King St S: a tower on ground that was open in 2018.
  assert.deepEqual(was(listed({flights:[flight('2018-05-08',0),flight('2025-11-14',100)]})),[undefined,undefined,undefined])
  const razed=permit(2010,'Complete','Single Detached Dwelling',null,'Demolition'),built=permit(2011,'Complete','Multi-Unit Dwelling',41)
  assert.deepEqual(was(listed({permits:[razed,built]})),[2011,undefined,undefined])
  for(const permits of [[razed],[built],[permit(2010,'Complete','Garage/Carport',null,'Demolition'),built]])assert.equal(listed({permits}).year,1877)
})
test('a shed without a record has one storey, whatever its tree measures',()=>{
  const storeys=(sub,extra)=>{const [f]=city([{...evidence({register:{sub,...extra},flights:[flight('2018-05-08',100)].map(f=>{f[8]=1100;return f}),tags:[['self','way/1',{'building:material':'wood'},'2025-01-01']]})}],[]);return f().result.basis.storeys}
  assert.deepEqual(['SHED','GARAGE','SHELTER'].map(s=>storeys(s).decision),[1,1,1])
  assert.equal(storeys('GARAGE',{storeys:2}).decision,2)
  assert.equal(storeys('SINGLE/SEMI/DUPLEX').decision,4)
})
test('a source is dated by its last edit, never by the download',()=>{
  const city=['City','https://example.org/licence','Credit'],layer={url:'https://example.org/0',count:1,pages:[],edited:Date.UTC(2026,11,8)}
  assert.deepEqual([layerSource(layer,city).date,layerSource(layer,city).meaning],['2026-12-08','edit'])
  assert.throws(()=>layerSource({...layer,edited:undefined},city),/edit date/)
})
test('a home without a dated record takes the period most common in its census area',()=>{
  const home={id:'t',source:'waterloo-outlines',city:'Waterloo',type:'detached',anchor:[0,0],area:100,aspect:1,roof:'gable',cladding:'brick',storeys:2}
  const census={area:'2021S051235300027',periods:[0,20,140,35,0,0,0,0]},recent={era:[{...home,id:'n',era:'2011-2015',year:2014,basis:{}}]}
  const {era,basis}=classify({...home,census},recent)
  assert.deepEqual([era,basis.era.confidence,basis.era.area,basis.era.frequency],['1981-1990','inferred',census.area,140])
  // Dated surveys still bound it, then neighbours, then the city.
  assert.equal(classify({...home,census,interval:[0,1980]},recent).era,'1961-1980')
  assert.equal(classify({...home,census,interval:[2012,2014]},recent).era,'2011-2015')
  assert.equal(classify({...home},recent).era,'2011-2015')
  assert.equal(classify({...home,census:{...census,periods:[0,0,0,0,0,0,0,0]}},{}).era,'1961-1980')
  assert.equal(classify({...home,type:'shed',census},recent).basis.era.area,undefined)
})
test('an estimated year stays an estimate and loses to dated surveys',()=>{
  const base={id:'t',source:'kitchener',city:'Kitchener',type:'detached',anchor:[0,0],area:100,aspect:1,roof:'gable',cladding:'brick',storeys:2}
  const estimate={year:1975,reason:'Register year ESTIMATED'}
  const kept=classify({...base,estimate},{})
  assert.deepEqual([kept.era,kept.basis.era.confidence,kept.basis.era.originalYear],['1961-1980','inferred',1975])
  assert.equal(choose({...base,id:'n'},'era',[{...base,era:kept.era,basis:kept.basis}]),undefined)
  const lost=classify({...base,estimate:{...estimate,year:2024},interval:[2015,2018]},{})
  assert.equal(lost.era,'2016-2021')
  assert.equal(lost.basis.era.alternatives[0].year,2024)
  assert.deepEqual(lost.basis.era.interval,[2015,2018])
  // The period can hold while the year itself is disproved.
  const late=classify({...base,estimate:{...estimate,year:2021},interval:[0,2018]},{})
  assert.deepEqual([late.era,late.basis.era.originalYear,late.basis.era.alternatives[0].year],['2016-2021',undefined,2021])
})
test('the short donor lists lead choose() to the same decision as the full ones',()=>{
  let seed=7
  const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296,of=list=>list[Math.floor(random()*list.length)]
  const types=['detached','semi','row','apartment','shed','retail','office'],fields=['type','era','storeys','unitCount','businessUnits','roof','cladding']
  const rows=Array.from({length:900},(_,i)=>{
    const area=of([40,60,60,100,100.5,150,400]),year=of([1950,1970,1985,2003,2018,undefined])
    return {id:'layer/r'+i,city:of(['Waterloo','Kitchener']),anchor:[random()*3000,random()*3000],area,aspect:of([1,1.2,2]),type:of(types),group:of([undefined,undefined,'g'+i%9]),
      neighbourhood:of([undefined,'a','b']),land:of([undefined,'residential','commercial']),year,era:year&&bands.find((_,j)=>[1960,1980,1990,2000,2005,2010,2015,2021,2026][j]>=year),
      storeys:of([undefined,1,2,3]),eave:of([undefined,3,6]),unitCount:of([undefined,1,4,20]),businessUnits:of([undefined,1,2]),roof:of([undefined,'flat','gable','hip']),
      cladding:of([undefined,'brick','wood']),style:of([undefined,undefined,'georgian']),basis:of([{},{},{roof:{confidence:'inferred'},type:{confidence:'inferred'}}])}
  })
  const pools=comparables(rows)
  let found=0
  for(const r of rows.slice(0,300)){
    const target={...r,periods:of([undefined,bands.slice(2,7)]),allowed:of([undefined,['detached','semi'],['retail','office']])},lists=pools(target)
    for(const f of fields){
      const full=choose(target,f,rows.filter(d=>suits(target,f,d)))
      assert.deepEqual(choose(target,f,lists[f]()),full,r.id+' '+f)
      if(full)found++
    }
  }
  assert(found>1500)
  const walkup={type:'apartment',area:167,storeys:2},tower={type:'apartment',area:1909,storeys:13,unitCount:250}
  assert(!similar(walkup,tower)&&similar(walkup,{...walkup,area:200})&&!similar(walkup,{...walkup,area:210}))
  assert(!similar(walkup,{type:'apartment',area:167}))
})
test('a compressed input opens to the same rows',()=>{
  const rows=[{id:'1',geometry:{type:'Polygon',coordinates:[[[1.25,0],[2,0],[2,3.5],[1.25,0]]]},evidence:{tags:[['osm/way/1',{building:'yes'}]],run:null}}]
  assert.deepEqual(open(packed(rows)),rows)
})
test('the inputs hold evidence alone, and every way to check them derives the rest',t=>{
  const root=fs.mkdtempSync('../derive-'),names=['building-classification','footprints'],dir=join(root,'tools/things',names[0],'placements',names[1])
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
  const tags={building:'detached','roof:shape':'gabled','building:material':'brick'},census=['2021S051235300027',[0,20,140,35,0,0,0,0]]
  const rows=[0,1].map(i=>evidence({id:'osm-way-'+i,source:'osm',feature:'way/'+i,parts:box(i*2000,0),anchor:[i*2000+500,500],census,tags:[['self','way/'+i,tags,'2025-01-01']]}))
  const meta={publisher:'Map',kind:'osm',url:'https://example.org',locator:'homes',credit:'Map',date:'2026',meaning:'edit',retrieved:'2026-05-01'}
  const files={...freeze(rows,[['osm','way/0','active'],['osm','way/1','active']]),'campus.json':'[]','city.json':'{"places":{}}','family.json':JSON.stringify({version:1,owner:names[0],family:names[1],
    packed:true,derive:'citywide.mjs',links:'links.json.gz',sources:{osm:meta},decisions:{},coverage:[],review:[],inputs:[{source:'osm',file:'osm-0.json.gz',adapter:'survey',count:2,
      map:{id:'id',city:'city',attributes:'attributes'},defaults:{support:{kind:'ground',offset:0},variant:'footprint',confidence:'interpreted'}}]})}
  fs.mkdirSync(dir,{recursive:true})
  for(const [name,bytes] of Object.entries(files))fs.writeFileSync(join(dir,name),bytes)
  assert.deepEqual(open(files['osm-0.json.gz']).map(r=>Object.keys(r.properties)),[['id'],['id']])
  assert.throws(()=>run('build',...names,{root}),/derive function of citywide.mjs/)
  const {revision}=run('build',...names,{root,derive}),[home]=readFamily(...names,{root}).rows()
  assert.deepEqual([home.attributes.type,home.attributes.era,home.attributes.roof],['detached','1981-1990','gable'])
  const cli=spawnSync(process.execPath,[fileURLToPath(new URL('../placement-data/cli.mjs',import.meta.url)),'check',...names],{cwd:root,encoding:'utf8'})
  assert.equal(cli.stderr,'')
  assert.equal(JSON.parse(cli.stdout).revision,revision)
})
