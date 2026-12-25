import * as T from 'three'
import {costFor,loadLevel,readAsset} from '../asset-pipeline/index.ts'
import type {programmes} from './media.ts'
import type {Model} from './index.ts'

type Placement={model:Model,level:number,at:[number,number,number],channel?:1|2}
// Static, published stock only. Rebuild on membership, feed or condition changes.
// A coarse panel without separate glass can never carry a live programme.
export async function batch(rows:Placement[],feeds:ReturnType<typeof programmes>,signal:AbortSignal,force=false){
  const group=new T.Group(),release:(()=>void)[]=[]
  const costs:{model:string,level:number,count:number,triangles:number,calls:number}[]=[]
  function dispose(){
    group.removeFromParent()
    for(const fn of release.splice(0).reverse())fn()
  }
  try{
    for(const model of new Set(rows.map(r=>r.model))){
      const url='/assets/things/home-electronics/'+model+'/manifest.json'
      const asset=readAsset(await (await fetch(url,{signal})).json())
      const selected=rows.filter(r=>r.model===model).map(r=>{
        let level=r.level
        while(level>0&&(!force&&!asset.levels[level].eligible||r.channel&&level===2))level--
        return {...r,level}
      })
      for(const level of new Set(selected.map(r=>r.level))){
        const units=selected.filter(r=>r.level===level)
        const file=await loadLevel(asset,'graphite',level,signal)
        release.push(file.release)
        file.scene.updateMatrixWorld()
        const expected=costFor(asset,'graphite',level,{instance:model},units.length)
        let triangles=0,calls=0
        for(const [part,node] of file.parts){
          if(!(node instanceof T.Mesh))continue
          const channels=part==='pane'?[...new Set(units.map(r=>r.channel))]:[undefined]
          for(const channel of channels){
            const list=part==='pane'?units.filter(r=>r.channel===channel):units
            const mesh=new T.InstancedMesh(node.geometry,node.material,list.length)
            mesh.castShadow=mesh.receiveShadow=true
            release.push(()=>mesh.dispose())
            if(channel){
              const panel=feeds.panel(mesh,false,()=>{})
              release.push(panel.dispose)
              panel.paint(channel,0)
            }
            list.forEach((r,i)=>mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(...r.at).multiply(node.matrixWorld)))
            group.add(mesh)
            calls++
            triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)*list.length/3
          }
        }
        if(expected.triangles!==triangles)throw Error('Batch geometry mismatch '+model+' '+level)
        costs.push({model,level,count:units.length,triangles,calls})
      }
    }
    signal.throwIfAborted()
    return {group,costs,dispose}
  }catch(e){dispose();throw e}
}
