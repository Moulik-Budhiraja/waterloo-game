import * as T from 'three'
import {loadPlan} from './atlas.ts'
import type {Surfaces} from './index.ts'
import type {Terrain} from '../../terrain.ts'
import {type Ring, smooth} from '../../geo.ts'

// Keep the overhead eye on real geometry for the whole prepared footprint.
// Use the same 45 m elevation allowance and 15 m guard as Aerial.stream.
// Freeze the extension for a vertical leg so a late tile cannot reverse a fade.
export function groundExtension(terrain:Terrain|undefined,camera:T.PerspectiveCamera,x:number,z:number){
 if(!terrain?.group.visible||camera.view?.enabled||camera.filmOffset)return 0
 const slope=Math.tan(camera.getEffectiveFOV()*Math.PI/360)*Math.hypot(1,camera.aspect)
 if(!(slope>0))return 0
 const end=Math.min(360,(410-15)/slope-45)
 const extra=end-transitionEnd(camera.aspect)
 if(!(extra>0))return 0
 const near=terrain.near(x,z)
 if(!near.length||near.some(([i,j])=>!terrain.tiles.get(i+'_'+j)?.mesh.visible))return 0
 return extra
}
const transitionEnd=(aspect:number)=>Math.max(180,Math.min(315,410/aspect))
export const flightBlend=(y:number,aspect:number,extra=0)=>smooth(160+extra,transitionEnd(aspect)+extra,y)

// Retain the exact same buffers for visible land. Three's bounding sphere
// extends well outside a flat rectangular tile, especially on descent.
export function drawGround<T>(terrain:Terrain,camera:T.PerspectiveCamera,draw:()=>T,full=false){
 if(full)return draw()
 camera.updateMatrixWorld()
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const hidden:T.Mesh[]=[]
 for(const {mesh} of terrain.tiles.values()){
  if(!mesh.visible)continue
  const g=mesh.geometry
  if(!g.boundingBox)g.computeBoundingBox()
  if(!frustum.intersectsBox(g.boundingBox!)){mesh.visible=false;hidden.push(mesh)}
 }
 try{return draw()}finally{for(const mesh of hidden)mesh.visible=true}
}

// Use the same resolved polygons, voids and split curb runs on the long,
// cloud-covered horizontal leg, including the parts beyond resident terrain.
export async function paintPlans(ctx:CanvasRenderingContext2D,index:Surfaces,cx:number,cz:number,w:number,h:number){
 const m=index.manifest!
 const colours=['','#728d50','#77684e','#bfb9ac','#b4aca1','#67686b','#44717b','#77915b','#6c854a']
 const path=(ring:Ring)=>{
  ctx.moveTo(...ring[0])
  for(let i=1;i<ring.length;i++)ctx.lineTo(...ring[i])
 }
 const queue=Object.keys(m.pages).filter(key=>{
  const [x,z]=key.split('_').map(n=>Number(n)*256)
  return x<cx+w/2&&z<cz+h/2&&x+256>cx-w/2&&z+256>cz-h/2
 })
 // Fetch in small batches. Don't accumulate a second resident city.
 for(let i=0;i<queue.length;i+=3){
  const pages=await Promise.all(queue.slice(i,i+3).map(k=>index.pages.get(k)??loadPlan(m,k)))
  for(const [j,page] of pages.entries()){
   const [x,z]=queue[i+j].split('_').map(n=>Number(n)*256)
   ctx.save();ctx.beginPath();ctx.rect(x,z,256,256);ctx.clip()
   for(const part of page.parts){
    ctx.beginPath();path(part.ring);ctx.closePath()
    for(const hole of part.holes??[]){path(hole);ctx.closePath()}
    ctx.fillStyle=colours[part.code];ctx.fill('evenodd')
   }
   ctx.restore()
  }
 }
 ctx.strokeStyle=colours[3];ctx.lineWidth=.55;ctx.lineCap='butt'
 for(const line of index.ring?.runs.keys()??[]){ctx.beginPath();path(line);ctx.stroke()}
 ctx.lineCap='round'
}
