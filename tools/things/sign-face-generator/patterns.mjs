// The cut dimensions in the MTO index are not the bounding boxes of rotated blanks.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {brotliDecompressSync} from 'node:zlib'
import {sha} from '../asset-pipeline/measure.mjs'

const read=name=>readFileSync(join(import.meta.dirname,name))
export const manual=JSON.parse(read('manual.json'))
const archive=JSON.parse(read('patterns.json'))
export const index={...archive,patterns:archive.patterns.concat(manual.patterns)}
let plates
export function drawing(row){
  if(row.manual)return row.art
  if(!plates){
    const bytes=read('patterns.br')
    if(sha(bytes)!==index.sha256)throw Error('Pattern pack digest')
    plates=JSON.parse(brotliDecompressSync(bytes))
  }
  const result=plates[row.digest]
  if(!result)throw Error('Missing pattern '+row.source)
  return result
}
export const key=(p,size,side)=>[p.book,p.code,size.join('x'),p.language,p.hand,p.revision,side].join('/')
export function reconcile(rows=index.patterns,lookup=drawing){
  const expected=new Set(),actual=new Set(),duplicates=[],incomplete=[]
  for(const p of index.patterns)for(const size of p.sizes)for(const side of p.sides)expected.add(key(p,size,side))
  for(const p of rows){
    const sides=lookup(p)
    for(const size of p.sizes)for(const [i,side] of p.sides.entries()){
      const id=key(p,size,side)
      const vector=sides[i]
      if(!vector?.outline?.length||!vector.layers.length)continue
      if(actual.has(id))duplicates.push(id)
      actual.add(id)
      if(!vector.layers.some(([c])=>c!==vector.layers[0][0]))incomplete.push(id)
    }
  }
  return {required:expected.size,generated:actual.size,missing:[...expected.difference(actual)].sort(),
    extra:[...actual.difference(expected)].sort(),duplicates:duplicates.sort(),incomplete:incomplete.sort()}
}
export const palette={white:['fffdf3',1],red:['b31c19',.18],black:['15191c',0],yellow:['f6c628',.68],
  orange:['f77916',.4],blue:['173b80',.08],green:['176b42',.18],maroon:['702538',.1],brown:['673d30',.1],
  chartreuse:['d6e349',.68],park:['214937',.18],charcoal:['202327',0],gold:['ffd447',.68],route:['175894',.08]}
export function pattern(code,size,language='en'){
  const row=index.patterns.find(p=>p.code===code&&p.language===language)
  if(!row||!row.sizes.some(s=>s.join()===size.join()))throw Error('Unknown pattern '+[code,size,language].join('/'))
  return row
}

// Multi-panel elevations list both component cuts and complete assemblies.
// Select each component in the drawing frame before scaling to its own cut.
export function elevation(p,size,side=0){
  const art=drawing(p)[side]
  if(!art.assembly)return art
  const [a,b]=size,lo=Math.min(a,b),hi=Math.max(a,b)
  const detour=p.code.startsWith('TC-10'),camera=p.code==='Rb-134'
  const combined=Math.max(...p.sizes.flat())
  if(!detour&&hi===combined)return art
  const limits=rings=>{
    const pts=rings.flat(),x=pts.map(s=>s.at(-2)),y=pts.map(s=>s.at(-1))
    return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
  }
  const blank=art.layers.map(([ink,rings],i)=>({ink,i,box:limits(rings)}))
    .filter(({ink,box:[l,,r]})=>ink!=='black'&&r-l>9750)
  const select=()=>{
    if(camera)return lo===600&&hi===900?[5000-9000000/combined,5000]:[-5000,5000-9000000/combined]
    if(detour)return blank.find(({box:[,b]})=>lo===hi?b>-2000:b<=-2000)?.box.filter((_,i)=>i%2)
    const h=hi===600?lo:hi
    return blank.find(({box:[,b,,t]})=>Math.abs((t-b)*combined/10000-h)<24)?.box.filter((_,i)=>i%2)
  }
  const band=select()
  if(!band)throw Error('Unknown plate in '+p.source+' '+size)
  const [bottom,top]=band
  let layers=art.layers.filter(([,rings])=>{
    const [,b,,t]=limits(rings)
    return b>=bottom-3&&t<=top+3
  }).map(([key,rings])=>[key,rings.map(r=>r.map(s=>s.map((v,j)=>j%2?10000*(v-bottom)/(top-bottom)-5000:v)))])
  if(camera)layers.unshift(['white',[art.outline]])
  return {...art,box:[0,0,detour?hi:lo===600?600:hi,detour?lo:lo===600?hi:lo],layers,outline:layers[0][1][0]}
}
