import type {Campus} from '../../data.ts'
import {Terrain} from '../../terrain.ts'
import {Surfaces} from '../ground-surfaces/index.ts'
import type {Atlas} from '../ground-surfaces/atlas.ts'
import type {AreaKey} from '../world-streaming/index.ts'
import type {LocalGround} from '../world-streaming/ground.ts'
import type {NightLights} from '../night-light-rendering/index.ts'
import {binding} from './stage.ts'
import {lamp} from './kernel.ts'

function area(ring:number[][]){
  let a=0
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
    a+=x*v-z*u
  }
  return Math.abs(a)/2
}

// Same isolated ground lease as ground-surfaces/scan. Never publish a
// preview over the player's terrain, even when inspecting the same page.
export async function census(active:Surfaces,data:Campus,lights:NightLights,ready:()=>Promise<void>){
  const world=active.world!,keys=Object.keys(active.manifest!.pages).sort() as AreaKey[]
  const before=world.stats().handles,base=Object.create(active.base!) as LocalGround
  base.pages=new Map()
  const index=base.surfaces=new Surfaces()
  index.ring=active.ring;index.base=base
  const terrain=new Terrain(data,base,active.terrain!.gfx)
  terrain.all=new Set(keys)
  const state=binding(terrain.gfx),rows=[]
  for(const key of keys){
    const ticket=world.previewPage(key)
    try{
      await ticket.staged
      const plan=ticket.sample(key,'ground-surfaces') as Atlas
      const grid=ticket.sample(key,'ground') as LocalGround['pages'] extends Map<AreaKey,infer V>?V:never
      if(!plan||!grid)throw Error('Missing preview '+key)
      index.pages.set(key,plan);base.pages.set(key,grid)
      const [i,j]=key.split('_').map(Number)
      await terrain.load(i,j)
      await index.groundReady([key])
      await ready()
      const tile=terrain.tiles.get(key)!
      if(!state.live||!state.materials.has(tile.mesh.material))throw Error('Missing receiver '+key)
      const parts=plan.parts.filter(p=>p.code===4||p.code===5).map(p=>({
        id:p.id,code:p.code,area:area(p.ring)-(p.holes??[]).reduce((v,h)=>v+area(h),0)
      }))
      const min={x:i*256-24,z:j*256-24,y:-1e6},max={x:min.x+304,z:min.z+304,y:1e6}
      const fixtures=lights.query({min,max},'waterloo').filter(s=>lamp(s,active.base)&&s.samples.some(p=>
        Math.hypot(Math.max(min.x+24-p.x,p.x-max.x+24,0),Math.max(min.z+24-p.z,p.z-max.z+24,0))<=24))
        .map(s=>s.key)
      if(new Set(fixtures).size!==fixtures.length)throw Error('Duplicate fixture '+key)
      rows.push({key,level:'ground',parts,fixtures,material:tile.mesh.material.uuid})
    }finally{
      ticket.cancel();terrain.clear();index.pages.clear();base.pages.clear()
    }
  }
  return {rows,leaks:world.stats().handles-before,tiles:index.tiles.size}
}
