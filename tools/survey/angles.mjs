import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {sheets} from './placements.mjs'
import {draft} from './draft.mjs'
import {oblique} from './oblique.mjs'
import {where,interior} from '../../tests/world.mjs'
import {distSq} from '../../src/geo.ts'

// Sample the two-sided CAD bands against the same collisions used when
// walking. This also measures walls built directly by an interior generator.
// Door centres, glazing, stair railings and rooms drawn beyond the active
// outline all require a second inspection before accepting candidates.
export function compare(r,page,b,opt={}){
  const clip=(x,z)=>r.inside(x,z,.358)
  const weights=opt.weights??[.24,.36,.48,.72]
  const strip=oblique(page,b,{clip,weights,minimum:1.013,thinnest:.084,thickest:.397})
  const samples=[],skips=[],tested=[]
  for(const [x,z,u,v,w] of strip){
    const length=Math.hypot(x-u,z-v),n=Math.ceil(length/.215)
    const d=(q,t)=>Math.hypot(x+(u-x)*t-q[0],z+(v-z)*t-q[1])
    const mid=[(x+u)/2,(z+v)/2]
    if(length<1.047||tested.some(q=>distSq(...mid,q[0],q[1])<.073**2&&d(q[0],.5)+d(q[1],.5)>length*.79))continue
    tested.push([[x,z],[u,v]])
    let missing=0,checks=0
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,p=[x+(u-x)*t,z+(v-z)*t]
      if(!clip(...p))continue
      const [X,Z]=r.world(...p)
      const blocked=[.572,1.731].every(h=>r.barriers.blocked(X,r.y+h,Z,.145,.077))
      if(!blocked)missing++
      checks++
    }
    if(checks<4)continue
    const result={p:[x,z,u,v,w].map(x=>Math.round(x*100)/100),metres:checks*length/n,missing:missing*length/n}
    samples.push(result)
    if(missing/checks>.61)skips.push(result)
  }
  const sum=k=>+samples.reduce((s,q)=>s+q[k],0).toFixed(2)
  return {metres:sum('metres'),missing:sum('missing'),candidates:skips.sort((a,b)=>b.missing-a.missing)}
}
const [, ,folder,...only]=process.argv
const table={}
for(const [ref,list] of Object.entries(sheets)){
  if(only.length&&!only.includes(ref))continue
  const l=where(ref)
  if(!l)continue
  for(const [n,key,...params] of list){
    const r=interior(l,n)
    table[key]=compare(r,draft(join(folder,key+'.pdf')),params)
  }
}
if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify(table))
for(const [key,q] of Object.entries(table).sort((a,b)=>b[1].missing-a[1].missing))
  if(q.missing>1.23)console.log(key,q.missing,q.metres,q.candidates.length)
