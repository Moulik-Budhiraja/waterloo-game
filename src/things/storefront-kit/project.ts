import {Mesh,type Material} from 'three'
import {local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Layout} from '../../layout.ts'
import {exterior} from '../audio-system/panes.ts'
import {key,panes} from './index.ts'
import type {conditions} from './state.ts'

// Replace the geometry object, not just its draw range. CameraMesh caches
// the entire index by geometry identity. Preserve audio ordinals for repairs.
export function projection(ctx:Context,l:Layout,state:ReturnType<typeof conditions>){
  const e=l.edges[0]
  function capture(mesh:Mesh,group:object){
    const original=mesh.geometry.clone(),index=Array.from(original.index!.array)
    const all=exterior.get(group)??[]
    const records=panes.map(p=>{
      const [u,h,v]=p.center,[x,z]=local(e.x,e.z,e.yaw,u,v)
      const face=all.find(f=>Math.hypot((f.a[0]+f.b[0])/2-x,(f.a[1]+f.b[1])/2-z,(f.base+f.top)/2-l.b.base-h)<.001)
      const walls=[...ctx.physics.walls.grid.at(x,z)??[]].filter(w=>w.placement===key+'/'+p.id)
      return {p,face,walls}
    })
    function refresh(reset=false){
      const g=original.clone(),uv=g.getAttribute('uv'),indices:number[]=[],lost=new Set()
      for(const [i,{p,face,walls}] of records.entries()){
        const row=reset?undefined:state.read(p.id)
        const missing=row?.state==='missing'||row?.state==='detached'
        for(const wall of walls)wall.breached=missing
        if(missing){if(face)lost.add(face);continue}
        const ids=index.slice(i*6,i*6+6)
        indices.push(...ids)
        if(row?.paper||row?.state==='cracked')for(const j of new Set(ids)){
          const [w,h]=p.size,corner=ids.indexOf(j)
          const x=corner===1||corner===2?w/2:-w/2
          uv.setXY(j,(row.paper?-100:-50)+x,.13+(corner<2?-h/2:h/2))
        }
      }
      g.setIndex(indices.concat(index.slice(records.length*6)))
      mesh.geometry.dispose()
      mesh.geometry=g
      exterior.set(group,all.filter(f=>!lost.has(f)))
    }
    return {mesh,refresh,records,release:()=>original.dispose()}
  }
  let current:ReturnType<typeof capture>|undefined
  function sync(force=false){
    const arch=ctx.sound.architecture,group=arch?.live.get(l)?.group
    const mesh=group?.children.find((m):m is Mesh=>m instanceof Mesh&&(m.material as Material)===arch?.shopGlass.material)
    if(current?.mesh===mesh){if(force)current?.refresh();return}
    current?.release()
    current=mesh&&group?capture(mesh,group):undefined
    if(state.save().changes.length)current?.refresh()
  }
  return {sync,records:()=>current?.records,release(){current?.refresh(true);current?.release();current=undefined}}
}
