// From source: node tools/world/findings/spec-hardware-and-home-improvement-interiors/audit.mjs
// --refresh writes an updated TSV to stdout from the public Overpass endpoint.
// OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'
import {data,plan} from '../../../../tests/world.mjs'
import {load} from '../../wishlist.mjs'

const cities=['2062154','2062153']
const tags=['hardware','doityourself','paint','home_improvement']
const header='relation\tbase_utc\tosm\tversion\tedit_utc\tshop\teast_m\tsouth_m\tname'
if(process.argv[2]==='--refresh'||process.argv[2]==='--snapshot'){
  console.log(header)
  for(const city of cities){
    const q='[out:json][timeout:55];area(360'+city+')->.city;nwr[shop~"(hardware|doityourself|paint|home_improvement)"](area.city);out meta center;'
    const result=JSON.parse(process.argv[2]==='--snapshot'?readFileSync(join(process.argv[3],city+'.json')):
      execFileSync('curl',['-fsSG','--max-time','65','https://overpass.openstreetmap.fr/api/interpreter','--data-urlencode','data='+q]))
    assert(!result.remark&&result.elements.length)
    for(const e of result.elements){
      const p=e.center??e
      console.log([city,result.osm3s.timestamp_osm_base,e.type+'/'+e.id,e.version,e.timestamp,e.tags.shop,...point(p.lon,p.lat),e.tags.name??'-'].join('\t'))
    }
  }
}else{
  const lines=readFileSync(new URL('leads.tsv',import.meta.url),'utf8').trimEnd().split('\n')
  assert.equal(lines.shift(),header)
  const review={
    neighbourhood:['node/8048414839','way/69013082','way/67691637','way/67791823'],
    box:['way/133561194','way/172973111','way/153366140','way/160377173','way/179866613'],
    paint:['node/2905105547'],
    specialist:['node/2885391478','way/117548395','way/467842063','node/3146749109','node/4341801179','node/5021008523','node/12586230964','way/180991289'],
    retired:['way/293808301']
  }
  const seen=new Set(),prior=new Set(),matches=[]
  const ledger=JSON.parse(readFileSync('tools/things/landmark-register/city.json')).rows
  for(const row of ledger)if(tags.includes(row.tags.shop))for(const k of row.sources)prior.add(k)
  for(const city of cities){
    const counts=tags.map(()=>0),groups={neighbourhood:0,paint:0,box:0,specialist:0,retired:0}
    for(const line of lines){
      const [id,base,key,version,date,tag,x,z,name,...extra]=line.split('\t')
      if(city!==id)continue
      assert(!extra.length&&name&&tags.includes(tag)&&!seen.has(key)&&Number.isFinite(+x)&&Number.isFinite(+z))
      assert(+version>0&&Date.parse(date)<=Date.parse(base)&&/^(node|way|relation)\/[0-9]+$/.test(key))
      const group=Object.keys(review).filter(k=>review[k].includes(key)||(k==='paint'&&tag==='paint'))
      assert.equal(group.length,1,key+' requires review')
      groups[group[0]]++
      seen.add(key)
      counts[tags.indexOf(tag)]++
      if(insideWorld(+x,+z))matches.push([key,name,plan.at(+x,+z)?.b.id])
    }
    console.log(city,groups)
    console.log(city,tags.join('/'),counts.join('/'),'total',counts.reduce((a,b)=>a+b))
  }
  assert.equal(seen.size,lines.length)
  console.log('ledger',prior.size,'missing from query',[...prior].filter(k=>!seen.has(k)))
  console.log('distinct',seen.size,'inside',matches)
  const shops=data.blocks.filter(b=>b.shop)
  console.log(data.date,data.blocks.length,'blocks',shops.length,'shops',shops.filter(b=>b.visit).length,'visitable')
  console.log('possible shop matches',shops.filter(b=>seen.has('way/'+b.id)||/hardware|paint|sherwin|dulux|home depot|rona\b|ontario seed|lee valley/i.test(b.shop)).map(b=>[b.id,b.shop]))
  console.log('consumers',load().filter(i=>i.deps.includes('hardware-and-home-improvement-interiors')).map(i=>i.id))
}
