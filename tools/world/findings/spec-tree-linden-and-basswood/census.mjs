// Node 24, from source. Give a fresh sibling cache, then reuse it with --offline.
import {read} from '../spec-city-tree-inventory/survey.mjs'
import {load} from '../../wishlist.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {readFileSync} from 'node:fs'

const legacy=JSON.parse(readFileSync('public/assets/campus.json')).trees
const old=new Map(legacy.map(([x,z],i)=>[[x,z].map(n=>Math.round(100*n)).join(','),i]))
const latin=r=>r.latin?.split(' ').slice(0,2).join(' ')
const isTilia=r=>/^Tilia\b/i.test(r.latin)
const cordata=r=>latin(r)==='Tilia cordata'
const matched=r=>old.has(r.p?.join(','))
function stats(group){
  const d=group.map(r=>r.d).filter(n=>n>0&&n<=250)
  const sum=d.reduce((a,b)=>a+b,0)
  return {n:group.length,usable:d.length,sum,mean:d.length?sum/d.length:null,
    range:d.length?[Math.min(...d),Math.max(...d)]:null,
    local:group.filter(r=>r.p&&insideWorld(r.p[0]/100,r.p[1]/100)).length,
    matches:group.filter(matched).length}
}
for(const city of ['w','k']){
  const rows=read(city)
  const live=rows.filter(r=>r.STATUS===(city==='w'?'Existing':'ACTIVE'))
  const genus=live.filter(isTilia)
  const related=live.filter(r=>isTilia(r)||/basswood|linden/i.test(r.common))
  const tuples=Object.groupBy(related,r=>r.latin+' / '+r.common)
  for(const key of Object.keys(tuples).sort())console.log(key,JSON.stringify(stats(tuples[key])))
  console.log(city,live.length,'Tilia',JSON.stringify(stats(genus)))
  console.log('by status',Object.entries(Object.groupBy(rows.filter(isTilia),r=>r.STATUS)).map(([k,v])=>[k,v.length]))
  if(city==='k'){
    for(const [name,group] of [['all',live],['boulevard',live.filter(r=>r.LOCATION==='BOULEVARD')]]){
      const rank=Object.entries(Object.groupBy(group.filter(r=>r.latin),latin))
        .map(([k,v])=>[k,v.length]).sort((a,b)=>b[1]-a[1]).slice(0,5)
      console.log(name,rank,'cordata',stats(group.filter(cordata)))
    }
    const sample=genus.find(r=>r.LOCATION==='BOULEVARD'&&r.d===36&&r.latin==='Tilia cordata')
    if(sample)console.log('boulevard control',sample.GLOBALID_1,sample.id,sample.p)
  }
  for(const r of genus.filter(r=>[10305476,10304839].includes(r.id)||cordata(r)&&matched(r)&&r.d>0)){
    const i=old.get(r.p.join(','))
    console.log('review',r.id,r.latin,r.d,i,JSON.stringify(legacy[i]))
  }
}
console.log('direct dependents',load().filter(t=>t.deps.includes('tree-linden-and-basswood')).map(t=>t.id))
