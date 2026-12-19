// From source run node tools/world/findings/spec-offscreen-city-simulation/audit.mjs ../survey
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {data,phys} from '../../../../tests/world.mjs'
import {Traffic} from '../../../../src/traffic.ts'
const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd())
mkdirSync(out,{recursive:true})
function query(name,url,field,ids,cols){
  const q=new URLSearchParams({where:field+' IN ('+ids.join(',')+')',outFields:field+','+cols,outSR:26917,f:'json'})
  const file=resolve(out,name+'.json')
  execFileSync('curl',['-fsSL','--max-time','30',url+'/query?'+q,'-o',file])
  const {features}=JSON.parse(readFileSync(file))
  assert.equal(features.length,ids.length)
  return ids.map(id=>features.find(r=>r.attributes[field]===id))
}
const map='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/'
const k=[6750,6788,6754,6776,6770,6766,6479,6492,6666,7055,7053,11099,7063,7064,11092,11164,11183,1569,1575]
const w=[1576,10303,10301,10312,7386,10574,7388,7395,10576,7520,321,327]
const house=query('address',map+'27','GEOID',[6750],'FULLSTREETNAME,LEFTFROM,LEFTTO')[0].attributes
assert.deepEqual([house.LEFTFROM,house.LEFTTO],[200,200])
const rows=[...query('south','https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Roads/FeatureServer/0','ROADSEGMENTID',k,'STREET,FLOW_DIRECTION,SPEED_LIMIT_KM,PLOW_ROUTE,PLOW_PRIORITY,OWNERSHIP'),
 ...query('north',map+'12','SEGMENT_ID',w,'STREET_NAME,FLOW_DIRECTION,SPEED_ZONE,OWNED_BY')]
const utm=proj4('EPSG:4326','+proj=utm +zone=17 +datum=NAD83 +units=m +no_defs')
const distance=([a,b],[x,y])=>Math.hypot(a-x,b-y)
const nodes=[],edges=[]
let d=0,arrival,entry
for(const [i,{geometry,attributes:a}] of rows.entries()){
  assert.equal(geometry.paths.length,1)
  assert.equal(a.FLOW_DIRECTION,'TwoWay')
  const p=geometry.paths[0].map(v=>point(...utm.inverse(v)))
  if(i<5||i>=k.length&&i<k.length+8)p.reverse()
  if(!i)p.splice(0,p.length-1) // Otto at the southwest end of the station block.
  const gap=i?distance(nodes.at(-1),p[0]):0
  if(gap){
    assert.equal(i,k.length)
    console.log('join',i,gap)
  }
  assert(gap<2.2)
  if(i)p[0]=nodes.at(-1)
  const start=d
  for(const v of p){
    const last=nodes.at(-1)
    if(last){
      const len=distance(last,v)
      if(!len)continue
      if(last[0]>=3072&&v[0]<3072){
        const fraction=(3072-last[0])/(v[0]-last[0])
        entry=d+len*fraction
        console.log('window entry',entry,last[1]+fraction*(v[1]-last[1]))
      }
      if(d<3000&&d+len>=3000)console.log('road 3000',last.map((a,j)=>a+(v[j]-a)*(3000-d)/len))
      if(distance(nodes[0],last)<3000&&distance(nodes[0],v)>=3000){
        let lo=0,hi=1
        const at=t=>last.map((a,j)=>a+(v[j]-a)*t)
        for(let j=0;j<54;j++){const m=(lo+hi)/2;if(distance(nodes[0],at(m))<3000)lo=m;else hi=m}
        arrival=d+hi*len
        console.log('radial 3000',arrival,at(hi))
      }
      d+=len
    }
    nodes.push(v)
  }
  edges.push({id:k.concat(w)[i],start,end:d,p,speed:a.SPEED_LIMIT_KM??a.SPEED_ZONE})
  console.log(edges.at(-1).id,d,nodes.at(-1))
}
assert.equal(Math.ceil(100*entry),240264)
assert.equal(Math.ceil(100*arrival),328754)
assert(Math.abs(edges[k.length-1].end-2128.486662)<0.001)
writeFileSync(resolve(out,'route.json'),JSON.stringify(edges))
const lane=new Traffic(phys).lanes[9]
console.log({house,streets:data.streets.length,drives:data.drives.length,tiles:data.tiles.length,consumers:load().filter(i=>i.deps.includes('offscreen-city-simulation')).map(i=>i.id),poses:[850,855,860,865,870].map(s=>lane.at(s))})
