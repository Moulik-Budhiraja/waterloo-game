import {BufferGeometry,DoubleSide,Mesh,MeshStandardMaterial,Scene,AmbientLight,PerspectiveCamera,type WebGLRenderer} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {loadLevel,costFor} from '../asset-pipeline/index.ts'
import {bind} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import {stock,type Model} from './catalogue.ts'
import {definition} from './opening.ts'

export function budget(groups:number,calls:number,triangles:number,privateBytes:number){
 return groups===56&&calls<=128&&triangles<=201984&&privateBytes===0
}
// Static, unoccupied rest ranges only. Bake the exported rest pose before merging.
export function batch(parts:BufferGeometry[]){
 const result=mergeGeometries(parts,false)
 if(!result)throw Error('Incompatible textile ranges')
 return result
}
export async function stress(api:Furniture,library:Materials,signal:AbortSignal,renderer:WebGLRenderer){
 const scene=new Scene(),camera=new PerspectiveCamera(68,16/9,.1,200)
 camera.position.set(32,62,68);camera.lookAt(32,0,27)
 scene.add(new AmbientLight(0xffffff,2))
 const release:(()=>void)[]=[library.release],ledger:number[][]=[]
 let rangesBeforeBatch=0,raw=0,expected=0,bytes=0,pieces=0
 const before=renderer.info.memory.geometries
 try{
  await library.ready
  const plan:[Model|'blind',number,number,number][]=[
   ['sheet-1930-2020',2,.461,2],['panel-1930-2020',1.5175,.461,2.19],['panel-1930-2020',2.4825,.461,2.19],
   ['rug-2000',6,0,4],['cushion-420',2,.65,6],['cushion-420',3,.65,6],['folded',4,.65,6],
   ['blind',4,2.1,.5],['blind',6,2.1,.5]]
  for(const level of [0,1,2]){
   const ranges:BufferGeometry[][]=[[],[]]
   const rows=[[0,1],[1,3],[3,7]][level]
   for(const [model,x,y,z] of plan){
    const metal=model==='blind'
    const def=metal?definition(api,'venetian',1200,1200)!:stock(api,model)
    const loaded=await loadLevel(def.asset,'stock',level,signal)
    release.push(loaded.release)
    const cost=costFor(def.asset,'stock',level,{instance:model},8*(rows[1]-rows[0]))
    expected+=cost.triangles;raw+=cost.colourDraws;bytes+=cost.textureBytes
    for(let r=rows[0];r<rows[1];r++)for(let c=0;c<8;c++){
     pieces++
     const piece:BufferGeometry[]=[]
     for(const part of loaded.parts.values()){
      if(!(part instanceof Mesh))throw Error('Missing mesh')
      const g=part.geometry.index?part.geometry.toNonIndexed():part.geometry.clone()
      g.morphAttributes={};g.morphTargetsRelative=false
      for(const key of Object.keys(g.attributes))if(!['position','normal','uv'].includes(key))g.deleteAttribute(key)
      g.translate(x+9*c,y,z+9*r)
      piece.push(g)
     }
     if(level&&metal){
      ranges[1].push(batch(piece))
      for(const g of piece)g.dispose()
      rangesBeforeBatch++
     }else{
      ranges[Number(metal)].push(...piece)
      rangesBeforeBatch+=piece.length
     }
    }
   }
   for(const [i,list] of ranges.entries()){
    const geometry=batch(list),material=new MeshStandardMaterial({side:DoubleSide,color:i?0xd6d0c2:0xe7decc})
    const mesh=new Mesh(geometry,material)
    mesh.frustumCulled=false
    scene.add(mesh)
    release.push(()=>{geometry.dispose();material.dispose()})
    release.push(bind(mesh,{owner:'stress-'+level,part:i?'blind':'cloth',family:i?'metals':'fabric',wear:'clean'},library).release)
    list.forEach(g=>g.dispose())
   }
  }
  const direct=renderer.renderBufferDirect
  renderer.renderBufferDirect=function(...a){
   ledger.push([a[2].attributes.position.count/3])
   direct.apply(this,a)
  }
  try{renderer.render(scene,camera);renderer.render(scene,camera)}finally{renderer.renderBufferDirect=direct}
  const triangles=ledger.reduce((s,r)=>s+r[0],0)
  if(rangesBeforeBatch>520||triangles!==expected*2||!budget(pieces/9,ledger.length,triangles,bytes))throw Error(JSON.stringify({expected,triangles,pieces,ledger,bytes}))
  const stats=library.stats()
  return {raw,rangesBeforeBatch,expected,bytes,pieces,ledger,triangles,stats,before}
 }finally{for(const f of release.reverse())f()}
}
