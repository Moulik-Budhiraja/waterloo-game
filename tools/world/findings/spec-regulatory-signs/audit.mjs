// Run from the shared source root under Node 24. The default audit is offline.
// Map data © OpenStreetMap contributors (ODbL) and City of Waterloo.
// Contains information licensed under the Open Government Licence of the City of Kitchener.
import assert from 'node:assert/strict'
import {readFileSync, readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {execFileSync} from 'node:child_process'
import {insideWorld} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {compile, installed} from '../../../../src/things/junction-control-and-signal-timing/plan.ts'
import {coverage} from '../../../things/junction-control-and-signal-timing/pack.mjs'

const read = path => JSON.parse(readFileSync(path))
const survey = 'tools/things/street-furniture-survey/'
const family = 'regulatory-signs'
const gz = (prefix, layer) => {
  const dir = survey + (layer ? 'placements/' + layer + '/' : '')
  const files = readdirSync(dir).filter(f => f.startsWith(prefix + '-') && f.endsWith('.json.gz'))
  assert.equal(files.length, 1, 'Review selection for ' + prefix)
  return JSON.parse(gunzipSync(readFileSync(dir + files[0])))
}
const rows = (prefix, layer) => gz(prefix, layer).data.flatMap(p => p.features.map(f => f.attributes))
const count = (a, key) => Object.fromEntries(Object.entries(Object.groupBy(a, key)).map(([k,v]) => [k, v.length]))
const campus = read('public/assets/campus.json')
const posts = campus.streetPlan.posts.filter(p => ['stop','keep','speed'].includes(p[3]))
const tally = a => count(a, p => p[3])
const bars = coverage(campus, installed.map(id => compile(campus,id)))
const ledger = gz('ledger',family)
const signs = rows('k-traffic-signs',family)
const sites = rows('k-traffic-all-way-stop',family)
const poles = rows('k-traffic-poles','sign-supports')
const osm = gz('osm',family)
const others = gz('osm','utility-poles-and-wires').filter(o => o.element.tags.traffic_sign)
const report = {
  ledger: count(ledger, r => [r[0],r[4]]),
  published: read('public/assets/things/street-furniture-survey/placements/'+family+'/manifest.json').counts.total,
  sites: count(sites,r => r.STATUS),
  signs: count(signs,r => r.OTM_CODE),
  conflicts: signs.filter(r => r.OTM_CODE==='RB-1' && r.SIGN_TEXT?.trim().toLowerCase()==='stop').map(r => r.TRAFFICSIGNID),
  poles: poles.length, shared: others.map(o => [o.element.id,o.element.tags.traffic_sign]),
  game: {
    date: campus.date, fallback: campus.props.filter(p => p[2]==='stop').length,
    candidates: tally(posts), inside: tally(posts.filter(([x,z]) => insideWorld(x,z))),
    speed: count(posts.filter(p => p[3]==='speed'),p => p[4]),
    drives: campus.drives.length, bars: count(campus.drives.flatMap(d => d.stops),s => s[1]),
    rail: count(bars.region.filter(r => r.path),r => [r.path.street,r.path.directions.join('/'),r.outcome])
  }
}
for (const city of ['W','K']) {
  const local = a => a.filter(o => o.areas.includes(city)).map(o => o.element)
  const stops = local(osm).filter(e => e.tags.highway==='stop')
  const tagged = local(osm).filter(e => e.tags.traffic_sign)
  const roads = rows(city.toLowerCase()+'-roads')
  const samples = city==='W' ? [1612,1619,7560,1553,1611,1615,5955,1549] :
    [6687,6704,6700,6804,6803,6697,6688,6621,11302,11304,13281]
  const roadKey = r => r.SEGMENT_ID ?? r.ROADSEGMENTID
  report[city] = {
    lock: read(survey+'atlas.json').osm[city].timestamp_osm_base,
    stops: stops.length, direction: count(stops,e => e.tags.direction),
    insideStops: stops.filter(e => e.type==='node' && insideWorld(...point(e.lon,e.lat))).length,
    trafficSign: count(tagged,e => e.tags.traffic_sign),
    alsoStop: tagged.filter(e => e.tags.highway==='stop').length, utilitySigns: local(others).length,
    unique: local(osm).length, flow: count(roads,r => r.FLOW_DIRECTION),
    segments: roads.filter(r => samples.includes(roadKey(r))).map(r => [
      roadKey(r),r.STREET_NAME ?? r.STREET,r.FROM_STREET,r.TO_STREET,r.FLOW_DIRECTION]),
    ramps: count(roads.filter(r => /^C_PKY .*RAMP$/.test(r.STREET)),r => r.STREET)
  }
}
assert.equal(ledger.length,osm.length+sites.length+signs.length)
// Size the deliberately pessimistic fixture with every game candidate in one view.
// Its selected catalogue faces are test inputs, not observations of installations.
const root = 'public/assets/things/sign-face-generator/'
const catalogue = read(root+'catalogue.json').faces
const fixture = count(posts, p=>p[3]==='stop'?'stop-750':p[3]==='keep'?'rb-25r-en-600-900':'rb-1-en-600-750-'+p[4])
report.fixtureTriangles = [0,0,0]
for (const [id,n] of Object.entries(fixture)) {
  const {model} = catalogue.find(f=>f.entry.id===id)
  const {files} = read(root+model+'/manifest.json')
  for (let i=0;i<3;i++) report.fixtureTriangles[i]+=n*files[id+'-l'+i+'.glb'].triangles
}

if (process.argv.includes('--inventory')) {
  // Keep this a source-only search. Ignore generated payloads and worker state.
  const readers = {}
  for(const path of ['src','tests','tools']) {
    for(const f of readdirSync(path,{recursive:true}).sort()) {
      if(!/\.(ts|mjs|js|py)$/.test(f) || /secret|claim|spec-regulatory-signs/.test(f))continue
      if(path==='tools' && f.startsWith('world/') && !/^world\/(findings\/|views\.mjs$)/.test(f))continue
      const file=path+'/'+f
      const code=readFileSync(file,'utf8')
      const labels=[]
      if(/\bstopFaces\b|\binstallTerminalModels\b|stop\.glb|stop-sign\.py|\bterminalModels\b/.test(code))labels.push('STOP')
      if(/\bnew CampusProps\b|\bupdateCells\b|\brailPage\b|\bstreetPlan\??\.posts|\b(?:pommelPost|signAt|dietzStop)\b/.test(code))labels.push('placement')
      if(/\b(?:faceQA|compileFace|acquireFace|describeFace)\b/.test(code))labels.push('face')
      if(/['"](?:stop|keep|speed)['"]/.test(code)&&/\b(?:posts|props|streetPlan|stopFaces)\b/.test(code))labels.push('data')
      if(labels.length)readers[file]=labels
    }
  }
  report.readers=readers
}
console.log(JSON.stringify(report,null,2))

// Refresh public counts only. A failed or partial refresh must never look like a zero.
if (process.argv.includes('--refresh')) {
  const get = (url,params) => {
    const response = JSON.parse(execFileSync('curl',['-fsSL','--max-time','65',url+'?'+new URLSearchParams(params)]))
    assert.ok(!response.error && !response.remark && !response.exceededTransferLimit, 'Incomplete response from '+url)
    return response
  }
  for (const [name,field,where='1=1'] of [
    ['Traffic_All_Way_Stop','STATUS'],['Traffic_Signs','OTM_CODE'],['Traffic_Speed_Zones','CATEGORY'],
    ['Roads','SPEED_LIMIT_KM',"STREET LIKE 'C_PKY%RAMP'"]
  ]) {
    const url='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'+name+'/FeatureServer/0'
    const stamp=()=>get(url,{f:'json'}).editingInfo.dataLastEditDate
    const edit=stamp()
    const query=opts=>get(url+'/query',{f:'json',where,...opts})
    const n=query({returnCountOnly:true}).count
    const {features}=query({returnGeometry:false,outFields:'OBJECTID,'+field,orderByFields:'OBJECTID ASC'})
    assert.equal(n,features.length)
    assert.equal(n,new Set(features.map(r=>r.attributes.OBJECTID)).size)
    assert.equal(query({returnCountOnly:true}).count,n)
    assert.equal(stamp(),edit)
    console.log(name,new Date(edit).toISOString(),n,count(features,r=>r.attributes[field]))
  }
  const terms=['highway=give_way','highway=stop','traffic_sign','highway=motorway_link','type=restriction']
  const data='[out:json][timeout:50];area(3602062154)->.w;area(3602062153)->.k;'+
    ['w','k'].flatMap(c=>terms.map(t=>'nwr['+t+'](area.'+c+');out count;')).join('')
  const result=get('https://overpass.openstreetmap.fr/api/interpreter',{data})
  assert.equal(result.elements.length,2*terms.length)
  console.log(result.osm3s)
  result.elements.forEach(({type,tags},i)=>{
    assert.equal(type,'count')
    assert.equal(+tags.total,+tags.nodes + +tags.ways + +tags.relations)
    console.log(i<terms.length?'W':'K',terms[i%terms.length],tags)
  })
}
