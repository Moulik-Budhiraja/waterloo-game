// Run with Node 24 from the claimed source. These are observations, not leases.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,where,interior,navigation} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import city from '../../../things/landmark-register/city.json' with {type:'json'}
import places from './places.json' with {type:'json'}
const groups=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,v])=>[k,v.length]))
console.log('downstream',load().filter(q=>q.deps.includes('clinic-and-dental-office-interiors')).map(q=>q.id))
console.log(data.date,data.shops.length)
const icons=[...readFileSync('src/things/map-icon-set/campus.ts','utf8').matchAll(/\[(\d+),"(clinic|dental)",/g)].map(m=>+m[1])
for(const id of icons){
 const r=interior(where(id),1),n=navigation(r,.1),points=actions(r)
 console.log(id,r.l.b.shop,'metres',r.bounds.map(v=>+v.toFixed(4)),'main',n.main,'seats',points.filter(q=>q.seat!==undefined).length,'others',points.filter(q=>q.seat===undefined).map(q=>q.label))
}
const source=new Set(city.rows.flatMap(q=>q.sources))
for(const [name,rows] of Object.entries(places.rows)){
 const keys=new Set(rows.map(q=>q[0]))
 console.log(name,rows.length,keys.size,'in landmark sources',rows.filter(q=>source.has(q[0])).length,'medical-clinics',city.rows.filter(q=>q.city===name&&q.items.includes('medical-clinics')).length)
 console.log(groups(rows,e=>e[3]??('healthcare='+e[4])),'physiotherapist',rows.filter(e=>e[4]==='physiotherapist').length)
 console.log('icon numeric matches',rows.filter(e=>icons.includes(Number(e[0].split('/')[1]))).map(q=>q[0]))
}
console.log('total',new Set(Object.values(places.rows).flat().map(q=>q[0])).size)
console.log('local access')
for(const [id,points] of [[39606061,[[1.65,1.52],[.59,-1],[.59,-3],[.59,-4.6]]],[2100330006,[[-.41,1.17],[-1.43,1.17]]]]){
 const r=interior(where(id),1),n=navigation(r,.1)
 for(const p of points) console.log(id,p,n.component(p),r.world(...p))
}
// Recompute the caller inventory without relying on a git checkout.
import {readdirSync} from 'node:fs'
for(const root of ['src','tests','tools']){
 const files=readdirSync(root,{recursive:true}).filter(f=>/\.(ts|mjs)$/.test(f)&&!f.includes('spec-clinic-and-dental-office-interiors/'))
 for(const name of files.sort()){
  const text=readFileSync(root+'/'+name,'utf8')
  const uses=['shopShell','shopInterior','buildInterior','iconService','streetInterior','Reception bell','Queue number','Waterloo Walk-in Clinic','39606061','2100330006','2100280109','13336950045','39606020'].filter(s=>text.includes(s))
  if(uses.length)console.log(root+'/'+name,uses.join(', '))
 }
}
