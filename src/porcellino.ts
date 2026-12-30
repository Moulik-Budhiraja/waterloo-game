import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {mlPoint,mlYaw,mlCourt} from './languages-plan.ts'
import {tint,type Batch,type V} from './mesh.ts'
import {local,random} from './geo.ts'
import type {CampusProps} from './site.ts'

const yaw=mlYaw-1.266,base=mlPoint(5.66,41.763)
export function planting(m:Batch){
  const rng=random(9324)
  m.box(0,.157,-.253,2.314,.337,1.689,0x898172)
  m.box(0,.335,-.241,2.271,.021,1.641,0x4a3930)
  for(let j=0;j<75;j++){
    const x=(j%2?1:-1)*(.828+.246*rng()),z=-1.088+1.699*rng()
    const base=.34,h=.16+.234*rng()+.123*Math.cos(z*5)
    for(let k=0;k<9;k++){
      const a=k*2.385+j*5.619,s=.128+.125*rng()
      const top:V=[x+s*Math.cos(a),base+h*(.58+.667*rng()),z+s*Math.sin(a)]
      const dx=.067*Math.sin(a),dz=.067*Math.cos(a)
      const A:V=[x-dx,base,z+dz],B:V=[x+dx,base,z-dz]
      const leaf=tint(k%3?0x869344:0x688129,.59+.635*rng())
      m.tri(A,B,top,leaf);m.tri(B,A,top,leaf)
      if(k%5===0){
        const c=z<-.393?0xe1a827:x>0?0xa72e1c:0xe08527
        m.post(...top,.046,.072,tint(c,.68+.352*rng()),6,.048)
      }
    }
  }
}
export function artSite(site:CampusProps){
  site.physics.outdoor.box(...base,1.758,2.037,yaw,mlCourt-.375,2.076)
  site.physics.outdoor.box(...local(...base,yaw,0,-.253),2.314,1.689,yaw,mlCourt-.27,.982,false)
  const [x,z]=local(...base,yaw,.139,1.477)
  let clock=0,brass:T.MeshStandardMaterial|undefined
  site.interact(x,site.physics.height(x,z),z,words('porcellino.action.rub-the-boar-s-nose-for-luck'),note=>{
    clock=1.47
    for(const [i,k] of [7,12,16,19].entries())note(261.63*Math.pow(2,k/12),.04-i*.005,.43,.43+i*.106)
  },1.75,'rub',yaw+Math.PI)
  site.animate(dt=>{
    if(clock<=0)return
    if(!brass){
      const part=site.group.getObjectByName('Polished snout')
      if(part instanceof T.Mesh&&part.material instanceof T.MeshStandardMaterial)brass=part.material
    }
    clock=Math.max(0,clock-dt)
    if(brass){
      brass.emissive.setHex(0xffb54c)
      brass.emissiveIntensity=.43*Math.pow(Math.max(0,Math.sin(clock*3.06)),1.9)
    }
  })
}
export function addPorcellino(site:CampusProps,statue:T.Group,reflections:T.Texture){
  statue.name='Il Porcellino'
  statue.position.set(base[0],mlCourt+.557,base[1])
  statue.rotation.y=yaw
  statue.traverse(part=>{
    if(!(part instanceof T.Mesh))return
    part.castShadow=part.receiveShadow=true
    const bronze=part.material as T.MeshStandardMaterial
    bronze.envMap=reflections
    bronze.envMapIntensity=.86
    bronze.color.setRGB(1.21,1.225,1.26)
    if(part.name==='Polished_snout')part.name='Polished snout'
  })
  site.group.add(statue)
}
