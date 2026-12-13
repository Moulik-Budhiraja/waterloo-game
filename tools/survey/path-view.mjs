import {Atlas} from '../streets-source.mjs'
import {view,trace} from './walkways.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {segments,midpoint,sampleLine,local} from '../../src/geo.ts'
import {walk} from '../walks.mjs'
import apron from './aprons.json' with {type:'json'}

const [work,city,...keys]=process.argv.slice(2)
const atlas=new Atlas(city,Number(process.env.YEAR)||44)
const [before,after]=['baseline','aligned'].map(name=>JSON.parse(readFileSync(join(work,name+'.json'))))
for(const key of keys){
  const [n,dist,w=47,d=28]=key.split(',').map(Number)
  const r=after.streets[n]
  const lines=Array.from(segments(r.p)).sort((a,b)=>b[2]-a[2])
  const [first,last,length,angle]=lines[0]
  const [x,z]=dist===undefined?midpoint([first,last]):sampleLine(r.p,dist)
  const scale=10
  const {g,canvas,inside}=await view(atlas,x,z,w,d,angle,scale)
  for(const a of apron)if(inside(a)){trace(g,a);g.strokeStyle='#efc444dd';g.lineWidth=.115;g.stroke()}
  const outline=(q,col)=>{
    for(const [a,b,len,yaw] of segments(q.p))for(const sign of [-1,1]){
      const u=sign*q.w/2
      g.strokeStyle=col;g.lineWidth=.112;g.beginPath()
      g.moveTo(...local(...a,yaw,0,u));g.lineTo(...local(...b,yaw,0,u));g.stroke()
    }
  }
  outline(before.streets[n],'#fa5571')
  outline(after.streets[n],'#23f9ff')
  writeFileSync(join(work,'path-'+n+'.jpg'),canvas.toBuffer('image/jpeg',93))
}
