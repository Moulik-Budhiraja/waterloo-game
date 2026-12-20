import {Matrix4,Vector3} from 'three'
import {smooth} from '../../geo.ts'
import type {RoadCar} from '../../motors.ts'
import type {Vec} from '../perception/senses.ts'
import {world,type Fixture,type RGB} from './photometry.ts'

const tilt=5*Math.PI/180
const evidence={position:'owner pose, inferred lens offset',candela:'inferred',rangeM:'Beams',colour:'lens',gate:'running and brake controls'}
export type Socket={id:string,position:Vec,axis:Vec,enabled:boolean,candela:number,rangeM:number,inner:number,outer:number}
export function head(id:string,position:Vec,axis:Vec,rail:boolean,dimmer:number):Fixture{
  return {world,level:0,id,key:id,face:'head',socket:id,position,axis,kind:'spot',inner:8,outer:18,
    candela:800,rangeM:rail?26:21,kelvin:6500,gate:'owner',dimmer,inferred:true,evidence}
}
export function lens(id:string,position:Vec,face:string,linearRGB:RGB,dimmer:number):Fixture{
  return {id,key:id,face,socket:id,world,level:0,position,kind:'point',rangeM:4,candela:12,
    linearRGB,dimmer,gate:'owner',inferred:true,evidence}
}
const remote=new Matrix4()
export class Sockets {
  private ground?:import('../../height.ts').Ground
  constructor(ground?:import('../../height.ts').Ground){this.ground=ground}
  rows:Fixture[]=[]
  road(d:RoadCar,signal:number,night:number,rain:number,override?:readonly Socket[]){
    const name='road/'+(('id' in d&&typeof d.id==='number')?d.id:'player')
    const low=Math.max(smooth(.03,.67,night),smooth(.13,.73,rain))
    const m=d.matrix.elements
    // The distant simulation has a route tangent, but no suspension matrix.
    let pose=d.matrix
    if(Math.abs(m[12]-d.x)+Math.abs(m[14]-d.z)>=.001){
      let y=d.y
      try{if(this.ground)y=this.ground.surfaces?.height(d.x,d.z)??this.ground.at(d.x,d.z)}
      catch(error){
        if(!(error instanceof Error&&/^Missing (height|cover) query /.test(error.message)))throw error
      }
      pose=remote.makeRotationY(Math.atan2(-d.rx,-d.rz)).setPosition(d.x,y,d.z)
    }
    const axis=new Vector3(0,-Math.sin(tilt),-Math.cos(tilt)).transformDirection(pose)
    if(override){
      for(const q of override)this.rows.push({...head(q.id,q.position,q.axis,false,1),...q,inferred:false})
      return
    }
    for(const k of [-1,1]){
      const id=name+'/'+k
      const y=[.73,.88,.76,.71][d.body]
      const at=(end:number)=>new Vector3(k*.624,y,end*(d.half+.02)).applyMatrix4(pose)
      const front=at(-1),back=at(1)
      this.rows.push(head(id+'/head',front,axis,false,(.45+2.43*low)/(.45+2.43)),
        lens(id+'/tail',back,'tail',[1,.02,.005],Math.min(1,(.727*low+2.41*d.brake)/3.137)))
      if(k===signal)for(const [i,p] of [front,back].entries())
        this.rows.push(lens(id+'/blink/'+i,p,'indicator',[1,.243,.0053],1))
    }
  }
  train(x:number,z:number,rx:number,rz:number,front:number,y:number,grade:number,id:number,night:number,rain:number){
    const a=Math.atan(grade)-tilt
    const axis={x:rx*Math.cos(a),y:Math.sin(a),z:rz*Math.cos(a)}
    const on=smooth(.12,.65,night),day=.42+.21*rain
    for(const k of [-1,1]){
      const p={x:x+rx*front-rz*k*.34,y:y+.966+front*grade,z:z+rz*front+rx*k*.34}
      this.rows.push(head('rail/'+id+'/'+k,p,axis,true,on+(1-on)*day/2.53))
    }
  }
}
