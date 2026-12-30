import {BufferAttribute,Group,Mesh,Matrix4,Vector3,Box3,type Object3D,type Material,type BufferGeometry} from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {bind} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Run} from './run.ts'

export const owner='ladders-and-fire-escapes'
export const roof=new Matrix4().makeRotationY(-2.645226).setPosition(175.672901,38.7575,-350.587951)
export function local(frame:Matrix4,x:number,y:number,z:number){
  return new Vector3(x,y,z).applyMatrix4(frame.clone().invert())
}
export async function kit(signal:AbortSignal,materials:Materials){
  const release:(()=>void)[]=[]
  const close=()=>{while(release.length)release.pop()!()}
  const models=new Map<string,ReturnType<typeof readAsset>>()
  const loaded=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
  async function model(kind:string,level:number){
    let a=models.get(kind)
    if(!a){
      const response=await fetch('/assets/things/'+owner+'/'+kind+'/manifest.json',{signal})
      if(!response.ok)throw Error(kind+' manifest '+response.status)
      a=readAsset(await response.json())
      models.set(kind,a)
      const state={instance:kind}
      if(!partsFor(a,state).length||!shapesFor(a,state).length)throw Error('Empty fitting')
      socketsFor(a,state)
    }
    const data=await loadLevel(a,'used',level,signal)
    loaded.set(kind+level,data)
    release.push(data.release)
    const mesh=(data.batches.get('fixed')??data.parts.get('slab')) as Mesh<BufferGeometry,Material>
    mesh.castShadow=mesh.receiveShadow=true
    const h=bind(mesh,{owner,part:kind,wear:'used',family:kind==='support'?'concrete':'metals'},materials)
    release.push(h.release)
  }
  try{
    await materials.ready
    for(const kind of ['caged','plain','support','hatch'])for(const level of [0,1,2])await model(kind,level)
    return {close,make(kind:string,level=0){
      const data=loaded.get(kind+level)!
      return (data.batches.get('fixed')??data.parts.get('slab'))!.clone() as Mesh
    },cost(kind:string,level:number,n:number){
      return costFor(models.get(kind)!,'used',level,{instance:kind},n)
    },parts:(kind:string)=>models.get(kind)!.parts.map(p=>p.id)}
  }catch(error){close();throw error}
}
type Kit=Awaited<ReturnType<typeof kit>>
export function assembly(k:Kit,frame:Matrix4,run:Run,diagnostic:boolean){
  const root=new Group(),single=new Group(),cluster=new Group()
  root.applyMatrix4(frame)
  root.add(single,cluster)
  const kind=run.hatch?'plain':'caged'
  const bars=k.make(kind),lid=k.make('hatch')
  single.add(bars)
  if(run.hatch)single.add(lid)
  const original=bars.geometry
  bars.geometry=original.clone()
  const rest=lid.geometry
  lid.geometry=rest.clone()
  const names=k.parts('hatch')
  let fraction=-1,revision=-1
  function sync(){
    if(revision!==run.revision){
      const index=original.index!,tags=original.getAttribute('_part'),ids=k.parts(kind)
      const hidden=new Set([...run.missing].map(i=>ids.indexOf('rung-'+i)))
      const indices=[]
      for(let i=0;i<index.count;i++){
        const j=index.getX(i)
        if(!hidden.has(tags.getX(j)))indices.push(j)
      }
      bars.geometry.setIndex(indices)
      revision=run.revision
    }
    if(!run.hatch||fraction===run.fraction)return
    fraction=run.fraction
    const pos=lid.geometry.attributes.position,p=new Vector3(),tag=rest.getAttribute('_part')
    const hinge=new Vector3(0,3.2,.761),axis=new Vector3(1,0,0)
    for(let i=0;i<pos.count;i++){
      const name=names[tag.getX(i)]
      if(!['lever','cover','stay'].includes(name))continue
      p.fromBufferAttribute(rest.attributes.position,i)
      p.sub(hinge).applyAxisAngle(axis,fraction*Math.PI/2*(name==='stay'?.7:1)).add(hinge)
      pos.setXYZ(i,p.x,p.y,p.z)
    }
    pos.needsUpdate=true;lid.geometry.computeVertexNormals();lid.geometry.computeBoundingSphere()
  }
  function slab(group:Group,u:number,v:number,w:number,d:number,y:number){
    const mesh=k.make('support')
    mesh.position.set(u,y,v);mesh.scale.set(w,1,d);group.add(mesh)
  }
  if(diagnostic){
    slab(root,0,0,12,10,0)
    // Return the temporary cut through the dark plant box to the existing cap.
    slab(root,-1.78,-5.08,8.44,.16,3.7285)
    root.children.at(-1)!.scale.y=3.73/.16
    slab(root,-6.08,-2.61,.16,4.78,3.7285)
    root.children.at(-1)!.scale.y=3.73/.16
    if(!run.hatch){
      slab(single,0,-.98,2.3,1.5,3)
      slab(single,0,-.31,2.3,.16,1.5)
      single.children.at(-1)!.scale.y=18.75
      single.children.at(-1)!.position.y=3
    }else{
      slab(single,0,-.88,2.4,1.698,3)
      slab(single,0,1.1,2.4,.738,3)
      for(const sign of [-1,1])slab(single,sign*.8285,.35,.743,.762,3)
    }
  }
  sync()
  return {root,sync,stress(level:number){
    single.visible=false;cluster.clear()
    if(level<0)return []
    const ledger=[]
    for(const [type,xs,v] of [['caged',[-4,-1.5,1.5,4],-1],['plain',[-4.5,-3.25,-2,-.75,.75,2,3.25,4.5],1.5]] as const){
      ledger.push(k.cost(type,level,xs.length))
      for(const x of xs){
        const mesh=k.make(type,level)
        mesh.position.set(x,0,v);mesh.frustumCulled=false;cluster.add(mesh)
        slab(cluster,x,v-.98,1.1,1.5,3)
      }
    }
    return [...ledger,k.cost('support',0,12)]
  },close(){root.removeFromParent();bars.geometry.dispose();lid.geometry.dispose()}}
}

// Mask only the intersecting upper plant triangles on the temporary roof rig.
export function clearPlant(parent:Object3D,frame:Matrix4){
  const restore:(()=>void)[]=[]
  const box=new Box3(new Vector3(-6,-.03,-5),new Vector3(6,8,5))
  parent.updateWorldMatrix(true,true)
  parent.traverse(mesh=>{
    if(!(mesh instanceof Mesh)||'isInstancedMesh' in mesh)return
    const g=mesh.geometry as BufferGeometry,index=g.index,pos=g.attributes.position
    if(!pos||!index)return
    const m=frame.clone().invert().multiply(mesh.matrixWorld)
    if(!g.boundingBox)g.computeBoundingBox()
    if(!g.boundingBox!.clone().applyMatrix4(m).intersectsBox(box))return
    // Split crossing triangles at the five exposed planes, carrying all
    // vertex channels to each intersection. Keep the original group ranges.
    const attributes=Object.entries(g.attributes)
    const arrays=attributes.map(([,a])=>Array.from(a.array))
    const points=new Map<number,Vector3>(),indices:number[]=[]
    function point(i:number){
      if(!points.has(i))points.set(i,new Vector3().fromBufferAttribute(pos,i).applyMatrix4(m))
      return points.get(i)!
    }
    function cut(a:number,b:number,t:number){
      const id=arrays[0].length/attributes[0][1].itemSize
      points.set(id,point(a).clone().lerp(point(b),t))
      for(const [i,[,attr]] of attributes.entries()){
        const values=arrays[i],n=attr.itemSize
        for(let j=0;j<n;j++)values.push(values[a*n+j]*(1-t)+values[b*n+j]*t)
      }
      return id
    }
    function emit(polygon:number[]){
      for(let j=2;j<polygon.length;j++)indices.push(polygon[0],polygon[j-1],polygon[j])
    }
    const offsets=new Map<number,number>(),bounds=new Box3()
    for(let i=0;i<index.count;i+=3){
      offsets.set(i,indices.length)
      let face=[index.getX(i),index.getX(i+1),index.getX(i+2)]
      bounds.setFromPoints(face.map(point))
      if(!bounds.intersectsBox(box)){emit(face);continue}
      for(const [axis,sign,distance] of [['x',1,6],['x',-1,6],['z',1,5],['z',-1,5],['y',-1,.03]] as const){
        if(!face.length)break
        const keep:number[]=[],inside:number[]=[]
        for(const [j,a] of face.entries()){
          const b=face[(j+1)%face.length],da=point(a)[axis]*sign-distance,db=point(b)[axis]*sign-distance
          if(da>=0)keep.push(a)
          if(da<=0)inside.push(a)
          if(da*db<0){
            const k=cut(a,b,da/(da-db))
            keep.push(k);inside.push(k)
          }
        }
        emit(keep);face=inside
      }
    }
    offsets.set(index.count,indices.length)
    const copy=g.clone()
    for(const [i,[name,attr]] of attributes.entries()){
      const values=new (attr.array.constructor as Float32ArrayConstructor)(arrays[i])
      copy.setAttribute(name,new BufferAttribute(values,attr.itemSize,attr.normalized))
    }
    copy.setIndex(indices)
    for(const group of copy.groups){
      const start=offsets.get(group.start)!
      group.count=offsets.get(group.start+group.count)!-start
      group.start=start
    }
    mesh.geometry=copy
    restore.push(()=>{mesh.geometry=g;copy.dispose()})
  })
  return ()=>restore.forEach(f=>f())
}
