// Node 24. Count executed board builders, including repeated storeys and loops.
// Instrument in memory before importing the test world. No files are patched.
import {registerHooks} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const rows=[],sites={}
const names=['great-hall','academic-space','west-furnish','eng-two-foyer','eng-three-halls','psychology-teaching','eng-earth-gallery','student-rooms','slc']
globalThis.recordBulletin=(type,r,width,title='')=>rows.push({type,id:r.l.b.id,building:r.l.b.ref||r.l.b.name,level:r.level,width,title})
const hooks=registerHooks({load(url,context,next){
 const type=names.find(n=>url.endsWith('/src/'+n+'.ts'))
 if(!type)return next(url,context)
 let source=readFileSync(new URL(url),'utf8')
 const record=(args)=>'globalThis.recordBulletin("'+type+'",r,'+args+');'
 if(type==='psychology-teaching')source=source.replace('m.box(0,1.442,.117',record('2.172')+'m.box(0,1.442,.117')
 else if(type==='eng-earth-gallery')source=source.replace("plaque(r,'CEIT Bulletin',X",record('w')+"plaque(r,'CEIT Bulletin',X")
   .replace("plaque(r,'CEIT Bulletin',-39",record('2.941')+"plaque(r,'CEIT Bulletin',-39")
 else source=source.replace(/function (?:notice|notices|cork|bulletin)\(r:Room,.*?\{/,s=>s+record(type==='west-furnish'?'w,name':type==='eng-three-halls'?'width':'w'))
 // Five individual portrait and landscape faces use only the legacy art atlas.
 for(const [needle,width] of [["'Campus posters '+i,",1.09],["'Campus posters 2',",1.812],["'Campus posters 3',",1.083]]){
   const label='r.label('+needle
   source=source.replace(label,'globalThis.recordBulletin("slc-single",r,'+width+');'+label)
 }
 return {shortCircuit:true,format:'module-typescript',source}
}})
const {venues,interior}=await import('../../../../tests/world.mjs')
const {storeys}=await import('../../../../src/room.ts')
hooks.deregister()
let floors=0
for(const l of venues)for(const level of storeys(l)){interior(l,level);floors++}
delete globalThis.recordBulletin
for(const f of readdirSync('src').filter(f=>f.endsWith('.ts')).sort()){
 const lines=readFileSync('src/'+f,'utf8').split('\n')
 const hits=lines.flatMap((s,i)=>/\b(?:notice|notices|bulletin|cork)\(r,|Campus posters|CEIT Bulletin|m\.box\(0,1\.442,\.117/.test(s)?[i+1]:[])
 if(hits.length)sites[f]=hits
}
const campus=rows.filter(r=>!['WMRC','WPAV'].includes(r.building)&&!/Waterloo Memorial/i.test(r.building))
const counts=key=>Object.fromEntries(Object.entries(Object.groupBy(campus,r=>r[key])).map(([k,a])=>[k,a.length]))
const groups=Object.groupBy(campus,r=>r.building+'/'+r.level)
const floorPeak=Object.entries(groups).sort((a,b)=>b[1].length-a[1].length)[0]
const residence=campus.filter(r=>['REV','MKV','V1','LOU','JRF','RSH','DLR'].includes(r.building)||
 /^(Residence|Laundry|Floor lounge|Housing|Residence events|Green Wing|West Wing|Sweeney Hall)$/.test(r.title))
const summary={venues:venues.length,floors,all:rows.length,campus:campus.length,buildings:Object.keys(counts('building')).length,occupiedFloors:Object.keys(groups).length,peak:[floorPeak[0],floorPeak[1].length],residence:residence.length,byType:counts('type'),byBuilding:counts('building'),
  widths:[Math.min(...campus.map(r=>r.width)),Math.max(...campus.map(r=>r.width))],sites,consumers:load().filter(x=>x.deps.includes('campus-bulletin-boards-posters')).map(x=>x.id)}
console.log(JSON.stringify(process.argv.includes('--detail')?{summary,rows}:summary,null,2))
