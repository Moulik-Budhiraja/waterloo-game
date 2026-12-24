// The map sweep of check 25: asks the resolver about every mapped line, area
// and patch at a point where that row is what is drawn.
// node tools/things/ground-material-behaviour/sweep.mjs OUTPUT.json
import {readFileSync,writeFileSync} from 'node:fs'
import {data,ground,phys} from '../../../tests/world.mjs'
import {Terrain} from '../../../src/terrain.ts'
import {Surfaces} from '../../../src/things/ground-surfaces/index.ts'
import {Atlas} from '../../../src/things/ground-surfaces/atlas.ts'
import {parkFloor} from '../../../src/park-plan.ts'
import {createResolver} from '../../../src/things/ground-material-behaviour/resolve.ts'
import {record} from '../ground-surfaces/record.mjs'

// The Coverage table of design/specs/ground-material-behaviour.md, typed out
// again here on purpose: tag, then the kind for each painted code. A bare
// name holds for every code the table lists.
const byCode={1:'grass',2:'litter',3:'concrete',4:'pavers',5:'asphalt',6:'bed',7:'grass'}
const coverage={
 asphalt:'asphalt',parking:'asphalt',
 concrete:{3:'concrete',5:'asphalt',7:'concrete'},'concrete:plates':{3:'concrete',5:'asphalt',7:'concrete'},
 paving_stones:{3:'pavers',4:'pavers',5:'asphalt'},sett:{3:'pavers',4:'pavers',5:'asphalt'},
 paved:byCode,gravel:'gravel',pebblestone:'gravel',compacted:'stoneDust',fine_gravel:'stoneDust',
 dirt:{2:'dirt',3:'concrete'},ground:{2:'dirt',3:'concrete'},unpaved:{2:'dirt',3:'concrete'},
 grass:{1:'grass',5:'asphalt',7:'grass'},sand:'sand',wood:'wood',metal:{4:'pavers',5:'steel'},
 artificial_turf:'turf',mud:{3:'concrete',5:'asphalt'},garden:{2:'dirt'},none:byCode
}
const tagOf=(row,name)=>row.surface||(name==='area'&&row.type==='garden'?'garden':'none')

const index=ground.surfaces=new Surfaces(data,ground),terrain=new Terrain(data,ground,{})
const base=new URL('../../../public/assets/things/ground-surfaces/',import.meta.url)
const manifest=JSON.parse(readFileSync(new URL('manifest.json',base)))
const resolver=createResolver({index,surface:(x,z)=>ground.surface(x,z),data:()=>data,floor:(x,z,y)=>parkFloor(x,z,phys.plan.floor(x,z),y)})
const rows={line:data.streets,area:data.areas,patch:data.streetPlan.patches}
const painted=new Map()
for(const {id,code} of record(data).ops)painted.set(id,(painted.get(id)??new Set()).add(code))

const found=new Map(),bridges=new Map(),wrong=[],odd=[]
const area=v=>Math.abs((v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]))/2
for(const key of Object.keys(manifest.pages)){
 const b=readFileSync(new URL(key+'.bin',base)),[i,j]=key.split('_').map(Number)
 index.pages.set(key,new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),manifest.splits?.[key]))
 const mesh=terrain.shape(i*256,j*256),faces=index.tiles.get(key),best=new Map()
 for(let c=Math.floor(i*128);c<(i+1)*128;c++)for(let r=Math.floor(j*128);r<(j+1)*128;r++)for(const {v,part} of faces.get(c+256*r)??[]){
  if(!/^(line|area|patch)-\d+$/.test(part.id))continue
  const list=best.get(part.id)??[],size=area(v)
  if(list.length<12||size>list.at(-1).size){
   list.push({size,at:[(v[0][0]+v[1][0]+v[2][0])/3,(v[0][2]+v[1][2]+v[2][2])/3]})
   list.sort((a,b)=>b.size-a.size).splice(12)
  }
  best.set(part.id,list)
 }
 for(const [id,list] of best)for(const {size,at:[x,z]} of list){
  const hit=index.groundAt(x,z)
  if(hit?.part!==id)continue
  if(found.has(id)&&found.get(id).size>=size)break
  const feel=resolver.at({x,y:hit.y,z}),[name,n]=id.split('-'),row=rows[name][n],tag=tagOf(row,name)
  const want=typeof coverage[tag]==='string'?coverage[tag]:coverage[tag]?.[hit.code]
  found.set(id,{size,name,tag,code:hit.code,kind:feel.kind,source:feel.source,at:[x,hit.y,z].map(v=>+v.toFixed(3)),want,ready:feel.ready,part:feel.part})
  break
 }
 // Bridges have no painted part. Ask at the deck, halfway along.
 for(const [n,l] of data.streets.entries())if(l.bridge&&!bridges.has(n)){
  const m=Math.floor(l.p.length/2),a=l.p[m-1],b=l.p[m],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  if(Math.floor(x/256)!==i||Math.floor(z/256)!==j)continue
  const feel=resolver.at({x,y:phys.height(x,z),z})
  bridges.set(n,{tag:l.surface||'none',sky:!!l.sky,kind:feel.kind,source:feel.source,part:feel.part,at:[x,z].map(v=>+v.toFixed(2))})
 }
 mesh.dispose();index.pages.delete(key);index.tiles.delete(key)
}
const count=(list,f)=>Object.fromEntries(Object.entries(list.reduce((o,v)=>{const k=f(v);o[k]=(o[k]??0)+1;return o},{})).sort((a,b)=>b[1]-a[1]))
const covered=[]
let total=0
for(const [name,list] of Object.entries(rows))for(const [n,row] of list.entries()){
 total++
 const id=name+'-'+n,f=found.get(id)
 if(!f){
  covered.push({id,tag:tagOf(row,name),why:row.bridge?'bridge':row.sky?'raised':row.cross?'crossing marks':painted.has(id)?'covered by later paint':'never painted'})
  continue
 }
 if(!f.kind||f.kind!==f.want||f.part!==id||!f.ready)wrong.push({id,...f})
 // What is drawn and what it is called are different grounds here.
 if(f.kind!==byCode[f.code])odd.push({id,tag:f.tag,code:f.code,kind:f.kind,at:f.at,size:+f.size.toFixed(1)})
}
const all=[...found.values()]
const result={rows:total,resolved:all.length,kinds:count(all,f=>f.kind),sources:count(all,f=>f.source),
 tags:count(all,f=>f.tag+' on '+f.code+' = '+f.kind),wrong,
 notShown:count(covered,c=>c.why),notShownTags:count(covered,c=>c.why+' / '+c.tag),
 bridges:count([...bridges.values()],b=>[b.tag,b.sky?'raised':'level',b.kind,b.source].join(' ')),
 drawnDifferently:count(odd,o=>o.tag+' drawn as code '+o.code+' = '+o.kind),bounds:Object.keys(manifest.pages).reduce((b,k)=>{const [i,j]=k.split('_').map(Number);return [Math.min(b[0],i*256),Math.min(b[1],j*256),Math.max(b[2],i*256+256),Math.max(b[3],j*256+256)]},[1e9,1e9,-1e9,-1e9])}
console.log(JSON.stringify(result,null,1))
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({...result,covered,odd,bridgeRows:[...bridges],found:Object.fromEntries(found)},null,1)+'\n')
if(wrong.length||!all.length)process.exitCode=1
