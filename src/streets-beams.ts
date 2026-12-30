import * as T from 'three'
import type {Ground} from './height.ts'
import type {Socket,Sockets} from './things/night-light-rendering/vehicles.ts'
import {clamp} from './geo.ts'

// One ground-following mesh for the low beams and rear reflections of
// moving vehicles. Each row is sampled in world space so the projection
// stays on the road across a crown, a grade change or a curved approach.
const across=6,rows=12,columns=across+1,vertices=columns*(rows+1)
const vertexShader=`
attribute vec4 cone;
varying vec4 q;
void main(){
  q=cone;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader=`
varying vec4 q;
void main(){
  float lateral=abs(q.x),s=q.y,phase=q.z,power=abs(q.w);
  float tail=1.-step(0.,q.w);
  float spread=.337+s*.156;
  float radial=abs(lateral-.624)/spread;
  float beam=exp(-radial*radial);
  float falloff=smoothstep(.02,1.26,s)*(1.-smoothstep(.49,1.,phase));
  float energy=(.29+.71*beam)*falloff/(1.+s*s*.017);
  energy*=1.-smoothstep(.65+spread*.48,.88+spread*1.25,lateral);
  vec3 color=mix(vec3(.96,.973,1.),vec3(1.,.075,.032),tail);
  gl_FragColor=vec4(color,energy*power);
}`

export class Beams {
  shared?:Sockets
  mesh:T.Mesh
  private ground:Ground
  private pos:T.BufferAttribute
  private cone:T.BufferAttribute
  private count=0
  private night=0
  private rain=0
  constructor(ground:Ground,capacity:number){
    this.ground=ground
    const geometry=new T.BufferGeometry(),n=capacity*vertices
    this.pos=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
    this.cone=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
    geometry.setAttribute('position',this.pos)
    geometry.setAttribute('cone',this.cone)
    const indices=[]
    for(let k=0;k<n;k+=vertices)for(let r=0;r<rows;r++)for(let i=0;i<across;i++){
      const v=k+r*columns+i
      indices.push(v,v+1,v+columns,v+columns,v+1,v+columns+1)
    }
    geometry.setIndex(indices)
    geometry.setDrawRange(0,0)
    const material=new T.ShaderMaterial({
      vertexShader,fragmentShader,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
    })
    this.mesh=new T.Mesh(geometry,material)
    this.mesh.frustumCulled=false
    this.mesh.visible=false
    this.mesh.renderOrder=2
  }
  begin(night:number,rain:number){
    if(this.shared)this.shared.rows.length=0
    this.count=0
    this.night=night
    this.rain=rain
  }
  vehicle(d:import('./motors.ts').RoadCar,range:number,signal=0,rain=this.rain,override?:readonly Socket[]){
    if(this.shared)return this.shared.road(d,signal,this.night,rain,override)
    if(this.night<.013&&this.rain<.044)return
    const scale=clamp((106-range)/32,0,1)
    const power=scale*(this.night*.177+this.rain*.042)
    // 'forward' is the bumper gap less the driver's preferred stopped gap.
    this.beam(d.x,d.z,d.rx,d.rz,d.half,Math.min(21,d.forward+d.gap),power)
    if(range<72){
      const stop=.014+.134*d.brake
      const rear=(stop*(.64*this.night+.79*this.rain)+.045*this.night*this.rain)*clamp((72-range)/28,0,1)
      this.beam(d.x,d.z,-d.rx,-d.rz,d.half,3.6+2.7*this.rain,-rear)
    }
  }
  train(x:number,z:number,rx:number,rz:number,front:number,y=0,grade=0,id=0){
    if(this.shared)return this.shared.train(x,z,rx,rz,front,y,grade,id,this.night,this.rain)
    this.beam(x,z,rx,rz,front,26,.217*this.night+.052*this.rain)
  }
  private beam(x:number,z:number,rx:number,rz:number,front:number,reach:number,power:number){
    if(this.count>=this.pos.count||Math.abs(power)<.004||reach<.6)return
    for(let i=0;i<=rows;i++){
      const t=i/rows,s=t*reach,w=1.336+s*.206
      const u=x+rx*(front+s),v=z+rz*(front+s)
      for(let j=0;j<=across;j++){
        const edge=(2*j/across-1)*w
        const a=u-rz*edge,b=v+rx*edge
        this.pos.setXYZ(this.count,a,this.ground.at(a,b)+.032,b)
        this.cone.setXYZW(this.count,edge,s,t,power)
        this.count++
      }
    }
  }
  finish(){
    this.mesh.visible=this.count>0
    this.mesh.geometry.setDrawRange(0,this.count/vertices*rows*across*6)
    for(const a of [this.pos,this.cone])if(this.count){
      a.clearUpdateRanges()
      a.addUpdateRange(0,this.count*a.itemSize)
      a.needsUpdate=true
    }
  }
}
