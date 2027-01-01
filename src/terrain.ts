import {terrainSeams} from './things/weeds-and-volunteer-plants/seams.ts'
import {buildNow} from './mesh.ts'
import * as T from 'three'
import type {Ground} from './height.ts'
import type {Campus} from './data.ts'
import {Graphics,URL_BASE} from './graphics.ts'
import {surveyLand} from './things/ground-surfaces/masks.ts'
import {buildTile} from './things/ground-surfaces/tile.ts'

function abandon(steps:Iterator<void,unknown>){
  steps.return?.()
}

type Tile={key:string,mesh:T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>,texture:T.Texture,used:number}
export class Terrain {
  group=new T.Group()
  tiles=new Map<string,Tile>()
  pending=new Map<string,Promise<void>>()
  all:Set<string>
  image?:(key:string)=>Promise<T.Texture>
  onError?:(e:unknown)=>void
  gen=0
  ground:Ground
  gfx:Graphics
  constructor(data:Campus,ground:Ground,gfx:Graphics){
    if(ground.surfaces)ground.surfaces.terrain=this
    this.ground=ground;this.gfx=gfx;this.all=new Set(data.tiles)
  }
  shape(x:number,z:number,surfaces=this.ground.surfaces){
    return buildNow(Terrain.build(this.ground,x,z,surfaces))
  }
  private static build=buildTile
  private urgent=new Set<Promise<void>>()
  private nextFrame?:Promise<void>
  private until=0
  // Share one slice among all tiles that finish downloading together.
  private slice(){
    return this.nextFrame??=new Promise<void>(resolve=>requestAnimationFrame(()=>{
      this.nextFrame=undefined
      this.until=performance.now()+1.5
      resolve()
    }))
  }
  load(i:number,j:number,stream=false){
    const key=i+'_'+j
    if(this.tiles.has(key)||!this.all.has(key))return Promise.resolve()
    const req=this.pending.get(key)
    if(req){
      if(!stream)this.urgent.add(req)
      return req
    }
    const promise=(this.image?this.image(key):this.gfx.loader.loadAsync(URL_BASE+'land/'+key+'.png')).then(async texture=>{
      const current=()=>this.pending.get(key)===promise&&this.all.has(key)
      if(!current()){texture.dispose();return}
      const x=i*256,z=j*256
      let geometry:T.BufferGeometry|undefined,material:T.MeshLambertMaterial|undefined,mesh:Tile['mesh']|undefined
      try{
        // A plan prepared by world streaming already owns the survey mesh
        // and its matching contacts. Only slice tiles we still have to build.
        geometry=this.ground.surfaces?.take(key)
        const surfaces=this.ground.surfaces,cooking=geometry?undefined:surfaces?.cook(key,current)
        if(cooking){
          const cooked=await cooking
          if(!current()){texture.dispose();return}
          geometry=this.ground.surfaces?.take(key)
          if(!geometry&&cooked&&surfaces===this.ground.surfaces)geometry=surfaces?.adopt(key,cooked)
        }
        if(!geometry&&(!stream||typeof requestAnimationFrame==='undefined'))geometry=this.shape(x,z)
        if(!geometry){
          let surface=this.ground.surfaces
          let steps=Terrain.build(this.ground,x,z),revision=surface?.revision,original=surface?.original
          for(;;){
            if(!this.urgent.has(promise)&&performance.now()>this.until){
              await this.slice()
              if(!current()){abandon(steps);texture.dispose();return}
              geometry=this.ground.surfaces?.take(key)
              if(geometry){abandon(steps);break}
              if(surface!==this.ground.surfaces||revision!==surface?.revision||original!==surface?.original){
                abandon(steps)
                surface=this.ground.surfaces
                steps=Terrain.build(this.ground,x,z);revision=surface?.revision;original=surface?.original
              }
            }
            const part=steps.next()
            if(part.done){geometry=part.value;break}
          }
        }
        texture.anisotropy=4
        material=this.gfx.material(texture)
        mesh=new T.Mesh(geometry,material)
        surveyLand(mesh)
        terrainSeams(material)
        // Shade the surveyed pavement after opaque objects have filled depth.
        // Strict depth keeps the original winner for coplanar painted details.
        mesh.receiveShadow=true;mesh.renderOrder=2
        material.depthFunc=T.LessDepth
        this.group.add(mesh)
        this.tiles.set(key,{key,mesh,texture,used:this.gen})
      }catch(error){
        mesh?.removeFromParent()
        geometry?.dispose();texture.dispose();material?.dispose()
        throw error
      }
    }).finally(()=>{
      this.urgent.delete(promise)
      if(this.pending.get(key)===promise)this.pending.delete(key)
    })
    this.pending.set(key,promise)
    return promise
  }
  async loadStart(x:number,z:number,radius=158){
    const jobs:Promise<void>[]=[]
    for(const [i,j,d] of this.near(x,z))if(d<radius)jobs.push(this.load(i,j))
    await Promise.all(jobs)
  }
  near(x:number,z:number){
    const cx=Math.floor(x/256),cz=Math.floor(z/256)
    const list:number[][]=[]
    for(let i=cx-2;i<=cx+2;i++)for(let j=cz-2;j<=cz+2;j++){
      const d=Math.hypot(Math.max(0,Math.abs(x-i*256-128)-128),Math.max(0,Math.abs(z-j*256-128)-128))
      if(d<410)list.push([i,j,d])
    }
    return list.sort((a,b)=>a[2]-b[2])
  }
  clear(){
    this.pending.clear()
    this.urgent.clear()
    for(const t of this.tiles.values())this.drop(t)
  }
  private drop(t:Tile){
    t.mesh.removeFromParent();t.mesh.geometry.dispose();t.texture.dispose();t.mesh.material.dispose()
    this.tiles.delete(t.key)
  }
  update(x:number,z:number){
    this.gen++
    for(const [i,j] of this.near(x,z)){
      const t=this.tiles.get(i+'_'+j)
      if(t)t.used=this.gen
      else if(!this.pending.has(i+'_'+j))void this.load(i,j,true).catch(e=>{
        if(e.name!=='AbortError')(this.onError??console.error)(e)
      })
    }
    for(const t of this.tiles.values())if(t.used!==this.gen)this.drop(t)
  }
}
