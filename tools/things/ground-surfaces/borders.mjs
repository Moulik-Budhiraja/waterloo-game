// Resolve cross-page T junctions offline, with the same grades and tessellator
// as the game. Only the interior page and pending border rows are resident.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {Ground} from '../../../src/height.ts'
import {Plan} from '../../../src/layout.ts'
import {Terrain} from '../../../src/terrain.ts'
import {Surfaces} from '../../../src/things/ground-surfaces/index.ts'
import {borders} from '../../../src/things/ground-surfaces/borders.ts'
import {Atlas} from '../../../src/things/ground-surfaces/atlas.ts'
const bytes=file=>{
 const b=readFileSync(file)
 return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)
}
export function align(dir,campus,assets){
 const ground=new Ground(bytes(join(assets,'ground.bin')),bytes(join(assets,'cover.bin')))
 new Plan(campus,ground)
 const index=ground.surfaces=new Surfaces(campus,ground)
 const terrain=new Terrain(campus,ground,{})
 const path=join(dir,'manifest.json'),manifest=JSON.parse(readFileSync(path))
 const keys=Object.keys(manifest.pages).sort()
 const waiting=new Map(),splits={}
 let count=0
 for(const key of keys){
  const [i,j]=key.split('_').map(Number)
  index.pages.set(key,new Atlas(key,bytes(join(dir,key+'.bin'))))
  const g=terrain.shape(i*256,j*256)
  const row=borders(g,256*i,256*j)
  for(const [side,[dx,dz]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
   const other=(i+dx)+'_'+(j+dz)
   if(!manifest.pages[other])continue
   const name=[key,other].sort().join('/'),before=waiting.get(name)
   const add=(key,side,required,known)=>{
    const missing=Array.from(required).filter(n=>n>0&&n<256&&!known.has(n)).sort((a,b)=>a-b)
    if(!missing.length)return
    count+=missing.length
    ;(splits[key]??=[[],[],[],[]])[side]=missing
   }
   if(before){
    add(key,side,before,row[side])
    add(other,(side+2)%4,row[side],before)
    waiting.delete(name)
   }else waiting.set(name,row[side])
  }
  g.dispose();index.pages.delete(key)
 }
 if(waiting.size)throw Error('Missing ground neighbour')
 writeFileSync(path,JSON.stringify({...manifest,splits},null,1)+'\n')
 console.log(count,'shared splits')
}
if(import.meta.main)align(process.argv[2],JSON.parse(readFileSync('public/assets/campus.json')),'public/assets')
