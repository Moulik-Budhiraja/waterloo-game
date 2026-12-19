import {castFor,identityPages} from './cast.mjs'
import {readdirSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {legacy} from './queries.mjs'
const hash=b=>createHash('sha256').update(b).digest('hex')
const source=name=>readFileSync('public/assets/'+name)
const tile=x=>Math.floor(x/256)
function clip(points,axis,bound,sign,closed){
  const out=[]
  let a=closed?points.at(-1):points[0]
  for(const b of points){
    const inside=p=>(p[axis]-bound)*sign>=0
    if(inside(a)!==inside(b)){
      const c=[...a],t=(bound-a[axis])/(b[axis]-a[axis])
      c[axis]=bound
      c[1-axis]+=t*(b[1-axis]-a[1-axis])
      out.push(c)
    }
    if(inside(b))out.push(b)
    a=b
  }
  return out
}
function cut(points,[x,z,X,Z],closed){
  for(const [axis,b,s] of [[0,x,1],[1,z,1],[0,X,-1],[1,Z,-1]]){
    if(!points.length)break
    points=clip(points,axis,b,s,closed)
  }
  return points
}
function partition(c,p,a,{placements,treeOffsets,seats,routes,segments,markings,spans,cars}){
  const pages=new Map(),unplaced=[],expected=new Set()
  function add(layer,row,value,path,reach=0){
    const id=layer+':'+row
    if(expected.has(id))throw Error('Duplicate source '+id)
    expected.add(id)
    if(!path?.length){unplaced.push({id,row,value});return}
    const point=typeof path[0]==='number'
    const pts=point?[path]:path
    const xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1])
    const lo=n=>point&&!reach?tile(n):Math.ceil((n-reach)/256)-1
    const polygon=['areas','blocks','shops','rooms','patches'].includes(layer)
    for(let i=lo(Math.min(...xs));i<=tile(Math.max(...xs)+reach);i++)
      for(let j=lo(Math.min(...zs));j<=tile(Math.max(...zs)+reach);j++){
        const key=i+'_'+j,box=[256*i,256*j,256*i+256,256*j+256]
        const rows=pages.get(key)??[]
        let piece=value
        if(!point&&pts.length>1&&['streets','drives','paint','curbs','cables','areas','patches'].includes(layer)){
          const {p,holes,...meta}=Array.isArray(value)?{}:value
          const parts=polygon?[cut(pts,box,true)]:pts.slice(1).map((q,k)=>cut([pts[k],q],box,false)).filter(q=>q.length>1)
          if(!parts.some(q=>q.length))continue
          piece={...meta,parts,holes:holes?.map(h=>cut(h,box,true)).filter(h=>h.length),parent:id,ends:[pts[0],pts.at(-1)]}
        }
        rows.push({id,row,value:piece,offset:layer==='trees'?treeOffsets[row]:undefined})
        pages.set(key,rows)
      }
  }
  for(const [name,list] of Object.entries({...c,...c.streetPlan})){
    if(!Array.isArray(list)||['tiles','center'].includes(name))continue
    list.forEach((v,n)=>add(name,n,v,name==='supplies'?c.streetPlan.cables[v[0]]:v.p??v,
      name==='trees'?v[2]:name==='blocks'?v.h:name==='parking'?v.n*v.w+v.d:name==='props'?4:v.w??0))
  }
  spans.forEach((v,i)=>add('streetSpan',i,v,[v.x,v.z],v.len*.5+v.line.w))
  segments.forEach((v,i)=>add('roadSegment',i,v,v.p,1.45))
  cars.forEach((v,i)=>add('parked',i,v,[v.x,v.z],4))
  markings.forEach((v,i)=>add('marking',i,v,[v.x,v.z],4))
  seats.forEach(v=>add('seat',v.id,v,[v.x,v.z],84))
  routes.forEach((v,i)=>add('walk',i,v,v.path.path,112))
  placements.forEach((v,n)=>add('scatter',n,v,v.p,4))
  for(const file of readdirSync('public/assets/lights').sort()){
    const id=Number(file.split('_')[0]),block=c.blocks.find(b=>b.id===id)
    add('lights',file,{id,file},block?.p)
  }
  for(const [key,v] of Object.entries(a))add('assembly',key,v,c.blocks.find(b=>b.ref&&key.startsWith(b.ref+'-'))?.p)
  const homes=new Map(p.households.map(h=>[h.id,c.blocks.find(b=>b.id===h.home)?.p]))
  const people=new Map(p.people.map(q=>[q.id,q.household]))
  for(const [name,list] of Object.entries(p))if(Array.isArray(list))list.forEach((v,n)=>
    add(name,n,v,homes.get(v.household??people.get(v[0])??v.id)?.[0]))
  for(const r of unplaced)expected.delete(r.id)
  for(const rows of pages.values()){
    const seen=new Set()
    for(const r of rows){
      if(seen.has(r.id))throw Error('Duplicate page member '+r.id)
      seen.add(r.id);expected.delete(r.id)
    }
  }
  if(expected.size)throw Error('Missing partition members: '+[...expected].join(', '))
  return {pages,unplaced}
}
export function pack(root,reverse=false){
  const out=join(root,'assets/things/world-streaming')
  mkdirSync(out,{recursive:true})
  const names=['campus.json','assembly.json','population.json','ground.bin','cover.bin']
  const inputs=Object.fromEntries((reverse?[...names].reverse():names).map(n=>[n,source(n)]))
  const [c,a,p]=names.slice(0,3).map(n=>JSON.parse(inputs[n]))
  const h=inputs['ground.bin'],s=inputs['cover.bin'],w=c.groundSize
  const recorded=legacy(c,a,h,s)
  const {pages,unplaced}=partition(c,p,a,recorded)
  const covered=new Set(c.tiles),keys=new Set(pages.keys())
  for(const k of covered){
    const [i,j]=k.split('_').map(Number)
    for(let x=i-3;x<=i+3;x++)for(let z=j-3;z<=j+3;z++)keys.add(x+'_'+z)
  }
  function put(name,b){
    const digest=hash(b),url=digest+'.'+name
    writeFileSync(join(out,url),b)
    return {url,bytes:b.length,digest}
  }
  const directory=[]
  for(const key of [...keys].sort()){
    const [i,j]=key.split('_').map(Number),x=i*256,z=j*256
    const page={schema:1,key,bounds:[x,z,x+256,z+256],covered:covered.has(key)}
    if(covered.has(key)){
      const data=Buffer.alloc(133*133*2+512*256)
      for(let k=0;k<133;k++)h.copy(data,k*266,2*((z/2+910+k)*w+x/2+910),2*((z/2+910+k)*w+x/2+1043))
      for(let k=0;k<512;k++){
        const base=((z+1792)*2+k)*3584+x+1792
        s.copy(data,133*266+k*256,base,base+256)
      }
      page.ground=put('bin',data)
      page.land=put('png',source('land/'+key+'.png'))
    }
    page.providers=covered.has(key)?['ground','land']:[]
    if(pages.has(key))page.providers.push(...new Set(pages.get(key).map(r=>r.id.split(':')[0]).sort()))
    if(pages.has(key))page.records=put('json',Buffer.from(JSON.stringify(pages.get(key))))
    directory.push(page)
  }
  // Preserve the aerial mesh's arbitrary UV samples, including survey margins.
  const overview=[]
  for(let i=-4;i<4;i++)for(let j=-4;j<4;j++){
    const raster=Buffer.alloc(257*257*2)
    for(let z=0;z<=256;z++)for(let x=0;x<=256;x++){
      const u=Math.max(0,Math.min(w-1,912+i*256+x)),v=Math.max(0,Math.min(w-1,912+j*256+z))
      raster.writeInt16LE(h.readInt16LE(2*(v*w+u)),2*(z*257+x))
    }
    overview.push({key:i+'_'+j,raster:put('bin',raster)})
  }
  const queries=put('bin',recorded.buf)
  const owners=put('json',Buffer.from(JSON.stringify(unplaced)))
  const cast=put('json',Buffer.from(JSON.stringify({...castFor(p),
    routeLimit:1+Math.max(...recorded.routes.map(r=>r.path.tag)),
    riderStart:1+Math.max(...recorded.seats.filter(s=>s.id<190000).map(s=>s.id))})))
  const identities=identityPages(p)
  const buckets=new Map()
  for(const batch of identities){
    const keys=new Set(batch.people.map(person=>{
      if(!/^p[0-9]+$/.test(person.id))throw Error('Invalid person '+person.id)
      return Math.floor(Number(person.id.slice(1))/64)
    }))
    for(const k of keys){
      if(!buckets.has(k))buckets.set(k,[])
      buckets.get(k).push(batch)
    }
  }
  const roles=new Map()
  for(const [ns,list] of [['walk',recorded.routes],['seat',recorded.seats]])for(const item of list){
    const n=item.path?.tag??item.id,k=Math.floor(n/64)
    if(!roles.has(k))roles.set(k,{})
    roles.get(k)[n]=[ns,item.identity.k,item.identity.slot]
  }
  const version=hash(JSON.stringify([directory,queries,owners,overview,cast,hash(inputs['population.json'])]))
  for(const [k,rows] of roles){
    const ref=put('json',Buffer.from(JSON.stringify(rows)))
    writeFileSync(join(out,'roles-'+k+'.json'),JSON.stringify({version,ref}))
  }
  for(const [k,rows] of buckets){
    const ref=put('json',Buffer.from(JSON.stringify(rows)))
    writeFileSync(join(out,'identity-'+k+'.json'),JSON.stringify({version,ref}))
  }
  // Explicit offline/QA enumeration. Never referenced by the startup header.
  writeFileSync(join(out,'catalogue.json'),JSON.stringify({version,families:identities,routes:recorded.routes,seats:recorded.seats}))
  for(const page of overview)writeFileSync(join(out,'view-'+page.key+'.json'),JSON.stringify({...page,version}))
  for(const page of directory)writeFileSync(join(out,page.key+'.json'),JSON.stringify({...page,version}))
  writeFileSync(join(out,'start.json'),JSON.stringify({schema:1,version,width:w,span:256,origin:[0,0],start:[57.8,58.1],queries,owners,cast}))
  return {version,count:covered.size,bytes:names.reduce((n,k)=>n+inputs[k].length,0),unplaced:unplaced.length}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(pack(process.argv[2]??'public'))
