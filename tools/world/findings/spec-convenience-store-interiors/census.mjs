// Pass the JSON output of spec-retail-shelving-and-displays/audit.mjs.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const audit=read(process.argv[2])
const source=read('public/assets/campus.json')
const rooms=audit.levels.filter(l=>/farah|shell|convenience/i.test(l.name)||l.id===143670689)
const fixtures=rooms.flatMap(l=>l.fixtures)
const flock=audit.levels.find(l=>l.id===43250627&&l.level===1)
const index=flock.products.findIndex(p=>p.at(-1).includes('Flock Stop'))
if(index<0)throw Error('Missing Flock Stop')
console.log(JSON.stringify({
  date:audit.date,shops:audit.shops,rooms:rooms.map(l=>[l.id,l.name,l.level,l.registers,l.fixtures.length]),
  runs:fixtures.length,byKind:Object.entries(Object.groupBy(fixtures,f=>f.kind)).map(([kind,rows])=>[kind,rows.length]),
  registers:rooms.reduce((n,l)=>n+l.registers,0),products:rooms.flatMap(l=>l.products).length,
  winners:rooms.flatMap(l=>l.offers).filter(([count])=>count>0).length,
  samples:rooms.flatMap(l=>l.offers).reduce((n,[count])=>n+count,0),
  flock:[flock.market,flock.offers[index][0]],
  foods:source.foods.filter(f=>/flock stop|tuck shop/i.test(f.name)).map(f=>[f.name,...f.p]),
  unmarked:source.blocks.filter(b=>!b.shop&&/convenience/i.test(b.name)).map(b=>[b.id,b.name]),
  consumers:load().filter(i=>i.deps.includes('convenience-store-interiors')).map(i=>i.id)
}))
