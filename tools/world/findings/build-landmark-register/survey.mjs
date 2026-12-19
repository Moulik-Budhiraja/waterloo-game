// node tools/world/findings/build-landmark-register/survey.mjs ../Waterloo.osm.pbf ../index.bin
// Dated extract from https://download.bbbike.org/osm/bbbike/Waterloo/Waterloo.osm.pbf
// © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
import {readFileSync} from 'node:fs'
import {inflateSync} from 'node:zlib'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'

const data=readFileSync(process.argv[2])
const digest=createHash('sha256').update(data).digest('hex')
assert.equal(digest,'162231d11ccc1e7ea390eb6404f5c9dcaa590a468835526354e77ccf5782995c')
function numbers(b){
  const out=[]
  let n=0,k=1
  for(const byte of b){
    n+=(byte&127)*k
    if(byte<128){out.push(n);n=0;k=1}else k*=128
  }
  assert.equal(k,1)
  return out
}
function fields(b){
  let i=0
  function next(){
    let n=0,k=1
    while(i<b.length){
      const v=b[i++]
      n+=(v&127)*k
      if(v<128)return n
      k*=128
    }
    throw Error('Short field')
  }
  const out={}
  while(i<b.length){
    const key=next(),type=key%8
    let value
    if(type===0)value=next()
    else{
      assert.equal(type,2)
      const size=next()
      value=b.subarray(i,i+size)
      assert.equal(value.length,size)
      i+=size
    }
    ;(out[key>>3]??=[]).push(value)
  }
  return out
}
const refs=load().filter(x=>x.deps.includes('landmark-register')).map(x=>({
  item:x.id,title:x.title,kind:x.kind,keys:(x.refs??[]).flatMap(u=>u.match(/openstreetmap\.org\/((way|node|relation)\/\d+)/)?.[1]??[])
}))
const sites=refs.filter(x=>['landmark','asset'].includes(x.kind))
const keys=new Set(sites.flatMap(x=>x.keys))
const delta=n=>n%2?-(n+1)/2:n/2
function series(b){
  let n=0
  return numbers(b??[]).map(v=>n+=delta(v))
}
const points=new Map(),objects=new Map()

for(let pos=0;pos<data.length;){
  const length=data.readUInt32BE(pos)
  pos+=4
  const head=fields(data.subarray(pos,pos+length))
  pos+=length
  const size=head[3][0],blob=fields(data.subarray(pos,pos+size))
  pos+=size
  if(head[1][0].toString()!=='OSMData')continue
  const block=fields(blob[1]?.[0]??inflateSync(blob[3][0]))
  const strings=fields(block[1][0])[1].map(v=>v.toString())
  for(const group of block[2]){
    const g=fields(group)
    for(const dense of g[2]??[]){
      const d=fields(dense),pairs=numbers(d[10]?.[0]??[])
      const xs=series(d[9][0]),ys=series(d[8][0]),info=fields(d[5]?.[0]??[]),versions=numbers(info[1]?.[0]??[])
      let id=0,i=0,j=0
      for(const delta of numbers(d[1][0])){
        id+=delta%2?-(delta+1)/2:delta/2
        const xy=[xs[j]/1e7,ys[j]/1e7]
        points.set(id,xy)
        if(pairs[i]){
          const tags={}
          while(pairs[i])tags[strings[pairs[i++]]]=strings[pairs[i++]]
          objects.set('node/'+id,{tags,xy,v:versions[j]})
        }else if(keys.has('node/'+id))objects.set('node/'+id,{tags:{},xy,v:versions[j]})
        i++;j++
      }
    }
    for(const [field,type] of [[1,'node'],[3,'way'],[4,'relation']]){
      for(const bytes of g[field]??[]){
        const f=fields(bytes),id=f[1][0]
        const vals=numbers(f[3]?.[0]??[])
        const tags=Object.fromEntries(numbers(f[2]?.[0]??[]).map((k,i)=>[strings[k],strings[vals[i]]]))
        const ids=series(f[type==='relation'?9:8]?.[0]),v=fields(f[4]?.[0]??[])[1]?.[0]
        const roles=numbers(f[8]?.[0]??[]),types=numbers(f[10]?.[0]??[])
        const members=type==='relation'?ids.map((n,i)=>[["node","way","relation"][types[i]]+'/'+n,strings[roles[i]]]):ids
        objects.set(type+'/'+id,{tags,v,members})
      }
    }
  }
}
import {serialize} from 'node:v8'
import {writeFileSync} from 'node:fs'
writeFileSync(process.argv[3],serialize({points,objects,refs,digest}))
console.log(points.size,objects.size,objects.get('way/43251385').v)
