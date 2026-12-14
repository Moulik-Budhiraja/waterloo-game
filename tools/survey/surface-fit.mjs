// node tools/survey/surface-fit.mjs [laser folder] [photogrammetry folder] [site...]
// Re-estimate the camera correction only on request. The compact archive
// can then reproduce the fit without either original point cloud.
import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {align} from './bundle.mjs'
import {Cloud} from './cloud.mjs'
import {trackCloud,surfaces,match,residuals,point} from './surface.mjs'
import {records,archive,pack,readRig} from './registration-3d.mjs'

const round=t=>Object.fromEntries(Object.entries(t).map(([k,v])=>[k,+v.toFixed(5)]))
export function fitSurface(cloud,model,r){
  const {width,depth=width,du=0,dv=0,range=[-30,110],minViews,maxError,weight,radius,passes,side,omit}=r.surface
  const raw=align(model,{...r,correction:undefined})
  const data=trackCloud(model,raw.world,{minViews,maxError,keep:(x,y,z)=>
    Math.abs(x-du)<width*.5&&Math.abs(z-dv)<depth*.5&&y>range[0]&&y<range[1]&&!omit?.(x,y,z)})
  const [train,check]=surfaces(cloud,r,{width,depth,du,dv,omit})
  const correction=match(train,data,{observations:r.controls,poses:raw.poses,weight,radius,passes,side})
  const solution=align(model,{...r,correction})
  if(check.size<40)throw Error('No independent flight for comparison')
  const stats={
    initial:round(residuals(check,data)),
    fit:round(residuals(train,data,correction)),
    check:round(residuals(check,data,correction)),
    rms:+solution.rms.toFixed(5),heldRms:+solution.heldRms.toFixed(5)
  }
  // Applying a fitted scale twice is particularly easy with a relative rig.
  if(!data.length)throw Error('No tracks within the survey volume')
  for(let i=0;i<model.tracks.length;i+=Math.max(1,Math.floor(model.tracks.length/83))){
    const [p]=model.tracks[i]
    const a=point(correction,raw.world(p)),b=solution.world(p)
    if(!a.every((v,j)=>Number.isFinite(v)&&Math.abs(v-b[j])<1e-6))throw Error('Correction disagrees with the camera frame')
  }
  return {correction,stats}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,folder,root,...keys]=process.argv
  const rigs=JSON.parse(readFileSync(archive)),cloud=new Cloud(folder,8)
  for(const r of records.filter(r=>r.surface&&(!keys.length||keys.includes(r.tag)))){
    const model=readRig(root,r),{correction,stats}=fitSurface(cloud,model,r)
    rigs[r.tag]={...pack(r,model),correction,stats}
    console.log(r.tag,stats)
  }
  writeFileSync(archive,JSON.stringify(rigs)+'\n')
}
