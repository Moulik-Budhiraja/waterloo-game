// node tools/survey/optometry-check.mjs <folder of laser tiles>
// Re-project both the measured 2018 roofs and the new Institute skyline
// through the actual exterior mesh. No rasterized height map is involved.
import {pathToFileURL} from 'node:url'
import {Vector3} from 'three'
import {where} from '../../tests/world.mjs'
import {floor} from '../../tests/routes.mjs'
import {inRing} from '../../src/geo.ts'
import {optOrigin,optPlate,optYaw} from '../../src/optometry-plan.ts'
import {Cloud,quantile} from './cloud.mjs'
import {shell,geometry} from './sight.mjs'
import {optometryProfile,optometryPhoto} from './photos/optometry.mjs'

export function optometryShell(){return shell(floor(where('OPT'),1),true)}
function scores(errors){
  const absolute=errors.map(Math.abs)
  const round=a=>Number(a.toFixed(3))
  return {count:errors.length,bias:round(quantile(errors)),median:round(quantile(absolute)),p90:round(quantile(absolute,.9)),
    p95:round(quantile(absolute,.95)),rms:round(Math.sqrt(errors.reduce((a,v)=>a+v*v,0)/errors.length))}
}
export function checkedProfile(layers=optometryShell()){
  const {pose,parapet,plant}=optometryPhoto(),profile=optometryProfile(layers,pose)
  if(profile.some(q=>!Number.isFinite(q.at)))throw Error('Incomplete camera match on OPT')
  return {pose,parapet,plant,profile,score:scores(profile.map(q=>q.error))}
}
export function checkRoofs(folder,layers=optometryShell()){
  const scan=new Cloud(folder,9),p=optPlate(1),ray=geometry(layers)
  const errors={all:[],north:[],annex:[],theatre:[],main:[]}
  const a=new Vector3(),b=new Vector3()
  scan.strip(...optOrigin,165,145,optYaw,(x,z,y,t)=>{
    // The east clinic is new and sits over the previous driveway.
    if(t!==6||!inRing(x,z,p)||x>42.58&&z> -14.51)return
    const hit=ray(a.set(x,36,z),b.set(x,5,z),0)
    const err=(hit?.p.y??0)-y
    const group=z< -24.25||x>42.581?'north':z>25.8||x< -7.237?'annex':y>26?'theatre':'main'
    errors[group].push(err)
    errors.all.push(err)
  })
  if(errors.all.length<48000)throw Error('Incomplete OPT laser coverage')
  return Object.fromEntries(Object.entries(errors).map(([k,a])=>[k,scores(a)]))
}

// Fold the four sides of the raised auditorium into one section. Use
// both adjacent decks for the ends of each arc. The lower deck has
// a larger parallax band, so weight it by the ratio of the two drops.
// This fit only sets the parapet outline. checkRoofs still tests every
// return against the triangles, including machinery and mixed echoes.
export function fitParapets(folder){
  const data=[],scan=new Cloud(folder,9)
  scan.strip(...optOrigin,84,64,optYaw,(x,z,y,t)=>{
    if(t!==6||y<=21.8||y>=29.72||y>=27.61&&y<28.87)return
    const u=(x-17.69+z-.903)*Math.SQRT1_2,v=(-x+17.69+z-.903)*Math.SQRT1_2
    const r=Math.max(Math.abs(u),Math.abs(v))
    if(r<=7.3||r>=12.7||Math.abs(u)+Math.abs(v)>=18.8)return
    if(u>3&&u<6.4&&v< -7.22&&v> -8.4)return // north air handler
    data.push({u,v,side:[u,v,-u,-v].indexOf(r),top:y>=28.87?1:0,weight:y<25?.348:1})
  })
  if(data.length<2000)throw Error('Incomplete OPT parapet coverage')
  function loss(points,[span,run,inside,outside,du,dv]){
    let err=0
    for(const {u,v,side,top,weight}of points){
      const a=Math.abs(side%2?v-dv:u-du)-run
      const b=Math.abs(side%2?u-du:v-dv)-span
      const d=b>0?Math.hypot(a,b):a
      const inner=b>0?d-inside:Math.max(d-inside,Math.min(b,-a-inside,a+outside))
      // A roughly one-sample linear transition at each masonry edge.
      const p=Math.max(0,Math.min(1,.5+Math.min(inner,outside-d)/.383))
      err+=weight*(top-p)**2
    }
    return err
  }
  return [-1,0,1,2,3].map(side=>{
    const train=data.filter(q=>q.side!==side),test=side<0?data:data.filter(q=>q.side===side)
    let p=[5.281,9.536,.914,1.751,0,0],best=loss(train,p)
    const initial=loss(test,p)
    for(const step of [.1,.05,.02,.01,.004,.001]){
      for(let i=0;i<22;i++){
        const last=best
        for(let n=0;n<p.length;n++)for(const sign of [1,-1]){
          const next=p.slice()
          next[n]+=step*sign
          const e=loss(train,next)
          if(e<best-1e-6){p=next;best=e}
        }
        if(last===best)break
      }
    }
    const [span,run,r1,r2,du,dv]=p,round=v=>Number(v.toFixed(3))
    return {omitted:side<0?'none':side,samples:test.length,span:round(span),run:round(run),r1:round(r1),r2:round(r2),
      x:round(17.69+(du-dv)*Math.SQRT1_2),z:round(.903+(du+dv)*Math.SQRT1_2),
      improvement:round(1-loss(test,p)/initial)}
  })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const layers=optometryShell(),{score,profile,parapet,plant}=checkedProfile(layers)
  console.log('Clinic parapet and plant elevations in metres',parapet.toFixed(3),plant.toFixed(3))
  console.log('Skyline residuals in pixels',score)
  if(process.env.ALL)console.log(profile.map(q=>q.u+' '+q.error.toFixed(2)).join('  '))
  if(process.argv[2]){
    console.table(checkRoofs(process.argv[2],layers))
    console.table(fitParapets(process.argv[2]))
  }
}
