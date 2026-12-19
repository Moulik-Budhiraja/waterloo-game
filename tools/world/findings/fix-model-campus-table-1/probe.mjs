// Every upward face of the 16 edging stones, near and distant model, against the
// drawn terrain triangles and the walking height. Prints the worst point of each
// and the two rear west points of stone 6 from review.
// From the source root: node tools/world/findings/fix-model-campus-table-1/probe.mjs [grid]
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {BufferAttribute,BufferGeometry,DoubleSide,Mesh,MeshBasicMaterial,Raycaster,Vector3,Matrix3} from 'three'
import {stones,stonesAsset} from '../../../../src/edge-stones.ts'
import {Terrain} from '../../../../src/terrain.ts'
import {site,plan} from '../../../../tests/world.mjs'
const N=+(process.argv[2]||101)
const T=plan.terrain,items=site.edgeStones.items,m=new MeshBasicMaterial({side:DoubleSide}),down=new Vector3(0,-1,0)
const bytes=await readFile(new URL('../../../../public/assets/'+stonesAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const tile=new Terrain({tiles:[]},T,{}).shape(0,0)
const land=stones.map(([x,z])=>{
  const p=tile.attributes.position,index=tile.index.array,keep=[]
  for(let i=0;i<index.length;i+=3)if([0,1,2].some(j=>Math.hypot(p.getX(index[i+j])-x,p.getZ(index[i+j])-z)<2.2))
    for(const j of [0,1,2])keep.push(p.getX(index[i+j]),p.getY(index[i+j]),p.getZ(index[i+j]))
  return new Mesh(new BufferGeometry().setAttribute('position',new BufferAttribute(new Float32Array(keep),3)),m)
})
const ray=new Raycaster(),hit=(mesh,x,z)=>{ray.set(new Vector3(x,12,z),down);return ray.intersectObject(mesh)[0]}
for(const [i,s] of items.entries())for(const far of ['','Far']){
  const rock=new Mesh(scene.getObjectByName('Stone'+s.kind+far).geometry,m)
  rock.matrixAutoUpdate=false;rock.matrixWorld.copy(s.matrix)
  const nm=new Matrix3().getNormalMatrix(s.matrix)
  let n=0,bad=0,worstDraw=-9,worstWalk=-9,at
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){
    const p=new Vector3(a/(N-1)-.5,0,b/(N-1)-.5).applyMatrix4(s.matrix),h=hit(rock,p.x,p.z)
    if(!h)continue
    const ny=Math.abs(h.face.normal.clone().applyMatrix3(nm).normalize().y)
    if(ny<.97)continue
    n++
    const top=h.point.y,dr=hit(land[i],p.x,p.z).point.y-top,wk=T.at(p.x,p.z)-top
    if(dr>-.005||wk>-.005)bad++
    if(Math.max(dr,wk)>Math.max(worstDraw,worstWalk))at=[p.x.toFixed(3),p.z.toFixed(3)]
    worstDraw=Math.max(worstDraw,dr);worstWalk=Math.max(worstWalk,wk)
  }
  console.log(`stone ${i+1}${far||'Near'} top samples ${n} under 5mm ${bad} drawn ${(worstDraw*1000).toFixed(1)}mm walk ${(worstWalk*1000).toFixed(1)}mm at ${at}`)
}
// Reviewer points on stone 6
const s=items[5]
for(const [x,z] of [[139.215,128.655],[139.14,128.635]])for(const far of ['','Far']){
  const rock=new Mesh(scene.getObjectByName('Stone'+s.kind+far).geometry,m)
  rock.matrixAutoUpdate=false;rock.matrixWorld.copy(s.matrix)
  const h=hit(rock,x,z),top=h?.point.y
  console.log(`point ${x},${z} ${far||'Near'} top ${top?.toFixed(4)} drawn ${top===undefined?'-':((hit(land[5],x,z).point.y-top)*1000).toFixed(1)}mm walk ${top===undefined?'-':((T.at(x,z)-top)*1000).toFixed(1)}mm ground ${T.at(x,z).toFixed(4)} raw ${T.raw(x,z).toFixed(4)}`)
}
