// Measure the game geometry, not the points estimated during the camera fit.
// Re-run with node tools/nuri-photos.mjs after changing East Plaza furniture.
import {surveyRoom} from './shops-check.mjs'
import {fitNuri,rms} from './survey/photos/nuri.mjs'
import {project} from './survey/pose.mjs'
import {STEEL,BOARD,WOOD} from '../src/mesh.ts'
import {NURI} from '../src/plaza.ts'

function tops(m){
  const out=[]
  for(let j=0;j<m.kinds.length;j++){
    if(m.normals[j*3+1]!==1||![STEEL,BOARD,WOOD].includes(m.kinds[j]))continue
    const [x,y,z,u,v,w,a,b,c,h,k,l]=m.positions.slice(j*3,j*3+12)
    if(y!==v||v!==b||b!==k||Math.abs(x+a-u-h)+Math.abs(z+c-w-l)>1e-6)continue
    out.push({x:(x+a)/2,y,z:(z+c)/2,w:Math.abs(x-a),d:Math.abs(c-z),kind:m.kinds[j]})
    j+=3
  }
  return out
}

function anchors({r,solids,signs}){
  const q=tops(r.m)
  const back=solids.find(v=>v.x>0&&v.x<1.3&&v.z< -3.76&&v.h>2&&v.w>.93&&v.w<1.05)
  const rail=solids.find(v=>v.z>9&&v.w>5.8&&v.w<6.3&&v.y>2&&v.y<2.6)
  const vest=q.find(v=>v.kind===STEEL&&v.z>7.5&&v.x>1.9&&v.x<2.15&&v.y>3.1)
  const window=[rail.x,rail.y,rail.z]
  const marks={fw1:window}
  for(const [j,sign]of signs.filter(s=>s.title==='Nuri menu').entries())marks['menu'+j]=[sign.x,sign.y,sign.z]
  marks.exit=[back.x+back.w/2,0,back.z]
  marks.vestibule=[vest.x,0,vest.z]
  const plates=q.filter(v=>v.kind===STEEL&&v.y>.74&&v.y<.79&&v.w*v.d>.19&&v.w*v.d<.23)
  if(plates.length!==16)throw Error('Expected sixteen tabletop grills, found '+plates.length)
  for(const [stem,items]of [['w',plates.filter(v=>v.x< -2)],['l',plates.filter(v=>v.x> -2&&v.z>4)],['s',plates.filter(v=>v.x> -2&&v.z<=4)]]){
    items.sort((a,b)=>Math.abs(b.z-a.z)<.08?a.x-b.x:b.z-a.z)
    for(const [i,v]of items.entries())marks[stem+i]=[v.x,v.y,v.z]
  }
  const centre=q.find(v=>v.kind===BOARD&&v.w>1.87&&v.w<1.96&&v.z>4&&v.z<5.2&&v.y>.75)
  marks.c3=[centre.x+centre.w/2,centre.y,centre.z+centre.d/2]
  return marks
}

export function checkNuri(where,plan){
  const fit=fitNuri()
  const marks=anchors(surveyRoom(where(NURI),plan))
  const checks=fit.marks.filter(m=>m.held).map(m=>{
    const key=m.key==='d3'?(m.k==='10'?'vestibule':'exit'):m.key
    const xyz=marks[key]
    const [u,v]=project(fit.cameras[m.k],xyz)
    return {...m,key,xyz,u,v,error:Math.hypot(u-m.pixel[0],v-m.pixel[1])}
  })
  const screens=[['menu0',401,201],['menu1',677,174]].map(([key,x,y])=>{
    const [u,v]=project(fit.cameras[9],marks[key])
    return {key,u,v,error:Math.hypot(x-u,y-v)}
  })
  return {fit,checks,error:rms(checks),screens}
}

if(import.meta.main){
  const {where,plan}=await import('../tests/world.mjs')
  const {fit,checks,error,screens}=checkNuri(where,plan)
  console.log('fit',fit.err.toFixed(2),'reserved',fit.held.toFixed(2),'game',error.toFixed(2),'px RMS')
  for(const m of [...checks,...screens])console.log(m.k??9,m.key,Math.round(m.u),Math.round(m.v),m.error.toFixed(1))
}
