import {Vector3,type Object3D} from 'three'
import type {Manual} from './machines.ts'
import type {Instrument} from '../audio-system/index.ts'

export function strike(kind:Manual,last:()=>boolean):Instrument{
  return (ctx,input,time)=>{
    const duration={solder:.14,sewing:.18,wall:.09}[kind]
    const buffer=ctx.createBuffer(1,Math.round(ctx.sampleRate*duration),ctx.sampleRate),a=buffer.getChannelData(0)
    const final=last()
    let peak=0
    for(let i=0;i<a.length;i++){
      const t=i/ctx.sampleRate,w=t*Math.PI*2
      const click=(delay:number,hz:number)=>t<delay?0:Math.sin((t-delay)*hz*Math.PI*2)*Math.exp(-185*(t-delay))
      const sample=kind==='wall'?click(0,2100)+click(.025,2100)+click(.05,2100):
        kind==='sewing'?.26*Math.sin(160*w)+click(0,1350)+click(.055,870):
        .4*Math.sin(3200*w+4*Math.sin(147*w)+3*Math.sin(217*w))+(final?click(.1,1870):0)
      a[i]=sample*Math.min(1,t/.005,(duration-t)/.015)
      peak=Math.max(peak,Math.abs(a[i]))
    }
    for(let i=0;i<a.length;i++)a[i]/=peak
    const source=ctx.createBufferSource()
    source.buffer=buffer;source.connect(input)
    const ended=new Promise<void>(resolve=>source.onended=()=>{source.disconnect();resolve()})
    source.start(time)
    return {ended,stop:()=>source.stop()}
  }
}

export function handTrack(kind:Manual,part:(name:string)=>Object3D,depth:number){
  const head=part('head'),stock=part('stock'),product=part('product'),bed=part('bed')
  const tip=new Vector3()
  return (t:number,total:number,count:number,rise:number,active:boolean,loaded:boolean,done:boolean,failed:boolean,angle:number)=>{
    const stroke=Math.min(Math.floor(t/.6+1e-7),Math.round(total/.6)-1)
    const cycle=t-.6*stroke,down=Math.min(1,Math.max(0,(cycle-.35)/.15),Math.max(0,(.6-cycle)/.1))
    stock.visible=loaded||failed
    stock.scale.x=failed?.35:1
    product.visible=done
    product.position.set(0,.385,depth/2-.14)
    tip.set(0,1,0)
    if(kind==='wall'){
      bed.rotation.x=-angle
      bed.position.set(0,.875,-.2).sub(new Vector3(0,.875,-.2).applyQuaternion(bed.quaternion))
      const weight=active?Math.min(1,t/.35,Math.max(0,(total-t)/.1)):0
      head.rotation.x=-Math.PI/2*weight
      head.rotation.order='YXZ'
      head.rotation.y=down*Math.PI/6
      tip.y+=.125
      head.position.set(.49-.444*weight,1.815+(.996+rise-1.815)*weight,-.24+.391*weight)
        .sub(tip.clone().applyQuaternion(head.quaternion))
      if(angle>0)stock.visible=false
    }else if(kind==='sewing'){
      head.position.set(-.18,.003-.022*down,0)
      stock.position.z=.012*(count%5)
    }else{
      head.rotation.x=active?.86:0
      head.position.set(active?-.018+.012*(stroke%4):.39,active?.926+rise:.96,active?.155:0)
        .sub(tip.clone().applyQuaternion(head.quaternion))
    }
    return {tip:head.localToWorld(tip),count,angle}
  }
}
