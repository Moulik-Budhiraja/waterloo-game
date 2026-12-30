import {actorSurface} from './things/level-of-detail/skin.ts'
import {unload as unloadRest} from './things/sitting-leaning-lying-poses/pads.ts'
import {actors as contactActors} from './things/ambient-light-and-occlusion/motion.ts'
import {stableSeed,variation} from './things/character-animation/layers.ts'
import {evaluate} from './things/character-animation/base.ts'
import {Feet} from './things/character-animation/feet.ts'
import {Bindings,type Body} from './things/character-animation/rig.ts'
import {studyPose,tabletop} from './study-terrace.ts'
import {tryFrames} from './optical-frames.ts'
import {dressStudent} from './eng-hoodie.ts'
import * as T from 'three'
import {loadCold} from './things/level-of-detail/cold.ts'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import type {Walker,Physics} from './physics.ts'
import {URL_BASE} from './graphics.ts'
const palettes=[
  [0x34496c,0x27303a,0xf2bb91,0x4e2f20,0x523425],
  [0x8a3032,0x383945,0xa56e48,0x231916,0x2b272b],
  [0xded5bc,0x455364,0x794530,0x281716,0x553525],
  [0x235046,0x302929,0xe4b192,0x37251b,0x303135],
  [0x49424b,0x202127,0xbc8063,0x231918,0x503924],
  [0xe2b041,0x212832,0x744327,0x1d1917,0x354653],
  [0x9dabc2,0x4b4844,0xeabaa1,0x955431,0x34353a],
  [0x1e2021,0x253147,0xf0c7a2,0x5a392c,0x202123],
  [0x416680,0x2f333a,0x9a5f40,0x261b16,0x723f28],
  [0x754341,0xaa987c,0x704332,0x1a191a,0x453b30],
  [0x4c6154,0x22242a,0xd5976a,0x2e211e,0x503627],
  [0x946943,0x47454a,0xf3c7a6,0xca975c,0x263633],
  [0x383841,0x9c826d,0xecac87,0x9e4a27,0x4a332c],
  [0x698d95,0x332e29,0xaa6647,0x211c19,0x453c43],
  [0x354048,0x684936,0x9d5438,0x18151a,0x423939],
  [0xb35e45,0x1a262e,0xd7a982,0x291c1a,0x25272f],
  [0xbdbaba,0x213342,0xd39972,0x43342a,0x273035],
  [0x3d4347,0x4a5a76,0x693e30,0x17171b,0x52382c],
  [0xab8542,0x343039,0xf3c69f,0x402d25,0x4f3830],
  [0xe2dddb,0x2d423e,0xc28c6d,0x161316,0x7b3d31],
]
const original=[0xd96e34,0x273445,0xc58a64,0x241a17,0x273237]
/** An official's plain black and white striped shirt over black trousers. The shader finds the shirt by this blue-green, which no other cloth has. */
export const uniform=1000
const official=[0x00ffff,0x15161a,0xc58a64,0x241a17,0x101114]

// Actors have their own skeleton, bounds, draw range and colour upload.
// Immutable vertex and index buffers belong to the decoded model, so a
// crowd needs only one of each for a given skin.
type Attribute=T.BufferAttribute|T.InterleavedBufferAttribute
function shades(color:Attribute){
  const shade=new Float32Array(color.count)
  for(let i=0;i<color.count;i++){
    const r=color.getX(i),g=color.getY(i),b=color.getZ(i)
    shade[i]=(Math.max(r,g,b)+Math.min(r,g,b))*.5
  }
  return shade
}
function dye(color:Attribute,regions:Attribute,shade:Float32Array,index:number){
  const pal=(index===uniform?official:palettes[index%palettes.length]).map((c,i)=>
    new T.Color(c).multiplyScalar(1/Math.max(.002,new T.Color(original[i]).getHSL({h:0,s:0,l:0}).l)))
  for(let i=0;i<color.count;i++){
    const key=Math.round(regions.getX(i))-1
    if(key<0)continue
    const c=pal[key],k=shade[i]
    color.setXYZ(i,c.r*k,c.g*k,c.b*k)
  }
}
const wardrobes=new WeakMap<T.BufferGeometry,ReturnType<typeof wardrobe>>()
function wardrobe(source:T.BufferGeometry){
  // Share the source arrays, but give the crowd its own WebGL handles.
  // Disposing a player or fixture supplied as a template cannot remove them.
  function view(a:T.BufferAttribute){
    const copy=new T.BufferAttribute(a.array,a.itemSize,a.normalized)
    copy.name=a.name;copy.usage=a.usage;copy.gpuType=a.gpuType
    return copy
  }
  const attributes:Record<string,T.BufferAttribute>={}
  for(const [name,a] of Object.entries(source.attributes)){
    if(a.constructor!==T.BufferAttribute)return
    attributes[name]=view(a as T.BufferAttribute)
  }
  const index=source.index&&view(source.index)
  const {color,_part:regions}=attributes,shade=shades(color)
  // Swap the actor's array on a costume change. Reuse a palette while it
  // is worn without pinning every shade ever requested for this model.
  const tints=new Map<number,WeakRef<T.TypedArray>>()
  function fabric(n:number){
    const id=n===uniform?uniform:n%palettes.length,ready=tints.get(id)?.deref()
    if(ready)return ready
    const dyed=color.clone()
    dye(dyed,regions,shade,id)
    tints.set(id,new WeakRef(dyed.array))
    return dyed.array
  }
  let uploads=0
  return (g:T.BufferGeometry)=>{
    g.name=source.name
    g.userData=source.userData
    g.setDrawRange(source.drawRange.start,source.drawRange.count)
    g.boundingBox=source.boundingBox?.clone()??null
    g.boundingSphere=source.boundingSphere?.clone()??null
    g.index=index
    const outfit=view(color)
    g.attributes={...attributes,color:outfit}
    // Three releases every attribute on geometry disposal. Count uploaded
    // actors (including reuploads after disposal), not invisible clones.
    let live=false
    outfit.onUpload(()=>{if(!live){uploads++;live=true}})
    const dispose=g.dispose
    g.dispose=()=>{
      if(live){live=false;uploads--}
      if(!uploads)return dispose.call(g)
      const {attributes,index}=g
      g.index=null;g.attributes={color:outfit}
      try{dispose.call(g)}finally{g.index=index;g.attributes=attributes}
    }
    return (palette:number)=>{
      outfit.array=fabric(palette)
      outfit.needsUpdate=true
    }
  }
}
function costume(mesh:T.Mesh){
  const source:T.BufferGeometry=mesh.geometry
  const original=source.attributes.color
  if(mesh instanceof T.SkinnedMesh&&source.constructor===T.BufferGeometry&&
    original instanceof T.BufferAttribute&&!original.version&&source.attributes._part&&
    !source.groups.length&&!Object.keys(source.morphAttributes).length){
    let bind=wardrobes.get(source)
    if(!bind)wardrobes.set(source,bind=wardrobe(source))
    if(bind)return bind(mesh.geometry=new T.BufferGeometry())
  }
  // Keep arbitrary props, edited models and interleaved assets private.
  const g=mesh.geometry=source.clone()
  const {color,_part:regions}=g.attributes
  if(!regions)return
  const shade=shades(color)
  return (index:number)=>{dye(color,regions,shade,index);color.needsUpdate=true}
}

const spotCanvas=()=>{
  const c=document.createElement('canvas');c.width=c.height=96
  const g=c.getContext('2d')!,f=g.createRadialGradient(48,48,0,48,48,48)
  f.addColorStop(0,'rgba(14,14,22,.64)');f.addColorStop(.55,'rgba(17,21,28,.28)');f.addColorStop(1,'rgba(24,20,19,0)')
  g.fillStyle=f;g.fillRect(0,0,96,96)
  return new T.CanvasTexture(c)
}
let spotMat:T.MeshBasicMaterial
export function contact(w:number,d:number) {
  spotMat??=new T.MeshBasicMaterial({map:spotCanvas(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-3,polygonOffsetFactor:-1})
  const s=new T.Mesh(new T.PlaneGeometry(w,d),spotMat)
  s.userData.contactPlane=true
  s.rotation.x=-Math.PI*.5;s.renderOrder=2
  return s
}

export type Pose=Pick<Walker,'heading'|'x'|'y'|'z'|'moving'|'running'|'grounded'|'phase'|'elapsed'|'land'|'vy'>&{fitSoles?:()=>void}
let props:T.Group
import {actors,type Source} from './things/resident-model/bodies.ts'
export const humans=new Set<WeakRef<Person>>()
// Three stores one column-major Float32 matrix per bone. Write each
// world × inverse bind product straight into that buffer in the same order
// as Matrix4.multiplyMatrices. The texture can be replaced after a restore.
const missingBone=new T.Matrix4()
function updateBones(this:T.Skeleton){
  const {bones,boneInverses,boneMatrices,boneTexture}=this
  for(let i=0;i<bones.length;i++){
    const a=(bones[i]?.matrixWorld??missingBone).elements,b=boneInverses[i].elements
    for(let j=0;j<16;j+=4){
      const x=b[j],y=b[j+1],z=b[j+2],w=b[j+3],at=i*16+j
      boneMatrices[at]=a[0]*x+a[4]*y+a[8]*z+a[12]*w
      boneMatrices[at+1]=a[1]*x+a[5]*y+a[9]*z+a[13]*w
      boneMatrices[at+2]=a[2]*x+a[6]*y+a[10]*z+a[14]*w
      boneMatrices[at+3]=a[3]*x+a[7]*y+a[11]*z+a[15]*w
    }
  }
  if(boneTexture)boneTexture.needsUpdate=true
}

export class Person {
  balancePose?:()=>void
  private generation=0
  private identity?:string
  private failed=false
  private seed=0
  // Resident registration follows the owner pose. Adopt the canonical name
  // without undoing any local seat, grip, or costume writes from that tick.
  canonical(key:string,seed=stableSeed('resident',key)){
    const id=JSON.stringify(['resident',key])
    if(this.identity===id)return
    if(this.body){
      this.bindings.active.delete(this.body.id)
      this.body.id=id
      this.body.seed=seed
      this.bindings.active.set(id,this.body)
    }
    this.identity=id;this.seed=seed;this.motionStyle=variation(seed)
  }
  identify(role:string,key:string|number,seed=stableSeed(role,key)){
    const id=JSON.stringify([role,key])
    if(this.identity!==id){
      if(this.identity)this.releaseRig()
      this.identity=id;this.seed=seed
      this.failed=false
      this.motionStyle=variation(seed)
    }
    return this.ensureRig()
  }
  ensureRig(){
    const id=this.identity
    if(id&&!this.body&&!this.failed){
      try{
        this.body=this.bindings.attach(id,++this.generation,this.model,this.seed)
        this.body.root=this.group
        this.body.unlock=()=>{this.feet.reset();this.footShade.visible=false;for(const s of this.shadow)s.visible=false}
        Object.assign(this.bones,this.body.bones)
      }catch(error){this.failed=true;console.warn('Legacy pose',id,error)}
    }
    return this
  }
  releaseRig(){
    unloadRest(this)
    if(this.body)this.bindings.releaseBody(this.body)
    this.body=undefined
    this.poseTime=this.airWeight=this.reading.value=0
    this.stance=undefined;this.feet.reset();this.feet.support=undefined
    if(this.desk)this.desk.visible=false
    this.model.visible=true
    this.group.rotation.set(0,0,0)
  }
  role?:[string,string|number]
  owner(role:string,id:string|number){
    this.role=[role,id]
    return this.identify(role,id)
  }
  motionStyle?:ReturnType<typeof variation>
  residentSource?:Source
  resident(source:Source){
    if(!this.residentSource)actors.add(new WeakRef(this))
    if(this.residentSource?.[0]!==source[0]||this.residentSource?.[1]!==source[1]){
      this.owner(source[0],source[1])
    }
    this.ensureRig()
    this.residentSource=source
    return this
  }
  desk?:T.Object3D
  group=new T.Group()
  model:T.Object3D
  bones:Record<string,T.Bone>={}
  material:T.MeshStandardMaterial
  footShade=contact(.9,.57)
  ambient={value:0}
  shadow=TWO()
  reading={value:0}
  npc:boolean
  private dyes:((palette:number)=>void)[]=[]
  private colorIndex=-1
  outfit(index:number){
    if(this.colorIndex===index)return
    this.colorIndex=index
    for(const dye of this.dyes)dye(index)
  }
  constructor(originalModel:T.Object3D,palette=-1){
    humans.add(new WeakRef(this))
    contactActors.set(this.group,this)
    this.npc=palette>=0
    const person=clone(originalModel)
    this.model=person
    this.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.018})
    actorSurface(this.material)
    this.material.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 vFabric; varying float handView;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFabric=position;\n#ifdef USE_SKINNING\n handView=step(3.5,skinIndex.x)*step(skinIndex.x,9.5);\n#else\n handView=0.;\n#endif\n')
      s.fragmentShader='uniform float pageView,roomLight; varying float handView; varying vec3 vFabric;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(pageView>.5 && handView<.5)discard;
        if(vColor.g>.02 && vColor.r<vColor.g*.02){
          float band=vFabric.x*11.,edge=fwidth(band),w=abs(fract(band)-.5);
          diffuseColor.rgb=vec3(vColor.g*mix(.035,.86,smoothstep(.25-edge,.25+edge,w)));
        }
        vec3 f=fract(floor(vFabric*640.)*.1249); f+=dot(f,f.zyx+31.4);
        float thread=fract((f.x+f.y)*f.z);
        diffuseColor.rgb*=.935+thread*.13;`).replace('#include <opaque_fragment>',`
        outgoingLight+=roomLight*diffuseColor.rgb*vec3(.386,.328,.26)*(.568+.448*max(0.,normal.y)+.335*(1.-abs(normal.z)));
        #include <opaque_fragment>`)
      s.uniforms.roomLight=this.ambient;s.uniforms.pageView=this.reading
    }
    person.traverse(o=>{
      if(o instanceof T.Bone)this.bones[o.name]=o
      if(!(o instanceof T.Mesh))return
      if(o instanceof T.SkinnedMesh&&o.skeleton?.update===T.Skeleton.prototype.update)o.skeleton.update=updateBones
      // The bind pose alone does not enclose a stride, reach or fall. Give
      // each pedestrian a conservative rig-local bound so the eye and light
      // can reject it independently without re-skinning vertices on the CPU.
      if(this.npc&&o instanceof T.SkinnedMesh){
        o.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),3)
        o.frustumCulled=true
      }else o.frustumCulled=false
      o.castShadow=true;o.receiveShadow=true
      o.material=this.material
      if(palette>=0){
        const apply=costume(o)
        if(apply)this.dyes.push(apply)
      }
    })
    if(this.npc)this.outfit(palette)
    this.group.add(person,this.footShade,...this.shadow)

  }
  visibility(distance:number) {
    // At eye distance the camera looks past the avatar, with no translucent
    // overlapping layers of hair, jacket and backpack in front of the lens.
    this.reading.value=0
    this.model.visible=distance>(this.model.visible?1.196:1.285)
    this.footShade.visible=this.model.visible
    if(!this.model.visible)for(const s of this.shadow)s.visible=false
  }
  feet=new Feet()
  bindings=new Bindings()
  body?:Body
  airWeight=0
  poseTime=0
  gaitFloor?:()=>((x:number,z:number)=>number|undefined)|undefined
  stance?:T.Vector3
  reception?:()=>((p:Pose)=>void)|undefined
  pose(p:Pose,floor:(x:number,z:number)=>number,detail=true,activity='walk',terrace=false,flight?:ReturnType<Physics['flightAt']>){
    unloadRest(this)
    if(!this.body)this.ensureRig()
    if(this.body?.controlled)return
    if(this.body&&!this.body.root){
      this.body.root=this.group
      this.body.unlock=()=>{
        this.feet.reset()
        this.footShade.visible=false
        for(const shadow of this.shadow)shadow.visible=false
      }
    }
    if(this.desk)this.desk.visible=false
    if(!this.npc){
      dressStudent(this.model,p)
      tryFrames(this.model,this.bones.Head,p)
    }
    const receive=activity==='walk'&&p.grounded&&!terrace?this.reception?.():undefined
    // Opted-in gait owners resolve each sole independently. Keep the
    // original whole-body aisle shift for unbound actors.
    const tread=activity==='walk'&&!terrace&&p.grounded?this.gaitFloor?.():undefined
    const support=this.feet?.support,probe=support?.probe
    if(tread&&support&&probe)support.probe=(x,z,side)=>{
      const hit=probe(x,z,side),height=tread(x,z)
      return hit&&height!==undefined?{...hit,height,normal:new T.Vector3(0,1,0)}:hit
    }
    try{
      evaluate.call(this,receive?{...p,land:0}:p,tread?(x,z)=>tread(x,z)??floor(x,z):floor,detail,activity,terrace,tread?undefined:flight)
      if(activity==='walk'&&!terrace&&(tread||!flight?.stair.treads))p.fitSoles?.()
    }finally{if(tread&&support&&probe)support.probe=probe}
    receive?.(p)
    const t=p.elapsed
    if(terrace&&(activity==='reading'||activity==='typing')){
      const typing=activity==='typing'
      const name=typing?'Typing':'Reading'
      if(this.desk?.name!==name){
        this.desk?.removeFromParent()
        this.desk=props.getObjectByName(name)!.clone()
        this.group.add(this.desk)
      }
      const size=this.group.scale
      this.desk.visible=true
      this.desk.scale.set(1/size.x,1/size.y,1/size.z)
      this.desk.position.set(0,tabletop/size.y,-(typing?.52:.49)/size.z)
      studyPose(this,typing,t)
    }
    if(activity==='walk'&&p.grounded)this.balancePose?.()
  }
}
function TWO(){return [contact(.265,.465),contact(.265,.465)]}
export async function getModels(){
  const [student,sign,statue,study,watcard,...street]=await Promise.all(['student','wordmark','porcellino','study-props','watcard','pedestrian','reader','scholar','varsity','runner','server','barista'].map(n=>loadCold(URL_BASE+n+'.glb')))
  props=study.scene
  props.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
  sign.scene.traverse(o=>{if(o instanceof T.Mesh){
    o.material=new T.MeshStandardMaterial({color:0x161819,metalness:.4,roughness:.44});o.castShadow=o.receiveShadow=true
  }})
  return {watcard:watcard.scene,student:student.scene,statue:statue.scene,street:street.map(o=>o.scene),sign:sign.scene}
}
