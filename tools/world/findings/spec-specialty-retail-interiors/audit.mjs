// Offline count of the survey.py output. OSM contributors, ODbL 1.0.
// See https://www.openstreetmap.org/copyright and survey.py for provenance.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'

const rows=readFileSync(new URL('candidates.tsv',import.meta.url),'utf8').trimEnd().split('\n')
assert.equal(rows.shift(),'city\tshop\tosm')
const trades='books sports bicycle pet jewelry optician florist gift toys craft music cosmetics tea chocolate'.split(' ')
const related='games model fabric wool musical_instrument watches perfumery outdoor art confectionery pet_grooming'.split(' ')
const cities=['Waterloo','Kitchener']
const keys=new Set(),counts=new Map()
for(const line of rows){
  const [city,tag,key,...extra]=line.split('\t')
  assert(!extra.length&&cities.includes(city)&&[...trades,...related].includes(tag))
  assert(/^(node|way)\/[1-9]\d*$/.test(key)&&!keys.has(key))
  keys.add(key)
  const k=city+'/'+tag
  counts.set(k,(counts.get(k)??0)+1)
}
const sum=xs=>xs.reduce((a,b)=>a+b,0)
for(const city of cities){
  for(const tags of [trades,related]){
    const values=tags.map(tag=>counts.get(city+'/'+tag)??0)
    console.log(city,tags===trades?'core':'review',values.join(' '),'=',sum(values))
  }
}
console.log('Distinct candidates',keys.size)
const game=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const blocks=game.blocks.filter(b=>b.shop)
console.log(game.date,blocks.length,'shop blocks,',blocks.filter(b=>b.visit).length,'visitable')
console.log(blocks.filter(b=>keys.has('node/'+b.id)||keys.has('way/'+b.id)).map(b=>[b.id,b.shop]))
console.log('Direct users',load().filter(r=>r.deps.includes('specialty-retail-interiors')).map(r=>r.id))
