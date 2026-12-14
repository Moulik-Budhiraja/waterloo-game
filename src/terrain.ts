import {pits,excavate} from './excavation.ts'
import {qLocal} from './quantum-plan.ts'
import {unionLocal} from './union-plan.ts'
import * as T from 'three'
import type {Ground} from './height.ts'
import type {Campus} from './data.ts'
import {Graphics,URL_BASE} from './graphics.ts'

type Tile={key:string,mesh:T.Mesh<T.BufferGeometry,T.MeshLambertMaterial>,texture:T.Texture,used:number}
export class Terrain {
  group=new T.Group()
  tiles=new Map<string,Tile>()
  pending=new Map<string,Promise<void>>()
  all:Set<string>
  gen=0
  ground:Ground
  gfx:Graphics
  constructor(data:Campus,ground:Ground,gfx:Graphics){
    this.ground=ground;this.gfx=gfx;this.all=new Set(data.tiles)
  }
  shape(x:number,z:number){
    const w=128,s=w+1
    const g=new T.BufferGeometry()
    const positions=new Float32Array(s*s*3),uv=new Float32Array(s*s*2),n=new Float32Array(s*s*3)
    const index:number[]=[]
    for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
      const k=j*s+i,px=x+i*2,pz=z+j*2
      positions.set([px,this.ground.at(px,pz),pz],k*3)
      n.set([this.ground.at(px-2,pz)-this.ground.at(px+2,pz),4,this.ground.at(px,pz-2)-this.ground.at(px,pz+2)],k*3)
      uv.set([i/w,1-j/w],k*2)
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
        index.push(k,k+s,k+1,k+1,k+s,k+s+1)
      }
    }
    const [coords,normals,map]=pits.some(p=>p.x<x+256&&p.u>x&&p.z<z+256&&p.v>z)
      ?excavate(positions,n,uv,index,2):[positions,n,uv]
    g.setIndex(index)
    g.setAttribute('position',new T.BufferAttribute(coords,3))
    g.setAttribute('uv',new T.BufferAttribute(map,2))
    g.setAttribute('normal',new T.BufferAttribute(normals,3));g.normalizeNormals()
    g.setAttribute('surface',new T.Uint8BufferAttribute(new Uint8Array(coords.length/3),1))
    return g
  }
  load(i:number,j:number){
    const key=i+'_'+j
    if(this.tiles.has(key)||!this.all.has(key))return Promise.resolve()
    const req=this.pending.get(key)
    if(req)return req
    const promise=this.gfx.loader.loadAsync(URL_BASE+'land/'+key+'.png').then(texture=>{
      texture.anisotropy=4
      const mesh=new T.Mesh(this.shape(i*256,j*256),this.gfx.material(texture))
      mesh.receiveShadow=true;mesh.renderOrder=-2
      this.group.add(mesh)
      this.tiles.set(key,{key,mesh,texture,used:this.gen})
    }).finally(()=>this.pending.delete(key))
    this.pending.set(key,promise)
    return promise
  }
  async loadStart(x:number,z:number){
    const jobs:Promise<void>[]=[]
    for(const [i,j,d] of this.near(x,z))if(d<158)jobs.push(this.load(i,j))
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
  update(x:number,z:number){
    this.gen++
    for(const [i,j] of this.near(x,z)){
      const t=this.tiles.get(i+'_'+j)
      if(t)t.used=this.gen
      else if(this.pending.size<3)this.load(i,j).catch(()=>{})
    }
    for(const [id,t] of this.tiles){
      t.mesh.visible=t.used===this.gen
      if(this.gen-t.used>4){
        t.mesh.removeFromParent();t.mesh.geometry.dispose();t.texture.dispose();t.mesh.material.dispose();this.tiles.delete(id)
      }
    }
  }
}
