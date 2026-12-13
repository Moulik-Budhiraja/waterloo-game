// Align an entire building to a single measured reference sheet. All
// registered pages retain the same coordinate origin and metre scale.
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {plotMatch} from './footprint.mjs'
import {draft} from './draft.mjs'
import {register} from './register.mjs'
import {swings,massing} from './fitments.mjs'
import {inRing} from '../../src/geo.ts'

export function stack(folder,anchors,output,id,files){
  const [key,spec]=id.split('=')
  const code=key.split('-')[0]
  const base=key.includes('-')?key:code+(code==='LIB'?'-02':'-01')
  const {outline,found}=JSON.parse(readFileSync(join(anchors,key+'.json'),'utf8'))
  const anchor=spec?.includes(',')?spec.split(',').map(Number):found[+spec||0].b
  const read=n=>draft(join(folder,n+'.pdf')),source=read(base)
  const coverage=Math.abs(outline.reduce((a,[x,z],i)=>{const [u,v]=outline[(i+1)%outline.length];return a+x*v-u*z},0)*.5)
  const registration={},stats={}
  for(const name of files.filter(s=>s.startsWith(code+'-'))){
    const page=name===base?source:read(name)
    const {b,quality}=name===base?{b:anchor,quality:null}:register(source,anchor,page)
    const recipe=massing(page,b),doors=swings(page,b)
    const within=doors.filter(([x,z])=>inRing(x,z,outline)).length
    const solids=recipe.rect.reduce((a,[x,z,r,t])=>a+(inRing((x+r)/2,(z+t)/2,outline)?(r-x)*(t-z):0),0)
    const cover=+(solids/coverage*100).toFixed(1)
    const flags=[]
    if(quality!==null&&quality<21)flags.push('low registration')
    if(doors.length>5&&within<doors.length*.82)flags.push('outliers')
    if(cover<1.5||cover>22)flags.push('plot')
    if(doors.length===0)flags.push('no swings')
    registration[name]=b
    stats[name]={quality,cover,doors:doors.length,within,rect:recipe.rect.length,diagonal:recipe.angles.length,flags}
    const c=plotMatch(page,b,outline,{filter:1,recipe})
    writeFileSync(join(output,name+'.png'),c.toBuffer('image/png'))
    console.log(name,b.join(','),quality??'anchor',cover+'%',within+'/'+doors.length,flags.join(' '))
  }
  writeFileSync(join(output,code+'.json'),JSON.stringify(registration,null,1))
  writeFileSync(join(output,code+'-stats.json'),JSON.stringify(stats,null,1))
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,folder,anchors,output,...ids]=process.argv
  mkdirSync(output,{recursive:true})
  const files=readdirSync(folder).filter(n=>n.endsWith('.pdf')).map(n=>n.slice(0,-4))
  for(const id of ids)stack(folder,anchors,output,id,files)
}
