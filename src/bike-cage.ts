import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {PAINT,STONE,WOOD,ZINC} from './mesh.ts'
import {clamp,local,smooth,type Pt,type Ring} from './geo.ts'
import {Netting} from './park-fence.ts'
import type {Block,Line} from './data.ts'
import type {Grade} from './height.ts'
import type {CampusProps} from './site.ts'

// The permit bicycle enclosure between Environment 3 and Modern Languages,
// from tools/bike-cage.py. Timber slats over wire mesh, with a locked gate
// facing Path 1 West. The mapped outline is the roof, rafter tip to rafter tip.
// The walls stand inside it, as in the spring 2026 aerial and the university's
// opening photograph. See tools/world/findings/sector--1_1-model/README.md.
export const cageId=996674217,cageAsset='bike-cage.glb'
export const cage={x:-102.985,z:158.52,yaw:.45168344,level:1.36,wall:[3.35,4.14],slab:[3.55,4.34],tip:4.84,
  gate:.64,head:2.1,height:3.5,fall:.072,hinge:[-.585,.018,4.072]} as const
export const cagePoint=(u:number,v:number):Pt=>local(cage.x,cage.z,cage.yaw,u,v)
export const cageLocal=(x:number,z:number)=>local(0,0,-cage.yaw,x-cage.x,z-cage.z)
const ring=(w:number,d:number):Ring=>[[-w,-d],[-w,d],[w,d],[w,-d]].map(([u,v])=>cagePoint(u,v).map(q=>Math.round(q*100)/100) as Pt)
export const isCage=(b:{id:number})=>b.id===cageId

// The importer read the missing height as four storeys of brick. The spur to
// the gate is a concrete strip, 1.2 m wide. It comes before the asphalt path
// it meets, so that path is painted over its end.
export function surveyCage(blocks:Block[],streets:Line[]){
  const b=blocks.find(isCage)
  if(!b)return
  Object.assign(b,{p:ring(...cage.wall),name:'Secure bike cage',kind:'bicycle_parking',h:cage.height,base:cage.level,levels:1})
  const meets=(s:Line,x:number,z:number)=>s.type==='foot'&&s.p.some(p=>Math.hypot(p[0]-x,p[1]-z)<.02)
  const at=streets.findIndex(s=>meets(s,-99.28,166.18)&&s.p.length===2)
  if(at<0)return
  const [spur]=streets.splice(at,1),through=streets.findIndex(s=>meets(s,-92.09,162.52))
  Object.assign(spur,{p:[[-99.28,166.18],ring(0,cage.slab[1])[1]],w:1.2,surface:'concrete'})
  streets.splice(through<0?at:through,0,spur)
}

// The slab is level. The lawn meets it between 15 and 100 mm below its top and
// runs out to the surveyed ground within 1.1 m, short of the service lane.
const fade=1.1,[halfW,halfD]=cage.slab
const reach=[-1,1].flatMap(s=>[-1,1].map(t=>cagePoint(s*(halfW+fade),t*(halfD+fade))))
export const cageGrade:Grade={
  box:[Math.min(...reach.map(p=>p[0])),Math.min(...reach.map(p=>p[1])),Math.max(...reach.map(p=>p[0])),Math.max(...reach.map(p=>p[1]))],
  at(x,z,y){
    const [u,v]=cageLocal(x,z),d=Math.hypot(Math.max(0,Math.abs(u)-halfW),Math.max(0,Math.abs(v)-halfD))
    if(d>=fade)return y
    // The spur meets the slab flush.
    const low=cage.level-(v>0?.015+.085*smooth(.6,1.1,Math.abs(u)):.1)
    return y+(clamp(y,low,cage.level-.015)-y)*(1-smooth(0,fade,d))
  },
  fine:()=>8
}

const finish:Record<string,number>={Timber:WOOD,Galvanized:ZINC,Concrete:STONE,Painted:PAINT}
function geometry(model:T.Object3D){
  const out:Record<'position'|'normal'|'color'|'uv'|'surface',number[]>={position:[],normal:[],color:[],uv:[],surface:[]},index:number[]=[]
  model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=o.geometry as T.BufferGeometry,start=out.surface.length,kind=finish[(o.material as T.Material).name]
    if(kind===undefined)throw Error('Unknown cage finish '+(o.material as T.Material).name)
    for(let i=0;i<g.attributes.position.count;i++){
      for(const name of ['position','normal','color'] as const){
        const a=g.attributes[name]
        out[name].push(a.getX(i),a.getY(i),a.getZ(i))
      }
      out.uv.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));out.surface.push(kind)
    }
    for(const i of g.index!.array)index.push(start+i)
  })
  const g=new T.BufferGeometry()
  for(const [name,values] of Object.entries(out))g.setAttribute(name,name==='surface'?
    new T.Uint8BufferAttribute(values,1):new T.Float32BufferAttribute(values,name==='uv'?2:3))
  return g.setIndex(index)
}

const near=42,range=440
export class BikeCage{
  group=new T.Group()
  private meshes:Record<string,T.Mesh>={}
  private wire=new T.Group()
  private material:T.Material
  constructor(site:CampusProps,material:T.Material){
    this.material=material
    if(!site.plan.data.blocks.some(b=>isCage(b)&&b.h===cage.height))return
    const {outdoor}=site.physics,{level,head,gate,fall}=cage,[w,d]=cage.wall
    // The walls are the block's own. The overhanging rafters only meet a
    // raised camera.
    for(const s of [-1,1])outdoor.line(cagePoint(-w,s*(d+.4)),cagePoint(w,s*(d+.4)),.25,level+3.2-fall*(d-s*d),level+cage.height)
    const net=new Netting(),i=.135
    const panel=(a:[number,number],b:[number,number],low:number,top:number)=>{
      const [x,z]=cagePoint(...a),[u,v]=cagePoint(...b)
      net.panel([x,level+low,z],[u,level+low,v],top-low,0x59605f,.06)
    }
    const back=3-fall*2*d
    panel([-w+i,d-i],[-gate,d-i],.02,3);panel([gate,d-i],[w-i,d-i],.02,3);panel([-gate,d-i],[gate,d-i],head+.03,3)
    panel([-gate+.07,cage.hinge[2]],[gate-.07,cage.hinge[2]],.08,head-.05)
    panel([w-i,-d+i],[-w+i,-d+i],.02,back)
    // The side panels step down with the roof, one for each bay.
    for(const s of [-1,1])for(let k=0;k<3;k++){
      const a=-d+k*2*d/3,b=a+2*d/3
      panel([s*(w-i),Math.max(a,-d+i)],[s*(w-i),Math.min(b,d-i)],.02,3-fall*(d-a))
    }
    net.mount(this.wire);this.wire.visible=false;this.group.add(this.wire)
    // Rows along both sides and a clear aisle from the gate. Their number and
    // arrangement inside are not known.
    for(const s of [-1,1])for(let k=0;k<6;k++)site.parking.hoop(...cagePoint(s*2.2,-3.1+k*1.15),cage.yaw+Math.PI/2,level,.8)
  }
  async load(url='/assets/'+cageAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    for(const name of ['Cage_near','Cage_far','Gate']){
      const model=scene.getObjectByName(name)
      if(!model)throw Error('Missing '+name+' in '+cageAsset)
      const mesh=new T.Mesh(geometry(model),this.material)
      mesh.name=name;mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true
      const [u,y,v]=name==='Gate'?cage.hinge:[0,0,0],[x,z]=cagePoint(u,v)
      mesh.position.set(x,cage.level+y,z);mesh.rotation.y=cage.yaw
      this.meshes[name]=mesh;this.group.add(mesh)
    }
  }
  update(x:number,z:number){
    const {Cage_near:a,Cage_far:b,Gate:g}=this.meshes
    if(!a)return
    const d=Math.hypot(x-cage.x,z-cage.z)
    a.visible=d<near;b.visible=d>=near&&d<range;g.visible=d<150;this.wire.visible=d<near
  }
}
