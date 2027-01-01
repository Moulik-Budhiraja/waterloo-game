// Node 24, from source. Compare the checked-in survey with the actual facade emitter.
import {readFileSync,globSync} from 'node:fs'
import {data,plan,ground,phys} from '../../../../tests/world.mjs'
import {addressNumbers} from '../../../city-address.mjs'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {citySkin} from '../../../../src/city-skin.ts'
import {mounts} from '../../../../src/things/door-handling/mounts.ts'
import {local,inRing} from '../../../../src/geo.ts'
import additional from './additional.json' with {type:'json'}
import evidence from './addresses.json' with {type:'json'}
import {parse} from '../../../things/building-classification/pages.mjs'

const json=f=>parse(readFileSync(f))
const points=json('tools/city-address.json'),numbers=addressNumbers(data.blocks,points)
const group=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
function cells(dir){
 const path='public/assets/things/'+dir+'/'
 const all=json(path+'manifest.json').cells.flatMap(c=>json(path+c.file).rows)
 const rows=[...new Map(all.map(r=>[r.id,r])).values()]
 console.log(dir,all.length,rows.length,group(rows,r=>r.city))
 return rows
}
const classes=cells('building-classification/placements/footprints')
for(const dir of ['campus-building-registry/placements/places','campus-building-registry/placements/entrances','landmark-register/placements/sites','street-furniture-survey/placements/mailboxes-and-parcel-lockers'])cells(dir)
console.log('heritage outline links',Object.keys(json('public/assets/things/kitchener-heritage-districts/manifest.json').links).length)
console.log('classification',group(classes,r=>r.attributes.addresses.length))
const layouts=plan.layouts.filter(l=>l.b.city),marked=layouts.filter(l=>l.b.city.number)
console.log(data.date,data.blocks.length,data.shops.length,layouts.length,points.length,Object.keys(numbers).length,marked.length,
 marked.filter(l=>numbers[l.b.id]?.[2]!==l.b.city.number).length,group(marked,l=>l.b.city.number.length),group(marked,l=>l.b.city.style))
const extra=new Set(additional.map(r=>r[0]))
const ids=new Set(evidence.buildings.map(b=>b[2]))
for(const near of [true,false]){
 const stats={addedProbes:0,addedBlocked:0,plates:0,glyphs:0,boxes:0,numberedBoxes:0,extras:[],wrong:[],probes:0,blocked:0}
 const doors=[],special=[],far=[]
 for(const l of layouts){
   const m=new Batch(),letters=[],positions=[],box=m.box
   m.box=function(...a){
    if(a[3]===.292&&a[4]===.25&&a[5]===.152&&a[6]===0x282e30){stats.boxes++;if(l.b.city.number)stats.numberedBoxes++}
    return box.apply(this,a)
   }
   citySkin(m,l,plan,{poster:{sign(m,s,x,y,z,w,h,yaw,bg,fg,style){
     if(style==='civic'){letters.push(s);positions.push(m.world(x,y,z))}
   }}},near)
   const number=l.b.city.number
   if(letters.length){
    if(!near)far.push([l.b.id,letters.join('')])
    if(!mounts(m).length)special.push([l.b.id,letters.join('')])
    stats.plates++;stats.glyphs+=letters.length
    if(!number)stats.extras.push([l.b.id,letters.join('')])
   }
   if(near&&number&&letters.join('')!==number)stats.wrong.push(l.b.id)
   for(const {role,at,width,mode} of mounts(m)){
    doors.push([role,mode,number?'numbered':extra.has(l.b.id)?'candidate':'other'].join('/'))
    if(!number&&!extra.has(l.b.id))continue
    const {x,z,yaw}=at
    const probes=[.51,.90,1.29,1.68].map(d=>{
     const [u,v]=local(x,z,yaw,0,d)
     stats[number?'probes':'addedProbes']++
     if(phys.blocked(u,ground.at(u,v)+.28,v,.24))stats[number?'blocked':'addedBlocked']++
     return ground.surface(u,v)
    })
    if(l.b.id===219963692||ids.has(number)&&evidence.buildings.some(b=>b[2]===number&&String(point(b[4],b[5]))===String(numbers[l.b.id]?.slice(0,2)))){
     const a=classes.find(r=>r.attributes.legacy===l.b.id).attributes
     console.log(JSON.stringify({id:l.b.id,number,point:numbers[l.b.id],front:l.b.city.front,at,width,probes,positions,era:a.era,units:a.unitCount,confidence:a.basis.unitCount.confidence}))
    }
   }
 }
 if(near)console.log('no fixed mount',special)
 else console.log('far exceptions',far)
 console.log(near?'near':'far',stats,group(doors,k=>k))
}
const ring=json('tools/things/building-classification/placements/footprints/kitchener-geo.json').features[0].geometry.rings[0]
const k=evidence.buildings.find(b=>b[1]==='Kitchener')
console.log(evidence.outline,point(k[4],k[5]),inRing(k[4],k[5],ring),new Set(evidence.units.map(u=>u[1])).size,group(evidence.units,u=>u[1][0]))
console.log('Consumers',load().filter(i=>i.deps.includes('house-numbers-and-mailboxes')).map(i=>i.id))
const files=globSync('{src,tests,tools}/**/*.{mjs,ts,js,py}').filter(f=>!f.includes('/spec-house-numbers-and-mailboxes/')).sort()
for(const [tag,re] of Object.entries({civic:/\baddressPlate\b|['"]civic['"]|city\??\.number\b|city-address|addressNumbers/,emitter:/\b(citySkin|homeDoor|homeFacade|streetEntry|lobbyOpening|cityOutline)\b/,cache:/\bSigns\b|signs\.json|signage\.mjs|\bCitySkyline\b/}))
 console.log(tag,files.filter(f=>re.test(readFileSync(f,'utf8'))).join(' '))

// Optional input is the survey cache from tools/city-address.mjs. Reapply its
// actual filter before the join. Reusing its reduced output can hide ambiguity.
if(process.argv[2]){
 const dir=process.argv[2]
 const {regionKey}=await import('../../../city-region.mjs')
 const source=new Map()
 for(let i=0;;i++){
  const rows=json(dir+'/addr-'+regionKey+'-'+i+'.geojson').features
  for(const {geometry:g,properties:t} of rows)if(g)source.set(t.OBJECTID,{g,t})
  if(rows.length<1000)break
 }
 const fresh=[...source.values()].filter(({t})=>t.LifeStatus==='Active'&&t.IsPrimary==='Yes'&&t.AddressPointType==='Building')
 const pts=fresh.map(({t,g})=>[...point(...g.coordinates),String(t.AddressNumber)])
 const match=addressNumbers(data.blocks,pts)
 const added=Object.keys(match).filter(k=>!numbers[k])
 const changed=Object.keys(numbers).filter(k=>String(match[k])!==String(numbers[k]))
 const byId=new Map(layouts.map(l=>[String(l.b.id),l]))
 console.log('refetch',source.size,fresh.length,Object.keys(match).length,added.length,group(added,k=>byId.get(k)?.b.city.style),changed.map(k=>[k,numbers[k],match[k]]))
 const snapshot=added.map(k=>{
  const row=match[k],i=pts.findIndex(p=>String(p)===String(row))
  return [Number(k),fresh[i].t.OBJECTID,...row,fresh[i].t.FullStreetName]
 })
 console.log('matches additional.json',JSON.stringify(snapshot)===JSON.stringify(additional))
 console.log('additional sample',added.slice(0,5).map(k=>[k,match[k],fresh[pts.findIndex(p=>String(p)===String(match[k]))].t.FullStreetName,byId.get(k).b.city.front]))
}

// Independent direction screen. A road centreline is not a passable route.
const aliases={st:'street',rd:'road',ave:'avenue',dr:'drive',blvd:'boulevard',w:'west',e:'east',n:'north',s:'south',cres:'crescent',pl:'place',crt:'court',ct:'court'}
const norm=s=>s.toLowerCase().replaceAll('.','').split(/ +/).map(w=>aliases[w]??w).join(' ')
function frontage(id,name){
 const l=layouts.find(l=>l.b.id===id),m=new Batch()
 citySkin(m,l,plan,{poster:{sign(){}}},true)
 const mount=mounts(m)[0]
 if(!mount)return {id,status:'custom'}
 const {x,z,yaw}=mount.at
 let best
 for(const street of data.streets)if(street.type==='road'&&street.name&&norm(street.name)===norm(name)){
  for(let i=1;i<street.p.length;i++){
   const [a,b]=street.p[i-1],dx=street.p[i][0]-a,dz=street.p[i][1]-b
   const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
   const u=a+t*dx-x,v=b+t*dz-z,d=Math.hypot(u,v)
   if(!best||d<best.d)best={d,outward:u*Math.sin(yaw)+v*Math.cos(yaw),at:[u+x,v+z]}
  }
 }
 return {id,name,...best,status:!best?'no matching road':best.outward>0?'front half':'reverse'}
}
const checks=additional.map(([id,,,,,s])=>frontage(id,s))
console.log('additional direction',group(checks,c=>c.status),checks.filter(c=>c.status!=='front half').map(c=>c.id))
console.log([checks.find(c=>c.id===219963692),...[219956329,565144326,461743253,461743254].map(id=>frontage(id,'Lester St'))])
// A dry, static, four-connected capsule route to the named centreline.
// This cannot establish public rights, a sidewalk or a dynamic gate.
function approach(id,name){
 const {at}=frontage(id,name)
 const l=layouts.find(l=>l.b.id===id),m=new Batch()
 citySkin(m,l,plan,{poster:{sign(){}}},true)
 const {x,z,yaw}=mounts(m)[0].at
 const [x0,z0]=local(x,z,yaw,0,.60)
 const queue=[[0,0,0]],seen=new Set(['0,0'])
 for(const [i,j,n] of queue){
  const u=x0+i*.25,v=z0+j*.25,y=ground.at(u,v)
  if(phys.blocked(u,y+.14,v,.299,1.56)||phys.wet(u,v))continue
  if(Math.hypot(u-at[0],v-at[1])<=.30)return [id,n,n*.25]
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=i+di,b=j+dj,k=[a,b].join(',')
   if(seen.has(k)||Math.max(Math.abs(a),Math.abs(b))>112)continue
   const h=ground.at(x0+a*.25,z0+b*.25)
   if(Math.abs(h-y)>.18||phys.blocked(u+di*.125,(y+h)/2+.14,v+dj*.125,.299,1.56))continue
   seen.add(k);queue.push([a,b,n+1])
  }
 }
 return [id,'unreached']
}
console.log('static routes',...[219956329,565144326,461743253,461743254].map(id=>approach(id,'Lester St')),approach(219963692,'Columbia St W'))
