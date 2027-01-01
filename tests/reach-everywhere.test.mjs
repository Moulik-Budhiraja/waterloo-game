import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {Worker} from 'node:worker_threads'

// Parts with no working spot, as 'building/level | label': why. Keep it empty
// unless only new art can make room for the hand.
const known=new Map()

test('a player can press every button and counter from somewhere they can stand',async()=>{
  const of=4,parts=await Promise.all(Array.from({length:of},async(_,slice)=>{
    const worker=new Worker(new URL('./reach-sweep.mjs',import.meta.url),{workerData:{slice,of}})
    const [found]=await once(worker,'message')
    await worker.terminate()
    return found
  }))
  const shut=parts.flatMap(p=>p.shut),name=line=>line.split(' | ').slice(0,2).join(' | ')
  assert.deepEqual(shut.filter(line=>!known.has(name(line))),[])
  assert.deepEqual([...known.keys()].filter(key=>!shut.some(line=>name(line)===key)),[],'fixed parts still on the list')
  // The sweep is worthless if it stops finding the parts.
  const kinds={}
  for(const p of parts)for(const [kind,n] of Object.entries(p.kinds))kinds[kind]=(kinds[kind]??0)+n
  const total=Object.values(kinds).reduce((a,b)=>a+b)
  assert.ok(total>=800,total+' parts')
  for(const kind of ['lift','snack','drink','bowl','meal','coffee','refill','reader','part'])assert.ok(kinds[kind],kind)
})
