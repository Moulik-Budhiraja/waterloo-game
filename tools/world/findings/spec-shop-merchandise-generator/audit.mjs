// From source, count the legacy drink packs by their five consecutive posts.
import {venues,interior,site,data,plan,labels} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {storeys} from '../../../../src/levels.ts'
import {Batch} from '../../../../src/mesh.ts'
import {load} from '../../wishlist.mjs'
import {readFileSync,readdirSync} from 'node:fs'
const calls={}
for(const file of readdirSync('src').filter(x=>x.endsWith('.ts'))){
 const hits=readFileSync('src/'+file,'utf8').match(/^\s+beverage\(r,/gm)
 if(hits)calls[file]=hits.length
}
const old=Batch.prototype.post, rows=[]
let count=0,seq=[]
// Count illustrated panels, not products behind those panels. Match the distinctive
// outer boxes of clothes, wrapped trays and rice sacks separately.
const panels={},objects={rack:0,fold:0,tray:0,rice:0}
const sign=labels.poster.sign,box=Batch.prototype.box
labels.poster.sign=function(batch,name,...rest){
 const kind=/^(toiletries|grocery|cold|wellness|snacks|books) [012]$/.exec(name)?.[1]
 if(kind)panels[kind]=(panels[kind]||0)+1
 return sign.call(this,batch,name,...rest)
}
const signatures={0.082:[0.134,0.456,'rack'],0.597:[0.061,0.37,'fold'],0.431:[0.079,0.689,'tray'],0.633:[0.156,0.747,'rice']}
Batch.prototype.box=function(...args){
 const key=signatures[args[3]]
 if(!key||args[4]!==key[0]||args[5]!==key[1])return box.apply(this,args)
 objects[key[2]]++
 return box.apply(this,args)
}
Batch.prototype.post=function(...args){
 seq.push(args[3])
 if(seq.length>5)seq.shift()
 if(seq.join(',')==='0.152,0.051,0.038,0.023,0.071')count++
 return old.apply(this,args)
}
try{
 for(const l of venues)for(const level of storeys(l)){
  count=0
  seq=[]
  const r=interior(l,level)
  const points=actions(r).filter(q=>q.product)
  rows.push({id:l.b.id,level,marked:!!l.b.shop,count,points:points.length,drinks:points.filter(p=>p.product==='drink').length})
 }
}finally{Batch.prototype.post=old;Batch.prototype.box=box;labels.poster.sign=sign}
const sum=k=>rows.reduce((n,r)=>n+r[k],0)
const shops=plan.layouts.filter(l=>l.b.shop)
const exterior=[...new Set([...site.points.cells.values()].flat())].filter(p=>p.product)
const deps=load().filter(i=>i.deps.includes('shop-merchandise-generator'))
const profiles=readFileSync('design/specs/shop-stock-and-assortment.md','utf8').split('## Coverage')[1].split('## Art direction')[0].match(/^\d+\. /gm)
console.log(JSON.stringify({panels,objects,date:data.date,shops:data.shops.length,visitable:shops.filter(l=>l.b.visit).length,venues:venues.length,levels:rows.length,indoor:sum('points'),drinks:sum('drinks'),exterior:exterior.map(q=>q.product),coolerLevels:rows.filter(r=>r.count).length,packs:sum('count'),max:Math.max(...rows.map(r=>r.count)),lazeez:rows.filter(r=>r.id===39606058),profiles:profiles.length,consumers:deps.length,calls,total:Object.values(calls).reduce((a,b)=>a+b,0)}))
