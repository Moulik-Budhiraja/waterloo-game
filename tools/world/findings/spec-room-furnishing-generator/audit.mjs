import {readFileSync,existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const {households,people}=JSON.parse(readFileSync('public/assets/population.json'))
const by=(key,rows=households)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const consumers=load().filter(i=>i.deps.includes('room-furnishing-generator')).map(i=>i.id).sort()
const spec='design/specs/room-furnishing-generator.md'
const body=existsSync(spec)?readFileSync(spec,'utf8'):''
const missing=consumers.filter(id=>!body.includes(id))
console.log(JSON.stringify({
 households:new Set(households.map(i=>i.id)).size, people:new Set(people.map(i=>i.id)).size,
 members:households.reduce((n,h)=>n+h.members.length,0),home:by(i=>i.home??'off-map'),
 size:by(i=>i.members.length),income:by(i=>i.incomeBand),tenure:by(i=>i.tenure),type:by(i=>i.type),
 ages:by(i=>i.age<3?'infant':i.age<13?'child':i.age<18?'teen':i.age<65?'adult':'older',people),
 consumers:consumers.length,missing
},null,2))
if(body&&missing.length)process.exitCode=1
