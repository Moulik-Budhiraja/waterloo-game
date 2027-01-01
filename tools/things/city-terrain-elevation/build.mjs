// Compile the survey beside today's ground.
//   node build.mjs RASTERS NATIONAL   read decoded tiles and write every page
//   node build.mjs                    refresh what depends on ground.bin
// The second form needs no survey files. tools/map.mjs runs it after a new map.
// For the first, run fetch.mjs, then python -I raster.py RASTERS/ID for each
// tile, and NATIONAL/NAME for the URL and window of both national mosaics in
// sources.json. Keep all of it outside the repository.
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {keys} from '../../../src/things/city-terrain-elevation/index.ts'
import {BYTES,COUNT,SIDE,decodePage,encodePage,held,inferred,residual} from '../../../src/things/city-terrain-elevation/page.ts'
import {accept,bridge,overlap} from '../../../src/things/city-terrain-elevation/register.ts'
import {sources} from '../../../src/things/city-terrain-elevation/sources.ts'
import {folder,load,mosaic} from './rasters.mjs'

const assets=fileURLToPath(new URL('../../../public/assets/',import.meta.url)),owner='things/city-terrain-elevation'
const inventory=JSON.parse(readFileSync(new URL('sources.json',import.meta.url)))
const readings=JSON.parse(readFileSync(new URL('../../world/findings/spec-city-terrain-elevation/readings.json',import.meta.url)))
const sha=b=>createHash('sha256').update(b).digest('hex'),W=1825,MID=912
const cm=n=>Math.round(n*100)/100
export const grid=(root=assets)=>{const b=readFileSync(join(root,'ground.bin'));return new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))}
// The same 133 square window, with its two vertex halo, that pack.mjs streams.
export function sheet(field,key){
  const [i,j]=key.split('_').map(Number),out=new Int16Array(COUNT)
  for(let v=0;v<SIDE;v++)out.set(field.subarray((j*128+MID-2+v)*W+i*128+MID-2,(j*128+MID-2+v)*W+i*128+MID-2+SIDE),v*SIDE)
  return out
}
const round=r=>r&&{n:r.n,median:cm(r.median),p95:r.p95,max:r.max}
const text=m=>'{'+Object.entries(m).filter(([k])=>k!=='pages').map(([k,v])=>'\n '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',')+
  ',\n "pages":{'+Object.entries(m.pages).map(([k,v])=>'\n  '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',')+'\n }\n}\n'
// Ground digests and residuals follow today's map. Survey pages stay put.
export function refresh(root=assets,pages){
  const dir=join(root,owner),file=join(dir,'survey.json'),field=grid(root)
  const committed=join(assets,owner),old=pages?undefined:JSON.parse(readFileSync(join(committed,'survey.json')))
  const m={version:1,release:'',bytes:BYTES,passes:inventory['legacy-campus'].passes,overlap:pages?.overlap??old.overlap,pages:{}}
  mkdirSync(join(dir,'survey'),{recursive:true})
  for(const key of keys){
    const entry=pages?.sheets[key]??old.pages[key],bytes=pages?.sheets[key].data??readFileSync(join(committed,'survey',entry.survey+'.bin'))
    if(sha(bytes)!==entry.survey)throw Error('Damaged survey page '+key)
    const page=decodePage(bytes,entry.tiles.length),base=sheet(field,key)
    let missing=0,guessed=0
    for(let k=0;k<COUNT;k++){if(!held(page,k))missing++;else if(inferred(page,k))guessed++}
    m.pages[key]={survey:entry.survey,tiles:entry.tiles,ground:sha(Buffer.from(base.buffer)),missing,inferred:guessed,residual:round(residual(base,page))}
    const out=join(dir,'survey',entry.survey+'.bin')
    if(!existsSync(out))writeFileSync(out,bytes)
  }
  m.release=sha(JSON.stringify(m))
  writeFileSync(file,text(m))
  return m
}
function compile(tiles,national){
  const flight=mosaic(folder(tiles)),evidence=sources[0]
  const field=new Float64Array(W*W).fill(NaN),from=new Uint8Array(W*W),guess=new Uint8Array(W*W)
  const wanted=new Uint8Array(W*W)
  for(const key of keys){
    const [i,j]=key.split('_').map(Number)
    for(let v=0;v<SIDE;v++)wanted.fill(1,(j*128+MID-2+v)*W+i*128+MID-2,(j*128+MID-2+v)*W+i*128+MID-2+SIDE)
  }
  for(let j=0;j<W;j++)for(let i=0;i<W;i++){
    const k=j*W+i
    if(!wanted[k])continue
    const {H,file}=flight.read((i-MID)*2,(j-MID)*2)
    if(!Number.isFinite(H))continue
    field[k]=accept({H,units:evidence.units,vertical:evidence.vertical,horizontal:'NAD83(CSRS) UTM 17N'})
    from[k]=file
  }
  // Nothing is missing today. A later edition can leave holes, and those
  // bridge only from measured neighbours, never from each other.
  const measured=field.slice(),value=(i,j)=>i<0||j<0||i>=W||j>=W?NaN:measured[j*W+i]
  for(let k=0;k<W*W;k++)if(wanted[k]&&!Number.isFinite(measured[k])){
    const fill=bridge(value,k%W,Math.floor(k/W))
    if(fill.status==='inferred'){field[k]=Math.round(fill.H);guess[k]=1}
  }
  const sheets={}
  for(const key of keys){
    const [i,j]=key.split('_').map(Number),heights=[],names=[],origins=[],guessed=[]
    for(let v=0;v<SIDE;v++)for(let u=0;u<SIDE;u++){
      const k=(j*128+MID-2+v)*W+i*128+MID-2+u,id=flight.files[from[k]].id
      if(!names.includes(id))names.push(id)
      heights.push(field[k]);origins.push(names.indexOf(id));guessed.push(guess[k])
    }
    const data=encodePage(heights,origins,guessed)
    sheets[key]={data,survey:sha(data),tiles:names}
  }
  // One flight covers the map, so there is no seam to join. The national
  // copies show whether the registration holds and what has changed since.
  const compared={}
  const others=Object.fromEntries(['hrdem-lake-erie-2018','hrdem-waterloo-2014'].map(id=>
    [id,mosaic([load(join(national,inventory[id].file.url.split('/').at(-1).replace('-dtm.tif','')))])]))
  for(const [id,other] of Object.entries(others)){
    const list=[]
    for(const key of keys){
      const [i,j]=key.split('_').map(Number)
      for(let v=0;v<128;v++)for(let u=0;u<128;u++)list.push(100*(other.at(i*256+u*2,j*256+v*2)-330)-measured[(j*128+MID+v)*W+i*128+MID+u])
    }
    const r=overlap(list)
    compared[id]={n:r.n,median:cm(r.median),p95:cm(r.p95),max:cm(r.max)}
  }
  controls(flight,others)
  return {sheets,overlap:compared}
}
// The frozen readings the checks replay, beside the native cells under them.
function controls(flight,others){
  const windows={}
  for(const [label,x,z,H,tile,start,end,spacing] of readings.points){
    const row={east:x,south:z,observations:[{source:end===2025?'upper-thames-2025':'lake-erie-'+end,tile,years:[start,end],spacing,H,reader:'Province web sampler'}]}
    for(const [id,name] of [['hrdem-waterloo-2014','VILLE_WATERLOO-VILLE_WATERLOO-1m'],['hrdem-lake-erie-2018','ON-Lake_Erie_2018-1m']])if(readings.hrDEM[name][label]){
      const {cells,s,t,column,row:south}=others[id].read(x,z),year=Number(id.slice(-4))
      row.observations.push({source:id,tile:name,years:[year,year],spacing:1,H:readings.hrDEM[name][label],reader:'Native cells',cells,fractions:[s,t],cell:[column,south]})
    }
    if(Math.abs(x)<1800&&Math.abs(z)<1800){
      const {cells,s,t,column,row:south,file,H}=flight.read(x,z)
      row.native={source:'lake-erie-2018',tile:flight.files[file].id,cells,fractions:[s,t],cell:[column%2000,south%2000],H}
    }
    windows[label]=row
  }
  mkdirSync(join(assets,owner),{recursive:true})
  writeFileSync(join(assets,owner,'controls.json'),'{\n'+Object.entries(windows).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n')
}
if(import.meta.main){
  const [tiles,national]=process.argv.slice(2)
  const pages=tiles&&compile(tiles,national),m=refresh(assets,pages)
  const live=new Set(Object.values(m.pages).map(p=>p.survey+'.bin'))
  // Name pages no release uses any more, and leave removing them to a person.
  const unused=readdirSync(join(assets,owner,'survey')).filter(f=>!live.has(f))
  console.log(JSON.stringify({release:m.release,pages:keys.length,bytes:live.size*BYTES,overlap:m.overlap,unused}))
}
