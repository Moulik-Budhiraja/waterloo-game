import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {lerp,local,smooth,type Pt,type Ring} from './geo.ts'
import {Batch,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'

const border=0x272019,orange=0xf68824
// Wing edges and the small pale spots are modelled on both faces. All
// the butterflies in one bed share a draw for each moving wing.
function wing(side:number){
  const m=new Batch()
  const fan=(rim:Ring,c:number)=>{
    const p=(i:number,y=0):V=>[side*rim[i][0],y,rim[i][1]]
    for(let i=1;i<rim.length-1;i++){
      m.tri(p(0),p(i),p(i+1),border)
      const inset=(j:number,y:number):V=>[side*(.006+rim[j][0]*.696),y,rim[j][1]*.783]
      for(const s of [-1,1])m.tri(inset(0,s*.00023),inset(i,s*.00023),inset(i+1,s*.00023),c)
    }
    for(const [x,z] of rim.slice(2,-1))for(const s of [-1,1]){
      const u=x*.905*side,v=z*.889,y=s*.00046
      m.quad([u-.0016,y,v],[u,y,v-.0024],[u+.0016,y,v],[u,y,v+.0024],0xfff3c9)
    }
  }
  fan([[0,0],[.012,-.021],[.048,-.042],[.059,-.04],[.062,-.023],[.054,-.008],[.041,.006]],orange)
  fan([[0,.003],[.044,.004],[.046,.018],[.035,.028],[.02,.032],[.009,.023]],0xe86c1a)
  return m
}
function abdomen(){
  const m=new Batch()
  m.tube([0,0,-.021],[0,0,.023],.0034,.0015,border,5)
  for(const s of [-1,1])m.tube([0,0,-.02],[s*.011,.006,-.031],.0006,.0004,border,3)
  return m
}

export function butterflies(site:CampusProps,[x,z]:Pt,yaw:number){
  const n=9,y=site.plan.terrain.at(x,z),air=site.gfx.air
  const group=new T.Group()
  group.name='Butterflies'
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x241203})
  const add=(m:Batch)=>{
    const obj=new T.InstancedMesh(m.geometry(),mat,n)
    obj.frustumCulled=false
    group.add(obj)
    return obj
  }
  const bodies=add(abdomen()),left=add(wing(-1)),right=add(wing(1))
  group.visible=false
  site.group.add(group)
  let t=0,called=Infinity
  site.interact(x,y,z,words('park-butterflies.action.wave-at-the-butterflies'),()=>{called=0},2.128,'wave',yaw)
  const root=new T.Matrix4(),flap=new T.Matrix4(),rot=new T.Euler(0,0,0,'YXZ')
  site.animate((dt,p)=>{
    called+=dt
    group.visible=Math.hypot(p.x-x,p.z-z)<38&&(called<5||!air||
      air.twilight.value<.412&&air.snowpack.value<.167&&air.wetness.value<.642&&air.localDate.month>=4&&air.localDate.month<=10)
    if(!group.visible)return
    t+=dt
    const focus=smooth(0,.852,called)*(1-smooth(1.864,4.761,called))*(1-smooth(2.42,5.49,Math.hypot(x-p.x,z-p.z)))
    for(let i=0;i<n;i++){
      const a=i*2.391+t*(.72+.172*(i%5)),k=Math.sin(i*6.01+t*5.64)
      const v=.922+(i%4)*.612+Math.sin(a*1.77)*.591
      const [u,w]=local(x,z,yaw,v*Math.cos(a),1.362+v*Math.sin(a))
      const distance=i===0?.179:.633+.117*i
      const [dx,dz]=local(p.x,p.z,p.heading,.531+Math.cos(a*1.19)*distance,(i===0?-.185:-.543)+Math.sin(a*1.31)*distance)
      const h=.938+.404*Math.sin(.5*a)+.147*k+.145*(i%3)
      const reach=i===0?1.681+.088*k:1.369+.438*Math.sin(a*1.23)+.08*k
      root.makeRotationFromEuler(rot.set(.189*k,yaw+a+.19*k,-.442*Math.cos(a),'YXZ'))
      root.setPosition(lerp(u,dx,focus),lerp(y+h,p.y+reach,focus),lerp(w,dz,focus))
      bodies.setMatrixAt(i,root)
      const alpha=.373+.854*Math.sin(t*(42+i*.781)+i*2.732)
      left.setMatrixAt(i,flap.makeRotationZ(-alpha).premultiply(root))
      right.setMatrixAt(i,flap.makeRotationZ(alpha).premultiply(root))
    }
    for(const m of [bodies,left,right])m.instanceMatrix.needsUpdate=true
  })
}
