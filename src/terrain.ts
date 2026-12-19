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
  private cuts=new Map<string,typeof pits>()
  setCuts(key:string,cuts:typeof pits){
    const old=this.cuts.get(key)
    if(cuts.length)this.cuts.set(key,cuts)
    else this.cuts.delete(key)
    const tile=this.tiles.get(key)
    if(!tile)return
    const [i,j]=key.split('_').map(Number),previous=tile.mesh.geometry
    try{tile.mesh.geometry=this.shape(i*256,j*256)}
    catch(error){
      if(old)this.cuts.set(key,old)
      else this.cuts.delete(key)
      throw error
    }
    previous.dispose()
  }
  shape(x:number,z:number){
    const w=128,s=w+1
    const g=new T.BufferGeometry()
    const positions=new Float32Array(s*s*3),uv=new Float32Array(s*s*2),n=new Float32Array(s*s*3)
    const index:number[]=[],split:[number,number,number][]=[]
    const {ground}=this,cell=(u:number,v:number)=>ground.fine?.[Math.round(v*.5+ground.half)*ground.width+Math.round(u*.5+ground.half)]||1
    for(let j=0;j<=w;j++)for(let i=0;i<=w;i++){
      const k=j*s+i,px=x+i*2,pz=z+j*2
      positions.set([px,this.ground.at(px,pz),pz],k*3)
      n.set([ground.raw(px-2,pz)-ground.raw(px+2,pz),4,ground.raw(px,pz-2)-ground.raw(px,pz+2)],k*3)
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
        if(cell(px,pz)>1){split.push([i,j,k]);continue}
        index.push(k,k+s,k+1,k+1,k+s,k+s+1)
      }
    }
    let [coords,normals,map]=pits.some(p=>p.x<x+256&&p.u>x&&p.z<z+256&&p.v>z)
      ?excavate(positions,n,uv,index,2):[positions,n,uv]
    if(split.length){
      const pos:number[]=[],nor:number[]=[],tex:number[]=[],first=coords.length/3
      for(const [i,j,k] of split){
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
          const slope=[(lift(u-.05,v)-lift(u+.05,v))*40,0,(lift(u,v-.05)-lift(u,v+.05))*40]
          for(const d of [0,1,2]){
            const at=(o:number)=>n[(k+o)*3+d]
            nor.push((s1+t1<=1?at(0)*(1-s1-t1)+s1*at(1)+t1*at(s):at(s+1)*(s1+t1-1)+(1-t1)*at(1)+(1-s1)*at(s))+slope[d])
          }
          if(a<c&&b<c){
            const o=start+b*q+a
            index.push(o,o+q,o+1,o+1,o+q,o+q+1)
          }
        }
      }
      const join=(a:Float32Array,b:number[])=>{const out=new Float32Array(a.length+b.length);out.set(a);out.set(b,a.length);return out}
      coords=join(coords,pos);normals=join(normals,nor);map=join(map,tex)
    }
    const cuts=this.cuts.get(x/256+'_'+z/256)
    if(cuts?.length)[coords,normals,map]=excavate(coords,normals,map,index,2,cuts)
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
