// From the source root. Count distinct physical candidates, not tenants or occupied bays.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const root='public/assets/things/building-classification/placements/footprints/'
const sites=new Map(), counts={}, entrances={}, totals=[0,0,0,0,0,0]
const kit={'student-residence':[3,1,1,1,0,0],retail:[4,1,0,1,1,1],industrial:[8,1,1,1,2,1],warehouse:[8,1,1,1,2,1]}
for(const f of readdirSync(root).filter(f=>/^-?\d+_-?\d+_[0-9a-f]+\.json$/.test(f)).sort()){
 for(const row of parse(readFileSync(root+f)).rows)sites.set(row.id,row)
}
for(const {attributes:a,city} of sites.values()){
 if(!Object.hasOwn(kit,a.type)||a.condition!=='standing')continue
 const key=city+'/'+a.type
 counts[key]=(counts[key]??0)+1
 if(a.entrances?.length)entrances[key]=(entrances[key]??0)+1
 kit[a.type].forEach((v,i)=>totals[i]+=v)
}
console.log({sites:sites.size,counts,entrances,totals,consumers:load().filter(x=>x.deps.includes('moving-boxes-dollies-and-pallets')).map(x=>x.id)})

// Replay the capacity examples against the existing inventory, without a world save.
import assert from 'node:assert/strict'
import {createInventory,itemId,profiles,bin} from '../../../../src/things/inventory-and-ownership/index.ts'
import {parse} from '../../../things/building-classification/pages.mjs'
for(const masses of [[1500,1500],[19400],[19401],[25000],[25001]]){
 const s=createInventory(),id=itemId('fixture','carton'),owner='player'
 const units=[{key:'carton',owner,place:{anchor:'fixture',offsite:true},
  def:{kind:'carton',mass:600,hands:2,size:[400,300,300],bins:{inside:{...bin([390,290,280],25000,24),separate:true}}}},
  ...masses.map((mass,i)=>({owner,key:'b'+i,def:{...profiles.books,mass},place:{parent:id,slot:'inside',position:'site'+i}}))]
 if(masses[0]===25001){
  assert.throws(()=>s.register('fixture',1,{units}),/capacity/)
  console.log('25001 g payload refused')
  continue
 }
 s.register('fixture',1,{units})
 const req={actor:owner,minute:780,producer:'fixture',serial:1,changes:[{kind:'hold',id}],expected:{}}
 const p=s.preview(req),v=s.get(id)
 assert.equal(v.gross,600+masses.reduce((a,b)=>a+b,0))
 assert.equal(v.loads.inside.free,31668000-masses.length*250*190*70)
 assert.equal(p.status==='valid',v.gross<=20000)
 if(p.status==='valid'){
  assert.equal(s.commit({...req,expected:p.expected}).status,'committed')
  assert.equal(s.get(id).grip,2)
 }
 console.log(v.gross,'g gross,',v.loads.inside.free,'mm³ free, lift',p.status)
}
