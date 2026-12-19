import assert from 'node:assert/strict'
import {join} from 'node:path'
import {controls} from './controls.mjs'
import {hash,json} from '../placement-data/records.mjs'
import {road,outlines} from './geography.mjs'
import {reverse,openAt,journal,record,photos,indexWork,workAreas,workEntry} from './work.mjs'
import {home,atomic,read,openAtlas} from './snapshots.mjs'
import {exportRows,validateExport,decide} from './commands.mjs'
import {plan,publish,order} from './publish.mjs'
import {audit} from './audit.mjs'

const family='benches'
const samples=controls.samples.filter(s=>s.layer.endsWith('/Roads')).map(s=>road(s.layer[0],s))
const areas=workAreas(family,samples,new Map())
const entry=side=>[...areas()].find(v=>v.area==='W'&&v.side===side)
const first=entry('left')
const second=entry('right')
const third=[...areas()].find(e=>e.area==='K'&&e.side==='right')
const date='2026-12-19'
function source(key){
  return {kind:'street-photo',date,meaning:'capture',retrieved:date,publisher:'Synthetic check 3',
    url:'https://example.org/test/'+key,locator:'Test only, '+key,credit:'Test fixture, no real photograph'}
}
function visit(area,visible,occlusions,exhaustive,observations=[]){
  return {key:area.key,source:source(area.key),visible,occlusions,exhaustive,observations,history:['no-open-source']}
}
function bench(area,id,confidence){
  const [[a,b],[c,d]]=area.path
  const fit=[Math.round((a+c-4)*50)/100,Math.round((b+d)*50)/100]
  return {id,variant:'test-bench',fit,annotation:fit,controls:['road first vertex','road second vertex'],
    frame:'Registered game metres east and south',level:'ground',scale:'metres',planYaw:0,camera:null,
    method:'Test plan, two metres west of midpoint. Coordinates in metres, identity transform.',
    residualsM:[0,0],confidence,reason:confidence==='interpreted'?'Fit using the two road ends':'Approximate sketch, unverified depth',
    values:{material:'test'},matches:[]}
}
export function example(){
  const fixture={revision:hash(json(samples))}
  const revision=hash(json([fixture.revision,family,{visits:[],decisions:{}}]))
  const entries=[visit(first,[[0,first.length]],[],true),visit(second,[[0,45]],[[10,12]],true,[bench(second,'union','interpreted')])]
  return {revision,entries}
}

export function streetCheck(root){
  const atlas={root,files:{},revision:hash(json(samples)),retrieved:date,search:()=>({})}
  atomic(join(home(root),'atlas.json'),{revision:atlas.revision})
  const scope=[{city:'Waterloo',area:'W',source:source('test'),geometry:{type:'Polygon',
    coordinates:[[[0,0],[400000,0],[400000,400000],[0,400000],[0,0]]]}}]
  const current=()=>journal(atlas,family)
  function state(){
    const {data}=current(),{rows}=photos(data)
    const index=indexWork(rows,new Map(),data.visits)
    return [...areas()].map(a=>workEntry(a,index))
  }
  function apply(entries){
    return record(atlas,family,{revision:current().revision,entries},areas)
  }
  assert.deepEqual(samples.map(r=>r.oid),[1,1])
  assert.equal(third.from,'BURNSIDE AVE')
  assert.equal(third.street,null)
  assert.equal(first.length,68.768)
  assert.equal(new Set(state().map(v=>v.key)).size,6)
  assert(state().every(v=>v.state==='unsurveyed'&&v.history.includes('no-open-source')))
  assert.equal(current().revision,example().revision)
  apply([visit(first,[[0,first.length]],[],true),visit(second,[],[[0,second.length]],false)])
  assert.equal(state().filter(v=>v.state==='empty').length,1)
  assert.equal(state().filter(v=>v.state==='unsurveyed').length,5)
  const fit=bench(second,'union','interpreted'),estimate=bench(third,'burnside','inferred')
  assert.deepEqual(fit.fit,[2127.89,1316.89])
  assert.deepEqual(estimate.fit,[3464.22,3923.6])
  apply([visit(second,[[20,45]],[[22,24]],false,[fit]),visit(third,[[0,20]],[],false,[estimate])])
  const revision=current().revision
  const rows=Object.fromEntries([fit,estimate].map(o=>[o.id,{decision:'distinct',reason:o.reason,
    members:['union','burnside'],evidence:{date,locator:o.frame}}]))
  decide(atlas,family,{revision,rows},data=>plan(atlas,family,scope,{data}))
  assert.deepEqual(['partial','empty','unsurveyed'].map(s=>state().filter(r=>r.state===s).length),[2,1,3])
  const saved=current()
  const built=publish('build',atlas,family,scope)
  assert.equal(built.active,2)
  assert.deepEqual(publish('check',atlas,family,scope),built)
  const standard=exportRows(root,family,family),opt=exportRows(root,family,family,true)
  assert.deepEqual(standard.physical.map(r=>r.anchor),[fit.fit])
  assert.deepEqual(opt.physical.map(r=>r.confidence),['inferred','interpreted'])
  assert.equal(validateExport(root,family,opt).verified,2)
  const corrupt=structuredClone(opt)
  delete corrupt.physical[0].source.date
  assert.throws(()=>validateExport(root,family,corrupt),/differs/)
  opt.physical[0].confidence='observed'
  assert.throws(()=>validateExport(root,family,opt),/differs/)
  const back=reverse(100,'left',[10,30])
  assert.deepEqual(back,{side:'right',range:[70,90]})
  assert.deepEqual(reverse(100,back.side,back.range),{side:'left',range:[10,30]})
  assert.deepEqual(reverse(100,'carriageway',[0,100]).range,[0,100])
  for(const range of [[-1,0],[34,23],[90,101]])assert.throws(()=>reverse(100,'left',range))
  const cell={cell:[0,0],key:'W/cell/0,0/benches',city:'Waterloo',rect:[0,0,256,256],revision:'test'}
  const square=(a,b)=>[[a,a],[b,a],[b,b],[a,b],[a,a]]
  const view={...visit(cell,[[square(0,100),square(10,20)]],[],true),extent:cell.revision}
  const hole=workEntry(cell,indexWork([],new Map(),[view]))
  assert.equal(openAt(hole,[15,15]),true)
  assert.equal(openAt(hole,[5,5]),false)
  const edit={revision:saved.revision,entries:[visit(second,[[0,9]],[],true)]}
  assert.throws(()=>record(atlas,family,edit,areas,()=>{throw Error('interrupted')}),/interrupted/)
  assert.throws(()=>record(atlas,family,{...edit,revision},areas),/stale/)
  assert.throws(()=>record(atlas,family,{...edit,entries:[{key:'unknown'}]},areas),/unknown work key/)
  assert.deepEqual(read(saved.file),saved.data)
  assert.deepEqual(publish('check',atlas,family,scope),built)
  return {areas:6,partial:2,empty:1,unsurveyed:3,physical:1,includingEstimates:2,recovered:true}
}
export function wholeCity(root=process.cwd()){
  const atlas=openAtlas(root),polygons=outlines(atlas)
  for(const family of order)publish('check',atlas,family,polygons)
  return audit(atlas,polygons)
}
