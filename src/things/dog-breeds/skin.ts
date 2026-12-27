import {Box3,SkinnedMesh,Vector3} from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {loadLevel,readAsset,costFor,partsFor,socketsFor} from '../asset-pipeline/index.ts'
import {pose} from '../animal-rigs-and-locomotion/pose.ts'
import {coat} from './coat.ts'
import {hairSpecs,breeds,type Dog} from './profile.ts'

type Fit={joints:Record<string,number[]>,lead:number[]}
export async function template(signal:AbortSignal,lod=0){
  const response=await fetch('/assets/things/dog-breeds/companion/manifest.json',{signal})
  if(!response.ok)throw Error('Missing companion manifest')
  const raw=await response.json(),asset=readAsset(raw),state={instance:'companion'}
  const cost=costFor(asset,'companion',lod,state,1)
  if(partsFor(asset,state).length!==1||socketsFor(asset,state).length||cost.triangles>[12000,8000,4000][lod]||
    cost.colourDraws!==1||cost.shadowDraws!==1||cost.textureBytes)throw Error('Invalid companion cost')
  const level=await loadLevel(asset,'companion',lod,signal)
  return {level,cost,lod,fits:raw.fits as Fit[],profile:raw.animal as Parameters<typeof pose>[1],
    digest:asset.files['companion-l'+lod+'.glb'].sha256}
}
export type Template=Awaited<ReturnType<typeof template>>
// Walk slots and physical owners share bytes and immutable morph data within
// a world. A failed generation never poisons the next fetch.
export function library(){
  function load(){
    const abort=new AbortController()
    return {abort,ready:template(abort.signal),users:0}
  }
  let current:ReturnType<typeof load>|undefined
  return ()=>{
    const entry=current??=load()
    entry.users++
    let closed=false
    return {ready:entry.ready,release(){
      if(closed)return
      closed=true
      if(--entry.users)return
      if(entry===current)current=undefined
      entry.abort.abort()
      entry.ready.then(s=>s.level.release(),()=>{})
    }}
  }
}
export type Library=ReturnType<typeof library>
export function fit(source:Template,d:Dog,collar=false,wet=0,missingJaw=false){
  const root=clone(source.level.scene),candidate=root.getObjectByName('part__body__fur__l'+source.lod)
  if(!(candidate instanceof SkinnedMesh))throw Error('Missing companion')
  const mesh=candidate
  root.name='companion/'+d.id
  const g=mesh.geometry=mesh.geometry.clone(),mat=mesh.material=coat(d,wet)
  let disposed=false
  function release(){
    if(disposed)return
    disposed=true
    root.removeFromParent()
    mesh.skeleton.dispose()
    g.dispose()
    mat.dispose()
  }
  try{
    const {position,skinWeight,skinIndex,_zone,_vid,_growth}=g.attributes
    const deltas=g.morphAttributes.position
    if(!_zone||!_vid||!_growth||!Number.isFinite(wet)||d.shapes.some(s=>!source.fits[s.index]||s.index&&!deltas[s.index-1]))
      throw Error('Invalid shape')
    const {H,B,W,M,K,mass,walk,scale}=d
    const puppy=d.band==='puppy',mixed=d.shapes.length>1
    const head=new Vector3(0,1.24*H,B/2+.34*H),rump=new Vector3(0,.9*H,-B/2-.14*H)
    const landmark=(index:number,key:string)=>new Vector3().fromArray(
      key==='lead'?source.fits[index].lead:source.fits[index].joints[key])
    const mixPoint=(key:string)=>{
      const point=new Vector3()
      for(const {index,weight} of d.shapes)point.addScaledVector(landmark(index,key),weight*scale)
      return point
    }
    const tail=d.donors.tail,tailOrigin=landmark(tail,'tail0'),tailScale=H/landmark(tail,'pelvis').y
    const ears=[d.donors.l,d.donors.r].map(index=>({index,origin:landmark(index,'head'),
      ratio:K/((landmark(index,'lear').x)/.4)}))
    function joint(key:string){
      if(key.startsWith('tail'))return landmark(tail,key).sub(tailOrigin).multiplyScalar(tailScale).add(rump)
      if(key==='jaw')return head.clone().add(new Vector3(0,-.27*K,.475*K+M))
      const point=mixPoint(key)
      if(key.endsWith('ear')&&puppy)point.sub(head).multiplyScalar(1.2).add(head)
      if(key.endsWith('toe0')&&puppy)point.z+=.008*H
      return point
    }
    const base=new Vector3(),delta=new Vector3(),p=new Vector3()
    const coatMean=(slot:number)=>d.parents.reduce((n,parent,i)=>
      n+hairSpecs[breeds[parent.row-1][4]][slot]*d.shapes[i].weight,0)*.001
    const lengthDelta=Math.min(.12*H,hairSpecs[d.hair][0]*.001)-Math.min(.12*H,coatMean(0)*scale)
    const amplitude=hairSpecs[d.curl][1]*.001,beard=Math.min(.15*K,hairSpecs[d.furnishings][2]*.001)
    const width=d.shapes.reduce((v,s)=>v+landmark(s.index,'lear').x/.4*s.weight*
      ([3,13,19,20,21,33].includes(s.index)?.72:.54),0)
    for(let i=0;i<position.count;i++){
      const zone=_zone.getX(i),growth=_growth.getX(i)
      base.fromBufferAttribute(position,i)
      p.copy(base)
      if(zone===7||zone===9){
        // A folded ear or curled tail is a categorical piece. Interpolating two
        // opposite tip directions would collapse the cartilage through the skull.
        const part=ears[base.x>0?0:1],index=zone===9?tail:part.index
        if(index)p.add(delta.fromBufferAttribute(deltas[index-1],i))
        if(zone===9)p.sub(tailOrigin).multiplyScalar(tailScale).add(rump)
        else p.sub(part.origin).multiplyScalar(part.ratio).add(head)
      }else{
        for(const {index,weight} of d.shapes)if(index)p.addScaledVector(delta.fromBufferAttribute(deltas[index-1],i),weight)
        p.multiplyScalar(scale)
        if(growth===1&&puppy)p.sub(head).multiplyScalar(1.2).add(head)
        if(growth===2){
          p.x*=K*d.muzzle/(width*scale)
          if(puppy){
            p.y=head.y+1.2*(p.y-head.y)
            p.z=head.z+.525*K+.85*(p.z-head.z-.525*K/1.2)
          }
        }
        if(growth===3&&puppy){
          const x=Math.sign(p.x)*.35*W,z=Math.sign(p.z)*B/2
          p.x+=.25*(p.x-x)
          p.z+=.25*(p.z-z)
        }
        if(mixed){
          if(zone===1||zone===2){
            const localY=p.y-(zone===1?.75:1)*H
            const r=Math.max(.001,Math.hypot(p.x,localY))
            const lift=.65*lengthDelta+amplitude*Math.sin((p.z+p.x*.36)*Math.PI/.012)
            p.x+=lift*p.x/r
            p.y+=lift*localY/r
          }
          if(zone===5)p.y-=beard-coatMean(2)*scale
          if(zone===6)p.y+=.45*(beard-coatMean(2)*scale)
        }
      }
      if(!p.toArray().every(Number.isFinite))throw Error('Invalid vertex')
      let sum=0
      for(let j=0;j<4;j++){
        const w=skinWeight.getComponent(i,j)
        if(!(w>=0&&w<=1)||skinIndex.getComponent(i,j)>=mesh.skeleton.bones.length)throw Error('Invalid weight')
        sum+=w
      }
      if(Math.abs(sum-1)>1e-5)throw Error('Invalid weight sum')
      position.setXYZ(i,p.x,p.y,p.z)
    }
    if(!collar){
      const indices=Array.from(g.index!.array).filter(i=>_zone.getX(i)<14)
      g.setIndex(indices)
    }
    g.morphAttributes={}
    mesh.morphTargetInfluences=undefined
    mesh.morphTargetDictionary=undefined
    g.computeVertexNormals()
    g.computeBoundingBox()
    g.computeBoundingSphere()
    // Blender bones share a rest orientation. Convert absolute fitting landmarks
    // into parent-local offsets in traversal order, without scaling a live joint.
    root.traverse(o=>{
      if(o.type!=='Bone')return
      const point=joint(o.name).toArray()
      if(!point?.every(Number.isFinite)||missingJaw&&o.name==='jaw')throw Error('Missing '+o.name)
      o.position.copy(o.parent!.worldToLocal(new Vector3().fromArray(point)))
    })
    root.updateMatrixWorld(true)
    mesh.skeleton.boneInverses=[]
    mesh.skeleton.calculateInverses()
    mesh.bind(mesh.skeleton,mesh.matrixWorld)
    mesh.computeBoundingBox()
    mesh.computeBoundingSphere()
    const profile=structuredClone(source.profile)
    Object.assign(profile,{H,B,W,mass,walk})
    for(const leg of profile.legs)leg.reach=H*1.22
    const skin=pose(root,profile)
    // Passive motion trails the shared body cycle. Always start at bind rotation
    // so a pause or replay cannot accumulate rotations on the free tips.
    const tips=['lear','rear','tail1','tail2'].map(name=>{
      const node=skin.bone(name)
      return {node,rest:node.quaternion.clone()}
    })
    const droop=[d.ears.l,d.ears.r].map(ear=>ear==='spaniel'?.13:ear==='drop'?.08:.016)
    function body(phase:number,mix:number,run=0,look=0){
      skin.body(phase,mix,run,look)
      const cycle=phase*Math.PI*2
      tips.forEach(({node,rest},i)=>{
        node.quaternion.copy(rest)
        if(i<2)node.rotateX(droop[i]*mix*(1+run)*Math.sin(2*cycle-.55+i*.24))
        else node.rotateY((d.tail==='stub'?.025:.092)*mix*Math.sin(cycle-.54*(i-1)))
      })
    }
    const lead=skin.bone('neck0').worldToLocal(mixPoint('lead'))
    const socket=(name:string)=>{
      const bone=skin.bone(name==='lip'?'jaw':'neck0')
      if(name!=='lip'&&(!collar||name!=='lead'))return null
      return {position:bone.localToWorld(name==='lip'?new Vector3():lead.clone()).toArray(),
        orientation:bone.getWorldQuaternion(root.quaternion.clone()).toArray()}
    }
    let previous:Box3|undefined
    function bounds(){
      root.updateMatrixWorld(true)
      mesh.computeBoundingBox()
      const current=mesh.boundingBox!.clone().applyMatrix4(mesh.matrixWorld)
      const swept=current.clone()
      if(previous)swept.union(previous)
      previous=current
      return swept
    }
    // A blended vertex lies in the convex hull of its bone contributions.
    // Bound those in bone space once, then transform 34 boxes per crowd tick
    // instead of reskinning every vertex for each visibility/clearance query.
    const envelopes=mesh.skeleton.bones.map(()=>new Box3())
    for(let i=0;i<position.count;i++){
      base.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix)
      for(let j=0;j<4;j++)if(skinWeight.getComponent(i,j)>0){
        const k=skinIndex.getComponent(i,j)
        envelopes[k].expandByPoint(p.copy(base).applyMatrix4(mesh.skeleton.boneInverses[k]))
      }
    }
    const scratch=new Box3()
    function envelope(out:Box3){
      root.updateMatrixWorld(true)
      out.makeEmpty()
      for(const [i,box] of envelopes.entries())if(!box.isEmpty())
        out.union(scratch.copy(box).applyMatrix4(mesh.skeleton.bones[i].matrixWorld))
      return out
    }
    const rest=mesh.boundingBox!.clone()
    function sample(){
      const frames=skin.sample()
      for(const key of ['lip','lead']){
        const frame=socket(key)
        if(frame)frames[key]=frame
      }
      return frames
    }
    return {...skin,body,sample,socket,bounds,envelope,rest,mesh,cost:{...source.cost,triangles:g.index!.count/3},release,revision:d.revision+'/'+source.digest}
  }catch(e){release();throw e}
}
