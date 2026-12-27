// From the source root run node tools/world/findings/spec-fitness-centre-interiors/audit.mjs ../index.bin
// The index comes from the build-landmark-register survey reader. See the spec for its input revision.
// © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import {readFileSync} from 'node:fs'
import {deserialize} from 'node:v8'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
const {objects,points,digest}=deserialize(readFileSync(process.argv[2]))
assert.equal(digest,'e3bcd30ccf44cf07658b395c37b809cb9c4d8c628ec563b98b9e76538e4e009c')
const registered=new Set(JSON.parse(readFileSync('tools/things/landmark-register/city.json')).rows.flatMap(x=>x.sources))
const cities=[2062154,2062153].map(id=>{
  const border=objects.get('relation/'+id),edges=[],ends=new Map()
  for(const [key,role] of border.members){
    if(role==='label')continue
    assert.equal(role,'outer')
    const ids=objects.get(key).members
    for(const end of [ids[0],ids.at(-1)])ends.set(end,(ends.get(end)??0)+1)
    for(let i=1;i<ids.length;i++)edges.push([points.get(ids[i-1]),points.get(ids[i])])
  }
  assert.ok([...ends.values()].every(n=>n===2))
  return {name:border.tags.name,contains:([x,y])=>edges.filter(([[a,b],[c,d]])=>
    (b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b)).length%2===1}
})
const rows=[]
// Provisional programme from name and tags. Keep specialist and private referrals in view.
const programmes={
  mat:['Midtown Yoga KW','The Branches Yoga','The Attic','Club Pilates','The Bright Side Studio','Movementality'],
  mixed:['hustl+flow'],spin:['Cyclone Spin Studio','Spinco'],
  training:['Personal Edge Training','F45 Training','Orangetheory Fitness','LImitless Performance',
    "Polsky's Strength & Conditioning",'Redline Conditioning','Foundation Fitness'],
  review:['Hauser Fitness Centre','Salt Secret Waterloo','Grand River Rocks & Go Bananas','Playgrounds Movement Training Centre']
}
for(const [key,{tags:t,xy,members}] of objects){
  const kind=t.leisure==='fitness_centre'?'fitness':t.amenity==='dojo'?'dojo':
    /^(martial_arts|karate|boxing|kickboxing|taekwondo|judo|aikido|muay_thai|jiu_jitsu|kung_fu)$/.test(t.sport)?'sport':
    /boxing|martial arts|karate|taekwondo|dojo|muay thai|jiu.?jitsu/i.test(t.name??'')?'name':null
  if(!kind)continue
  assert.ok(!key.startsWith('relation/'))
  const coords=xy?[xy]:members.map(i=>points.get(i))
  const hits=cities.filter(c=>coords.some(c.contains))
  if(!hits.length)continue
  assert.equal(hits.length,1)
  assert.ok(coords.every(hits[0].contains))
  rows.push([hits[0].name,kind,key,t.name??'-',t.sport??'-',registered.has(key)?'yes':'no',
    kind!=='fitness'?'combat':Object.keys(programmes).find(k=>programmes[k].includes(t.name))??'club',
    [t['addr:housenumber'],t['addr:street'],t['addr:unit']].filter(Boolean).join(' ')||'-',
    coords[0].join(',')])
}
console.log('city\tscreen\tsource\tname\tsport\tlandmark\tprovisional\taddress\tfirst_lon_lat')
for(const r of rows.sort())console.log(r.join('\t'))
for(const c of cities)for(const kind of ['fitness','dojo','sport','name']){
  const group=rows.filter(r=>r[0]===c.name&&r[1]===kind)
  console.error(c.name,kind,group.length,'registered',group.filter(r=>r[5]==='yes').length)
}
console.error('consumers',load().filter(i=>i.deps.includes('fitness-centre-interiors')).map(i=>i.id))
console.error('provisional',Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r[6])).map(([k,v])=>[k,v.length])))
