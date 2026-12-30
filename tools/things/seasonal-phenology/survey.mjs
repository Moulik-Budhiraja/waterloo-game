import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {contracts} from './readers.mjs'

export const pairs=readFileSync('tools/world/findings/spec-seasonal-phenology/groups.ndjson','utf8')
  .trim().split('\n').map(line=>JSON.parse(line))
export function verify(result,trees,tiles){
  const {identities,weighted,blank,rows,types,centres}=result
  assert.equal(identities.length,438)
  assert.equal(weighted,124470)
  assert.equal(blank,3129)
  const conflict=identities.find(r=>r.latin==='Acer platanoides'&&r.common==='Maple, sugar')
  assert(conflict.conflict&&conflict.key==='norway-maple'&&conflict.count===1)
  const sentry=identities.find(r=>r.latin==="Gingko biloba 'Princeton Sentry'")
  assert(sentry.key==='princeton-sentry'&&sentry.count===187)
  for(const r of identities){
    if(r.evidence==='default')assert([null,'unknown','UNKNOWN','SPECIES NOT FOUND'].includes(r.latin)&&r.inferred)
    if(!r.latin||/\b(cf\.|species\b|unknown\b)|^\w+ var$/i.test(r.latin))assert(r.inferred)
  }
  assert.equal(rows.length,trees.length)
  assert(rows.every((key,i)=>key===(trees[i][3]===2?'evergreen':'deciduous')))
  assert.deepEqual(types,[0,1,2].map(type=>trees.filter(t=>t[3]===type).length))
  assert.equal(centres.length,new Set(tiles).size)
  assert(centres.every(({tile,x,z,K,cover},index)=>{
    const [i,j]=tiles[index].split('_').map(Number)
    return tile===tiles[index]&&x===256*i+128&&z===256*j+128&&K===1&&cover===1
  }))
}

export function survey(trees,manifest,readers,save){
  const tiles=[...new Set(manifest)].sort()
  let first
  return async(page,second)=>{
    const input={pairs,trees,tiles}
    if(second)for(const key in input)input[key]=input[key].toReversed()
    const result=await page.evaluate(input=>{
      const qa=walk.phenologyQA,s=qa.service
      const nor=s.identify({latin:'Acer platanoides',common:'Maple, sugar'})
      const larch=s.identify({latin:'Larix',type:2})
      if(s.plant(nor.key).K!==0||s.plant(larch.key,s.at(Date.UTC(2026,10,15,17))).cover!==0)
        throw Error('Conflicting identity dates')
      return qa.inventory(input)
    },input)
    verify(result,input.trees,input.tiles)
    if(!second)first=result
    else{
      for(const key of ['identities','centres','rows'])result[key].reverse()
      assert.deepEqual(result,first)
      const checked=await page.evaluate(contracts,readers)
      assert.deepEqual(Object.keys(checked),readers)
      save('contracts',checked)
      save('inventory',result)
    }
    return {pairs:result.identities.length,weighted:result.weighted,blank:result.blank,
      conflicts:result.identities.filter(r=>r.conflict).length,rows:result.rows.length,
      types:result.types,centres:result.centres.length,contracts:second?readers.length:0}
  }
}
