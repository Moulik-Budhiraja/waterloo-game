import type {VehicleCatalogue} from './index.ts'
import {classes,matrices,pools} from './registrations.ts'
import {production,fuels} from './production.ts'
import {allocate} from './distribution.ts'
import {fraction,add,scale,choose,type Share} from './exact.ts'

function equal(actual:unknown,expected:unknown,label:string){
  if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(label+' '+JSON.stringify(actual))
}
const sum=(a:Share[])=>a.reduce(add,fraction(0))
export function proof(api:VehicleCatalogue,n:number,reverse:boolean){
  const rows=api.rows()
  const planned=[...production()]
  if(reverse)planned.reverse()
  if(n===4){
    const counts=pools.map((pool,i)=>{
      const matrix=matrices[pool],total=matrix.flat().reduce((a,b)=>a+b)
      equal(total,[9356028,3894,7654,11548][i],pool)
      const cells=classes.map(category=>Object.values(fuels).map(fuel=>{
        const group=rows.filter(r=>r.class===category&&r.fuel===fuel)
        return scale(sum(group.map(r=>r.shares![pool].share)),total,1)
      }))
      equal(cells,matrix.map(row=>row.map(x=>fraction(x))),pool+' cells')
      equal(sum(rows.map(r=>r.shares![pool].share)),fraction(1),pool+' mass')
      const plugins=matrix.reduce((v,row)=>v+row[2]+row[4],0)
      equal(plugins,[221558,632,964,1596][i],pool+' plugins')
      return {pool,total,plugins,cells}
    })
    const residual=api.audit().fleet!.stock.all-counts[0].total
    equal(residual,847,'residual')
    const leaders=[['X',2,77556,255656],['bare',1,31774,171774],['F',7,133857,253857]] as const
    const preferences=leaders.map(([segment,no,num,den])=>{
      const group=api.rows({segment,fuel:'petrol',year:2026}).filter(r=>'no' in r)
      const total=sum(group.map(r=>r.shares!.joint.share))
      const line=group.filter(r=>r.no===no)
      const relative=(a:typeof group)=>scale(sum(a.map(r=>r.shares!.joint.share)),total.denominator,total.numerator)
      equal(relative(line),fraction(num,den),segment)
      for(const grade of ['Plain','Rise','Crest'])equal(relative(line.filter(r=>r.grade===grade)),fraction(num,3*den),grade)
      return {segment,share:relative(line)}
    })
    const x=planned.find(r=>r.no===2&&r.segment==='X'&&r.first===2019&&r.grade==='Rise'&&r.fuel==='petrol')!
    const fourth={...x,id:x.id+'-test',grade:'Test'}
    const extended=[...planned,fourth],weights=allocate(extended)
    equal(weights.get(fourth.id)!.joint.share,scale(api.model(x.id,1)!.shares!.joint.share,3,4),'fourth trim')
    const targets=Object.entries({ev:4.33,hatch06:15.77,pickup:6.65,sedan:10.30,exotic:3.20}).map(([profile,time])=>{
      const group=rows.filter(r=>r.profile===profile)
      equal(group.length>0&&group.every(r=>r.targets?.['0–100 s']===time),true,profile)
      return {profile,time,count:group.length}
    })
    return {counts,preferences,residual,targets,fourth:weights.get(fourth.id)!.joint.share}
  }
  const picks=[0,.249,.25,1].map(u=>choose([1,2,3,4],i=>fraction([0,1,3,0][i-1]),u)!.item)
  equal(picks,[2,2,3,3],'interval')
  const rejected=[-.001,1.001,NaN].map(u=>{
    try{api.draw('light',u);return false}catch(e){return e instanceof RangeError}
  })
  equal(rejected,[true,true,true],'invalid')
  const ref=rows.find(r=>r.host==='sedan')!
  const paint=[0,.279,.281,.5,1].map(u=>api.paint(ref,u)?.name)
  equal(paint,['white','white','black','grey','violet'],'paint')
  const unavailable=api.draw('convertible',.37,{requiredBody:true})
  equal(unavailable.status,'unavailable','body')
  equal(api.draw('pickup',1,{fuel:'plug-in'}).status,'empty','pickup')
  let failure=''
  try{allocate(planned.filter(r=>r.class!=='van'||r.fuel!=='electric'))}catch(e){failure=String(e)}
  equal(failure.includes('stock van electric 1050 missing'),true,'van')
  const restored=api.draw('van',.5,{fuel:'electric'})
  equal(restored.status,'ok','restore')
  return {picks,rejected,paint,unavailable,failure,restored}
}

import {inventory,visitors,pairs} from './inventory.ts'
import {owners,required,roster} from './global.ts'
import {parking} from '../vehicle-framework/parking.ts'
export function finalProof(api:VehicleCatalogue,n:number,reverse:boolean){
 const rows=api.rows(),digest=api.release().pointer?.digest
 const hosts=Object.keys(api.audit().report!.hosts as object)
 equal(owners(required,hosts),{missing:[],ambiguous:[]},'hosts')
 if(n===6){
  const tokens=new Set(rows.map(r=>r.token)),lines=new Set(rows.map(r=>r.make+'/'+r.token))
  equal([tokens.size,lines.size,inventory.consumers.length],[41,152,87],'coverage')
  const bodies=[0,0,0,0],trim=[0,0,0,0]
  for(const p of reverse?[...parking].reverse():parking){
   const row=api.forLegacy('parked',p.record)!
   equal(row.host,p.model,p.record)
   bodies[p.body]++;trim[['normal','electric','worn','rare'].indexOf(row.tag)]++
   if(api.forLegacy('parked',p.source)!==row)throw Error(p.record)
  }
  equal({bodies,trim},{bodies:inventory.counts.bodies,trim:inventory.counts.trim},'parked')
  const fixtures=Object.fromEntries(inventory.consumers.map(id=>{
   const r=rows.find(r=>r.family===id)??api.forLegacy('parked','parked:6258')!
   const p=api.project(id,r)!
   equal([p.vacancy,p.cargo,p.accessible,p.standing],[null,null,null,null],id)
   return [id,{fixture:r.id,adapter:!inventory.absent.includes(id)}]
  }))
  equal(new Set(pairs.map(String)).size,37,'visitor lines')
  return {digest,tokens:tokens.size,lines:lines.size,fixtures,hosts,counts:inventory.counts,planned:rows.filter(r=>!r.installed).length}
 }
 const listings=[...visitors]
 if(reverse)listings.reverse()
 for(const v of listings){
  const row=api.visitor(v)!,i=visitors.indexOf(v)
  equal(row.id,'visitor-'+i,'visitor')
  equal([('no' in row)&&row.no,row.token],pairs[i],'line')
 }
 const samples=[0,20,2].map(i=>{
  const r=api.forLegacy('visitor',String(i))!
  return [r.make,r.token,r.usedCents/100,r.year,'evidence' in r&&(r.evidence as typeof visitors[number]).km]
 })
 equal(samples.map(a=>a.slice(0,3)),[['ruskell','X',8999],['ruskell','X',3499],['neraku','',7985]],'asks')
 equal(samples[2].slice(3),[2013,244832],'mileage')
 equal(api.forLegacy('visitor','52'),null,'unknown')
 const [a,b]=rows.filter(r=>r.class==='truck')
 const units=[{unit:'a',id:a.id},{unit:'b',id:a.id},{unit:'c',id:b.id}]
 const shares=roster([...units,units[0]])
 equal(shares,roster(units),'dedup')
 equal([shares[a.id],shares[b.id],a.share,b.share],[fraction(2,3),fraction(1,3),fraction(0),fraction(0)],'truck')
 const fault=owners(required,[...hosts.slice(1),hosts[1]])
 equal(fault,{missing:[hosts[0]],ambiguous:[hosts[1]]},'fault')
 equal(api.release().pointer?.digest,digest,'digest')
 return {samples,shares,fault,digest}
}
