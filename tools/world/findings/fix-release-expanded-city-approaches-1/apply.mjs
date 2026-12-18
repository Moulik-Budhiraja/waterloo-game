// Run from repository root. Append only missing links to the current map.
import {readFileSync,writeFileSync} from 'node:fs'
import {paintBand} from '../../paint-band.mjs'
import {links} from './links.mjs'

const dir='public/assets/'
const raw=readFileSync(dir+'campus.json','utf8'),data=JSON.parse(raw)
const additions=[]
for(const [w,...p] of Object.values(links)){
  const surface=w>=2?'asphalt':'concrete'
  if(data.streets.some(s=>s.type==='approach'&&s.surface===surface&&s.w===w&&
    JSON.stringify(s.p)===JSON.stringify(p)))continue
  additions.push({type:'approach',surface,w,p})
}
if(additions.length){
  const cover=readFileSync(dir+'cover.bin')
  await paintBand(dir,data,cover,additions,[],{underlay:true})
  data.streets.push(...additions)
  writeFileSync(dir+'cover.bin',cover)
  writeFileSync(dir+'campus.json',JSON.stringify(data)+raw.slice(raw.trimEnd().length))
}
console.log('Added',additions.length,'garage connections')
