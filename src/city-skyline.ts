import * as T from 'three'
import {Batch} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {Layout,Plan} from './layout.ts'
import {districtStack} from './district.ts'
import {cityOutline} from './city-skin.ts'

type Part={l:Layout,from:number,end:number,range:number,visible:boolean}

// All distant towers share one draw call. Reuse the vertex buffers and
// change only the indices when a nearby model takes over from a silhouette.
export class CitySkyline {
  private parts:Part[]=[]
  private mesh?:T.Mesh
  private source=new Uint32Array()
  constructor(plan:Plan,gfx:Graphics,group:T.Group){
    const m=new Batch(true)
    for(const l of plan.layouts){
      const {b}=l
      if(b.ref==='CSB'){
        const from=m.indices.length
        districtStack(m,false)
        this.parts.push({l,from,end:m.indices.length,range:1021,visible:false})
        continue
      }
      if(!b.city||b.h<12)continue
      const from=m.indices.length
      cityOutline(m,l)
      const range=Math.min(1180,582+b.h*10.6)+Math.max(...l.size)*.54
      this.parts.push({l,from,end:m.indices.length,range,visible:false})
    }
    if(!m.indices.length)return
    this.mesh=m.mesh(gfx.walls,false)
    m.discardVertices()
    const g=this.mesh.geometry
    this.source=new Uint32Array(m.indices)
    g.index!.setUsage(T.DynamicDrawUsage)
    g.setDrawRange(0,0)
    group.add(this.mesh)
  }
  update(x:number,z:number,live:ReadonlyMap<Layout,unknown>){
    if(!this.mesh)return
    let changed=false
    for(const p of this.parts){
      const [u,v]=p.l.origin
      const visible=(x-u)**2+(z-v)**2<p.range*p.range&&!live.has(p.l)
      if(visible!==p.visible){p.visible=visible;changed=true}
    }
    if(!changed)return
    const g=this.mesh.geometry,indices=g.index!
    let length=0
    for(const p of this.parts)if(p.visible){
      indices.array.set(this.source.subarray(p.from,p.end),length)
      length+=p.end-p.from
    }
    g.setDrawRange(0,length)
    indices.needsUpdate=true
  }
}
