import {join} from 'node:path'
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {local} from '../../src/geo.ts'
import {align,intersect} from './bundle.mjs'
import {earth} from './photos/earth.mjs'
import {commons} from './photos/commons.mjs'
import {orbit} from './photos/porter.mjs'
import {davis} from './photos/davis.mjs'
import {health} from './photos/health.mjs'
import {pearl} from './photos/pearl.mjs'
import {engineering} from './photos/engineering.mjs'

import {lifeCentre} from './photos/life-centre.mjs'
import {ionStations} from './photos/stations.mjs'
import {universityShops} from './photos/university-shops.mjs'

import {busTerminal} from './photos/bus-terminal.mjs'
import {colleges} from './photos/colleges.mjs'
import {clinicViews} from './photos/eye-clinic.mjs'
import {psychology} from './photos/psychology.mjs'

import {westFace} from './photos/westmount.mjs'
export const records=[...engineering,...pearl,...health,...earth,...davis,orbit,commons,...lifeCentre,...universityShops,...ionStations,busTerminal,psychology,...colleges,...clinicViews,westFace]
export const archive=new URL('./photos/views.json',import.meta.url)
export function bindPose(r,p){
  const {origin:[x,y,z],yaw}=r
  const [a,h,b]=p.eye
  const [X,Z]=local(x,z,yaw,a,b)
  return {...p,yaw:p.yaw+yaw,eye:[X,y+h,Z]}
}
export const pixels=(record,label,held=false)=>Object.entries(record.obs)
  .filter(([id,t])=>label in t&&(held||+id!==record.test))
  .map(([id,t])=>[+id,...t[label]])

export function landmarks(record,poses,labels,plane){
  return Object.fromEntries(labels.map(name=>[name,intersect(poses,pixels(record,name),plane)]))
}

export function readRig(root,record){
  const model=JSON.parse(readFileSync(join(root,record.rig??record.tag,'tracks-'+(record.index??0)+'.json'),'utf8'))
  return record.reconstruct?record.reconstruct(model):model
}
export function pack(r,model){
  const used=new Set([r.start,...(r.frames??[]),...['controls','held','lines','checkLines'].flatMap(k=>(r[k]??[]).map(q=>q[0]))])
  const views=Object.fromEntries(Object.entries(model.views).filter(([,v])=>used.has(parseInt(v.name,10))))
  const tracks=model.tracks.length
  const meanError=tracks?model.tracks.reduce((x,t)=>x+t[2],0)/tracks:null
  return {views,registered:Object.keys(model.views).length,tracks,meanError}
}

// Save camera matrices independently of the survey. Rerun the registration
// and the reserved pixel checks from the matrices on every build.
export function packRigs(root,sites=records){
  const old=existsSync(archive)?JSON.parse(readFileSync(archive)):{}
  const poses=Object.fromEntries(sites.map(r=>{
    const rig=pack(r,readRig(root,r))
    const last=old[r.tag]
    if(r.surface&&last?.correction&&JSON.stringify(last.views)===JSON.stringify(rig.views)){
      rig.correction=last.correction
      rig.stats=last.stats
    }
    return [r.tag,rig]
  }))
  writeFileSync(archive,JSON.stringify(poses)+'\n')
}
export function register(rigs,sites=records){
  const views={},report={}
  for(const r of sites){
    const m=rigs[r.tag]
    const {poses,rms,heldRms,scale}=align(m,r)
    const primary=poses[r.start]
    const fov=2*Math.atan(primary.width/(2*primary.focal))*180/Math.PI
    for(const i of r.frames??[r.start]){
      const pose=bindPose(r,poses[i])
      views[r.tag+'-'+i]={pose,...r.replay,...r.replays?.[i]}
    }
    report[r.tag]={ref:r.ref,registered:m.registered,tracks:m.tracks,meanError:m.meanError,fov,scale,rms,heldRms}
  }
  return {views,report}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [, ,output,root,...keys]=process.argv
  if(root&&root!=='-')packRigs(root)
  const rigs=JSON.parse(readFileSync(archive))
  const {views,report}=register(rigs,records.filter(r=>!keys.length||keys.includes(r.tag)))
  console.table(Object.fromEntries(Object.entries(report).map(([key,obj])=>[key,
    Object.fromEntries(Object.entries(obj).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(3):v]))])))
  if(output)writeFileSync(output,JSON.stringify(views,null,2)+'\n')
}
