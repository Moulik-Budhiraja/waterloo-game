import * as T from 'three'
import type {CampusProps} from './site.ts'
import {Batch,STEEL,type V} from './mesh.ts'
import {segments,local,type Pt,type Ring} from './geo.ts'

// Keep the wire mesh separate from the opaque posts. A repeating diamond
// lattice with mipmaps stays legible without modelling every strand in a
// kilometre of rail fence and four high ballpark backstops.
function chainLink(woven=false){
  const size=64,rgba=new Uint8Array(size*size*4)
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const d=Math.min(Math.abs(i-j),Math.abs(i+j-size))
    const shade=i<j?192:255
    const alpha=woven?d<10?244:d<12?158:24:d<2?255:d===2?145:0
    rgba.set([shade,shade,shade,alpha],4*(i+j*size))
  }
  const map=new T.DataTexture(rgba,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})
  mat.forceSinglePass=true
  return mat
}
let meshMaterial:T.Material|undefined,wovenMaterial:T.Material|undefined
export class Netting {
  batch=new Batch()
  panel(a:V,b:V,h:number,col:number,pitch=.084){
    const d=Math.hypot(a[0]-b[0],a[2]-b[2])
    this.batch.quad(a,b,[b[0],b[1]+h,b[2]],[a[0],a[1]+h,a[2]],col,0,[0,0,d/pitch,h/pitch])
  }
  run(site:CampusProps,path:Ring,h:number,colour=0x333a38,pitch=2.96){
    const ground=(p:Pt)=>site.plan.terrain.at(...p)
    const point=(p:Pt,y:number):V=>[p[0],ground(p)+y,p[1]]
    const post=(p:Pt)=>site.add(...p,m=>{
      const y=ground(p)
      m.post(p[0],y-.16,p[1],h+.218,h>2?.05:.034,colour,7)
      m.post(p[0],y+h+.015,p[1],.054,h>2?.061:.042,colour,7,.024,STEEL)
    })
    for(const [a,b,length,yaw] of segments(path)){
      const n=Math.ceil(length/pitch)
      const mid=local(...a,yaw,length*.5,0)
      site.physics.outdoor.line(a,b,.044,Math.min(ground(a),ground(b))-.21,Math.max(ground(a),ground(b))+h,h>2.17)
      site.add(...mid,m=>{
        m.tube(point(a,h),point(b,h),.028,.028,colour,6,STEEL,false)
        m.tube(point(a,.069),point(b,.069),.009,.009,colour,4,0,false)
      })
      this.panel(point(a,.067),point(b,.067),h-.067,colour)
      for(let i=0;i<n;i++)post(local(...a,yaw,i*length/n,0))
    }
    if(path.length>1)post(path[path.length-1])
  }
  mount(group:T.Group,woven=false){
    if(!this.batch.indices.length)return
    const mat=woven?(wovenMaterial??=chainLink(true)):(meshMaterial??=chainLink())
    const mesh=this.batch.mesh(mat,false)
    mesh.receiveShadow=false
    group.add(mesh)
  }
  finish(site:CampusProps){this.mount(site.group)}
}
