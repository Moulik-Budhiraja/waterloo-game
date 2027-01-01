// Node 24 from the claimed source. Counts describe the shipped data only.
import {sites} from '../../../../src/things/banking-and-cards/coverage.ts'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {data,plan,venues,phys} from '../../../../tests/world.mjs'
import {officeLocal,officePoint,officeSill} from '../../../../src/west-office-plan.ts'
import {seats,approaches} from '../../../survey/seat-check.mjs'
import {upperDavis} from '../../../../src/davis-offices.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=file=>parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+file))
const {revision,cells,coverage}=read('manifest.json')
const rows=cells.flatMap(c=>read(c.file).rows)
const byId=new Map()
for(const row of rows){
  if(byId.has(row.id))assert.deepEqual(row,byId.get(row.id))
  byId.set(row.id,row)
}
const all=[...byId.values()]
const offices=all.filter(({attributes:a})=>a.type==='office'&&a.condition==='standing')
const count=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).map(([k,v])=>[k,v.length]))
const health=[...readFileSync('src/things/map-icon-set/campus.ts','utf8').matchAll(/\[(\d+),"(clinic|dental)",/g)]
const match=(list,id)=>list.find(l=>l.b.id===id)
console.log({revision,coverage:coverage.map(c=>[c.city,c.state]),rows:rows.length,unique:all.length,
  offices:offices.length,cities:count(offices,r=>r.city),types:count(offices,r=>r.attributes.basis.type.confidence),
  units:count(offices,r=>r.attributes.businessUnits),levels:count(offices,r=>r.attributes.storeys),
  layouts:offices.filter(r=>match(plan.layouts,r.attributes.legacy)).length,
  visits:offices.filter(r=>match(venues,r.attributes.legacy)).map(r=>r.attributes.name),
  health:health.map(([,id,kind])=>[id,kind,!!match(venues,+id)]),
  bankSites:sites.length,counters:count(sites.filter(s=>s.counter),s=>s.city),
  shops:data.shops.length,clinic:data.shops.filter(s=>/clinic|dental/i.test(s.name)).map(s=>[s.id,s.name,!!match(venues,s.id)]),
  bank:data.shops.filter(s=>/bank|credit union/i.test(s.name)).map(s=>s.name),
  dependents:load().filter(i=>i.deps.includes('office-furniture')).map(x=>x.id)})
// Exercise the actual upper-gallery loops without claiming their lab props as office stock.
for(const level of [2,3]){
  const zones=[],samples=[],pods=[]
  const noop=()=>{}
  upperDavis({level,plan,l:{b:{ref:'DC'}},m:{box:noop,tube:noop,post:noop,frame:noop,face:noop},inside:()=>false,
    divider:noop,label:noop,wall:noop,zone:name=>zones.push(name),
    bench:(kind,x,z)=>{if(kind==='workstation')samples.push([x,z])},pod:(x,z)=>pods.push([x,z])})
  console.log('DC upperDavis',level,zones.length,samples.length,pods.length)
}
const cluster=seats.filter(s=>{
  const [u,v]=officeLocal(s.x,s.z)
  return Math.abs(u-7.574)<5&&v> -4&&v<4
})
console.log('Seat reach in metres',approaches(cluster).map(s=>s.distance))
const old=phys.walkY
phys.walkY=officeSill
try{
  for(const [u,v] of [[10,2],[11.9,2],[12.4,2],[13.758,.801],[13.758,3.259],[14.85,2]]){
    const [x,z]=officePoint(u,v),y=phys.height(x,z)
    console.log('Lobby',u,v,x,y,z,phys.blocked(x,y+.114,z,.294,1.615))
  }
  // Sample the way round the north end and along the back, not through the screen.
  const line=[[10,2],[11.5,2],[11.5,-2.1],[14.85,-2.1],[14.85,2.499]]
  for(const path of [line,[[14.85,1.491],[14.018,1.491]],[[14.85,2.569],[14.018,2.569]],[[14.85,1.561],[14.018,1.561]],[[14.85,2.499],[14.018,2.499]]]){
    let hits=0,n=0
    for(const [i,[u,v]] of path.slice(1).entries()){
      const [a,b]=path[i],steps=Math.ceil(Math.hypot(a-u,b-v)/.025)
      for(let j=0;j<=steps;j++){
        const [x,z]=officePoint(a+(u-a)*j/steps,b+(v-b)*j/steps)
        n++
        if(phys.blocked(x,phys.height(x,z)+.114,z,.35,1.8))hits++
      }
    }
    console.log('Staff path samples, blocked',n,hits)
  }
}finally{phys.walkY=old}
// Design checks in mm, not a survey. A clear shared stance is 700 square.
for(const pitch of [1379,1380,1400]){
  const gap=pitch-2*340
  console.log('pitch',pitch,'free gap',gap,'shared side transfer',gap>=700)
}
console.log('Chair rear limit and route depth',500+340,500+340+900)
console.log('Meeting width/depth',2*2100,1100+2*(840+900))
console.log('Staff passage at Westmount in mm',Math.round((16.312-.846/2-13.758-.86/2)*1000))
for(const [w,d] of [[4200,4580],[4199,4580],[4200,4579]]){
  console.log('Table and two through lanes',w,d,w>=4200&&d>=4580)
}
console.log('Peak budgets',16*4000+48*1000+96*250,16*4+48*2+96,160*4.194384,160*16.777212)
