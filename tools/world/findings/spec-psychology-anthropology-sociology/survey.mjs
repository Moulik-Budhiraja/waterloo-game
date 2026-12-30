// Read the unrendered survey from the game root with Node 24. No asset writes.
import {readFileSync,readdirSync} from 'node:fs'
import {interior,where,plan,labels,navigation} from '../../../../tests/world.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {psychologySkin} from '../../../../src/psychology-skin.ts'
import {pasPoint} from '../../../../src/psychology-plan.ts'
import {local} from '../../../../src/geo.ts'
import {deckY} from '../../../../src/links.ts'
import {groups1229,groups1241} from '../../../../src/psychology-flex.ts'
import {lectureCounts} from '../../../../src/psychology-teaching.ts'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json'))
  .flatMap(f=>read('design/wishlist/'+f)).filter(i=>i.deps.includes('psychology-anthropology-sociology'))
console.log('Consumers',consumers.map(i=>i.id).sort())
const pas=where('PAS'),bridge=plan.terrace
console.log('Buildings',plan.layouts.filter(l=>l.b.ref==='PAS').length,pas.b.id,pas.doors.length,pas.outlets.length)
console.log('Deck',bridge.width,bridge.length,bridge.ends.map(e=>[e.x,e.y,e.z,e.w,e.level]))
console.log('Heights',[0,1.5,7,13,20,25,bridge.length].map(d=>deckY(bridge,d)))
for(const close of [false,true]){
  const body=new Batch(),glass=new Batch()
  psychologySkin(body,glass,pas,labels,close)
  console.log('Skin',close,body.indices.length/3,glass.indices.length/3)
}
const sum=values=>values.reduce((a,b)=>a+b,0)
const expected=Object.values(read('tools/survey/inventory.json').PAS).map(([n])=>n)
console.log('Places',expected,sum(expected),'tiers',lectureCounts.length,sum(lectureCounts))
for(const groups of [groups1229,groups1241]){
  console.log('Groups, grouped seats, sections',groups.length,sum(groups.map(g=>g[3])),sum(groups.map(g=>g[3]===18?9:3)))
}
const lounge=(x,z)=>local(46.2,13.1,-Math.PI/4,x,z)
for(const level of [1,2,3,4]){
  const r=interior(pas,level)
  console.log('Floor',level,r.y,r.outer.length,r.m.indices.length/3,r.screens.length,
    [...r.items.entries].map(([key,ms])=>[key,ms.length]))
  if(level!==1&&level!==4)continue
  const nav=navigation(r,.176)
  const frame=level===1?lounge:(x,z)=>[x,z]
  const free=([u,v],radius)=>{
    const [x,z]=r.world(u,v)
    return r.inside(u,v)&&!r.barriers.blocked(x,r.y+.2,z,radius,1.68)
  }
  const pads=level===1?[
    [-2.17,-1.6,.68,1.22],[-2.17,-.25,.68,1.22],[1.68,-2.19,.68,1.22],[1.68,-.82,.68,1.22],
    [-.78,-2.68,1.22,.68],[.55,-2.68,1.22,.68],[.45,2.30,.684,.684],[1.20,2.30,.684,.684]
  ]:[[22,-18.95,1.4,.72],[22,-21.15,1.4,.72]]
  for(const [x,z,w,d] of pads){
    let hits=0
    for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
      if(!free(frame(x+w*(i/24-.5),z+d*(j/24-.5)),.03))hits++
    }
    console.log('Existing wall hits',x,z,hits)
  }
  if(level===1)for(const u of [26.10,26.20,26.30,26.40,26.50,26.60,33.68,36.05]){
    let hits=0
    for(let i=0;i<=36;i++)for(let j=0;j<=10;j++){
      if(!free([u-.9+.05*i,-1.16+.046*j],.02))hits++
    }
    console.log('Bench hits',u,hits)
  }
  const points=level===1?[[-.22,1.78],[-1.42,-1.6],[-1.42,-.25],[.93,-2.19],[.93,-.82],[-.78,-1.93]]:
    [[22,-16.25],[22,-17.35],[22,-23.85],[22,-22.75],[23,-17.35],[23,-22.75]]
  for(const p of points){
    const q=frame(...p)
    console.log('Clear, connected',p,pasPoint(...q),free(q,.29),nav.component(q,.18)===nav.main)
  }
}
