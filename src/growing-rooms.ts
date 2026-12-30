import {surface} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import type {Room} from './room.ts'
import {glassHeight} from './greenhouse.ts'
import {lerp,random} from './geo.ts'
import {PAINT,SOIL,STEEL} from './mesh.ts'
import {half,pi} from './furniture.ts'

const steel=0x818b8a,soil=0x543f2c,rail=0xc6cabe
function pane(r:Room,x:number,z:number,u:number,v:number){
  const m=r.m
  const a=glassHeight(x,z),b=glassHeight(u,v)
  r.glass.quad([x,0,z],[u,0,v],[u,b,v],[x,a,z],0xb2c5c7)
  const n=Math.ceil(Math.hypot(u-x,v-z)/1.203)
  for(let j=0;j<=n;j++){
    const f=j/n
    m.post(lerp(x,u,f),0,lerp(z,v,f),lerp(a,b,f),.025,steel,5,.025,STEEL)
  }
  for(const y of [.09,1.044])m.tube([x,y,z],[u,y,v],.031,.031,steel,5,STEEL)
  m.tube([x,a,z],[u,b,v],.042,.042,rail,5,STEEL)
  r.wall([x,z],[u,v],.044,Math.min(a,b))
}

function bench(r:Room,x:number,z:number,type:number,seed:number){
  const m=r.m,rng=random(seed)
  r.block(x,z,1.02,4.316,0,.953,false)
  m.frame(x,0,z,0,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,0,1])m.box(s*.433,.395,t*2.035,.046,.79,.063,steel,STEEL)
      m.box(s*.481,.819,0,.054,.144,4.337,rail,STEEL)
    }
    m.box(0,.781,0,.981,.081,4.32,steel,STEEL)
    for(let i=0;i<5;i++){
      const u=(i-2)*.815
      m.box(0,.854,u,.853,.061,.712,0x433e38)
      m.box(0,.88,u,.837,.027,.701,soil,SOIL)
      for(const s of [-1,1]){
        r.prop((i+type)%3?'pot':'green',x+s*.205,z+u,pi*rng(),.896,.416+rng()*.332)
        m.box(s*.205,.996,u-.262,.087,.228,.009,0xf8f0d3)
        m.box(s*.205,1.044,u-.271,.066,.017,.008,0x68815b)
      }
    }
  })
}

function mist(r:Room,x:number,z:number,j:number){
  const {m}=r
  const stop=x+2.631,colour=0x1b5555
  m.box(stop,1.131,z-.076,.254,.35,.11,colour,PAINT)
  m.box(stop,1.177,z,.142,.101,.056,0xf4963e)
  m.tube([stop,1.22,z-.064],[stop,2.17,z-.064],.022,.022,steel)
  m.tube([x-1.716,2.174,z-.064],[stop,2.174,z-.064],.026,.026,steel)
  for(const s of [-1,1]){
    m.tube([x+s*1.711,2.17,z-.045],[x+s*1.711,2.17,z+5.18],.025,.025,steel)
    for(let i=0;i<5;i++)m.post(x+s*1.711,2.064,z+.672+i*.962,.103,.044,0xb16b32,6,.022)
  }
  const n=540,rng=random(982+j),drops=new T.BufferGeometry(),points=new Float32Array(n*3)
  const seeds=Array.from({length:n},(_,i)=>[rng(),.312+rng()*.133,rng()*pi*2,x+(i%2?1:-1)*1.711,z+.672+i%5*.962])
  const buffer=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage)
  drops.setAttribute('position',buffer)
  const mat=new T.PointsMaterial({color:0xc1e3ef,size:.021,transparent:true,opacity:.751,depthWrite:false})
  const spray=new T.Points(drops,mat)
  spray.frustumCulled=false;spray.visible=false;spray.name='Bench mist'
  r.group.add(spray)
  r.cleanup.push(()=>{drops.dispose();mat.dispose()})
  let time=-1,lastElapsed:number|undefined
  const available=()=>time<0
  const [X,Z]=r.world(stop,z+.669)
  const control=r.activity.interact(X,r.y,Z,words('growing-rooms.action.mist-the-seedlings'),note=>{
    if(!available())return
    time=0
    note(281,.058,.21,.297)
    note(197,.046,.183,4.532)
  },1.237,'push',r.yaw)
  control.available=available
  surface(r,control,stop,1.177,z+.028,0,.142,.101,{guard:available,effect:note=>{
    if(!available())return false
    time=.297
    note(281,.058,.21,0)
    note(197,.046,.183,4.235)
    return true
  }})
  r.activity.animate((dt,p)=>{
    // Room ticks pause while away; the gameplay clock also includes the current tick.
    const elapsed=p?.elapsed,previous=lastElapsed
    lastElapsed=elapsed
    if(available())return
    time+=elapsed!==undefined&&previous!==undefined?Math.max(dt,elapsed-previous):dt
    if(time>=5.128-1e-9)time=-1
    spray.visible=time>.327
    if(!spray.visible)return
    for(const [i,[delay,speed,a,u,v]] of seeds.entries()){
      const f=(time-.327)*1.718-delay
      const t=f-Math.floor(f)
      points[3*i]=u+Math.cos(a)*t*speed
      points[3*i+1]=f<0||f-t+delay>7.313?-15:2.076-1.148*t*t
      points[3*i+2]=v+Math.sin(a)*t*speed
    }
    buffer.needsUpdate=true
  })
}
export function growingRooms(r:Room){
  const {m}=r
  r.zone('B1 290A · Greenhouse',-134.52,169.184,24.39,4.25)
  const divider=[-147.704,-141.343,-134.421,-127.722,-121.496]
  for(let i=0;i<4;i++){
    const a=divider[i],b=divider[i+1],x=(a+b)*.5
    const key='B1 290'+'EDCB'[i]
    r.zone(key,x,176.331,b-a,8.339)
    const v=i===0?171.107:172.734,z=i===3?171.107:172.734
    pane(r,a,v,x,171.118)
    pane(r,x,171.118,x+.772,171.513)
    pane(r,x+1.728,171.982,b,z)
    if(i!==3){
      pane(r,b,172.734,b,178.214)
      pane(r,b,179.314,b,180.319)
    }
    r.label(key,x-.631,1.654,171.022,.753,.204,pi,0x27615b,0xf5f4eb)
    for(const s of [-1,1])bench(r,x+s*1.711,175.344,i,673+i*99+s)
    mist(r,x,172.619,i)
    m.tube([x,2.832,173.047],[x,2.832,180.392],.025,.025,steel,6,STEEL)
    for(const s of [-1,1])r.plant(x+s*.719,180.435,true,.777+i*.074)
  }
  for(let j=0;j<6;j++){
    const x=-140.535+j*2.464
    if(j===1)continue
    m.box(x,1.044,168.457,1.845,.077,.994,rail,STEEL)
    for(const t of [-1,1])m.box(x+t*.733,.531,168.457,.064,1.039,.905,steel,STEEL)
    r.block(x,168.457,1.845,.994,0,1.202)
    for(let k=0;k<4;k++)r.prop('pot',x+.412*(k-1.5),168.571,k*half,1.088,.53+j*.025)
  }
}
