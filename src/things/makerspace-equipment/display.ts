import {Color,Mesh,Vector3,type Object3D} from 'three'
import {motion,type Machine} from './machines.ts'

// Each stripe is a separate raised insert in the Blender control panel.
export function display(kind:Machine,part:(name:string)=>Object3D,depth:number){
  const glass=part('guard') as Mesh
  glass.material=(Array.isArray(glass.material)?glass.material[0]:glass.material).clone()
  Object.assign(glass.material,{transparent:true,forceSinglePass:true,opacity:.19,depthWrite:false,roughness:.08})
  const signal=indicators(part,depth)
  const tip=new Vector3(),stock=part('stock') as Mesh,head=part('head'),bed=part('bed'),product=part('product')
  return (elapsed:number,total:number,running:boolean,blocked:boolean,power:boolean,stocked:boolean,done:boolean,failed:boolean)=>{
    const m=motion(kind,elapsed,total)
    signal(m.segments,running,blocked,power)
    head.position.set(m.x,m.y,m.z)
    stock.visible=stocked||failed
    product.visible=done
    product.scale.setScalar(1)
    product.position.set(0,.385,depth/2-.14)
    if(kind==='printer'){
      bed.position.y=-.015*m.p
      stock.rotation.z=m.s*2*Math.PI/15
      stock.position.set(.271,1.357,0).sub(new Vector3(.271,1.357,0).applyQuaternion(stock.quaternion))
      if(!done&&stocked&&m.layers){
        product.visible=true;product.scale.y=m.layers/15
        product.position.set(0,1.429+bed.position.y,0)
      }
      tip.set(0,1.429,0)
    }else if(kind==='laser'){
      bed.position.z=m.z
      stock.geometry.setDrawRange(0,36+36*Math.floor(Math.min(1,m.s/5)*48+1e-8))
      tip.set(0,.981,0)
    }else{
      bed.position.set(m.x,0,m.z)
      stock.geometry.setDrawRange(0,36+132*m.holes)
      tip.set(0,.988,.16)
    }
    return {tip:head.localToWorld(tip),...m}
  }
}

export function indicators(part:(name:string)=>Object3D,depth:number){
  const panel=(part('control') as Mesh).geometry.attributes
  const lights=Array.from({length:11},()=>[] as number[])
  for(let i=0;i<panel.position.count;i++){
    const x=panel.position.getX(i),y=panel.position.getY(i),z=panel.position.getZ(i)
    if(z<depth/2-.011)continue
    const index=Math.round((x+.1)/.015)
    if(Math.abs(y-.969)<.010&&index>=0&&index<10&&Math.abs(x+.1-index*.015)<.006)lights[index].push(i)
    if(Math.abs(x-.052)<.009&&Math.abs(y-1.005)<.009)lights[10].push(i)
  }
  let last=''
  return (segments:number,running:boolean,blocked:boolean,power:boolean)=>{
    const signal=[segments,running,blocked,power].join('/')
    if(last!==signal){
      last=signal
      lights.forEach((indices,i)=>{
        const colour=new Color(!power?(i===10?0xeeab36:0x242529):i===10?(blocked?0xeeab36:running?0x379ad1:0x64b884):i<segments?0x379ad1:0x242529)
        for(const j of indices)panel.color.setXYZ(j,colour.r,colour.g,colour.b)
      })
      panel.color.needsUpdate=true
    }
  }
}

export function finishPanel(control:Mesh,depth:number,ordinal:number,worn:boolean){
  const {position:p,color:c}=control.geometry.attributes
  const digits=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011']
  const number=String(ordinal).padStart(2,'0')
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)
    if(p.getZ(i)<depth/2-.0041)continue
    if(Math.abs(y-1.04)<.005&&x>.07&&x<.131&&x>.095&&!worn)c.setXYZ(i,.023,.028,.033)
  }
  const index=control.geometry.index!
  for(let j=0;j<index.count;j+=3){
    const ids=[index.getX(j),index.getX(j+1),index.getX(j+2)]
    const x=ids.reduce((v,i)=>v+p.getX(i),0)/3,y=ids.reduce((v,i)=>v+p.getY(i),0)/3-1.008
    if(Math.abs(y)>.0046||x<-.108||x>-.095||p.getZ(ids[0])<depth/2-.0021)continue
    const digit=x<-.1015?0:1,dx=x+.105-.007*digit
    const segment=Math.abs(y)>.0034?y>0?0:3:Math.abs(y)<.0006?6:dx>0?y>0?1:2:y>0?5:4
    const v=digits[Number(number[digit])][segment]==='1'?.75:.02
    for(const i of ids)c.setXYZ(i,v,v,v)
  }
  c.needsUpdate=true
}
