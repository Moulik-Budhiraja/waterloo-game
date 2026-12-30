import {label as words} from './things/localized-text-system/city.ts'
import {DoubleSide,Group,MeshBasicMaterial} from 'three'
import {clamp,random} from './geo.ts'
import {half,pi} from './furniture.ts'
import {Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'

// The museum's mobile exhibit shows burial, fossilization and discovery.
// Use two scales of the same 30-second animation so it can be followed
// at arm's length on the panel or across the atrium on the large image.
const bone=0xe7cd94,shadow=0xa38357,ivory=0xfff4c2
function mastodon(m:Batch){
  const joint=(a:V,b:V,r:number,t=r,color=bone)=>{
    m.tube(a,b,r,t,color,8)
  }
  const head:V=[-.743,.294,.044]
  const spine=(f:number):V=>[-.634+1.604*f,.461-.464*(f-.294)**2,.013]
  for(let j=0;j<23;j++){
    const p=spine(j/23),q=spine((j+1)/23)
    joint(p,q,.057,.056)
    joint(p,[p[0]-.016,p[1]+.124-.003*j,.014],.023,.01,ivory)
  }
  m.tube([-.748,.294,-.133],[-.748,.294,.123],.235,.216,bone,12)
  joint(head,[-.846,.121,.077],.189,.134)
  joint([-.865,.18,.116],[-.93,.115,.122],.085,.041,ivory)
  joint([-.869,.311,.117],[-.869,.311,.129],.041,.041,0x594635)
  for(const s of [-1,1]){
    const c=s>0?bone:shadow
    for(let j=0;j<13;j++){
      const p=spine(.126+j*.047),d=.15+.321*Math.sin((j+.8)*.19)
      const q:V=[p[0]+.051,p[1]-d*.43,s*.195],end:V=[p[0]+.084,p[1]-d,s*.119]
      joint(p,q,.022,.018,c)
      joint(q,end,.018,.015,c)
      joint(end,[end[0]-.03,end[1]-.027,s*.024],.014,.006,c)
    }
    for(const rear of [false,true]){
      const x=rear?.728:-.398,t=s*.13,v=s*(rear?-.138:.124)
      const knee:V=[x+(rear?-.1:.091)+v,.028,t]
      const ankle:V=[x+(rear?.043:.025)+1.586*v,-.292,t]
      const foot:V=[ankle[0]-.047,-.401,t]
      joint([x,.421,.03],[x,.273,t],.109,.104,c)
      joint([x,.273,t],knee,.071,.047,c)
      joint(knee,ankle,.048,.039,c)
      joint(ankle,foot,.034,.049,c)
      for(let k=0;k<4;k++)joint(foot,[foot[0]-.089+.047*k,-.452,t],.024,.018,c)
    }
    const tusk=(t:number):V=>[-.864-.563*t,.139-.102*Math.sin(3.03*t)+.156*t**3-t*.034,s*.116*(1+t*.53)]
    for(let i=0;i<14;i++)joint(tusk(i/14),tusk((i+1)/14),.039-i*.00256,.039-(i+1)*.00256,ivory)
  }
}

const phase=(t:number,a:number,b:number)=>{
  const s=clamp((t-a)/(b-a),0,1)
  return s*s*(3-2*s)
}

function scene(r:Room){
  const group=new Group()
  group.name='Mastodon fossilization'
  const add=(batch:Batch,layer:number)=>{
    const material=new MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:DoubleSide})
    const part=batch.mesh(material,false)
    part.renderOrder=4+layer
    group.add(part)
    const geom=part.geometry
    r.cleanup.push(()=>{material.dispose();geom.dispose()})
    return {part,material}
  }
  const rng=random(2023),mud=new Batch()
  const shades=[0x203846,0x495453,0x61503d,0x85674b,0x57483e,0x6f6047,0x975e41,0x82724f,0x5d624e,0x405037]
  for(let i=0;i<shades.length;i++){
    const y=-1.51+i*.292
    const wave=(x:number,h:number)=>[x,h+.074*Math.cos(x*3.081+h*.312)+.057*Math.sin(x*.791+h*.745),0] as V
    for(let j=0;j<24;j++){
      const a=(j/24-.5)*4.473,b=((j+1)/24-.5)*4.473
      mud.quad(wave(a,y),wave(b,y),wave(b,y+.295),wave(a,y+.295),shades[i])
    }
    for(let j=0;j<32;j++){
      const x=rng()*4.376-2.188
      mud.box(x,y+rng()*.273,.009,.019+.075*rng(),.004+.015*rng(),.011,j%2?shades[i]:0x615445)
    }
  }
  const bones=new Batch()
  mastodon(bones)
  const earth=add(mud,0),body=add(bones,1),front=add(mud,2)
  const card=new Group()
  for(const layer of group.children){
    const copy=layer.clone()
    copy.frustumCulled=false
    card.add(copy)
  }
  card.name='Mastodon close view'
  card.position.set(-25.079,1.663,96.643)
  card.rotation.y=-half
  card.scale.set(.195,.248,.185)
  group.position.set(-25.085,5.091,95.014)
  group.rotation.y=-half
  r.group.add(group,card)
  return (age:number)=>{
    card.visible=group.visible=age>0&&age<30
    if(!group.visible)return
    const fill=phase(age,.024,8),reveal=phase(age,10,17.2),clear=phase(age,26,30)
    const slump=phase(age,.3,6.7),lift=phase(age,18.16,24.8)
    const w=.003+fill*.997
    earth.part.scale.y=front.part.scale.y=w
    front.part.position.set(0,-1.366*(1-w),.251)
    earth.part.position.set(0,-1.366*(1-w),.003)
    earth.material.opacity=(1-clear)*.924
    front.material.opacity=(1-reveal)*phase(age,2,7)
    body.part.scale.setScalar(.78+.303*lift)
    body.part.position.set(.118,.551-slump*1.071+.495*lift,.131)
    body.part.rotation.z=.124*Math.sin(lift*pi)-.36*slump+.36*lift
    body.material.opacity=phase(age,.1,2.897)*(1-phase(age,25.65,29.8))*(1-.527*phase(age,7,11)+.527*reveal)
    for(let i=0;i<group.children.length;i++){
      const source=group.children[i],target=card.children[i]
      target.position.copy(source.position)
      target.scale.copy(source.scale)
      target.rotation.copy(source.rotation)
    }
  }
}

export function mastodonExhibit(r:Room){
  const [x,z]=r.world(-25.478,96.123)
  let show:ReturnType<typeof scene>|undefined,time=0
  r.activity.interact(x,r.y,z,words('eng-earth-mastodon.action.watch-mastodon-fossilization'),note=>{
    show??=scene(r)
    time=.001
    show(time)
    note(372,.029,.422,0)
    note(558,.031,.517,.202)
  },1.751,'push',r.yaw+half-.239)
  r.activity.animate(dt=>{
    if(!time)return
    time+=dt
    show?.(time)
    if(time>=30)time=0
  })
}
