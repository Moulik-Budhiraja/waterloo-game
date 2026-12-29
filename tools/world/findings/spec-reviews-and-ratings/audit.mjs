// Run from the synchronized source root. These are inputs, before aliases and eligibility.
import {readFileSync} from 'node:fs'
import {listings} from '../../../../src/things/phone-network-and-numbers/directory.ts'
import {load} from '../../wishlist.mjs'

const read=name=>JSON.parse(readFileSync('public/assets/'+name+'.json','utf8'))
const {people}=read('population')
const root='things/landmark-register/'
const {revision}=read(root+'placements/sites/manifest')
const {records}=read(root+revision)
const {shops,foods}=read('campus')
console.log('town and age 13+',people.length,people.filter(p=>p.age>=13).length)
console.log('first adults',people.filter(p=>p.age>=18).slice(0,5).map(p=>p.id))
console.log('directory, campus shops, campus foods',listings.size,shops.length,foods.length)
for(const source of ['shops','foods','blocks'])console.log(source,[...listings.keys()].filter(k=>JSON.parse(k)[0]===source).length)
for(const [id,name] of listings)if(/aunty|shawarma royale|kismet/i.test(name))console.log(id,name)
console.log('landmarks',records.length)
for(const city of ['Waterloo','Kitchener'])console.log(city,records.filter(r=>r.city===city).length)
console.log('market',records.find(r=>r.id==='kitchener-market')?.address)
console.log('dependants',load().filter(i=>i.deps.includes('reviews-and-ratings')).map(i=>i.id))
