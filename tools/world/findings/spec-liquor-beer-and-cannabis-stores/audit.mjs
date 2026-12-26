// Run in the source root with Node 24. Neither local extract is a citywide shop census.
import {readFileSync} from 'node:fs'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'

const id='liquor-beer-and-cannabis-stores'
const read=path=>JSON.parse(readFileSync(path,'utf8'))
const {date,shops,blocks}=read('public/assets/campus.json')
const {rows,digest}=read('tools/things/landmark-register/city.json')
const pattern=/cannabis|vap(e|our)|wine|beer|lcbo|liquor|bud[s ]|dispensary/i
const keys=['alcohol','cannabis','e-cigarette']
const selected=rows.filter(r=>keys.includes(r.tags.shop))
const round=n=>Number(n.toFixed(2))
console.log({date,shops:shops.length,blocks:blocks.length,
  shopHits:shops.filter(s=>pattern.test(s.name)).map(s=>[s.id,s.name]),
  blockHits:blocks.filter(b=>pattern.test([b.name,b.shop].join(' '))).map(b=>[b.id,b.name,b.shop]),
  consumers:load().filter(x=>x.deps.includes(id)).map(x=>x.id).sort()})
console.log(digest,rows.length,'ledger rows')
for(const city of ['Waterloo','Kitchener']){
  console.log(city,keys.map(k=>[k,selected.filter(r=>r.city===city&&r.tags.shop===k).length]))
}
for(const r of rows.filter(r=>selected.includes(r)||pattern.test(r.name))){
  const p=point(...r.first)
  console.log(r.city,r.tags.shop,r.sources.join(','),r.name,p.map(round),insideWorld(...p),r.host)
}

const candidates=readFileSync(new URL('candidates.tsv',import.meta.url),'utf8').trimEnd().split('\n').slice(1)
const counts=new Map()
for(const line of candidates){
  const [city,tag,key,lon,lat,name]=line.split('\t')
  const p=point(+lon,+lat)
  const family=tag==='alcohol'?name:tag
  counts.set(family,(counts.get(family)??0)+1)
  const same=blocks.find(b=>b.id===Number(key.split('/')[1]))
  if(insideWorld(...p)||same)console.log('campus crosswalk',city,key,name,p,same?.name,same?.entries)
}
console.log('families',Object.fromEntries(counts))
