// Run from source with Node 24. This reads the game's survey, without a network or an authenticated plan.
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {physics,earthWorld} from '../../../../src/eng-east-plan.ts'
import {domeCentre,porchPiers,roofLift} from '../../../../src/eng-physics-plan.ts'
import {physicsCores} from '../../../../src/eng-physics-stairs.ts'
import {data,where} from '../../../../tests/world.mjs'
import {floor} from '../../../../tests/routes.mjs'
import {sightlines} from '../../../survey/sight.mjs'

const l=where('PHY')
const json=file=>JSON.parse(readFileSync(file,'utf8'))
const sites=json('public/assets/things/room-plates/sites.json')
const rows=json('tools/things/campus-room-registry/seats.json').filter(r=>r.ref==='PHY')
const round=x=>Number(x.toFixed(3))
console.log('consumers',load().filter(r=>r.deps.includes('physics-building')).map(r=>r.id))
console.log('survey',data.date,data.blocks.filter(b=>b.ref==='PHY').map(b=>b.id))
console.log('entrances',physics.doors.map(([x,z,w])=>[...earthWorld(x,z).map(round),w]))
console.log('joints',l.joints.map(j=>[j.level,j.peer.b.ref,j.to,j.w]))
console.log('piers, cores',porchPiers.length,physicsCores.length)
console.log('rooms',rows.map(r=>[r.id,r.actual,r.projectors]))
const screens=sightlines('PHY')
console.log('displays, seats, obscured',screens.length,...['seats','obscured'].map(k=>screens.reduce((n,r)=>n+r[k],0)))
console.log('plate faces',sites.floors.filter(f=>f.block===l.b.id).map(f=>[f.level,f.faces.length,f.faces.filter(q=>q.numbered).map(q=>q.text)]))
for(const n of [1,2,3,4]){
  const [walls,leaves]=data.assembly['PHY-'+n]
  const r=floor(l,n)
  console.log('level, y, wall rectangles, leaf marks',n,r.y,walls.length/4,leaves.length/5)
  if(n===4)console.log('instrument floor',...earthWorld(...domeCentre).map(round),round(r.y+roofLift))
  // Intersect every raw wall rectangle with the proposed fit area. Report leaf marks in the entrance strip.
  for(const [level,id,left,top,right,bottom] of [
    [2,'A',-37.55,121.4,-30.8,126.3],[2,'B',-37.55,126.9,-30.8,131.8],
    [3,'C',-37.55,122.3,-30.8,129.08]
  ]){
    if(n!==level)continue
    const hits=[],doors=[]
    for(let i=0;i<walls.length;i+=4){
      const [a,b,c,d]=walls.slice(i,i+4).map(v=>v/100)
      if(c>left&&a<right&&b<bottom&&d>top)hits.push([a,b,c,d])
    }
    for(let i=0;i<leaves.length;i+=5){
      const [u,v,w]=leaves.slice(i,i+3).map(q=>q/100)
      if(u>right&&u< -29.5&&v>top&&v<bottom)doors.push([u,v,w])
    }
    console.log('bay',id,'intersections',JSON.stringify(hits),'doors',JSON.stringify(doors))
  }
}
