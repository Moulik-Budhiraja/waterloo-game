// From the game root run node tools/world/findings/spec-campus-room-registry/audit.mjs
import {review} from '../../../survey/classroom-audit.mjs'
import {data} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'
const rows=review()
const countBy=(array,group)=>Object.fromEntries(Object.entries(Object.groupBy(array,group)).map(([k,a])=>[k,a.length]).sort())
const tagged=data.rooms.filter(r=>r.ref)
console.log(JSON.stringify({
  date:data.date,indoor:data.rooms.length,withRef:tagged.length,distinctRef:new Set(tagged.map(r=>r.ref)).size,
  numberedWithEntries:tagged.filter(r=>r.entries.length).length,
  examples:tagged.filter(r=>['1301','1301A','1350','1351'].includes(r.ref)).map(r=>[r.ref,r.name,r.usage,r.entries.length]),
  buildings:new Set(rows.map(r=>r.ref)).size,rooms:rows.length,inventoryPlaces:rows.reduce((s,r)=>s+r.expected,0),
  byFormat:countBy(rows,r=>r.type),byLength:countBy(rows,r=>r.id.length),zeroPrefix:rows.filter(r=>r.id.startsWith('0')).length,
  suffix:rows.filter(r=>/[A-Z]$/.test(r.id)).map(r=>r.ref+' '+r.id),
  matches:countBy(rows,r=>!r.actual?'unmatched':r.loss?'different':'equal'),
  exceptions:rows.filter(r=>r.loss).map(r=>[r.ref,r.id,r.expected,r.actual]),
  examplesInInventory:rows.filter(r=>['MC 4020','DC 1350','DC 1351','RCH 101','QNC 1501','QNC 1502','STC 0050'].includes(r.ref+' '+r.id)).map(r=>[r.ref,r.id,r.levels,r.expected,r.actual]),
  consumers:load().filter(i=>i.deps.includes('campus-room-registry')).map(i=>i.id).sort()
},null,2))
