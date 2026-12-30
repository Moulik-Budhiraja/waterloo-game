import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {grid} from '../../../src/things/world-streaming/ground.ts'
import {field,fallback} from '../../../src/things/fog-and-mist/basins.ts'
import assert from 'node:assert/strict'

export function pages(root){
  const base=join(root,'assets/things/world-streaming')
  const json=file=>JSON.parse(readFileSync(file,'utf8'))
  const {tiles}=json('public/assets/campus.json')
  const {version}=json(join(base,'start.json'))
  const unavailable=[],loaded=[]
  for(const key of tiles){
    try{
      const page=json(join(base,key+'.json'))
      assert.equal(page.key,key)
      assert.equal(page.version,version)
      const buffer=readFileSync(join(base,page.ground.url))
      const row=grid(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength))
      const [i,j]=key.split('_').map(Number),x=i*256+128,z=j*256+128
      const y=row.height[66*133+66]/100
      const sample=field((a,b)=>a===x&&b===z?y:fallback(a,b)).sample
      const q=sample(x,y+1,z)
      assert.equal(q.W,1)
      loaded.push({key,y,ids:q.sourceIds})
    }catch(error){
      if(error.code!=='ENOENT')throw error
      unavailable.push(key)
    }
  }
  assert.equal(loaded.length+unavailable.length,141)
  return {loaded,unavailable}
}
