import {clearGroup} from '../../mesh.ts'
import type {Architecture} from '../../buildings.ts'
import type {Woods} from '../../trees.ts'
import type {Layout} from '../../layout.ts'
import type {Terrain} from '../../terrain.ts'
import type {Mode} from './renderer.ts'

// Synchronous loopback recorder. Keep resident page selection, instance
// matrices, material bindings and the wind attribute for each batch. The
// comparison must not run an update, publish a tile or move a door.
export type Sources={arch:Architecture,woods:Woods,terrain:Terrain,p:{x:number,z:number}}
export function geometry(game:()=>Sources){
  const undo:(()=>void)[]=[]
  function restore(){while(undo.length)undo.pop()!()}
  function select(mode:Mode){
    restore()
    const {arch,woods,terrain,p}=game()
    const skyline=arch.skyline as unknown as {parts:{l:Layout,visible:boolean}[]}
    const detail=(window as unknown as {courtDetail?:{full:boolean,profile?:string}}).courtDetail
    const full=mode==='full',ground=terrain.ground.surfaces
    const trees:number[][]=[],buildings:number[][]=[]
    try{
      if(detail){
        const {full,profile}=detail
        undo.push(()=>{detail.full=full;detail.profile=profile})
        detail.full=mode==='full'
        detail.profile=mode==='constrained'?'touch':'fine'
      }
      if(ground){
        const saved=ground.full
        undo.push(()=>{ground.full=saved})
        ground.full=full
      }
      for(const [tier,stands] of woods.layers.entries())for(const [i,s] of stands.entries()){
        if(!s.index)continue
        trees.push([full?0:tier,i,s.index])
        if(!tier||!full)continue
        for(const name of ['bark','crown'] as const){
          const batch=s[name],original=batch.geometry
          const source=woods.layers[0][i][name].geometry
          const wind=original.getAttribute('plantWind')
          const g=wind?source.clone().setAttribute('plantWind',wind):source
          batch.geometry=g
          undo.push(()=>{batch.geometry=original;if(wind)g.dispose()})
        }
      }
      const extra=new Map(arch.live)
      function replace(l:Layout){
        const model=arch.make(l,true)
        extra.set(l,model)
        arch.group.add(model.group)
        undo.push(()=>clearGroup(model.group))
      }
      for(const [l,m] of arch.live){
        buildings.push([Number(l.b.id),full||m.near?0:1])
        if(full&&!m.near){
          const visible=m.group.visible
          m.group.visible=false
          undo.push(()=>{m.group.visible=visible})
          replace(l)
        }
      }
      for(const {visible,l} of skyline.parts)if(visible){
        buildings.push([Number(l.b.id),full?0:2])
        if(full)replace(l)
      }
      if(full){
        const {x,z}=p
        undo.push(()=>arch.skyline.update(x,z,arch.live))
        arch.skyline.update(x,z,extra)
      }
      return {trees,buildings,tiles:[...terrain.tiles.keys()],full:ground?.full,profile:detail?.profile}
    }catch(e){restore();throw e}
  }
  return {select,restore}
}
