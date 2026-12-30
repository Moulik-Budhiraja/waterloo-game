import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {join} from 'node:path'
export const study={city:'Waterloo',unit:'W-1',slot:'P',household:'H',beneficiary:'P',role:'study',seed:421,occupied:true,authorized:true,supplied:'study',mandatory:true}
export const dining={...study,city:'Kitchener',unit:'K-1',slot:'formal',role:'dining',supplied:undefined,separate:true,year:1956}
export const rooms=[study,{...study,slot:'R',beneficiary:'R'},dining,study]
export function coverage(out){
 for(const name of ['entries-halls-and-laundry','dining-rooms-generator']){
  const log=execFileSync(process.execPath,['tools/world/findings/spec-'+name+'/audit.mjs'])
  writeFileSync(join(out,name+'.txt'),log)
 }
 const read=file=>JSON.parse(readFileSync('public/assets/'+file))
 const root='things/building-classification/placements/footprints/'
 const rows=new Map()
 for(const {file} of read(root+'manifest.json').cells)for(const r of read(root+file).rows)rows.set(r.id,r)
 const {households,people}=read('population.json')
 const providers=['building-occupancy-registry','room-furnishing-generator','bedrooms-generator','living-and-family-rooms-generator','dining-rooms-generator','entries-halls-and-laundry']
 const pending=providers.filter(k=>!existsSync('src/things/'+k+'/thing.ts'))
 const keys=[...rows.values()].flatMap(r=>Array.from({length:r.attributes.unitCount||0},(_,i)=>[r.city,r.id,i]))
 const result={pending,buildings:[...rows.keys()].sort(),units:keys.sort(),households:households.map(h=>h.id).sort(),people:people.map(p=>p.id).sort(),linked:households.filter(h=>h.home!=null).map(h=>h.id)}
 assert.equal(new Set(keys.map(k=>JSON.stringify(k))).size,keys.length)
 assert.deepEqual([rows.size,keys.filter(k=>k[0]==='Waterloo').length,keys.length,households.length,people.length,result.linked.length],[2392,5284,5411,1000,2493,2])
 writeFileSync(join(out,'pending.json'),JSON.stringify(result))
 return result
}
