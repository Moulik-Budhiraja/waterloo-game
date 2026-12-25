// Node 24, run from source. Probe the installed Plan and lower rooms without editing them.
import {readFileSync,readdirSync} from 'node:fs'
import {where,interior,phys,data} from '../../../../tests/world.mjs'
import {inRing} from '../../../../src/geo.ts'
const areas=data.areas.filter(a=>a.type==='water'),lines=data.streets.filter(a=>a.type==='stream')
console.log(data.date,{areas:areas.length,lines:lines.length,tiles:new Set(data.tiles).size})
for(const a of areas.filter(a=>a.name)){
  const p=a.p,xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
  const x0=Math.floor(Math.min(...xs)),z0=Math.floor(Math.min(...zs))
  const x1=Math.max(...xs),z1=Math.max(...zs)
  let wet=0,swim=0,first
  for(let x=x0+.5;x<=x1;x++)for(let z=z0+.5;z<=z1;z++){
    if(!inRing(x,z,p)||a.holes?.some(h=>inRing(x,z,h))||!phys.wet(x,z))continue
    first??=[x,z]
    wet++
    if(phys.swimmable(x,z))swim++
  }
  console.log(a.name,{first,wet,swim})
}
for(const [ref,x,z,w,d] of [['PAC',39.116,-1.531,22.86,12.54],['WMRC',68.827,52.24,20.202,21.324]]){
  const r=interior(where(ref),1)
  const hits=[[x-w/2,z],[x+w/2,z],[x,z-d/2],[x,z+d/2]].map(([a,b])=>{
    const [u,v]=r.world(a,b)
    return r.barriers.blocked(u,r.y+.14,v,.29,1.32)
  })
  console.log(ref,r.y,r.world(x,z),hits,phys.swimmable(...r.world(x,z)))
}
const deps=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)).filter(i=>i.deps?.includes('surface-swimming')).map(i=>i.id))
console.log(deps.length,deps.sort())
for(const base of ['src','tests','tools']){
  for(const f of readdirSync(base,{recursive:true}).sort()){
    if(!/\.(ts|m?js|py|sh|html)$/.test(f)||f.startsWith('world/findings/spec-surface-swimming/'))continue
    const code=readFileSync(base+'/'+f,'utf8')
    const hits=[...new Set(code.match(/\b(?:swim|swimming|swimmable|swimDepth|swimPhase|armPhase|swimSurface|acceptSwim|dive|coveClearance)\b/g))]
    if(hits.length)console.log(base+'/'+f,hits.join(','))
  }
}
