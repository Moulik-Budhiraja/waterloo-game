import {Quaternion,Vector3} from 'three'
import {smooth} from '../../geo.ts'
import {masks,playLayer,stopLayer,type Layer} from '../character-animation/layers.ts'
import type {Body} from '../character-animation/rig.ts'

const axis=new Vector3(1,0,0)
const pitch=(degrees:number)=>new Quaternion().setFromAxisAngle(axis,degrees*Math.PI/180)

export function airborne(body:Body,token:string,start:number,phase:number,sprint:boolean,remaining:()=>number,headroom:()=>number){
  const left=phase===0||Math.sin(phase)<0
  const joints={...masks.legs,Spine:1}
  const takeoff=Object.fromEntries(Object.keys(joints).map(name=>[name,body.bones[name].quaternion.clone()]))
  const result=playLayer(body,{kind:'personal',token,start,rate:1,mask:joints,
    clip:{duration:3600, sample(age){
      const fold=smooth(0,.30,age),receive=1-smooth(0,.20,remaining())
      const pose:Record<string,Quaternion>={}
      function key(name:string,bent:number,landing:number){
        pose[name]=takeoff[name].clone().slerp(pitch(bent),fold).slerp(pitch(landing),receive)
      }
      key('Spine',-10,-6)
      // The animated crown can stand above the collision capsule. Fold
      // early under a soffit, without moving the root, aim or soles.
      const tuck=1-smooth(1.74,2.05,headroom())
      if(tuck)pose.Spine.slerp(pitch(-46),tuck)
      for(const side of ['L','R']){
        const lead=left===(side==='L')
        const knee=lead?(sprint?95:65):30,hip=lead?(sprint?76:52):-9
        key('Thigh'+side,hip,12.5)
        key('Shin'+side,-knee,-25)
        key('Foot'+side,knee-hip-22,12.5)
      }
      return pose
    }}})
  return result.accepted?result.layer:undefined
}

export function unload(layer?:Layer){
  if(layer)stopLayer(layer,'release')
}
