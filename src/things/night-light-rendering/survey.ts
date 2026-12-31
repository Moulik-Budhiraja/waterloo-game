import type {Physics} from '../../physics.ts'
import type {Source} from './photometry.ts'
import {Optics,type Obstacle} from './occlusion.ts'
import {reach} from '../wet-reflections-at-night/kernel.ts'

// The registry publishes fresh immutable records on a survey change. Different
// geometry ids can nevertheless describe the very same set of mounted lights.
function vector(a?:Source['position'],b?:Source['position']){
  return a===b||!!a&&!!b&&Object.is(a.x,b.x)&&Object.is(a.y,b.y)&&Object.is(a.z,b.z)
}
function same(a:Source,b:Source){
  if(a===b)return true
  if(a.id!==b.id||a.key!==b.key||a.owner!==b.owner||a.world!==b.world||a.level!==b.level||
    a.face!==b.face||a.kind!==b.kind||a.rangeM!==b.rangeM||a.gate!==b.gate||a.enabled!==b.enabled||
    a.candela!==b.candela||a.dimmer!==b.dimmer||a.halo!==b.halo||a.effectiveCandela!==b.effectiveCandela||
    a.width!==b.width||a.height!==b.height||a.inner!==b.inner||a.outer!==b.outer||
    a.projection!==b.projection||a.evidence.kind!==b.evidence.kind||
    !vector(a.position,b.position)||!vector(a.axis,b.axis)||
    a.samples.length!==b.samples.length||a.tint[0]!==b.tint[0]||a.tint[1]!==b.tint[1]||a.tint[2]!==b.tint[2])return false
  if(a.samples!==b.samples)for(let i=0;i<a.samples.length;i++)if(!vector(a.samples[i],b.samples[i]))return false
  return true
}

type Tile={list:Obstacle[]}
type Membership={keys:Float64Array,items:Obstacle[],tiles:Map<number,Tile>}
// A barrier can be edited in place or moved between cells without a version
// bump. Compare the complete ordering retained by the wall broad phase.
function membership(physics:Physics,{keys,items}:Membership){
  let i=0,j=0
  for(const {grid} of [physics.walls,physics.headers,physics.outdoor]){
    if(grid.size!==keys[i++]||grid.cells.size!==keys[i++])return false
    for(const [key,row] of grid.cells){
      if(key!==keys[i++]||row.length!==keys[i++])return false
      for(let k=0;k<row.length;k++)if(row[k]!==items[j++])return false
    }
  }
  return i===keys.length&&j===items.length
}

// Resetting the optics recreates the floor meshes. Keep their order and
// topology, including repeated faces and all the vertices of each hole.
function floors(optics:Optics,prior?:Float64Array){
  const values:number[]=[],ids=new Map<Obstacle,number>()
  let n=0
  function put(v:number){
    if(prior)return Object.is(prior[n++],v)
    if(values.length>=65536)return false
    values.push(v)
    return true
  }
  if(!put(optics.slabs.size))return
  for(const [key,row] of optics.slabs.cells){
    if(!put(key)||!put(row.length))return
    for(const w of row){
      const i=ids.get(w)
      if(!put(i??-1))return
      if(i!==undefined)continue
      ids.set(w,ids.size)
      if(!w.slab||w.apertures||!put(w.a[0])||!put(w.a[1])||!put(w.b[0])||!put(w.b[1])||
        !put(w.r)||!put(w.base)||!put(w.top)||!put(w.slab.length))return
      for(const ring of w.slab){
        if(!put(ring.length))return
        for(const p of ring)if(!put(p[0])||!put(p[1]))return
      }
    }
  }
  if(!prior)return new Float64Array(values)
  if(n===prior.length)return prior
}

type Openings=Obstacle['apertures']
function sameOpenings(a:Openings,b:Openings){
  if(a===b)return true
  if(!a||!b||a.length!==b.length)return false
  for(let i=0;i<a.length;i++){
    const x=a[i],y=b[i]
    if(x.left!==y.left||x.right!==y.right||x.base!==y.base||x.top!==y.top)return false
  }
  return true
}

function coordinates(w:Obstacle,data:Float64Array,j:number){
  return data[j]===w.a[0]&&data[j+1]===w.a[1]&&data[j+2]===w.b[0]&&data[j+3]===w.b[1]&&
    data[j+4]===w.r&&data[j+5]===w.base&&data[j+6]===w.top
}

// Include out-of-range candidates. Changing their height, width or
// endpoints may bring them within reach. Only linked walls need glazing.
function capture(saved:Membership,optics:Optics,barriers:Map<Obstacle,number>,start:number){
  const unique=new Set<Obstacle>()
  for(const tile of saved.tiles.values())for(const w of tile.list)unique.add(w)
  if(unique.size>49152)return
  const walls=[...unique],data=new Float64Array(7*walls.length)
  const address=new Int32Array(walls.length)
  const cuts=new Map<number,Openings>()
  for(let i=0,j=0;i<walls.length;i++,j+=7){
    const w=walls[i]
    if(w.slab||w.apertures)return
    data[j]=w.a[0];data[j+1]=w.a[1];data[j+2]=w.b[0];data[j+3]=w.b[1]
    data[j+4]=w.r;data[j+5]=w.base;data[j+6]=w.top
    const view=optics.known(w),id=barriers.get(view)
    if(id===undefined)continue
    if(view!==w&&!coordinates(view,data,j))return
    address[i]=4*(start+2*id)+7
    if(view.apertures)cuts.set(i,view.apertures.map(a=>({...a})))
  }
  return {walls,data,address,cuts}
}

export function surveyCheck(rows:readonly Source[],physics:Physics,optics:Optics,saved:Membership,
    barriers:Map<Obstacle,number>,start:number){
  if(rows.length>16384||optics.wall!==Optics.prototype.wall)return
  for(const s of rows){
    if(!Object.isFrozen(s)||reach(s)>512)return
    for(const p of s.samples)if(Math.max(Math.abs(p.x),Math.abs(p.z))>=1e12)return
  }
  const shape=floors(optics),snapshot=capture(saved,optics,barriers,start)
  if(!shape||!snapshot)return
  const {walls,data,address,cuts}=snapshot
  return (next:readonly Source[])=>{
    if(rows.length!==next.length||optics.wall!==Optics.prototype.wall)return
    for(let i=0;i<rows.length;i++)if(!same(rows[i],next[i]))return
    if(!membership(physics,saved)||!floors(optics,shape))return
    const changed:{slot:number,wall:Obstacle,commit:()=>void}[]=[]
    for(let i=0,j=0;i<walls.length;i++,j+=7){
      const w=walls[i]
      if(w.slab||w.apertures||!coordinates(w,data,j))return
      const slot=address[i]
      if(!slot)continue
      const wall=optics.wall(w)
      if(wall!==w&&!coordinates(wall,data,j))return
      if(!sameOpenings(cuts.get(i),wall.apertures)){
        const copy=wall.apertures?.map(a=>({...a}))
        changed.push({slot,wall,commit:()=>{if(copy)cuts.set(i,copy);else cuts.delete(i)}})
      }
    }
    return changed
  }
}
