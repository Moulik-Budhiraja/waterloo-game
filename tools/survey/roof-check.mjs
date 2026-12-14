// Compare upper surfaces, not facade metadata or a single height per building.
// Disagreement with a historical flight flags a location for investigation.
// node tools/survey/roof-check.mjs observations roofs results.json [check]
import {tiles,observation,size,stride,roofFile,height} from './roof-observations.mjs'
import {roofAt} from './roof-model.mjs'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {CENTER} from '../../src/geo.ts'

const round=x=>+x.toFixed(3)
function stats(a){
  a.sort((p,q)=>p-q)
  const n=a.length,med=a[n>>1]??0
  const abs=a.map(Math.abs).sort((p,q)=>p-q)
  return {cells:n,bias:round(med),median:round(abs[n>>1]??0),p90:round(abs[Math.floor(.9*n)]??0),miss:a.filter(x=>Math.abs(x)>1).length}
}
export function compareRoof(sample,model,split='check'){
  const names=JSON.parse(readFileSync(join(model,'structures.json')))
  const blocks=names.map((b,i)=>i?{...b,a:[],size:0,areas:new Map()}:null)
  const all=[],gaps=new Map(),regions=Array.from({length:5},()=>({inside:[],outside:0}))
  let samples=0,interior=0
  for(const [i,j] of tiles(sample)){
    const survey=observation(sample,i,j)[split]
    const {top,ids}=existsSync(roofFile(model,i,j))?roofAt(model,i,j):{top:new Uint16Array(stride),ids:new Uint16Array(stride)}
    for(let k=0;k<stride;k++){
      const id=ids[k]
      if(id)blocks[id].size+=.25
      if(!survey[k])continue
      samples++
      const u=k%size,v=k>>9
      const x=i*256+u/2+.25,z=j*256+v/2+.25
      const region=regions[Math.min(4,Math.floor(Math.hypot(x-CENTER[0],z-CENTER[1])/300))]
      const box=[Math.floor(x/10)*10,Math.floor(z/10)*10].join('/')
      if(!id){
        region.outside++
        const tile=gaps.get(box)??[]
        tile.push(height(survey[k]));gaps.set(box,tile)
        continue
      }
      const h=(top[k]-survey[k])/100
      all.push(h);region.inside.push(h)
      const block=blocks[id]
      block.a.push(h)
      if(Math.abs(h)>=.8){
        const pocket=block.areas.get(box)??[]
        block.areas.set(box,pocket);pocket.push(h)
      }
      if(u>0&&v>0&&u<size-1&&v<size-1&&ids[k-1]===id&&ids[k+1]===id&&ids[k+size]===id&&ids[k-size]===id)interior++
    }
  }
  const structures=blocks.slice(1).map(({a,areas,...b})=>({...b,...stats(a),
    areas:[...areas].filter(([k,v])=>v.length>=8).sort((a,b)=>b[1].length-a[1].length).slice(0,24)
      .map(([k,v])=>[k,v.length,stats(v).bias])})).sort((a,b)=>b.miss-a.miss)
  return {sample:split,samples,interior,uncovered:samples-all.length,summary:stats(all),
    regions:regions.map(({inside,outside},i)=>({inner:i*300,uncovered:outside,...stats(inside)})),
    gaps:[...gaps].filter(([k,v])=>v.length>=16).sort((a,b)=>b[1].length-a[1].length).map(([k,v])=>[k,v.length,stats(v).bias]),structures}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,obs,model,out,part='check']=process.argv
  const report=compareRoof(obs,model,part)
  writeFileSync(out,JSON.stringify(report))
  console.log(part,report.samples,report.uncovered,report.summary)
  for(const b of report.structures.slice(0,17))console.log(b.ref||b.name||b.id,b.cells,b.bias,b.median,b.p90,b.miss)
}
