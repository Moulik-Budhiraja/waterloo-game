// Run from the game root with Node 24. Reads only source records, never baked traffic or player saves.
import {readFileSync} from 'node:fs'
import {fromRows} from '../../../../src/things/uw-course-timetable/source.ts'
import {calendarBook} from '../../../../src/things/game-clock/calendar.ts'
import {load} from '../../wishlist.mjs'

const read=name=>JSON.parse(readFileSync(name+'.json','utf8'))
const data=read('public/assets/campus'),town=read('public/assets/population')
const foot=data.streets.filter(s=>s.type==='foot')
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const course='src/things/uw-course-timetable/data/'
const sections=fromRows('1269',read(course+'1269'),read(course+'manifest').pages)
const date='2026-10-06'
const day=calendarBook().calendar('uw',date,date)[0]
const leaving=sections.filter(s=>s.site==='Waterloo'&&s.patterns.some(p=>
  day.phase==='classes'&&p.days.includes(day.teachingWeekday)&&p.end===590&&!p.clarification&&(!p.first||p.first<=date)&&(!p.last||p.last>=date)))
const children=town.people.filter(p=>p.age<5)
const students=town.people.filter(p=>p.duty==='student').sort((a,b)=>a.id.localeCompare(b.id))
const body=readFileSync('public/assets/pedestrian.glb')
const gltf=JSON.parse(body.subarray(20,20+body.readUInt32LE(12)))
const primitives=gltf.meshes.flatMap(m=>m.primitives)
const triangles=primitives.reduce((n,p)=>n+gltf.accessors[p.indices].count/3,0)
const parents=new Set(town.edges.filter(e=>e[1]==='parentOf').map(e=>e[2]))
console.log(JSON.stringify({
  map:data.date,foot:foot.length,cross:foot.filter(s=>s.cross).length,sky:foot.filter(s=>s.sky).length,
  byWidth:count(foot,s=>s.w<1.6?'below1.6':s.w<2.4?'1.6toBelow2.4':'atLeast2.4'),
  people:town.people.length,households:count(town.households,h=>h.members.length),
  students:students.length,minStudentAge:Math.min(...students.map(p=>p.age)),
  cohorts:[0,40,80].map(i=>[students[i].id,students[i+39].id]),
  relationships:count(town.edges,e=>e[1]),
  childAges:count(children,p=>p.age),withParent:children.filter(p=>parents.has(p.id)).length,
  family:town.edges.filter(e=>e.includes('p0019')),
  household:town.people.filter(p=>['p0017','p0019'].includes(p.id)).map(p=>[p.id,p.household,p.age]),
  body:{primitives:primitives.length,triangles,images:gltf.images?.length??0},
  date,phase:day.phase,teachingWeekday:day.teachingWeekday,
  fallSections:sections.length,waterlooTuesday0950:leaving.length,example:leaving[0]?.key,
  consumers:load().filter(i=>i.deps.includes('group-walking-and-formations')).map(i=>i.id)
},null,2))
for(const [row,i,j] of [[2467,2,1],[1774,0,1],[1357,1,0],[1356,0,1],[1361,0,1]]){
  const {p,w,surface,cross}=data.streets[row],a=p[i],b=p[j]
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)
  console.log(JSON.stringify({row,a,b,w,surface,cross,length,yaw:Math.atan2(-dx,-dz),forward:[dx/length,dz/length]}))
}
