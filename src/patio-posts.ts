import {fixtureInstances} from './fixture-instances.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PAINT,PLASTER} from './mesh.ts'
import {PHO,corner,cornerYaw} from './plaza.ts'
import type {Barrier,Physics} from './physics.ts'
import type {Pt} from './geo.ts'

// Round concrete columns with an outlet box on top, from tools/patio-post.py.
// Two stand where the patio rails meet the entrance walk at Phở Anh Vũ.
// Spacing is from the city's 2023, 2025 and 2026 images. Size is estimated from
// photographs. The left one is .28 m further left than the 2026 image puts it,
// which keeps a straight walk to the door.
// See tools/world/findings/sector-1_-1-model/README.md.
export const postAsset='patio-post.glb'
export const postRadius=.18,postHeight=1.46,outletHeight=.112
// Storefront coordinates, for use with corner()
export const gateColumns:readonly [Pt,Pt]=[[5.06,6.2],[7.56,6.06]]
const near=26,range=211
const finish:Record<string,number>={'Painted concrete':PLASTER,'Outlet box':PAINT}

// The parts stay separate in the file so a lid can open or a box come off.
// They draw as one mesh here.
export function postGeometry(scene:T.Object3D,far:boolean){
  scene.updateMatrixWorld(true)
  const position:number[]=[],normal:number[]=[],color:number[]=[],uv:number[]=[],surface:number[]=[],index:number[]=[]
  const p=new T.Vector3()
  for(const name of far?['ColumnFar','OutletFar']:['Column','Outlet','Lid']){
    const part=scene.getObjectByName(name)
    if(!(part instanceof T.Mesh))throw Error('Missing patio post part '+name)
    const g=part.geometry as T.BufferGeometry,kind=finish[(part.material as T.Material).name],start=surface.length
    if(kind===undefined)throw Error('Unknown patio post finish on '+name)
    const {position:a,normal:n,color:c,uv:t}=g.attributes
    for(let i=0;i<a.count;i++){
      position.push(...p.fromBufferAttribute(a,i).applyMatrix4(part.matrixWorld).toArray())
      normal.push(n.getX(i),n.getY(i),n.getZ(i))
      color.push(c.getX(i),c.getY(i),c.getZ(i))
      uv.push(t.getX(i),t.getY(i))
      surface.push(kind)
    }
    for(const i of g.index!.array)index.push(start+i)
  }
  const g=new T.BufferGeometry()
  for(const [name,values,size] of [['position',position,3],['normal',normal,3],['color',color,3],['uv',uv,2]] as const)
    g.setAttribute(name,new T.Float32BufferAttribute(values,size))
  g.setAttribute('surface',new T.Uint8BufferAttribute(surface,1))
  g.setIndex(index)
  return g
}

export class PatioPosts{
  group=new T.Group()
  items:{x:number,y:number,z:number,matrix:T.Matrix4,barrier:Barrier}[]
  private pools:T.InstancedMesh[]=[]
  private last=[Infinity,Infinity]
  private material:T.Material
  constructor(phy:Physics,material:T.Material){
    this.material=material
    // The finished patio slab, as drawn by patio() in vietnam.ts
    const y=phy.plan.layouts.find(l=>l.b.id===PHO)!.b.base-.029
    this.items=gateColumns.map((p,i)=>{
      const [x,z]=corner(...p)
      return {x,y,z,matrix:new T.Matrix4().makeRotationY(cornerYaw+(i?-.04:.05)).setPosition(x,y,z),
        barrier:phy.outdoor.circle(x,z,postRadius,y-.16,.16+postHeight+outletHeight,false)}
    })
  }
  async load(url='/assets/'+postAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    this.pools=[false,true].map(far=>{
      const mesh=fixtureInstances(postGeometry(scene,far),this.material,this.items.length)
      mesh.name='Patio post'+(far?' far':'')
      mesh.castShadow=mesh.receiveShadow=true
      mesh.count=0;mesh.visible=false
      this.group.add(mesh)
      return mesh
    })
    this.last=[Infinity,Infinity]
  }
  update(x:number,z:number){
    if(!this.pools.length||Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z]
    for(const p of this.pools)p.count=0
    for(const q of this.items){
      const d=Math.hypot(q.x-x,q.z-z)
      if(d<range){const p=this.pools[d<near?0:1];p.setMatrixAt(p.count++,q.matrix)}
    }
    for(const p of this.pools){
      p.visible=p.count>0
      if(p.count){p.instanceMatrix.needsUpdate=true;p.computeBoundingSphere()}
    }
  }
}
