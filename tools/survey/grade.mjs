// Compare traversable grades to classified ground returns. Work in the
// game's coordinate system. Obstacles and true changes of level must not
// be counted as a successful level path.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {Ground} from '../../src/height.ts'
import {Plan} from '../../src/layout.ts'
import {segments,local,midpoint,distSq,bounds,Grid,clamp,CENTER} from '../../src/geo.ts'
import {tiles,side,cells,scale,cacheFile} from './path-source.mjs'
import {quantile as q} from './cloud.mjs'
import {cm} from './path-fit.mjs'

export class Altimeter {
  constructor(dir,group=process.env.FLIGHT||'laser'){
    this.bins=[]
    for(const {i,j,id} of tiles()){
      const r=readFileSync(cacheFile(join(dir,'tiles'),group,id))
      const buffer=new Int16Array(r.buffer,r.byteOffset,cells*4)
      const y=new Int16Array(cells*2)
      for(let k=0;k<cells;k++){
        y[k]=buffer[k*4]
        y[k+cells]=buffer[k*4+2]
      }
      this.bins[i+j*8]=y
    }
  }
  pixel(x,z,fine=false){
    const i=Math.floor((x+1040)*scale),j=Math.floor((z+992)*scale)
    if(i<0||j<0||i>=8192||j>=8192)return
    const tile=this.bins[(i>>10)+8*(j>>10)]
    if(!tile)return
    const k=(i&1023)+(j&1023)*side
    const y=tile[fine?k+cells:k]
    if(y!==-32768)return y/100
  }
  ground(x,z){
    // Use the middle of a plus, robust to canopy, guard rails and
    // spurious ground classifications on either side of a wall.
    const heights=[]
    for(const [a,b] of [[x,z],[x-.42,z],[x+.42,z],[x,z-.42],[x,z+.42]]){
      const y=this.pixel(a,b)
      if(y!==undefined)heights.push(y)
    }
    if(heights.length>=3)return q(heights)
  }
}
export function gradeWalks(game,ground,laser){
  const plan=new Plan(game,ground)
  const streets=game.streets
  const rows=[],steps=[],doors=[]
  const stairs=new Grid(20)
  for(const r of streets)if(r.type==='steps')stairs.addBox(r,bounds(r.p),5)
  const nearFlight=(x,z)=>stairs.at(x,z)?.some(r=>Array.from(segments(r.p)).some(([a,b])=>distSq(x,z,a,b)<(1.65+.5*r.w)**2))
  const names=(x,z)=>{
    let nearest=35,name=''
    for(const l of plan.blocks.around(x,z,36)){
      if(l.b.lifted)continue
      for(const {a,b} of l.edges){
        const d=Math.sqrt(distSq(x,z,a,b))
        if(d<nearest){nearest=d;name=l.b.ref||l.b.shop||l.b.name||l.b.id}
      }
    }
    return [name,cm(nearest)]
  }
  const world=(x,z)=>plan.floor(x,z)
  const terrain=(x,z)=>ground.at(x,z)
  const observed=(x,z)=>laser.ground(x,z)
  const profile=(p,angle,fn,a=-1,b=1)=>{
    const u=fn(...local(...p,angle,a,0)),v=fn(...local(...p,angle,b,0))
    return u===undefined||v===undefined?null:cm((v-u)/(b-a))
  }
  for(let id=0;id<streets.length;id++){
    const t=streets[id]
    if(t.sky||t.bridge||!['foot','approach','bike','steps','service','road','aisle','driveway','rail'].includes(t.type))continue
    if(t.type==='steps'&&Math.hypot(...midpoint(t.p).map((v,i)=>v-CENTER[i]))<=1001){
      const pts=[]
      const a=t.p[0],b=t.p.at(-1)
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),L=Math.hypot(a[0]-b[0],a[1]-b[1])
      for(let j=-2;j<=Math.ceil(2*L)+2;j++){
        const p=local(...a,angle,j/2,0)
        const row=[]
        for(const d of [0,-.213,.213,-.408,.408]){
          const h=laser.pixel(...local(...p,angle,0,d*t.w))
          if(h!==undefined)row.push(h)
        }
        pts.push([cm(terrain(...p)),cm(world(...p)),row.length?q(row):null])
      }
      steps.push({id,a,b,w:t.w,L:cm(L),near:names(...midpoint(t.p)),pts})
      continue
    }
    for(const [a,,L,angle] of segments(t.p)){
      const n=Math.max(1,Math.round(L/.91))
      for(let j=0;j<n;j++){
        const p=local(...a,angle,(j+.5)*L/n,0)
        const [x,z]=p
        if(Math.hypot(x-CENTER[0],z-CENTER[1])>1000||plan.at(x,z))continue
        const y=cm(terrain(x,z)),g=observed(x,z)
        const walk=cm(world(x,z))
        const slope=profile(p,angle,terrain),side=profile(p,angle+Math.PI/2,terrain)
        const record={x:cm(x),z:cm(z),kind:t.type,id,y,g:g===undefined?null:cm(g),walk,
          span:cm(L/n),slope,side,real:profile(p,angle,observed),cross:profile(p,angle+Math.PI/2,observed),motion:profile(p,angle,world)}
        if(nearFlight(x,z))record.step=true
        if(Math.max(Math.abs(side),Math.abs(slope),Math.abs(record.motion))>.115||Math.abs(walk-y)>.12||g!==undefined&&Math.abs(y-g)>.4)record.near=names(x,z)
        rows.push(record)
      }
    }
  }
  for(const l of plan.layouts)if(l.b.visit)for(const e of l.doors.concat(l.outlets??[])){
    const {x,z,yaw}=e
    if(Math.hypot(x-CENTER[0],z-CENTER[1])>1000)continue
    const key=l.b.ref||l.b.shop||l.b.name||l.b.id
    const target=cm(l.b.base+(e.rise||0))
    const points=[]
    for(const d of [0,.6,1.2,2.25,3.25,5,7.25,10]){
      const p=local(x,z,yaw,0,d)
      const g=observed(...p)
      points.push([cm(terrain(...p)),cm(world(...p)),g===undefined?null:cm(g),plan.at(...p)?.b.id])
    }
    doors.push({key,level:e.level,p:[cm(x),cm(z)],yaw:cm(yaw),target,points})
  }
  return {rows,steps,doors}
}
const stats=items=>[.5,.9,.98,1].map(p=>cm(q(items.map(Math.abs),p)))
function summary(result){
  const {rows,steps,doors}=result
  const select=(name,cases)=>{
    let slope=0,cross=0,high=0
    const errors=[]
    for(const r of cases){
      if(Math.abs(r.slope)>.115)slope+=r.span
      if(Math.abs(r.side)>.12)cross+=r.span
      if(r.g!==null){
        errors.push(r.walk-r.g)
        if(Math.abs(r.walk-r.g)>.45)high+=r.span
      }
    }
    console.log(name,cases.length,errors.length,'slope/cross/height m',[slope,cross,high].map(Math.round),'error abs',stats(errors))
  }
  const paths=rows.filter(t=>['foot','bike','approach'].includes(t.kind)&&!t.step)
  select('walks',paths);select('steps',rows.filter(t=>t.step))
  select('roads',rows.filter(t=>t.kind==='road'))
  select('service',rows.filter(t=>['service','driveway','aisle'].includes(t.kind)))
  const kept=[]
  for(const r of paths.sort((a,b)=>Math.abs(b.slope)-Math.abs(a.slope))){
    if(kept.some(p=>Math.hypot(r.x-p.x,r.z-p.z)<17))continue
    if(kept.length>=21)break
    kept.push(r)
    console.log(r.id,r.x,r.z,r.near?.join('/'),'grade',r.slope,r.real,'m',r.y,r.g,r.walk)
  }
  console.log('steps',steps.length,'doors',doors.length)
}
if(import.meta.main){
  const [dir,target='grade',src='public/assets']=process.argv.slice(2)
  const load=key=>readFileSync(join(src,key))
  const game=JSON.parse(load('campus.json'))
  const ground=new Ground(load('ground.bin').buffer)
  const laser=new Altimeter(dir)
  const result=gradeWalks(game,ground,laser)
  writeFileSync(join(dir,target+'.json'),JSON.stringify(result))
  summary(result)
}
