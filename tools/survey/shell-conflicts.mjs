// Trace exterior collision lines through *each* occupied storey. A walkable
// point either side of an inherited wall is a candidate for a phantom wall.
// Include neighbours and street furniture so a neighbouring wing, tree or
// overhead passage can be distinguished from an inherited ground footprint.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {interior,venues,phys} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
const round=p=>p.map(x=>+x.toFixed(3))
const key=b=>b.ref||b.shop||b.name||b.id

export function conflicts(room,all=false){
  const {l,y,barriers}=room
  const [x,z,u,v]=room.bounds
  const at=room.world((x+u)/2,(z+v)/2)
  const results=[]
  const size=Math.hypot(u-x,v-z)/2+1
  for(const layer of all?['walls','outdoor']:['walls']){
    for(const line of new Set(phys[layer].grid.around(...at,size))){
      if(line.base>y+1.68||line.top<y+.135)continue
      const dx=line.b[0]-line.a[0],dz=line.b[1]-line.a[1],d=Math.hypot(dx,dz)
      const i=d?dx/d:1,j=d?dz/d:0,N=Math.max(1,Math.round(d/.274))
      const p=(t,k=0)=>[line.a[0]+dx*t-j*k,line.a[1]+dz*t+i*k]
      const local=t=>round(room.toRoom(p(t/N)))
      const free=q=>room.inside(...room.toRoom(q),.115)&&!barriers.blocked(q[0],y+.135,q[1],.148,1.541)
      let start
      for(let k=0;k<=N;k++){
        const t=(k+.5)/N,edge=line.r+.348
        if(k<N&&free(p(t))&&free(p(t,edge))&&free(p(t,-edge))){
          start??=k
          continue
        }
        if(start===undefined)continue
        const length=(k-start)/N*d
        if(length>.477||!d)results.push({a:local(start),b:local(k),
          owner:line.owner===l?'self':line.owner?key(line.owner.b):layer,length:+length.toFixed(3),r:line.r})
        start=undefined
      }
    }
  }
  return results
}

export function scan(keys=[],all=true){
  const issues=[]
  for(const l of venues){
    const id=key(l.b)
    if(keys.length&&!keys.includes(String(id))&&!keys.includes(String(l.b.id)))continue
    for(const floor of storeys(l)){
      const hits=conflicts(interior(l,floor),all)
      if(hits.length)issues.push({id,floor,hits,span:+hits.reduce((q,p)=>q+p.length,0).toFixed(3)})
    }
  }
  return issues.sort((a,b)=>b.span-a.span)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,...keys]=process.argv.slice(2)
  const records=scan(keys)
  writeFileSync(out,JSON.stringify(records)+'\n')
  console.log(records.length,'levels,',Math.round(records.reduce((n,r)=>n+r.span,0)),'metres to check')
  for(const q of records){
    const a=q.hits.toSorted((a,b)=>b.length-a.length)[0]
    console.log(q.id,q.floor,q.span,q.hits.length,a.owner,a.a.join(' '),a.b.join(' '))
  }
}
