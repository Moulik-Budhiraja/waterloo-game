import {BufferAttribute,type BufferGeometry} from 'three'
import type {Ground} from '../../height.ts'
import {loadPlan} from '../ground-surfaces/atlas.ts'

export const flightChecks=new WeakSet<Ground>()

// The overview has no material mask texture. Bake the surveyed class onto
// its existing lattice, including pages beyond the resident player terrain.
export async function bakeStreet(geometry:BufferGeometry,ground:Ground,points:[number,number][]){
  const index=ground.surfaces,manifest=index?.manifest
  if(!index||!manifest)return
  const weights=new Uint8Array(points.length*2)
  const pages=new Map<string,number[]>()
  for(const [i,[x,z]] of points.entries()){
    const key=Math.floor(x/256)+'_'+Math.floor(z/256)
    if(!manifest.pages[key])continue
    if(!pages.has(key))pages.set(key,[])
    pages.get(key)!.push(i)
  }
  for(const [key,vertices] of pages){
    const page=index.pages.get(key)??await loadPlan(manifest,key)
    for(const i of vertices){
      const [x,z]=points[i]
      const code=index.tiles.has(key)?index.surface(x,z):page.resolve(x,z).code
      if(code===5||code===4)weights[2*i+(5-code)]=255
    }
  }
  const prior=geometry.getAttribute('wetGround')
  if(prior){prior.array.set(weights);prior.needsUpdate=true}
  else geometry.setAttribute('wetGround',new BufferAttribute(weights,2,true))
}
