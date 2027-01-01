import test from 'node:test'
import assert from 'node:assert/strict'
import {prepare,link,relate,inverse,Index,shared,displacement} from './crosswalk.mjs'
import {reconcile} from './ledger.mjs'
import {area,loops,wall,material,civic} from './evidence.mjs'
import {describe,shared as repeated} from './city.mjs'
import {comparables,similar,suits} from './comparables.mjs'
import {choose,classify,bands} from './classify.mjs'
import {open,packed} from './citywide.mjs'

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
