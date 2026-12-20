import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,GLASS,LIGHT,PANEL,STEEL,TILE} from './mesh.ts'
import {local,smooth} from './geo.ts'
import {half,pi,silver} from './furniture.ts'
import {gridLights,white,black} from './shoproom.ts'
import {courtRoom} from './city-university-shell.ts'
import type {Tenant} from './shops-plan.ts'
import type {Room} from './room.ts'

const pink=0xf491b4,pale=0xffe1ec,punch=0xd73e78,mint=0x8ed9bd,navy=0x322942
type Cabinet={x:number,z:number,a:number}

// Each win carries one gold plush to the chute. On a miss the empty
// claw still travels down and back. The player can time each new drop.
export const clawRail=(t:number)=>.276*Math.sin(t*2.197)
export const clawTarget=(index:number)=>[.198,-.102,.148,.074,-.129][index%5]

function plush(m:Batch,x:number,y:number,z:number,col:number){
  m.post(x,y,z,.126,.091,col,8,.113)
  m.post(x,y+.12,z,.071,.114,col,8,.056)
  for(const s of [-1,1]){
    m.post(x+s*.077,y+.144,z,.081,.046,col,5,.031)
    m.box(x+s*.039,y+.119,z+.105,.021,.028,.016,navy)
  }
  m.box(x,y+.085,z+.111,.041,.014,.013,0xc56a6d)
}

// All cabinets share these moving parts. Updating a single grab changes
// small instance matrices without rebuilding the rest of the arcade.
function mechanisms(r:Room,cabinets:Cabinet[]){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  r.cleanup.push(()=>material.dispose())
  function group(name:string,draw:(m:Batch)=>void){
    const m=new Batch()
    draw(m)
    const mesh=new T.InstancedMesh(m.geometry(),material,cabinets.length)
    mesh.name=name
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    r.group.add(mesh)
    return mesh
  }
  const rail=group('Crane rail',m=>{
    m.box(0,0,0,.149,.079,.192,silver,STEEL)
    m.box(0,-.035,.063,.083,.061,.091,punch)
  })
  const line=group('Crane cable',m=>m.box(0,.5,0,.012,1,.012,navy))
  const fingers=[-1,1].map(s=>group('Claw finger',m=>{
    m.tube([s*.017,0,0],[s*.127,-.094,0],.013,.013,silver,6,STEEL)
    m.tube([s*.127,-.094,0],[s*.103,-.218,0],.013,.013,silver,6,STEEL)
    m.tube([s*.103,-.218,0],[s*.066,-.251,0],.014,.012,punch,6)
  }))
  const prize=group('Gold plush',m=>plush(m,0,0,0,0xffb633))
  const pointer=group('Moving pointer',m=>{
    m.box(0,0,0,.061,.164,.046,white)
    m.box(0,.082,0,.114,.041,.041,white)
  })
  const mark=group('Prize marker',m=>m.box(0,0,0,.221,.092,.022,0xffbd23))
  const lamp=group('Aligned',m=>m.box(0,0,0,.221,.091,.022,0x6affbf))
  const matrix=new T.Matrix4(),rotation=new T.Matrix4()
  function place(mesh:T.InstancedMesh,j:number,u:number,y:number,v:number,scale=1,angle=0){
    const {x,z,a}=cabinets[j],[p,q]=local(x,z,a,u,v)
    matrix.makeRotationY(a)
    if(angle)matrix.multiply(rotation.makeRotationZ(angle))
    if(scale!==1)matrix.multiply(rotation.makeScale(1,scale,1))
    matrix.setPosition(p,y,q)
    mesh.setMatrixAt(j,matrix)
    mesh.instanceMatrix.needsUpdate=true
  }
  return (j:number,u:number,y:number,grip:number,x:number,h:number,position?:number)=>{
    const v=.176
    place(rail,j,u,1.984,v)
    place(line,j,u,y,v,1.961-y)
    place(fingers[0],j,u,y,v,1,.492*grip-.186)
    place(fingers[1],j,u,y,v,1,.186-.492*grip)
    place(prize,j,x,h,v+.352*(1-smooth(.249,.552,h)))
    const aim=position!==undefined
    const lined=aim&&Math.abs(position-u)<.113
    place(mark,j,position??0,2.367,aim?.411:.181)
    place(lamp,j,position??0,2.367,lined?.441:.151)
    place(pointer,j,u,2.367,aim?.488:.194)
  }
}

function control(r:Room,cabinets:Cabinet[]){
  const draw=mechanisms(r,cabinets)
  for(const [i,{x,z,a}] of cabinets.entries()){
    const [u,v]=r.world(...local(x,z,a,0,.587))
    let state:'rest'|'aim'|'grab'='rest',elapsed=0,caught=false,lock=0,target=clawTarget(i)
    const top=1.826,bed=.953,drop=1.168,chute=-.31
    draw(i,0,top,0,target,bed)
    const prompt=r.activity.interact(u,r.y,v,words('city-arcade.action.start-the-claw'),note=>{
      if(state==='rest'){
        state='aim'
        elapsed=0
        relabel(prompt,words('city-arcade.action.drop-the-claw'))
        note(523,.03,.123,0)
        note(659,.032,.181,.123)
      }else if(state==='aim'){
        state='grab'
        lock=clawRail(elapsed)
        elapsed=0
        caught=Math.abs(lock-target)<.113
        relabel(prompt,words('city-arcade.action.grabbing'))
        note(294,.026,.221,.057)
        note(196,.034,.172,.645)
        if(caught){
          for(const [j,f] of [523,659,784,1046].entries())note(f,.046,.198,1.676+j*.091)
        }else{
          note(311,.026,.19,1.335)
          note(208,.032,.29,1.503)
        }
      }
    },1.706)
    prompt.repeat=true
    r.activity.animate((dt,p)=>{
      if(state==='rest')return
      elapsed+=dt
      if(state==='aim'){
        if(elapsed<18&&Math.hypot(p.x-u,p.z-v)<3.196){
          const x=clawRail(elapsed)
          relabel(prompt,Math.abs(x-target)<.113?words('city-arcade.action.drop-now'):words('city-arcade.action.drop-the-claw'))
          draw(i,x,top,0,target,bed,target)
          return
        }
      }else if(elapsed<2.915){
        const lower=smooth(0,.56,elapsed)-smooth(.77,1.249,elapsed)
        const grip=smooth(.506,.757,elapsed)-smooth(1.713,1.891,elapsed)
        const slide=smooth(1.249,1.691,elapsed)-smooth(2.123,2.578,elapsed)
        const x=lock+(chute-lock)*slide-lock*smooth(2.123,2.578,elapsed)
        let px=target,y=bed
        if(caught&&elapsed>.602){
          px=target+(lock-target)*smooth(.602,.783,elapsed)
          px+=(chute-lock)*smooth(1.249,1.691,elapsed)
          y+=(top-drop)*smooth(.77,1.249,elapsed)
          // Free fall from the release point into the collection hatch.
          y=Math.max(.239,y-4.905*Math.max(0,elapsed-1.794)**2)
        }
        if(elapsed>1.818)relabel(prompt,caught?words('city-arcade.action.prize-won'):words('city-arcade.action.missed-it'))
        draw(i,x,top-(top-drop)*lower,grip,px,y)
        return
      }
      if(state==='grab'&&caught)target=target>.12?-.124:target+.117
      state='rest'
      relabel(prompt,words('city-arcade.action.start-the-claw'))
      draw(i,0,top,0,target,bed)
    })
  }
}

function casework(r:Room,q:Cabinet,index:number){
  const {m}=r,{x,z,a}=q,w=.902
  m.frame(x,0,z,a,()=>{
    m.box(0,.46,0,w,.922,.886,pink,PANEL)
    m.box(0,.935,0,w,.039,.891,pale)
    m.box(0,1.539,-.401,w,1.182,.063,0xf39abf,GLASS)
    m.box(0,2.131,0,w,.177,.891,pink)
    m.box(0,2.11,.451,w-.047,.069,.031,0xffb0d3,LIGHT)
    m.box(0,2.347,.246,w-.128,.278,.23,punch,PANEL)
    m.box(0,2.363,.374,w-.177,.202,.044,navy)
    m.box(0,2.366,.401,w-.241,.029,.012,pink)
    m.box(0,.872,.494,w,.093,.319,pale)
    m.box(0,.862,.634,w-.014,.047,.058,0xff68ae,LIGHT)
    m.box(-.287,.36,.439,.301,.364,.03,0x86254f)
    m.box(-.287,.361,.456,.233,.294,.015,black)
    m.box(.209,.581,.449,.191,.237,.039,pale)
    m.box(.211,.609,.474,.108,.042,.015,black)
    m.box(0,.936,.543,.156,.012,.113,0x77d5d5,LIGHT)
    m.post(-.197,.918,.539,.099,.014,silver,6)
    m.post(-.197,1.012,.539,.063,.04,punch,7)
    m.post(.224,.918,.553,.044,.046,white,8)
    for(const side of [-1,1]){
      m.box(side*.427,1.511,.416,.036,1.175,.041,white)
      m.box(side*.424,1.511,.446,.022,1.175,.031,0xffbfd2,LIGHT)
    }
    m.box(0,1.989,.192,.829,.021,.021,silver,STEEL)
    for(let j=0;j<3;j++)plush(m,.251*(j-1),.953,-.126,[mint,white,punch,0x9c8bc4][(index+j)%4])
    if(index%4===0)r.label('UniClaw',0,.688,.449,.627,.227,0,pink,white,'shop')
  })
  const [u,v]=local(x,z,a,0,.415)
  r.glass.face(u,1.506,v,.806,1.08,0xa17992,0,a)
  r.block(...local(x,z,a,0,.077),w,1.058,a,2.172)
}

export function clawRoom(r:Room,t:Tenant){
  courtRoom(r,t,3.224,0xe994af,0x777486,TILE,0x242033)
  gridLights(r,0,-.239,12.56,14.931,4,6,0xffdeed,1)
  const cabinets:Cabinet[]=[]
  const add=(x:number,z:number,a:number)=>cabinets.push({x,z,a})
  for(const side of [-1,1]){
    for(let i=0;i<13;i++)add(side*5.941,-6.178+i*.949,-side*half)
    for(let i=0;i<9;i++)add(side*.476,-4.827+i*.941,side*half)
  }
  for(let i=0;i<8;i++)add((i-3.5)*.971,-7.579,0)
  cabinets.forEach((q,i)=>casework(r,q,i))
  mechanismsSign(r)
  control(r,cabinets)
}
function mechanismsSign(r:Room){
  const {m}=r
  m.box(0,2.633,-6.698,4.278,.777,.16,navy)
  r.label('UniClaw',0,2.639,-6.599,4.163,.704,0,navy,pale,'shop')
  for(const x of [-1.723,1.723])m.post(x,3.018,-6.698,.201,.014,black,6)
  for(const x of [-4.961,.031,4.971]){
    m.box(x,2.861,5.79,2.061,.393,.086,navy)
    for(const a of [0,pi])m.frame(x,2.862,5.79,a,()=>{
      r.label('Catch the gold plush',0,0,.059,1.994,.269,0,navy,pale)
    })
    for(const s of [-1,1])m.post(x+.792*s,3.061,5.79,.163,.013,navy,6)
  }
}
