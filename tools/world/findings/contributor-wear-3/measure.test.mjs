// Snapshot checks for the research baseline. Re-evaluate after geometry changes.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import proj4 from 'proj4'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {fountain,plazaUV,loop,eastLakeside} from '../../../../src/park-lake-plan.ts'
import {segments} from '../../../../src/geo.ts'
import {control,circuit} from './route.mjs'

const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
const round=q=>+q.toFixed(3)
const floor=(u,v)=>330+phys.height(...fountain(u,v))
const distance=([x,z],[a,b])=>Math.hypot(x-a,z-b)
// City of Waterloo dashboard_storm, native NAD83 UTM 17N, active features only.
// Layer, ASSET_ID, ENTNAME, E, N, top, invert in m. Null = unknown.
const nodes=[
  [4,10288047,'L56L-34',538065.017,4812761.759,330.54,328.198],
  [4,10288049,'L56L-33',538077.476,4812770.223,329.63,328.002],
  [4,10288052,'L56L-32',538093.271,4812780.865,328.99,327.795],
  [4,10288050,'L56L-31',538109.782,4812792.496,328.81,327.664],
  [6,10288066,'L56L-26',538115.458,4812795.737,328.68,327.018],
  [4,10288201,'CB-1168341',538116.089,4812736.155,325.45,324.597],
  [6,10288252,'L56L-29',538104.911,4812757.208,326.97,324.44],
  [6,10288255,'L56L-28',538137.945,4812779.934,326.84,324.13],
  [4,10288210,'CB-1168335',538133.635,4812746.457,null,null],
  [4,10288204,'L56L-30',538132.926,4812747.843,325.25,324.15],
  [6,10288253,'L56L-27',538150.967,4812760.495,325.63,323.934],
  [9,10288257,'OUT-1168334',538158.189,4812751.610,null,null]
]
const positions=nodes.map(([,,,e,n])=>{
  const [lon,lat]=utm.inverse([e,n])
  return [(lon+80.542)*80920,(43.47-lat)*111110]
})

test('City cache includes seven catchbasins but street grates miss the oval',()=>{
  const cache=JSON.parse(readFileSync(new URL('../../../streets-city.json',import.meta.url))).drains
  const posts=data.streetPlan.posts.filter(p=>p[3]==='drain')
  assert.ok(posts.some(p=>distance(p,[1005.62,546.43])<.05))
  assert.equal(posts.filter(p=>distance(p,fountain(0,0))<85).length,0)
  for(const [i,p] of positions.entries()){
    const [layer,id,label,,,rim]=nodes[i]
    const [u,v]=plazaUV(...p)
    if(layer===4)assert.ok(cache.some(q=>distance(p,q)<.02),label)
    console.log(id,label,'xz',p.map(round),'uv',[u,v].map(round),'rim',rim,
      'game +330',round(floor(u,v)),'cover',ground.surface(...p),
      'fall 1m toward lake',round(floor(u,v)-floor(u,v+1)))
  }
  const [west,east]=[positions[5],positions[9]]
  assert.ok(ground.surface(...west)===1&&ground.surface(...east)===1)
  assert.ok(Math.abs(phys.height(...west)-phys.height(...east))<.01)
  assert.ok(Math.abs(nodes[5][5]-nodes[9][5]-.2)<1e-6)
})

test('both active branches fall to the outlet even where surface rises',()=>{
  // Layer 11. ID, node indexes, width mm, upstream/downstream invert, GIS length.
  for(const [id,a,b,width,high,low,length] of [
    [10288220,5,6,300,324.597,324.500,23.838],
    [10288217,6,7,300,324.440,324.222,40.097],
    [10288213,7,10,300,324.130,323.980,23.397],
    [10288222,8,9,200,325.120,324.226,1.557],
    [10288221,9,10,300,324.150,323.977,22.035],
    [10288215,10,11,300,323.934,323.900,11.450]
  ]){
    const xy=i=>nodes[i].slice(3,5)
    assert.ok(Math.abs(distance(xy(a),xy(b))-length)<.003)
    assert.ok(high>low)
    const surfaceFall=phys.height(...positions[a])-phys.height(...positions[b])
    if(a===5)assert.ok(surfaceFall< -1.7)
    console.log(id,width,'mm, pipe fall %',round(100*(high-low)/length),'surface fall m',round(surfaceFall))
  }
})

test('closed oval and adjacent promenade with 10 cm or finer clearance checks',()=>{
  for(const [path,origin,width] of [[circuit,loop[0],3.443],[control,eastLakeside[0],4.812]]){
    const street=data.streets.find(s=>distance(s.p[0],origin)<.01&&s.w===width)
    assert.equal(street.surface,'concrete')
    let count=0,length=0
    for(const [a,b,len] of segments(path)){
      length+=len
      const n=Math.ceil(len*10)
      for(let i=0;i<=n;i++){
        const x=a[0]+i/n*(b[0]-a[0]),z=a[1]+i/n*(b[1]-a[1])
        assert.ok(!phys.wet(x,z)&&!phys.blocked(x,phys.height(x,z)+.14,z,.299,1.56))
        count++
      }
    }
    console.log(width,'m nominal, samples',count,'length',round(length))
    assert.ok(Math.abs(length-(path===circuit?201.933:42.12))<.05)
  }
  assert.equal(distance(circuit[0],circuit.at(-1)),0)
})

test('east junction has a longitudinal dip with an open downhill side',()=>{
  for(const i of [16,23,8,7,6,0]){
    const [u,v]=plazaUV(...loop[i])
    console.log(i,'uv',[u,v].map(round),'height',round(floor(u,v)),'+u 1m',round(floor(u+1,v)))
  }
  const h=i=>phys.height(...loop[i])
  assert.ok(h(8)>h(7)&&h(6)>h(7))
  assert.ok(h(16)-h(0)>3.59)
  const [u,v]=plazaUV(...loop[7])
  assert.ok(floor(u+1,v)<floor(u,v)-.02)
  for(const side of [-1,1]){
    const q=[16,17,18,19,20,21,22].map(v=>round(floor(side===1?9.09:-11.41,v)))
    console.log(side,'v16..22',q)
  }
})

test('shore hardscape span and west bench lawn control',()=>{
  const codes=(u,start,end)=>{
    const transitions=[]
    for(let i=start*20;i<=end*20;i++){
      const v=i/20,code=ground.surface(...fountain(u,v))
      if(code!==transitions.at(-1)?.[1])transitions.push([v,code])
    }
    return transitions
  }
  const shore=codes(-10,18,36)
  const lawn=codes(-25,-10,0)
  console.log('shore',shore,'lawn',lawn,'upper',codes(14,-35,-16))
  assert.deepEqual(shore,[[18,1],[22.2,3],[30.7,2]])
  assert.deepEqual(lawn,[[-10,1],[-3.85,3],[-.2,1]])
})

test('west pier join has a floor notch absent at the east approach',()=>{
  const u=-6.85,v=24.26,h=floor(u,v)
  const offsets=Array.from({length:72},(_,i)=>{
    const angle=i*Math.PI/36
    return floor(u+Math.cos(angle),v+Math.sin(angle))-h
  })
  console.log('west join xz',fountain(u,v).map(round),'low',round(h),
    '1 m ring rise',round(Math.min(...offsets)),round(Math.max(...offsets)),
    '10 cm toward pier',round(floor(u+.1,v)-h),'east',round(floor(7.02,24.24)))
  assert.ok(Math.min(...offsets)>.016)
  assert.ok(floor(u+.1,v)-h>.036)
  assert.ok(Math.abs(floor(7.02,24.24)-floor(u+.1,v))<.002)
})
