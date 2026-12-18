import {readFileSync} from 'node:fs'
const {rows,routes}=JSON.parse(readFileSync(process.argv[2]))
console.log('id,type,x,z,permissive_m2,cardinal_m2,walk_m,painted_m,grass_m,mask_difference_m,wall_m,walk_limit_m,stop_limit_m,stop_reached')
for(const r of routes){
 const t=rows.find(t=>t.id===r.id)
 console.log([r.id,t.type,...t.point,t.permissiveM2,t.coverM2,r.length,r.painted,
  r.segments.filter(s=>s.surface===1).reduce((n,s)=>n+s.m,0).toFixed(3),
  r.mismatch,r.wall,r.limit,t.limit,!r.failed].join(','))
}
