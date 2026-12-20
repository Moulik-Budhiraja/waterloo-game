// Record the map painter before antialiasing. Keep the survey's source row
// even when an outline, rather than the centre line, supplies its shape.
import {readFileSync} from 'node:fs'
import {surfaces} from '../../surfaces.mjs'
import {corrections} from './corrections.mjs'
import {parts} from '../../../src/things/ground-surfaces/index.ts'
import {lotAt,lotRings} from '../../../src/tatham-lot.ts'
import {driveRings} from '../../../src/tatham-drive.ts'
import {clayfield} from '../../../src/clayfield.ts'
import {brickerDrive} from '../../../src/bricker.ts'
import {landing,verge} from '../../../src/lazaridis-walk.ts'
import {streetCurbs} from '../../../src/streets.ts'

export function record(campus){
 const codes={'#240044':1,'#530095':2,'#33006a':2,'#5600c2':2,'#840071':2,'#3900cb':2,'#a20059':2,'#000000':1,'#800080':2,'#ff00ff':2,'#7a007a':2,'#ad00a2':2,'#9f007e':2,
  '#0000ff':3,'#00ff00':4,'#ff0000':5,'#00ffff':6,'#ffffff':7,'#ffff00':7}
 const ids=new Map(),ops=[],seen=new Set(),decks=[]
 for(const [name,rows] of Object.entries({area:campus.areas,line:campus.streets,patch:campus.streetPlan.patches})){
  for(const [i,a] of rows.entries()){
   const source={id:name+'-'+i,a}
   ids.set(a.p,source)
   if(a.outline)ids.set(a.outline,source)
   if(a.bridge&&!a.sky)decks.push({id:'deck-'+i,p:a.p,width:a.w,code:3})
  }
 }
 function add(id,p,code,priority,holes=[],width=0,cap='round',clip){
  if(!code||!p.length||!width&&p.length<3||!holes.flat(2).every(Number.isFinite)||!p.every(([x,z])=>Number.isFinite(x)&&Number.isFinite(z))||!Number.isFinite(width)||width<0)throw Error('Bad source '+id)
  ops.push({id,p,code,priority,holes,width,cap,clip})
 }
 const canvas={
  save(){},beginPath(){},rect(x,z,w,h){this.box=[x,z,x+w,z+h]},clip(){},restore(){this.box=undefined},
  record(p,holes,color,width,stroke){
   if(stroke&&!(width>0))throw Error('Invalid stroke width')
   const source=ids.get(p),code=codes[color],id=source?.id??'survey-'+ops.length
   let priority=50
   if(source){
    const {a}=source,key=[id,width,color,this.box].join('/')
    if(!p.flat().every(Number.isFinite)){console.error("Excluded nonfinite "+id);return}
    if(seen.has(key)||a.sky||a.bridge||a.cross)return
    seen.add(key)
    if(id.startsWith('area'))priority=10
    else if(id.startsWith('patch'))priority=60
    else if(a.type==='road'||a.type==='service'||a.type==='aisle')priority=width>a.w?24:40
    else priority=a.type==='driveway'?20:30
   }
   add(id,p,code,priority,holes,width,this.lineCap,this.box??this.repaint)
  }
 }
 surfaces(canvas,campus,()=>true)
 const world=r=>r.map(p=>lotAt(...p))
 for(const [i,r] of lotRings.turfBeds.entries())add('lot-verge-'+i,world(r),2,65)
 for(const [i,r] of lotRings.beds.entries())add('lot-bed-'+i,world(r),2,66)
 add('lot',world(lotRings.asphalt),5,67)
 add('lot-west',world(lotRings.westWalk),3,67)
 add('lot-south',world(lotRings.southWalk),3,67)
 for(const [k,code] of [['surveyed',1],['beds',2],['paving',4],['concrete',3],['asphalt',5]])
  for(const [i,r] of driveRings[k].entries()){
   add('drive-'+k+'-'+i,world(r),code,68)
   if(k!=='surveyed')ops.at(-1).limit=driveRings.surveyed.map(world)
  }
 for(const [i,c] of clayfield.entries()){
  add('clayfield-'+i,c.road,5,70)
  c.walks.forEach((p,j)=>add('clayfield-'+i+'-'+j,p,3,71))
 }
 add('bricker',brickerDrive,3,70)
 add('lazaridis-verge',verge,1,70)
 add('lazaridis',landing,3,71)
 add('apron-211',[[404.53,-322.49],[406.87,-318.15],[397,-313.4],[392,-316.5],[392,-322.5],[400,-322.5]],5,70)
 add('apron-16',[[206.95,-805.71],[198.4,-801.61],[193.6,-811.5],[202.3,-815.5]],5,70)
 corrections(add)
 for(const {id,ring,code} of parts)add(id,ring,code,80)
 for(const b of campus.blocks)if(b.visit)add('floor-'+b.id,b.p,8,100,b.holes)
 const curbs=[]
 streetCurbs(campus.streetPlan.curbs,(p,level,id)=>curbs.push({id,p,level}))
 return {date:campus.date,tiles:campus.tiles,ops,decks,curbs}
}
if(import.meta.main)console.log(JSON.stringify(record(JSON.parse(readFileSync('public/assets/campus.json')))))
