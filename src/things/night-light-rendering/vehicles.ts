import {Matrix4,Vector3} from 'three'
import {smooth} from '../../geo.ts'
import type {RoadCar} from '../../motors.ts'
import type {Vec} from '../perception/senses.ts'
import {finite,name,requireLight,source,unit,world,type Fixture,type RGB,type Source} from './photometry.ts'

const tilt=5*Math.PI/180
export const animatedEvidence=Object.freeze({position:'animated model',colour:'linear material',rangeM:'inferred',candela:'inferred'})
const evidence=Object.freeze({position:'owner pose, inferred lens offset',candela:'inferred',rangeM:'Beams',colour:'lens',gate:'running and brake controls'})
export type Socket={id:string,position:Vec,axis:Vec,enabled:boolean,candela:number,rangeM:number,inner:number,outer:number}
export function head(id:string,position:Vec,axis:Vec,rail:boolean,dimmer:number):Fixture{
  return {world,level:0,id,key:id,face:'head',socket:id,position,axis,kind:'spot',inner:8,outer:18,
    candela:800,rangeM:rail?26:21,kelvin:6500,gate:'owner',dimmer,inferred:true,evidence}
}
export function lens(id:string,position:Vec,face:string,linearRGB:RGB,dimmer:number):Fixture{
  return {id,key:id,face,socket:id,world,level:0,position,kind:'point',rangeM:4,candela:12,
    linearRGB,dimmer,gate:'owner',inferred:true,evidence}
}

// Validate the fixed photometric profiles once. Socket poses and
// dimmers are still read after the vehicle owner has applied damage.
const origin={x:0,y:0,z:0},forward={x:0,y:0,z:-1}
const road=source('motion',head('road',origin,forward,false,1),1)
const rail=source('motion',head('rail',origin,forward,true,1),1)
const tail=source('motion',lens('tail',origin,'tail',[1,.02,.005],1),1)
const blink=source('motion',lens('blink',origin,'indicator',[1,.243,.0053],1),1)
const spray=source('motion',{id:'spray',key:'spray',world,level:0,position:origin,kind:'point',face:'spray',
  gate:'automatic',rangeM:3,candela:10,linearRGB:[1,1,1],inferred:true,evidence:animatedEvidence},1)
function profile(row:Fixture){
  if(!row||typeof row!=='object'||row.inferred!==true||row.world!==world||row.level!==0||
    row.id!==row.key||row.halo!==undefined||row.enabled!==undefined||
    row.circuit!==undefined||row.visibility!==undefined||row.up!==undefined||row.projection!==undefined||
    row.width!==undefined||row.height!==undefined)return
  if(row.evidence===evidence&&row.gate==='owner'&&(row.socket===row.id||row.socket&&name(row.socket))){
    if(row.kind==='spot'&&row.face==='head'&&row.kelvin===road.kelvin&&row.linearRGB===undefined&&
       row.candela===road.candela&&row.inner===road.inner&&row.outer===road.outer)
      return row.rangeM===road.rangeM?road:row.rangeM===rail.rangeM?rail:undefined
    if(row.kind==='point'&&row.kelvin===undefined&&row.candela===tail.candela&&row.rangeM===tail.rangeM&&
      row.axis===undefined&&row.inner===undefined&&row.outer===undefined){
      if(row.face==='tail'&&row.linearRGB===tail.tint)return tail
      if(row.face==='indicator'&&row.linearRGB===blink.tint)return blink
      if(row.face&&name(row.face))return tail
    }
  }else if(row.evidence===animatedEvidence&&row.gate==='automatic'&&row.face==='spray'&&row.socket===undefined&&
    row.kind==='point'&&row.kelvin===undefined&&row.candela===spray.candela&&row.rangeM===spray.rangeM&&
    row.axis===undefined&&row.inner===undefined&&row.outer===undefined)return spray
}
function snapshot(col:RGB|undefined):RGB{
  requireLight(Array.isArray(col)&&col.length===3&&unit(col[0])&&unit(col[1])&&unit(col[2])&&
    Math.max(col[0],col[1],col[2])===1)
  return Object.freeze([col[0],col[1],col[2]])
}
function vector(x:number,y:number,z:number){
  requireLight(finite(x)&&finite(y)&&finite(z))
  return Object.freeze({x,y,z})
}
// Both headlights point in the same direction. Save the numeric inputs
// separately because a caller may move the original vector in place.
let ax:number,ay:number,az:number,direction:Vec|undefined
function beamAxis(p:Vec){
  requireLight(p)
  const {x,y,z}=p
  if(direction&&Object.is(x,ax)&&Object.is(y,ay)&&Object.is(z,az))return direction
  requireLight(finite(x)&&finite(y)&&finite(z))
  const length=Math.hypot(x,y,z)
  requireLight(length>0)
  direction=vector(x/length,y/length,z/length)
  ax=x;ay=y;az=z
  return direction
}
export function movingSource(row:Fixture):Source{
  const base=profile(row)
  if(!base)return source('motion',row,1)
  const {dimmer=1}=row
  requireLight(name(row.id)&&unit(dimmer))
  requireLight(row.position)
  const {x,y,z}=row.position
  const position=vector(x,y,z),effectiveCandela=base.candela*dimmer
  const tint=base.kind==='spot'||row.linearRGB===base.tint?base.tint:snapshot(row.linearRGB)
  requireLight(finite(effectiveCandela)&&finite(effectiveCandela/20)&&finite(tint[0]*effectiveCandela)&&
    finite(tint[1]*effectiveCandela)&&finite(tint[2]*effectiveCandela))
  const samples=Object.freeze([position])
  if(base.kind==='spot')return Object.freeze({...row,owner:'motion',position,dimmer,gate:'owner',halo:true,
    enabled:true,effectiveCandela,axis:beamAxis(row.axis!),samples,tint,evidence})
  return Object.freeze({...row,owner:'motion',position,dimmer,gate:base.gate,halo:true,
    enabled:true,effectiveCandela,samples,tint,linearRGB:tint,evidence:row.evidence})
}

const remote=new Matrix4()
const sizes=[.73,.88,.76,.71],sides=[-1,1]
const dy=-Math.sin(tilt),dz=-Math.cos(tilt)
function mounts(id:number|string){
  return {id,lights:sides.map(k=>{
    const root='road/'+id+'/'+k
    return {k,head:root+'/head',tail:root+'/tail',front:root+'/blink/0',rear:root+'/blink/1'}
  })}
}
export class Sockets {
  private cars=new WeakMap<RoadCar,ReturnType<typeof mounts>>()
  private ground?:import('../../height.ts').Ground
  constructor(ground?:import('../../height.ts').Ground){this.ground=ground}
  rows:Fixture[]=[]
  road(d:RoadCar,signal:number,night:number,rain:number,override?:readonly Socket[]){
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
    if(override){
      for(const q of override)this.rows.push({...head(q.id,q.position,q.axis,false,1),...q,inferred:false})
      return
    }
    const axis=new Vector3(0,dy,dz).transformDirection(pose)
    const y=sizes[d.body],end=d.half+.02
    const up=d.lamps??1,beam=up*(.45+2.43*low)/(.45+2.43),rear=up*Math.min(1,(.727*low+2.41*d.brake)/3.137)
    const id='id' in d&&typeof d.id==='number'?d.id:'player'
    let car=this.cars.get(d)
    if(!car||car.id!==id)this.cars.set(d,car=mounts(id))
    for(const lamp of car.lights){
      const k=lamp.k
      const front=new Vector3(k*.624,y,-end).applyMatrix4(pose),back=new Vector3(k*.624,y,end).applyMatrix4(pose)
      this.rows.push(head(lamp.head,front,axis,false,beam),lens(lamp.tail,back,'tail',tail.tint,rear))
      if(k===signal)this.rows.push(lens(lamp.front,front,'indicator',blink.tint,1),
        lens(lamp.rear,back,'indicator',blink.tint,1))
    }
  }
  train(x:number,z:number,rx:number,rz:number,front:number,y:number,grade:number,id:number,night:number,rain:number){
    const a=Math.atan(grade)-tilt
    const axis={x:rx*Math.cos(a),y:Math.sin(a),z:rz*Math.cos(a)}
    const on=smooth(.12,.65,night),day=.42+.21*rain
    for(const k of sides){
      const p={x:x+rx*front-rz*k*.34,y:y+.966+front*grade,z:z+rz*front+rx*k*.34}
      this.rows.push(head('rail/'+id+'/'+k,p,axis,true,on+(1-on)*day/2.53))
    }
  }
}
