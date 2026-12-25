import {Quaternion,Vector3,type AnimationClip} from 'three'
import {compileBase,type Body} from '../character-animation/rig.ts'
import {mix,speeds} from './drive.ts'

type Row=[string,number,number,number,number,number,number,number]
const joints=['Spine','Head',...['L','R'].flatMap(s=>['Arm','Fore','Thigh','Shin','Foot'].map(k=>k+s))]
export function library(body:Body,clips:AnimationClip[],rows:Row[]){
  if(rows.length!==4||clips.length!==12)throw Error('Incomplete gait set')
  const actions=rows.map(([name,speed,period,span,stance],i)=>{
    if(speed!==speeds[i]||!(period>0&&Math.abs(period*speed-span)<.001&&stance>0&&stance<1&&
      rows[i].slice(1).every(Number.isFinite)))throw Error('Invalid stride '+name)
    return ['cycle','start','stop'].map((mode,m)=>{
      const clip=clips.find(c=>c.name===name+'-'+mode)
      if(!clip||clip.tracks.length!==joints.length||Math.abs(clip.duration-[period,.3,.2][m])>.0001)throw Error('Invalid gait '+name)
      const tracks=joints.map(joint=>{
        const id='joint__'+joint.replace(/([LR])$/,'-$1').toLowerCase()
        const track=clip.tracks.find(t=>t.name===id+'.quaternion')
        if(!track||track.times.length>64||track.values.length!==4*track.times.length)throw Error('Missing '+id)
        return {joint,length:1,bind:new Quaternion(),keys:Array.from(track.times,(time,i)=>({
          time,offset:new Vector3(),rotation:new Quaternion().fromArray(track.values,i*4)}))}
      })
      const sample=compileBase(body,tracks,joints)
      return (u:number)=>sample(u*clip.duration)
    })
  })
  const scratch=joints.map(()=>new Quaternion())
  function profile(speed:number){
    const m=mix(speed)
    const at=(k:2|3|4|7)=>m.blend(rows[m.i][k],rows[m.j][k])
    return {...m,name:rows[m.index][0],span:at(3),stance:at(4),lift:at(7)*Math.min(1,speed/1.4)}
  }
  function pose(speed:number,mode:number,u:number,weight:number){
    const {i,j,t}=mix(speed)
    actions[i][mode](u)
    if(t){
      joints.forEach((k,n)=>scratch[n].copy(body.bones[k].quaternion))
      actions[j][mode](u)
      joints.forEach((k,n)=>body.bones[k].quaternion.slerp(scratch[n],1-t))
    }
    const b=body.bones
    b.Hips.position.y=.948-weight*(.064+.016*Math.cos(4*Math.PI*u))
    b.Hips.rotation.y=.075*weight*Math.cos(2*Math.PI*u)
    b.Chest.rotation.x=.01*Math.sin(body.breath??0)
    for(const key of joints)if(weight<1)b[key].quaternion.slerp(identity,1-weight)
    b.Spine.rotation.x+=.01*Math.sin(body.breath??0)
    b.ArmL.rotation.z=-.105;b.ArmR.rotation.z=.105
  }
  return {profile,pose}
}
const identity=new Quaternion()
