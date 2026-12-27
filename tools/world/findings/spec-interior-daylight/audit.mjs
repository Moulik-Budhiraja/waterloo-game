// Run at source root. File matches are a conservative compatibility inventory.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const {blocks,tiles,date}=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
const maps=readdirSync('public/assets/lights').filter(k=>/^-?\d+_-?\d+\.webp$/.test(k))
const ids=new Set(maps.map(k=>Number(k.split('_')[0])))
const consumers=load().filter(q=>q.deps.includes('interior-daylight')).map(q=>q.id)
console.log({date,tiles:new Set(tiles).size,blocks:blocks.length,visit:blocks.filter(b=>b.visit).length,
  lights:maps.length,keys:ids.size,matching:blocks.filter(b=>ids.has(b.id)).length,
  shops:blocks.filter(b=>ids.has(b.id)&&b.shop).length,consumers})
const groups={
  surfaces:/\b(?:roomShade|roomInputs|roomResponses|LightPool|lightAtlas|roomBasis|roomExtents|roomSize|gfx\.lights|gfx\.material|lightmaps\.mjs)\b|\/assets\/lights\/|\/lighting\.ts/,
  lifecycle:/\b(?:Interiors|buildInterior|fullStack|rooms\.(?:rendered|live|load|enter|unload|scan|active)|gfx\.inside|customProgramCacheKey|time-of-day-lighting|ambient-light-and-occlusion|night-light-rendering)\b/,
  verification:/\b(?:withViewBuild|registerCapture|catalogPlugin|clockQA|environmentQA|captureLoads|waterloo\.atmosphere|renderer\.info|walk\.(?:render|freeze|go))\b/
}
const paths=['package.json','index.html',...['src','tools','tests'].flatMap(root=>
  readdirSync(root,{recursive:true}).map(f=>root+'/'+f).filter(f=>/\.(?:ts|[cm]?js|py|html)$/.test(f)&&!f.includes('/spec-interior-daylight/')))].sort()
for(const path of paths){
  const s=readFileSync(path,'utf8')
  const hits=Object.entries(groups).filter(([,re])=>re.test(s)).map(([name])=>name)
  if(hits.length)console.log(path,hits.join(','))
}

const {venues}=await import('../../../../tests/world.mjs')
const {storeys}=await import('../../../../src/room.ts')
const {fullStack}=await import('../../../../src/interiors.ts')
const levels=venues.flatMap(l=>storeys(l).map(n=>l.b.id+'_'+n+'.webp'))
const expected=new Set(levels)
console.log({venues:venues.length,stacked:venues.filter(fullStack).length,
  levels:levels.length,unique:expected.size,missing:levels.filter(n=>!maps.includes(n)).length,
  extra:maps.filter(n=>!expected.has(n)).length})
