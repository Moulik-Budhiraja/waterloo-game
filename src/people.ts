import {actorSurface} from './actor-bounds.ts'
import {seatLift,studyPose,tabletop} from './study-terrace.ts'
import {tryFrames} from './optical-frames.ts'
import {dressStudent} from './eng-hoodie.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js'
import {clamp,lerp,random,smooth,wrap,type Pt} from './geo.ts'
import type {Walker,Physics} from './physics.ts'
import {URL_BASE} from './graphics.ts'
const PI=Math.PI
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
  const pal=palettes[index%palettes.length].map((c,i)=>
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
    if(!(a instanceof T.BufferAttribute)||a.version||a.constructor!==T.BufferAttribute)return
    attributes[name]=view(a as T.BufferAttribute)
  }
  if(source.index?.version)return
  const index=source.index&&view(source.index)
  const {color,_part:regions}=attributes,shade=shades(color)
  let uploads=0
  return (g:T.BufferGeometry)=>{
    g.name=source.name
    g.userData=source.userData
    g.setDrawRange(source.drawRange.start,source.drawRange.count)
    g.boundingBox=source.boundingBox?.clone()??null
    g.boundingSphere=source.boundingSphere?.clone()??null
    g.index=index
    const outfit=color.clone()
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
      dye(outfit,regions,shade,palette)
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
  s.rotation.x=-PI*.5;s.renderOrder=2
  return s
}

type Pose=Pick<Walker,'heading'|'x'|'y'|'z'|'moving'|'running'|'grounded'|'phase'|'elapsed'|'land'|'vy'>
let props:T.Group
export class Person {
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
    this.npc=palette>=0
    const person=clone(originalModel)
    this.model=person
    this.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.018})
    this.material.onBeforeCompile=s=>{
      s.vertexShader='varying vec3 vFabric; varying float handView;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFabric=position;\n#ifdef USE_SKINNING\n handView=step(3.5,skinIndex.x)*step(skinIndex.x,9.5);\n#else\n handView=0.;\n#endif\n')
      s.fragmentShader='uniform float pageView,roomLight; varying float handView; varying vec3 vFabric;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(pageView>.5 && handView<.5)discard;
        vec3 f=fract(floor(vFabric*640.)*.1249); f+=dot(f,f.zyx+31.4);
        float thread=fract((f.x+f.y)*f.z);
        diffuseColor.rgb*=.935+thread*.13;`).replace('#include <opaque_fragment>',`
        outgoingLight+=roomLight*diffuseColor.rgb*vec3(.386,.328,.26)*(.568+.448*max(0.,normal.y)+.335*(1.-abs(normal.z)));
        #include <opaque_fragment>`)
      s.uniforms.roomLight=this.ambient;s.uniforms.pageView=this.reading
    }
    actorSurface(this.material)
    person.traverse(o=>{
      if(o instanceof T.Bone)this.bones[o.name]=o
      if(!(o instanceof T.Mesh))return
      o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
      o.material=this.material
      if(palette>=0){
        const colour=costume(o)
        if(colour)this.dyes.push(colour)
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
  private airWeight=0
  private poseTime=0
  private stance?:T.Vector3
  pose(p:Pose,floor:(x:number,z:number)=>number,detail=true,activity='walk',terrace=false,flight?:ReturnType<Physics['flightAt']>){
    if(this.desk)this.desk.visible=false
    if(!this.npc){
      dressStudent(this.model,p)
      tryFrames(this.model,this.bones.Head,p)
    }
    const b=this.bones, a=p.phase,m=p.moving,run=p.running,t=p.elapsed
    const gait=m*(p.grounded?1:.22)
    const breathe=Math.sin(t*2.65)
    const bob=-.03*gait-.021*Math.cos(a*2-.65)*gait+.065*Math.cos(a*2+1.6)*run-.085*p.land
    // Blend the player's arms into and out of a jump, including takeoff
    // immediately after releasing a grip.
    const air=p.grounded?0:1
    const dt=clamp(t-this.poseTime,0,.15)
    if(!this.npc){
      const delta=dt*7
      this.poseTime=t
      this.airWeight=clamp(this.airWeight+(air?delta:-delta),0,1)
    }
    const armAir=this.npc?air:this.airWeight
    const sit=terrace||activity==='seated'||activity==='study'||activity==='dining'
    const chat=activity==='counter'||activity==='talk'
    const study=activity==='study'||activity==='dining'
    const scale=this.group.scale.y
    this.group.position.set(p.x,p.y,p.z);this.group.rotation.y=p.heading
    b.Hips.position.y=.948+bob
    b.Hips.position.z=0
    b.Hips.position.x=Math.sin(a-.3)*gait*.028+Math.sin(t*.93)*.005*(1-gait)
    b.Hips.rotation.set(-.03*run,.137*Math.cos(a)*gait,-.034*Math.sin(a)*gait)
    b.Spine.rotation.set(-.03-.18*run-.045*gait-.12*air+.01*breathe,-.118*Math.cos(a)*gait,.024*Math.sin(a)*gait)
    b.Chest.rotation.set(.016+.01*breathe,-(.12+.13*run)*Math.cos(a)*gait,.04*Math.sin(a)*gait)
    b.Chest.scale.y=1+.012*breathe
    b.Head.rotation.set(.035+.14*run+Math.sin(t*1.25)*.017,.084*Math.cos(a)*gait+.12*(1-gait)*Math.sin(t*.74),.019*Math.cos(t*.76))
    if(sit){
      b.Hips.position.y=(.461+(terrace?seatLift:0))/scale+.098
      b.Hips.rotation.x=.012
      b.Spine.rotation.x=study?-.131:-.024
      b.Chest.rotation.x= -.042+.024*breathe
      b.Head.rotation.x=study?-.071-.062*Math.cos(t*1.3):-.14+.04*breathe
    }else if(chat){
      b.Head.rotation.x-=.05+.043*Math.cos(t*2.031)
      b.Chest.rotation.y+=.088*Math.cos(t*.94)
    }
    const gy=floor(p.x,p.z)
    // Only opted-in straight aisles use discrete support. Keep the walker
    // and chase camera on the continuous ramp. Ease the standing footprint
    // clear of the next riser using the student's toe, heel and stance span.
    let shift=this.stance
    if(flight?.stair.treads&&p.grounded&&!sit){
      shift=this.stance??=new T.Vector3()
      const {stair,t}=flight,n=flight.stair.treads
      const dx=stair.top[0]-stair.bottom[0],dz=stair.top[1]-stair.bottom[1]
      const length=Math.hypot(dx,dz),run=length/n
      const x=(dx*Math.cos(p.heading)-dz*Math.sin(p.heading))/length
      const z=(dx*Math.sin(p.heading)+dz*Math.cos(p.heading))/length
      const step=Math.min(n-1,Math.floor(t*n)),u=t*n-step
      const margin=.216*Math.abs(x)+.151*Math.abs(z)+.017
      const center=u*run-.033*z
      const along=(clamp(center,margin,run-margin)-center)*(1-gait)
      // During a stride round the rise over the approach to each nosing.
      const rise=stair.rise/n
      const moving=Math.min(n,step+1+smooth(.62,1,u))
      const height=stair.y+rise*lerp(step+1,moving,gait)+.005-p.y
      const blend=1-Math.exp(-dt*18)
      shift.x=lerp(shift.x,x*along,blend)
      shift.z=lerp(shift.z,z*along,blend)
      shift.y=lerp(shift.y,height,blend)
    }else if(shift){
      shift.multiplyScalar(Math.exp(-dt*18))
      if(sit||shift.lengthSq()<1e-8)shift=this.stance=undefined
    }
    this.footShade.position.set(0,gy-p.y+.025,0)
    if(shift){
      b.Hips.position.add(shift)
      this.footShade.position.add(shift)
    }
    for(let j=0;j<2;j++){
      const suffix=j?'R':'L',s=j?1:-1,angle=a+j*PI
      const phase=((angle/(2*PI))%1+1)%1
      const stance=lerp(.575,.318,run)
      const planted=phase<=stance
      const u=planted?phase/stance:(phase-stance)/(1-stance)
      const forward=planted?lerp(.407,-.466,u):lerp(-.466,.407,smooth(.065,.96,u))
      const step=planted?lerp(.45,-.58,u):lerp(-.58,.45,smooth(.16,.92,u))
      const z=-lerp(forward,step,run)*gait+.008
      const lift=planted?Math.max(0,(u-.76)*.31):.072*(1-u)+Math.sin(u*PI)*(.13+.32*run)
      let heel=planted?(1-smooth(0,.22,u))*.175-smooth(.74,1,u)*.43:-.42-.36*Math.sin(u*PI)+.59*smooth(.49,.95,u)
      heel*=gait
      const fx=s*.106, dx=Math.cos(p.heading)*fx+Math.sin(p.heading)*z,dz=Math.cos(p.heading)*z-Math.sin(p.heading)*fx
      const ground=detail&&p.grounded?clamp(floor(p.x+dx,p.z+dz)-p.y,-.13,.13):0
      const dy=.834+bob-ground-lift*gait-.04*p.land
      const length=clamp(Math.hypot(dy,z),.28,.836)
      const bend=Math.acos(clamp(length/.837,-1,1))
      let hip=Math.atan2(-z,dy)+bend-.057, knee=-bend*2+.074
      hip=lerp(hip,s<0?.57:1.12,air);knee=lerp(knee,s<0?-1.3:-1.03,air)
      b['Thigh'+suffix].rotation.set(hip+.022*run,-.10*Math.cos(a)*gait,-.031*Math.sin(a)*gait+s*.03*(1-m))
      b['Shin'+suffix].rotation.x=knee
      b['Foot'+suffix].rotation.set(heel-hip-knee-air*.48,-s*.065,0)
      const swing=Math.cos(angle-.23)*(.37+.46*run)*gait
      b['Arm'+suffix].rotation.set(-swing-.10-.24*run-armAir*.79,0,s*(.015+.063*run+.045*gait+.46*armAir+.007*breathe))
      b['Fore'+suffix].rotation.x=.145+(.225+.77*run)*gait-.12*Math.cos(angle)*gait+.47*armAir
      b['Hand'+suffix].rotation.set(0,0,-s*(.083+.04*Math.cos(angle)))
      if(sit){
        const hip=.5*PI-.087-(scale-.96)*.43+s*.019
        const shin=-hip-.039-s*.086
        b['Thigh'+suffix].rotation.set(hip,-s*.094,s*.025)
        b['Shin'+suffix].rotation.x=shin
        b['Foot'+suffix].rotation.set(-hip-shin,-s*.089,0)
        b['Arm'+suffix].rotation.set(study?.628:.29,s*.113,s*.026)
        b['Fore'+suffix].rotation.set(study?1.029+.074*breathe:.907,0,-s*.24)
        this.shadow[j].position.set(s*.149,.023/scale,-.501-s*.039)
      }else{
        b['Fore'+suffix].rotation.set(b['Fore'+suffix].rotation.x,0,0)
        if(chat){
          const talk=activity==='counter'?.33+.17*Math.sin(t*2.15+s):.77*Math.max(0,Math.sin(t*1.371+s*2.))
          b['Fore'+suffix].rotation.x=.304+talk*1.044
          b['Arm'+suffix].rotation.x=.016+talk*.219
          b['Arm'+suffix].rotation.z+=s*talk*.128
        }
        this.shadow[j].position.set(fx,ground+.024,z-.034)
        if(shift)this.shadow[j].position.add(shift)
      }
      this.shadow[j].visible=detail&&p.grounded&&lift*gait<.15
    }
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
  }
}
function TWO(){return [contact(.265,.465),contact(.265,.465)]}
export async function getModels(){
  const loader=new GLTFLoader()
  const [student,sign,statue,study,watcard,...street]=await Promise.all(['student','wordmark','porcellino','study-props','watcard','pedestrian','reader','scholar','varsity','runner','server','barista'].map(n=>loader.loadAsync(URL_BASE+n+'.glb')))
  props=study.scene
  props.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
  sign.scene.traverse(o=>{if(o instanceof T.Mesh){
    o.material=new T.MeshStandardMaterial({color:0x161819,metalness:.4,roughness:.44});o.castShadow=o.receiveShadow=true
  }})
  return {watcard:watcard.scene,student:student.scene,statue:statue.scene,street:street.map(o=>o.scene),sign:sign.scene}
}
