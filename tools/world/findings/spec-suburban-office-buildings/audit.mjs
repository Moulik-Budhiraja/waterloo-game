// Run from the synchronized game root. The census is a review queue, independent of the kit.
import {readFileSync,globSync} from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
import {plan,data,ground,phys} from '../../../../tests/world.mjs'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {local} from '../../../../src/geo.ts'
import {divide} from '../../../../src/things/storefront-kit/families.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const read=f=>parse(readFileSync(root+f,'utf8'))
const {cells}=read('manifest.json'),raw=cells.flatMap(c=>read(c.file).rows),byID=new Map()
for(const r of raw){
  if(byID.has(r.id)&&!isDeepStrictEqual(byID.get(r.id),r))throw Error(r.id)
  byID.set(r.id,r)
}
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const rows=[...byID.values()],block=r=>layouts.get(r.attributes.legacy)?.b
const group=(a,k)=>Object.fromEntries(Object.entries(Object.groupBy(a,k)).map(([x,y])=>[x,y.length]))
const offices=rows.filter(r=>r.attributes.type==='office')
const low=offices.filter(r=>block(r)?.levels>=1&&block(r).levels<=4)
const id='suburban-office-buildings'
console.log({date:data.date,cells:cells.length,raw:raw.length,distinct:rows.length,cities:group(rows,r=>r.city),
  offices:group(offices,r=>r.city),style:group(offices,r=>r.attributes.style),
  storeys:group(offices,r=>r.attributes.basis.storeys.confidence+'/'+r.attributes.storeys),
  mapped:group(offices,r=>block(r)?.levels),different:offices.filter(r=>block(r)?.levels!==r.attributes.storeys).length,
  low:low.length,skins:group(low,r=>block(r)?.city?.style),taller:offices.filter(r=>block(r)?.levels>4).map(r=>r.attributes.legacy),
  industrial:rows.filter(r=>r.attributes.type==='industrial').length,
  consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id)})
for(const r of low)console.log(r.attributes.legacy,block(r).name,block(r).levels,block(r).city?.style,block(r).kind)
const l=layouts.get(170097693),b=l.b,e=l.edges[0],door=lobbyDoor(b,e)
const at=local(e.x,e.z,e.yaw,door.x,.162)
const lot=data.parking.filter(p=>p.lot===270412007)
const run=w=>{const {clear,closer}=divide(w);return [w,clear.length,closer]}
const upper=l.edges.map(edge=>run(edge.length-.4))
const front=[-1,1].map(sign=>run(e.length/2-.2-.35-door.w/2+sign*door.x))
const n=upper.reduce((s,r)=>s+r[1],0)
console.log({area:rows.find(r=>r.attributes.legacy===b.id).attributes.area,roof:b.base+b.h,
  door,at,level:ground.at(...at),corners:b.p.map(p=>ground.at(...p)),upper,front,
  panes:3*n-upper[0][1]+front[0][1]+front[1][1],lotRows:lot.length,spaces:lot.reduce((s,p)=>s+p.n,0)})
for(const {type,w,p} of data.streets.filter(s=>s.p.some(([x,z])=>Math.hypot(x+461.75,z+902.04)<7))){
  let blocked=0,wet=0,points=0
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,n=Math.ceil(Math.hypot(dx,dz)/.1)
    for(let j=i===1?0:1;j<=n;j++){
      const a=x+dx*j/n,c=z+dz*j/n
      points++
      if(phys.blocked(a,ground.at(a,c)+.2,c))blocked++
      if(phys.wet(a,c))wet++
    }
  }
  console.log({type,w,p,points,blocked,wet})
}
// Keep the full caller inventory reproducible on the builder's revision.
if(process.argv.includes('--callers')){
  const files=globSync('{src,tools,tests}/**/*.{ts,mjs,js,py}').sort()
  const match=/\b(citySkin|cityOutline|CitySkyline|lobbyDoor|lobbyOpening|streetEntry|OFFICE_BAY|Architecture|detailAt|viewCast|clearGroup|170097693|270412007)\b|\.skyline\b|\b(?:phys|physics)\.(?:walls|headers|outdoor)\b|\.arch\.live\b|city\??\.front\b/
  for(const path of files)if(!path.includes('/spec-'+id+'/')&&match.test(readFileSync(path,'utf8')))console.log(path)
}
