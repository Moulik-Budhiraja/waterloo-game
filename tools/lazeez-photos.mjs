// Inspect the rendered batches, including the exterior sign facing the
// inactive leaf. All reported errors are in native pixels of each photo.
import {surveyRoom} from './shops-check.mjs'
import {Batch} from '../src/mesh.ts'
import {STRIPE} from '../src/takeout.ts'
import {northFacade} from '../src/storefront.ts'
import {fitDining} from './survey/photos/lazeez.mjs'
import {project} from './survey/pose.mjs'

function inspect(l,plan){
  const {solids,r}=surveyRoom(l,plan)
  const stamps={}
  const tv=solids.find(q=>q.x< -5.6&&q.z>7.2&&q.w<.3&&q.d>1&&q.y>2)
  const bin=solids.find(q=>q.x< -3&&q.z>9&&q.h>.7&&q.h<.9)
  const bar=solids.find(q=>q.x< -4&&q.z>9&&q.w>1&&q.h<.08&&q.d>.41)
  const frame=solids.find(q=>q.x< -5.69&&q.z>4&&q.z<5.5&&q.h>2&&q.h<2.2&&q.d>1)
  const wall=solids.find(q=>q.x< -5.79&&q.z>4&&q.z<5.5&&q.h>2.9&&q.d>2.8)
  const corner=(q,a,b,c)=>[q.x+q.w*a/2,q.y+q.h*b/2,q.z+q.d*c/2]
  stamps.trayBase=corner(bin,-1,-1,-1)
  stamps.bar=corner(bar,-1,1,-1)
  stamps.frameTop=corner(frame,1,1,1)
  stamps.returnWall=corner(wall,1,1,1)
  stamps.screen=corner(tv,1,-1,1)
  stamps.screenTop=corner(tv,1,1,1)
  stamps.screenEnd=corner(tv,1,-1,-1)
  stamps.screenEndTop=corner(tv,1,1,-1)
  const e=l.edges[l.doors[0].edge],front=r.entrances[0][1]
  northFacade(new Batch(),new Batch(),l,e,{sign(m,title,x,y,z,w){
    if(title!=='NOW OPEN')return
    const [u,v,s]=m.world(x,y,z)
    stamps.openLeft=[u+w/2,v,front+s]
    stamps.openRight=[u-w/2,v,front+s]
  }})
  const tables=[]
  for(let i=0;i<r.m.kinds.length;i++)if(r.m.kinds[i]===STRIPE){
    const [x,y,z]=r.m.positions.slice(i*3,i*3+3)
    if(z>6.5)tables.push([x,y,z])
  }
  for(const far of [true,false]){
    const row=tables.filter(q=>(q[2]>7.55)===far).sort((a,b)=>a[0]-b[0])
    if(row.length!==10)throw Error('Expected five striped tables by the window')
    const k=far?'Far':'Near'
    stamps['aisle'+k]=row[3]
  }
  return stamps
}

export function checkDining(where,plan){
  const stamps=inspect(where(39606058),plan)
  return fitDining().map(photo=>{
    const marks=Object.entries(photo.check).map(([mark,pixel])=>{
      const xyz=stamps[mark]
      const [x,y]=project(photo.pose,xyz)
      const error=Math.hypot(x-pixel[0],y-pixel[1])
      return {mark,pixel,xyz,x,y,error}
    })
    const held=Math.sqrt(marks.reduce((s,q)=>s+q.error*q.error,0)/marks.length)
    return {...photo,marks,held}
  })
}

if(import.meta.main){
  const {where,plan}=await import('../tests/world.mjs')
  for(const photo of checkDining(where,plan)){
    console.log(photo.key,photo.control.length,'fitted',photo.rms.toFixed(2),'px,',photo.marks.length,'held',photo.held.toFixed(2),'px')
    for(const q of photo.marks)console.log(q.mark, q.x.toFixed(1),q.y.toFixed(1),q.error.toFixed(1))
  }
}
