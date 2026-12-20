import assert from 'node:assert/strict'

export function compare(expected,actual){
  const a=new Set(expected),b=new Set(actual)
  return {missing:[...a.difference(b)],orphans:[...b.difference(a)],
    duplicate:actual.filter((id,i)=>actual.indexOf(id)!==i),
    repeated:expected.filter((id,i)=>expected.indexOf(id)!==i)}
}

export function reconcile(expected,actual){
  for(const [id,approaches] of expected){
    assert(actual.has(id),'Omitted floor '+id)
    const diff=compare(approaches,actual.get(id))
    for(const [k,v] of Object.entries(diff))assert(!v.length,id+' '+k+' '+v[0])
  }
  for(const id of actual.keys())assert(expected.has(id),'Unexpected floor '+id)
}

export function faultTests(expected,actual){
  reconcile(expected,actual)
  const [floor,rows]=[...actual].find(([,rows])=>rows.length)
  const reject=(broken,id)=>assert.throws(()=>reconcile(expected,broken),e=>e.message.includes(id))
  reject(new Map(actual).set(floor,rows.slice(1)),rows[0])
  reject(new Map(actual).set(floor,[...rows,rows[0]]),rows[0])
  const omitted=new Map(actual)
  omitted.delete(floor)
  reject(omitted,floor)
  return {removed:rows[0],duplicate:rows[0],omitted:floor}
}
