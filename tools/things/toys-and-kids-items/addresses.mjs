import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
export function addresses(){
 const root='public/assets/things/building-classification/placements/footprints/'
 const read=file=>JSON.parse(readFileSync(root+file))
 const stock=new Map()
 for(const {file} of read('manifest.json').cells)for(const row of read(file).rows)stock.set(row.id,row)
 const unmatched=[...stock.values()].filter(r=>r.attributes.unitCount>0).map(r=>({city:r.city,id:r.id,units:r.attributes.unitCount})).sort((a,b)=>String(a.id).localeCompare(String(b.id)))
 const absent=['room-furnishing-generator','bedrooms-generator','container-contents','living-and-family-rooms-generator','dining-rooms-generator','entries-halls-and-laundry'].filter(k=>!existsSync('src/things/'+k+'/thing.ts'))
 assert(absent.includes('room-furnishing-generator'),'Residential programme provider now present, check join')
 for(const [city,count,total] of [['Waterloo',1426,5284],['Kitchener',1,127]]){
  const a=unmatched.filter(r=>r.city===city)
  assert.equal(a.length,count);assert.equal(a.reduce((n,r)=>n+r.units,0),total)
 }
 return {absent,unmatched}
}
