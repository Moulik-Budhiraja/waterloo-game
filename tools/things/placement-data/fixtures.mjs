import fs from 'node:fs'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {example,add,save,point,snapshot,geometryExamples} from './examples.mjs'
import {cases} from './cases.mjs'
import {run} from './cli.mjs'
import {json,hash} from './records.mjs'
import {cellRows} from '../../../src/things/placement-data/decode.ts'

export const dir=(root,f)=>join(root,'public/assets/things/probe-a/placements',f)
function publish(root,data){
  const {owner,family}=data.family
  save(root,owner,family,data)
  run('build',owner,family,{root})
}
function survey(f,rows,source=snapshot,city){
  const data=example('probe-a',f,city)
  add(data,'control',source,'survey',rows,rows.length,{variant:'fixture'},{map:{id:'id',support:'support'}})
  return data
}
function item(id,p,support={kind:'ground',offset:0}){
  return {id,geometry:point(p),properties:{id,support}}
}
export function fixtures(root,i){
  fs.mkdirSync(root,{recursive:true})
  if(i===5||i===6)return cases[0](root)
  if(i!==7)return stress(root)
  publish(root,geometryExamples(true))
  publish(root,survey('levels',[1,2].map(level=>item('floor-'+level,[12,12],{kind:'parent',parent:'physics',level,offset:0}))))
  for(const support of [{kind:'absolute',y:4},{kind:'ground',offset:.5}])
    publish(root,survey(support.kind,[item('physics',[27.9,-26.8],support)]))
  for(const state of ['empty','unsurveyed']){
    const d=survey(state,[])
    d.family.coverage[0].state=state
    if(state==='unsurveyed')for(const p of d.family.coverage[0].geometry.coordinates[0])p[0]+=512
    publish(root,d)
  }
  const controls=JSON.parse(fs.readFileSync(new URL('../../world/findings/spec-placement-data/controls.json',import.meta.url)))
  for(const c of controls.cities){
    const name=c.name.toLowerCase()
    publish(root,survey(name,c.westNorthEastSouth.map(({eastSouth},j)=>item('vertex-'+j,eastSouth)),
      {...snapshot,kind:'municipal',publisher:controls.source,url:controls.boundaryQuery,locator:String(c.id),date:c.sourceDate},
      name==='waterloo'?'Waterloo':'Kitchener'))
  }
}

// Expand one compiled control a cell at a time so the browser stress test
// never needs an in-memory audit of 197184 synthetic observations.
async function stress(root){
  const path=dir(root,'stress'),index=join(path,'manifest.json')
  publish(root,survey('stress',[item('sample',[1,1])]))
  const {revision,...m}=JSON.parse(fs.readFileSync(index))
  const original=join(path,m.cells[0].file)
  const data=JSON.parse(fs.readFileSync(original)),sample=data.rows[0]
  fs.unlinkSync(original)
  m.cells=[]
  let count=0
  for(let x=-27;x<=51;x++)for(let z=-27;z<=50;z++){
    const rows=[]
    for(let k=1;k<=32;k++){
      const r=structuredClone(sample),o=r.evidence[0],id='p'+(x+27)+'-'+(z+27)+'-'+k
      r.id='probe-a/stress/'+id
      r.aliases[0].feature=o.feature=o.id=o.properties.id=id
      o.original=point([256*x+k,256*z+1])
      o.fields.anchor=r.anchor=o.original.coordinates.map(v=>v*100)
      o.fields.geometry=r.geometry=point(r.anchor)
      rows.push(r)
    }
    rows.sort((a,b)=>a.id<b.id?-1:1)
    const bytes=json({...data,x,z,rows}),digest=hash(bytes),file=x+'_'+z+'_'+digest+'.json'
    const c={x,z,digest,file}
    m.cells.push(c)
    fs.writeFileSync(join(path,file),bytes)
    const decoded=await cellRows(new Uint8Array(fs.readFileSync(join(path,file))).buffer,'probe-a/stress',c)
    const expected=new Set(Array.from({length:32},(_,k)=>'probe-a/stress/p'+(x+27)+'-'+(z+27)+'-'+(k+1)))
    for(const {value:r} of decoded){
      assert(expected.delete(r.id))
      assert.deepEqual(r.anchor,[256*x+Number(r.id.split('-').at(-1)),256*z+1])
      count++
    }
    assert.equal(expected.size,0)
  }
  assert.equal(count,197184);assert.equal(m.cells.length,6162)
  m.counts.total=count
  for(const group of ['city','variant','confidence','status','sources'])for(const k in m.counts[group])m.counts[group][k]=count
  fs.writeFileSync(index,json({...m,revision:hash(json(m))}))
  console.log('Verified',count,'rows in',m.cells.length,'cells')
}
