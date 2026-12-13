import * as T from 'three'
import {local,smooth} from './geo.ts'
import {STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'
import {pi} from './west-shell.ts'

const ebony=0x242022,brass=0xc19e5e
const keys=new T.BoxGeometry(1,1,1)
const ivory=new T.MeshStandardMaterial({roughness:.37})

// The leftmost keys are A, A sharp, B, C. The hammer action is expressed
// by a rotation about the rear end of each individual key.
export function upright(r:Room,x:number,z:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.663,0,1.466,1.226,.371,ebony,WOOD)
    m.box(0,1.292,0,1.521,.044,.409,0x33292a,WOOD)
    m.box(0,.737,.215,1.474,.116,.117,ebony)
    m.box(0,.897,.214,1.386,.147,.056,0x322b28,WOOD)
    m.box(0,1.011,.197,.284,.032,.027,brass,STEEL)
    m.box(0,.672,.347,1.476,.071,.241,ebony,WOOD)
    m.box(0,.703,.442,1.362,.011,.012,brass,STEEL)
    for(const k of [-1,1]){
      m.box(k*.677,.727,.329,.119,.124,.263,ebony)
      m.box(k*.659,.341,.37,.069,.638,.062,ebony)
      m.box(k*.666,.076,.136,.098,.1,.559,ebony,WOOD)
      m.box(k*.666,.035,.331,.079,.067,.058,brass,STEEL)
      m.box(k*.666,.035,-.081,.079,.067,.058,brass,STEEL)
      for(const j of [-1,1])m.box(k*.279,.217,.883+j*.137,.043,.424,.046,ebony)
    }
    for(let j=-1;j<=1;j++)m.box(j*.061,.087,.286,.035,.03,.19,brass,STEEL)
    m.box(0,.438,.883,.639,.096,.356,ebony)
    m.box(0,.479,.883,.629,.021,.348,0x3d3331)
    m.box(.129,1.069,.242,.212,.326,.01,0xfff7dd)
    m.box(-.087,1.069,.242,.214,.326,.01,0xfff7dd)
    for(let j=0;j<4;j++)for(const k of [-1,1])m.box(.021+.109*k,1.172-j*.068,.251,.186,.026,.003,0xbcb5a1)
  })
  r.block(...local(x,z,a,0,.137),1.484,.657,a,1.326)
  r.block(...local(x,z,a,0,.883),.625,.338,a,.487,false)
  const board=new T.InstancedMesh(keys,ivory,88),descriptors:{u:number,black:boolean,time:number}[]=[]
  board.name='Piano keys'
  board.userData.shared=true
  board.position.set(x,0,z);board.rotation.y=a
  const mat=new T.Matrix4(),s=new T.Vector3()
  const position=(i:number,time:number)=>{
    const {u,black,time:start}=descriptors[i]
    const t=time-start,h=black?.136:.178
    const down=-.071*smooth(0,.052,t)*(1-smooth(.077,.214,t))
    mat.makeRotationX(-down).scale(s.set(black?.014:.022,black?.028:.041,h))
    mat.setPosition(u,(black?.767:.733)+Math.sin(down)*h*.5,.263+h*.5)
    board.setMatrixAt(i,mat)
  }
  for(let i=0;i<52;i++){
    const u=(i-25.5)*.023418
    descriptors.push({u,black:false,time:-2})
    if(i<51&&![1,4].includes(i%7))descriptors.push({u:u+.011709,black:true,time:-2})
  }
  descriptors.forEach(({black},i)=>{
    board.setColorAt(i,new T.Color(black?0x131417:0xfff7e9));position(i,0)
  })
  r.group.add(board)
  const [u,v]=r.world(...local(x,z,a,0,.883))
  let t=-1,take=0
  const sequence:{key:number,time:number}[]=[]
  r.activity.interact(u,r.y,v,'Play piano',note=>{
    sequence.length=0;t=0
    const phrase=take++%2?[74,72,69,67,71,69,64,67,69]:[67,71,74,78,76,74,69,67,66]
    const play=(n:number,time:number,volume:number,length:number)=>{
      note(440*2**((n-69)/12),volume,length,time)
      sequence.push({key:n-21,time})
    }
    for(const [i,n] of phrase.entries()){
      const time=.204+i*.232
      if(!(i%4))play([43,50,47][i/4],time,.073,1.33)
      play(n,time,i%4?.087:.109,.886)
    }
  },1.74,'piano',r.yaw+a+pi)
  r.activity.animate(dt=>{
    if(t<0)return
    t+=dt
    for(const key of sequence)if(t>=key.time)descriptors[key.key].time=key.time
    for(const key of sequence)position(key.key,t)
    board.instanceMatrix.needsUpdate=true
    if(t>2.661)t=-1
  })
}
