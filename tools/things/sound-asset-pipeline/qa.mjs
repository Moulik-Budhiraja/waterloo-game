import assert from 'node:assert/strict'
import {compile} from './catalogue.mjs'
import {audit} from './pack.mjs'
import {judged} from './production.mjs'
import {fixture,epoch,seal} from './fixture.mjs'
import {json} from './rights.mjs'

// No control surface or test-only grant reaches the game bundle.
export function soundAssetQA(){
  let now,active
  return {
    reset(){now=epoch;active=undefined},
    at(ms){now=epoch+ms},
    substitute(stage,hash,bytes){stage.proof.set(hash,bytes)},
    stage({catalogue,files,proof}){
      const candidate=compile(catalogue,files,{fixture:true,proof,now})
      active=candidate
      return candidate
    },
    get current(){return active},
    compare(root){
      const at=judged(now),forward=audit(root,{now:at}),reverse=audit(root,{now:at,reverse:true})
      assert.deepEqual(forward.products,reverse.products)
      return forward
    }
  }
}

function* removals(obj,path=[]){
  for(const [key,value] of Object.entries(obj)){
    yield [...path,key]
    if(value&&typeof value==='object')yield* removals(value,[...path,key])
  }
}

// Each mutation starts on a fresh graph and is checked against the same last
// known good publication. Time is injected only at the boundary under test.
export async function exercise(audio,by,jumpClock=()=>{}){
  const qa=soundAssetQA(),initial=fixture(audio,by)
  const {catalogue:{sources,deliveries}}=initial
  qa.reset()
  const good=qa.stage(initial),expected=json(good.products)
  assert.equal(good.rows.length,3)
  assert.deepEqual(good.rows.map(r=>r.sourceId),['qa-by','qa-original','qa-zero'])
  for(const part of ['QA Ada','QA Bea','QA Cy','QA Dee','QA Eve','© QA Cy','QA no warranty','QA licence notice',
    'Upstream EQ','project trim','QA requested wording','QA adapter notice','QA tone 2',sources[2].uri])
    assert(good.credits.includes(part),part)
  assert.equal(good.reverse.get(sources[2].evidence)[0].credits.length,3)
  qa.at(1000)
  const rejected=[]
  function reject(label,id,mutate){
    const f=structuredClone(initial)
    mutate(f,f.catalogue.sources,f.catalogue.deliveries[0])
    assert.throws(()=>qa.stage(f),err=>{
      assert(err.message.includes(id),label+' — '+err.message)
      rejected.push({label,reason:err.message})
      return true
    },label)
    assert.equal(qa.current,good)
    assert.equal(json(qa.current.products),expected)
  }
  for(const [group,entries] of Object.entries({sources,deliveries})){
    for(const [i,row] of entries.entries())for(const path of removals(row)){
      const key=row.id??row.assetId,field=path.join('.')
      reject(key+'.'+field,key,({catalogue})=>{
        const parent=path.slice(0,-1).reduce((o,p)=>o[p],catalogue[group][i])
        delete parent[path.at(-1)]
      })
    }
  }
  reject('changed byte','qa-mix',({files})=>{files.values().next().value[99]^=1})
  reject('orphan','orphan.mp3',({files})=>files.set('orphan.mp3',audio.bytes))
  reject('cycle','qa-by',(_,s)=>{s[2].parents=['qa-by'];seal(s[2])})
  reject('dispute','qa-by',(_,s)=>{s[2].status='disputed';seal(s[2])})
  reject('unsafe URL','qa-by',(_,s)=>{s[2].url='javascript:alert(1)';seal(s[2])})
  reject('performer grant','qa-original',(_,s)=>{s[0].grants.performer=false;seal(s[0])})
  reject('evidence substitution','qa-zero',(stage,s)=>qa.substitute(stage,s[1].evidence,audio.bytes))
  for(const value of ['BY-NC','BY-ND','BY-SA','Sampling+','CC-BY-2.5','free']){
    reject(value,'qa-by',(_,s)=>{s[2].licence=value;seal(s[2])})
  }
  reject('relabelled BY','qa-mix',(_,s,d)=>{d.licence='CC0-1.0';seal(d)})
  reject('missing parent','qa-mix',(_,s,d)=>{d.parents.push('absent');d.spans.push({...d.spans[0],source:'absent'});seal(d)})
  qa.at(2000)
  assert.equal(json(qa.stage(initial).products),expected)
  qa.at(2999)
  assert.equal(json(qa.stage(initial).products),expected)
  await jumpClock()
  assert.equal(json(qa.stage(initial).products),expected)
  qa.at(3000)
  assert.throws(()=>qa.stage(initial),/qa-original.*expired/)
  assert.equal(json(qa.current.products),expected)
  return {by,revision:good.manifest.revision,credits:good.rows,rejected,restored:true,expiry:[2999,3000]}
}
