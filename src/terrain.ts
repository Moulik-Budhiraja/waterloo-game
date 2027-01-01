/// <reference lib="es2024.arraybuffer" />
import {terrainSeams} from './things/weeds-and-volunteer-plants/seams.ts'
import {buildNow} from './mesh.ts'
import {pits,excavate} from './excavation.ts'
import {qLocal} from './quantum-plan.ts'
import {unionLocal} from './union-plan.ts'
import * as T from 'three'
import type {Ground} from './height.ts'
import type {Campus} from './data.ts'
import {Graphics,URL_BASE} from './graphics.ts'
import {Surfaces} from './things/ground-surfaces/index.ts'
import {surveyLand} from './things/ground-surfaces/masks.ts'

const compileSurvey=Surfaces.prototype.compile
function discard(a:T.TypedArray){
  if(a.byteLength&&a.buffer instanceof ArrayBuffer)a.buffer.transfer?.(0)
}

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
  // Travel, edits and streaming use precisely the same triangulation. A
  // distant tile can pause between strips without exposing a partial mesh.
  private static *build(source:Ground,x:number,z:number,surfaces=source.surfaces):Generator<void,T.BufferGeometry>{
    const w=128,s=w+1
    const positions=new Float32Array(s*s*3),uv=new Float32Array(s*s*2),n=new Float32Array(s*s*3)
    // The unsplit grid fits in 16 bits. Only excavation and subdivision
    // need an index list that can change size after the first pass.
    const base=new T.Uint16BufferAttribute(w*w*6,1),indices=base.array
    const split:[number,number,number][]=[]
    let count=0
    const ground=surfaces?.base??source,cell=(u:number,v:number)=>ground.fine?.[Math.round(v*.5+ground.half)*ground.width+Math.round(u*.5+ground.half)]||1
    // Each survey height contributes to four normals. Keep the ungraded
    // samples at full precision until the differences reach the normal buffer.
    const raw=new Float64Array(s*s)
    for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
      if(!i&&j%4===0)yield
      const k=j*s+i,a=k*3,px=x+i*2,pz=z+j*2
      positions[a]=px;positions[a+1]=ground.at(px,pz);positions[a+2]=pz
      raw[k]=ground.raw(px,pz)
      uv[k*2]=i/w;uv[k*2+1]=1-j/w
      if(j<w&&i<w){
        // Keep the earth out of the two open stairs and the marketplace light well.
        if(px>-326&&px< -210&&pz>-255&&pz< -131){
          const [u,v]=unionLocal(px+1,pz+1)
          if((u>-32.1&&u< -4.91&&v>-12.643&&v<9.933)||(u>-84.61&&u< -76.196&&v>-16.759&&v<-.268))continue
        }
        if(px>-238&&px< -122&&pz>-179&&pz< -94){
          const [u,v]=qLocal(px+1,pz+1)
          if(u>-44&&u<-23.6&&v>-30&&v< -16.8||u>-17.5&&u<27.278&&v>-29.715&&v< -6.91)continue
        }
        if(cell(px,pz)>1){split.push([i,j,k]);continue}
        indices[count++]=k;indices[count++]=k+s;indices[count++]=k+1
        indices[count++]=k+1;indices[count++]=k+s;indices[count++]=k+s+1
      }
    }
    for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
      const k=j*s+i,a=k*3,px=x+i*2,pz=z+j*2
      n[a]=(i?raw[k-1]:ground.raw(px-2,pz))-(i<w?raw[k+1]:ground.raw(px+2,pz))
      n[a+1]=4
      n[a+2]=(j?raw[k-s]:ground.raw(px,pz-2))-(j<w?raw[k+s]:ground.raw(px,pz+2))
    }
    discard(raw)
    const dig=pits.some(p=>p.x<x+256&&p.u>x&&p.z<z+256&&p.v>z)
    const index=dig||split.length?Array.from(indices.subarray(0,count)):[]
    let [coords,normals,map]=dig?excavate(positions,n,uv,index,2):[positions,n,uv]
    if(split.length){
      const pos:number[]=[],nor:number[]=[],tex:number[]=[],first=coords.length/3
      let batch=0
      for(const [i,j,k] of split){
        if(batch++%8===0)yield
        const px=x+i*2,pz=z+j*2,c=cell(px,pz),start=first+pos.length/3,q=c+1
        // Along an edge shared with a coarser cell, keep to that cell's facets.
        const edge=(a:number,b:number,near:number,along:boolean)=>{
          const m=Math.min(c,near),t=(along?a:b)/c*m,e=Math.min(m-1,Math.floor(t)),h=(s:number)=>along?ground.at(px+2*s/m,pz+2*b/c):ground.at(px+2*a/c,pz+2*s/m)
          return h(e)+(h(e+1)-h(e))*(t-e)
        }
        for(let b=0;b<=c;b++)for(let a=0;a<=c;a++){
          const u=px+2*a/c,v=pz+2*b/c,s1=a/c,t1=b/c
          const y=b===0||b===c?edge(a,b,cell(px,pz+(b?2:-2)),true):a===0||a===c?edge(a,b,cell(px+(a?2:-2),pz),false):ground.at(u,v)
          pos.push(u,y,v);tex.push((i+s1)/w,1-(j+t1)/w)
          const lift=(u:number,v:number)=>ground.at(u,v)-ground.raw(u,v)
          const dx=(lift(u-.05,v)-lift(u+.05,v))*40,dz=(lift(u,v-.05)-lift(u,v+.05))*40
          for(let d=0;d<3;d++){
            const origin=k*3+d,offset=s*3
            const normal=s1+t1<=1?n[origin]*(1-s1-t1)+s1*n[origin+3]+t1*n[origin+offset]:
              n[origin+offset+3]*(s1+t1-1)+(1-t1)*n[origin+3]+(1-s1)*n[origin+offset]
            nor.push(normal+(d===0?dx:d===1?0:dz))
          }
          if(a<c&&b<c){
            const o=start+b*q+a
            index.push(o,o+q,o+1,o+1,o+q,o+q+1)
          }
        }
      }
      const join=(a:Float32Array,b:number[])=>{
        const out=new Float32Array(a.length+b.length)
        out.set(a);out.set(b,a.length)
        discard(a)
        return out
      }
      coords=join(coords,pos);normals=join(normals,nor);map=join(map,tex)
    }
    if(coords!==positions)discard(positions)
    if(normals!==n)discard(n)
    if(map!==uv)discard(uv)
    const g=new T.BufferGeometry()
    if(dig||split.length)g.setIndex(index)
    else g.setIndex(count===base.count?base:new T.Uint16BufferAttribute(indices.subarray(0,count),1))
    if(g.index!==base)discard(indices)
    g.setAttribute('position',new T.BufferAttribute(coords,3))
    g.setAttribute('uv',new T.BufferAttribute(map,2))
    g.setAttribute('normal',new T.BufferAttribute(normals,3));g.normalizeNormals()
    const surface=new T.Uint8BufferAttribute(coords.length/3,1)
    g.setAttribute('surface',surface)
    const original=g.index!,compile=surfaces?.compile
    let tile:T.BufferGeometry|undefined
    try{
      tile=surfaces&&compile===compileSurvey
        ?yield* surfaces.compileSteps(g,x,z)
        :compile?.call(surfaces,g,x,z)??g
    }finally{
      // A failed or superseded survey never hands its private grid to a mesh.
      if(!tile)g.dispose()
    }
    // The survey replaces this private grid in full. Other compilers can
    // retain the input, as can every reader of a published or retired tile.
    if(compile===compileSurvey&&tile.index!==original){
      discard(original.array);discard(surface.array)
      discard(coords);discard(normals);discard(map)
    }
    return tile
  }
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
  // When a tile that failed may be asked for again.
  private rest=new Map<string,number>()
  clear(){
    this.pending.clear()
    this.rest.clear()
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
      const key=i+'_'+j,t=this.tiles.get(key)
      if(t)t.used=this.gen
      else if(!this.pending.has(key)&&performance.now()>=(this.rest.get(key)??0))void this.load(i,j,true).catch(e=>{
        if(e.name==='AbortError')return
        this.rest.set(key,performance.now()+4000+2000*Math.random())
        ;(this.onError??console.error)(e)
      })
    }
    for(const t of this.tiles.values())if(t.used!==this.gen)this.drop(t)
  }
}
