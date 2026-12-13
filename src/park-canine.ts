import * as T from 'three'
import {Batch,type V} from './mesh.ts'
import {clamp,lerp,local,smooth} from './geo.ts'
import {sculpt} from './park-play.ts'

// Both animals use one skinned draw apiece. Pivots are in metres, with
// positive Z pointing along the spine towards the nose.
type Ground=(x:number,z:number)=>number
type Pose={
  x:number,z:number,yaw:number,time:number,travel:number,speed:number,
  bend:number,look:number,carrying:boolean
}
const pi=Math.PI
const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.886})
const eye=0x271d19,nose=0x231f20

export function canine(collie:boolean,ground:Ground){
  const fur=collie?0x302f30:0xd89b55,ear=collie?0x201e21:0x9d5932
  const chest=collie?0xfff8ea:0xeabf83,blaze=collie?0xf5eddf:0xe7b375
  const collar=collie?0x218f9c:0xb32c36
  const m=new Batch(),bones:T.Bone[]=[],indices:number[]=[],weights:number[]=[]
  const part=(parent:T.Bone|null,at:V,build:()=>void)=>{
    const b=new T.Bone(),index=bones.length
    b.position.set(...at)
    if(parent)parent.add(b)
    bones.push(b)
    const p=b.getWorldPosition(new T.Vector3())
    m.frame(p.x,p.y,p.z,0,build)
    while(indices.length<4*m.kinds.length){
      indices.push(index,0,0,0)
      weights.push(1,0,0,0)
    }
    return b
  }
  const body=part(null,[0,.459,0],()=>{
    sculpt(m,[0,.015,-.072],[.131,.139,.279],fur,0,14)
    sculpt(m,[0,.007,.097],[.145,.168,.249],fur,0,14)
    sculpt(m,[0,-.039,.201],[.126,.147,.136],chest,0,12)
    sculpt(m,[0,.014,-.216],[.135,.144,.148],fur)
    sculpt(m,[0,-.094,.024],[.104,.061,.143],blaze)
  })
  const head=part(body,[0,0,.224],()=>{
    m.tube([0,-.027,-.04],[0,.214,.18],.14,.098,chest,14)
    m.tube([0,.016,-.059],[0,.227,.164],.129,.089,fur,12)
    m.tube([0,.103,.089],[0,.133,.116],.123,.12,collar,18)
    sculpt(m,[0,.024,.211],[.022,.025,.006],0xffcd59)
    sculpt(m,[0,.204,.215],[.112,.119,.131],fur,0,16)
    sculpt(m,[0,.141,.229],[.103,.084,.11],blaze,0,12)
    sculpt(m,[0,.123,.299],[.065,.044,.087],nose)
    sculpt(m,[0,.085,.305],[.055,.026,.086],chest)
    sculpt(m,[0,.165,.33],[.066,.049,.097],blaze,0,12)
    sculpt(m,[0,.186,.405],[.043,.026,.026],nose)
    if(collie)sculpt(m,[0,.235,.312],[.027,.069,.026],chest)
    for(const s of [-1,1]){
      sculpt(m,[s*.057,.23,.313],[.019,.018,.011],eye)
      sculpt(m,[s*.053,.236,.323],[.005,.005,.003],0xfffcf2,0,7)
      sculpt(m,[s*.059,.256,.299],[.027,.011,.017],collie?0x8d5239:0xe0ac66)
    }
  })
  const tongue=part(head,[0,.108,.339],()=>{
    sculpt(m,[0,0,.036],[.029,.009,.049],0xd56e6f)
    sculpt(m,[0,-.014,.077],[.028,.025,.012],0xe07776)
  })
  const jaw=new T.Object3D()
  jaw.position.set(0,.109,.391)
  head.add(jaw)
  const ears=[-1,1].map(side=>{
    const bone=part(head,[side*.085,.256,.182],()=>{
      if(collie){
        m.tube([0,-.015,0],[side*.024,.135,.022],.052,.009,ear,8)
        m.tube([0,.014,.028],[side*.021,.099,.036],.031,.004,0x834d46,8)
      }else{
        sculpt(m,[side*.024,-.052,-.012],[.03,.084,.059],ear,0,12)
        sculpt(m,[side*.027,-.104,-.037],[.022,.051,.033],ear,0,9)
      }
    })
    return {side,bone}
  })
  const tail=part(body,[0,.054,-.325],()=>{
    m.tube([0,0,.043],[0,0,-.181],.049,.04,fur,10)
  })
  const plume=part(tail,[0,0,-.166],()=>{
    m.tube([0,0,0],[0,0,-.169],.039,.028,fur,10)
    m.tube([0,0,-.167],[0,.032,-.27],.029,.009,blaze,9)
  })
  const legs=[-1,1].flatMap(end=>[-1,1].map(side=>{
    const rear=end<0,upperLength=rear?.25:.231,lowerLength=rear?.224:.246
    const x=side*(rear?.091:.099),z=end*(rear?.223:.209)
    const upper=part(body,[x,0,z],()=>{
      sculpt(m,[0,-.031,0],[.074,.141,rear?.102:.076],fur)
      m.tube([0,-.074,0],[0,-upperLength,0],rear?.076:.055,.037,fur,9)
    })
    const lower=part(upper,[0,-upperLength,0],()=>{
      sculpt(m,[0,0,0],[.039,.052,.043],fur)
      m.tube([0,-.005,0],[0,-.102,0],.037,.028,fur,8)
      m.tube([0,-.1,0],[0,-lowerLength,0],.028,.024,chest,8)
    })
    const paw=part(lower,[0,-lowerLength,0],()=>{
      sculpt(m,[0,.001,.013],[.04,.035,.053],chest)
      for(let j=-1;j<=1;j++)sculpt(m,[.021*j,-.014,.044],[.016,.019,.027],blaze,0,7)
    })
    return {side,end,x,z,upper,lower,paw,upperLength,lowerLength}
  }))
  const geometry=m.geometry()
  geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4))
  geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  const mesh=new T.SkinnedMesh(geometry,material)
  mesh.name=collie?'Border collie':'Golden retriever'
  mesh.add(body)
  mesh.bind(new T.Skeleton(bones))
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.432,0),.944)
  mesh.castShadow=mesh.receiveShadow=true
  const size=collie?.893:1
  mesh.scale.setScalar(size)

  function pose(p:Pose){
    const {x,z,yaw,time:t,travel,speed,bend,look}=p
    const base=ground(x,z)
    mesh.position.set(x,base,z)
    mesh.rotation.y=yaw
    const moving=smooth(0,1.3,speed),running=smooth(3.1,5.2,speed)
    const strides=travel/(collie?1.123:2.747),step=2*pi*strides
    const breath=.006*Math.sin(3.18*t)
    const bounce=lerp(.018*Math.sin(2*step),.041*Math.sin(step),running)
    body.position.y=lerp(.459+lerp(breath,bounce-.045,moving),collie?.386:.397,bend)
    head.rotation.set(lerp(-.133+.069*Math.sin(3.21*t)+.153*moving,1.253,bend),look*(1-bend),
      .061*Math.sin(t*2.17)*(1-bend),'YXZ')
    tongue.scale.setScalar(p.carrying?.001:1)
    tongue.rotation.x=.157+.13*Math.cos(t*12.6)
    for(const {side,bone} of ears){
      bone.rotation.z=side*(.134-.144*moving*Math.sin(step+.36))
      bone.rotation.x=.217*bend+.399*moving*Math.cos(step-.511)
    }
    const wag=.63*Math.sin(t*9.25)+.23*Math.sin(t*7.38)
    tail.rotation.set(.274-.541*moving,wag*(1-.748*moving),0,'YXZ')
    plume.rotation.set(.176+.173*Math.cos(t*5.81),.456*Math.sin(t*9.25-.694),0,'YXZ')
    for(const {side,end,x:u,z:v,upper,lower,paw,upperLength:a,lowerLength:b} of legs){
      // A trot pairs diagonally opposite feet. A gallop leads with one
      // forefoot, then gathers both hind feet under the body.
      const pair=side*end>0?0:.5,lead=(end>0?.52:0)+(side>0?.147:0)
      const phase=(strides+lerp(pair,lead,running))%1
      const stance=lerp(.37,.218,running)
      const flight=clamp((phase-stance)/(1-stance),0,1)
      const path=phase<stance?1-2*phase/stance:2*smooth(0,1,flight)-1
      const reach=path*moving*lerp(.187,.221,running)-end*.043*(1-moving)
      const lift=moving*Math.sin(pi*flight)*lerp(.107,.156,running)
      const floor=(ground(...local(x,z,yaw,u*size,(v+reach)*size))-base)/size
      const down=body.position.y-.035-lift-floor
      // Solve the elbow and knee independently so the four paws land
      // on the slope. Hind and fore joints bend in opposing directions.
      const length=clamp(Math.hypot(reach,down),Math.abs(a-b)+.001,a+b-.001)
      const theta=Math.atan2(reach,down)
      const alpha=theta-end*Math.acos(clamp((a*a+length*length-b*b)/(2*a*length),-1,1))
      const beta=theta+end*Math.acos(clamp((b*b+length*length-a*a)/(2*b*length),-1,1))
      upper.rotation.x=-alpha
      lower.rotation.x=alpha-beta
      paw.rotation.x=beta+.349*lift
    }
  }
  return {mesh,pose,jaw}
}
