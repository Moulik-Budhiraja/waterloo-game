// From source, optionally pass the downloaded Kitchener query JSON as argument 1.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Group} from 'three'
import {Track,platforms,railCrossings} from '../../../../src/rail-line.ts'
import {rails} from '../../../../src/rail-bed.ts'
import {Ground} from '../../../../src/height.ts'
import {Plan} from '../../../../src/layout.ts'
const asset=f=>readFileSync('public/assets/'+f)
const data=JSON.parse(asset('campus.json'))
data.assembly=JSON.parse(asset('assembly.json'))
const plan=new Plan(data,new Ground(...['ground.bin','cover.bin'].map(f=>Uint8Array.from(asset(f)).buffer)))
const tracks=[true,false].map(s=>new Track(data,plan.terrain,s))
const counts={}
for(const l of data.streets.filter(l=>l.type==='rail'))counts[l.name||'unnamed']=(counts[l.name||'unnamed']||0)+1
console.log('raw',counts,'islands',platforms.map(s=>s.half*2))
for(const track of tracks){
  let ties=0,plates=0,bars=0,platformBars=0,bays=0
  const mesh={frame(){},post(){},tube(){},
    box(x,y,z,w,h,l,color){
      if(color===0xb9afa0&&w===.222)ties++
      if(w===.206&&l===.318)plates++
    },
    quad(a,b,c,d,color){
      if(color===0xc2c9ca)bars++
      if(color===0x939291)platformBars++
    }}
  rails({tracks,plan,physics:{outdoor:{circle(){},line(){}}},group:new Group(),add(x,z,build){
    const before=bars+platformBars
    build(mesh)
    if(before<bars+platformBars)bays++
  }},track)
  console.log({south:track.south,length:track.length,points:track.points.length,cuts:railCrossings(track).length,ties,plates,bays,bars,platformBars})
}
const dir='design/wishlist/'
const deps=readdirSync(dir).filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync(dir+f))).filter(o=>o.deps?.includes('railway-track-kit'))
console.log(deps.length,deps.map(o=>o.id).sort())
const query='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Railway_Lines/FeatureServer/0/query?where=1%3D1&outFields=*&returnGeometry=false&f=json'
const rows=JSON.parse(process.argv[2]?readFileSync(process.argv[2]):execFileSync('curl',['-fsSL',query]))
if(rows.exceededTransferLimit)throw Error('Incomplete inventory')
const records=rows.features.map(f=>f.attributes)
for(const [name,g] of Object.entries(Object.groupBy(records,r=>r.TRACK_NAME+'/'+r.STATUS))){
  console.log(name,g.length,g.reduce((s,r)=>s+r.Shape__Length,0).toFixed(3),new Date(Math.max(...g.map(r=>r.SOURCE_DATE))).toISOString())
}
console.log('all',records.length,'active',records.filter(r=>r.STATUS==='ACTIVE').length)
