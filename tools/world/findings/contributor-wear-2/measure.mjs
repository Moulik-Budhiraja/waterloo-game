// From the project root, node tools/world/findings/contributor-wear-2/measure.mjs
import assert from 'node:assert/strict'
import {ground,phys,data} from '../../../../tests/world.mjs'
import {front} from '../../../../src/plaza.ts'
import {distSq,segments} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'

const round=x=>+x.toFixed(4)
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const grade=p=>ground.at(...p)
const record=p=>[...p.map(round),round(grade(p)),ground.surface(...p)]
const length=path=>path.slice(1).reduce((s,p,i)=>s+distance(path[i],p),0)
const ring=[front(5.5,1.65),front(35,1.65),front(35,-21.5),front(-24,-21.5),front(-24,1.65),front(5.5,1.65)]
const spur=[ring[0],front(5.5,12),[269,-239],[289,-222],[329,-190],[347,-170],[349,-153],[327.51,-118.26]]
const control=[[201.93,-175.55],[194.25,-181.99]]
function profile(path){
  const legs=path.slice(1).map((b,i)=>{
    const a=path[i],n=Math.ceil(distance(a,b)*10),changes=[]
    for(let j=0;j<=n;j++){
      const p=a.map((x,k)=>x+(b[k]-x)*j/n)
      const c=ground.surface(...p)
      if(changes.at(-1)?.[1]!==c)changes.push([round(distance(a,p)),c])
    }
    return {from:record(a),to:record(b),gradePct:round(100*(grade(b)-grade(a))/distance(a,b)),changes}
  })
  return {metres:round(length(path)),legs}
}

const drains=data.streetPlan.posts.filter(p=>p[3]==='drain')
const curbs=data.streetPlan.curbs.flatMap(line=>[...segments(line)])
const toCurb=p=>Math.sqrt(Math.min(...curbs.map(([a,b])=>distSq(...p,a,b))))
// City of Waterloo, Stormwater Catch Basins, 2026-12-15 edit. EPSG:4326.
const assets=[
  ['L61L-11A',-80.5379735921398,43.4710490921952,334.179],
  ['L61L-11',-80.5381056545907,43.4711014987732,332.533],
  ['CB-1164820',-80.5395650871829,43.4715975435247,334.96]
].map(([id,lon,lat,top])=>{
  const p=point(lon,lat),post=drains.find(d=>distance(d,p)<3)
  return {id,top,cityOnGame:record(p),toCurb:round(toCurb(p)),post,
    offset:post&&round(distance(p,post)),groundAtPost:post&&round(grade(post)),
    postToCurb:post&&round(toCurb(post.slice(0,2)))}
})
// Crossings read from the City's October 2014 LiDAR contours.
function drop(a,b){
  return {a:record(a),b:record(b),span:round(distance(a,b)),drop:round(grade(a)-grade(b))}
}
const court=drop([264.44,-250.53],[276.99,-227.57])
const street=drop([334.88,-130.18],[319.55,-103.99])
const lip=drop(front(0,3.29),front(0,3.49))
const stations=[1.65,3.29,3.389,3.49,5,10,15,20].map(v=>record(front(0,v)))
// Test every edge of each triangle incident on a 2 m vertex, including the shared diagonal.
function depression(x,z){
  const p=[x,z],neighbours=[[-2,0],[2,0],[0,-2],[0,2],[-2,2],[2,-2]].map(([u,v])=>[x+u,z+v])
  return {sample:record(p),firstRise:round(Math.min(...neighbours.map(grade))-grade(p)),wet:phys.wet(x,z)}
}
const lows=[depression(254,-212),depression(314,-122),depression(316,-120)]
const patch=record([291.09,-255.30]),roundMark=record([252.01,-226])
console.log(JSON.stringify({ring:profile(ring),spur:profile(spur),control:profile(control),assets,court,street,lip,stations,lows,patch,roundMark},null,2))
assert.ok(distance(ring[0],ring.at(-1))===0&&Math.abs(length(ring)-164.3)<1e-6)
assert.equal(assets[0].post[4],'double')
assert.equal(assets[1].post,undefined)
assert.equal(assets[2].post[4],null)
assert.ok(assets[0].offset>2.3&&assets[2].offset<1.7)
assert.ok(court.drop>.9&&court.drop<1&&street.drop>1&&street.drop<1.2)
assert.ok(Math.abs(lip.drop)<.03&&toCurb(front(0,3.389))>5)
assert.equal(stations[0][3],3)
assert.equal(stations.at(-1)[3],5)
assert.ok(lows.every(l=>!l.wet&&l.firstRise>=0))

// The University grate is centred almost exactly opposite the curb endpoint.
// Screen a gutter-only continuation in memory. Keep the curb free end flush.
const [x,z]=assets[0].post
const edge=data.streetPlan.curbs.find(line=>distance(line.at(-1),[x,z])<.31)
const [a,b]=edge.slice(-2),axis=b.map((v,i)=>(v-a[i])/distance(a,b))
const alongEnd=(x-b[0])*axis[0]+(z-b[1])*axis[1]
const overrun=alongEnd+(1.162+.043)/2
assert.ok(overrun>.59&&overrun<.61)
assert.ok(overrun-.65<0)
console.error('Longitudinal frame beyond gutter, current and study (m)',round(overrun),round(overrun-.65))
