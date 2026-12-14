import {smooth} from './geo.ts'
import {STEEL,type Batch,type V} from './mesh.ts'
import type {Person} from './people.ts'

export const release=.531
export const bladeX=.698,bladeZ=-.544
const elevation=1.274
const shaftX=.557,shaftY=-1.206
export const stickTime=1.161

// The stick turns about the upper grip. Both wrists follow points on
// the shaft, including the backswing, the hit and the follow-through.
export function swing(t:number){
  const k=smooth(.014,.185,t)*(1-smooth(.878,stickTime,t))
  const backswing=smooth(.13,.439,t)
  const strike=smooth(.45,.612,t)
  const finish=smooth(.668,.986,t)
  const pitch=-.952*backswing+1.904*strike-.764*finish
  const x=-.032+.141*(backswing-2*strike+finish)+.071*smooth(release,.613,t)
  const z=bladeZ+.139*backswing*(1-smooth(.384,.524,t))+.247*smooth(release,.598,t)*(1-.513*finish)
  const grip=(fraction:number):V=>[x+fraction*shaftX,elevation+fraction*shaftY*Math.cos(pitch),z+fraction*shaftY*Math.sin(pitch)]
  return {k,x,y:elevation,z,pitch,grip}
}

export function hockeyStick(m:Batch){
  const p=(d:number):V=>[shaftX*d,shaftY*d,0]
  const shaft=(lo:number,hi:number,color:number)=>m.tube(p(lo),p(hi),.021,.022,color,4,STEEL)
  shaft(-.121,.112,0xe5ded1)
  shaft(.112,.416,0x1d2934)
  shaft(.416,.532,0xcb3027)
  shaft(.532,.573,0xfdf2d9)
  shaft(.573,.974,0x172c37)
  m.tube(p(-.127),p(-.105),.031,.031,0xfcf3df,7)
  m.box(.695,-1.195,0,.318,.069,.024,0x1a2022)
  for(let i=0;i<7;i++)m.box(.599+.032*i,-1.195,0,.006,.07,.026,0x393c3c)
  m.box(.845,-1.18,-.008,.067,.046,.022,0x1a2022)
}

type Reach=(actor:Person,right:boolean,x:number,y:number,z:number,k:number)=>unknown
type Wrist=(actor:Person,right:boolean,pitch:number,yaw:number,k:number)=>void
export function hockeyPose(actor:Person,t:number,reach:Reach,wrist:Wrist){
  const s=swing(t),k=s.k,b=actor.bones
  const turn=(-.235+.589*smooth(.441,.636,t))*k
  b.Hips.position.y-=.077*k
  b.ThighL.rotation.x+=.462*k
  b.ThighR.rotation.x+=.281*k
  b.ShinL.rotation.x-=.685*k
  b.ShinR.rotation.x-=.664*k
  b.FootR.rotation.x+=.327*k
  b.FootL.rotation.x+=.218*k
  b.Spine.rotation.x-=.414*k
  b.Chest.rotation.y+=turn
  b.Head.rotation.x+=.139*k
  b.Head.rotation.y-=turn*.723
  for(const right of [false,true]){
    const [x,y,z]=s.grip(right?.284:0)
    reach(actor,right,x,y,z,k)
    wrist(actor,right,1.41+s.pitch,right?.433:-.6,k)
  }
  return s
}
