import {label as words} from './things/localized-text-system/city.ts'
import {parts} from './things/reach-and-press/fit.ts'
import type {PlayNote} from './actions.ts'
import * as T from 'three'
import {local,smooth} from './geo.ts'
import {Batch,LIGHT,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {cream,iron,pi,half,trim} from './west-shell.ts'
import {locked,partition} from './west-college.ts'
import {panelLights} from './west-furnish.ts'
import type {Room} from './room.ts'

const silver=0xb7baba,bamboo=0xa98861,green=0x879074,stone=0xc8baab,earth=0x69523d
const trays=[0xc58b4c,0xb05834,0x8c9e43,0xa94031,0xebe6ce,0xd9af6c,0x676a29,0xdfbf71]
function island(r:Room,x:number,z:number,w:number,d:number,n:number,hot=false){
  const {m}=r,a=half
  const front=d*.5
  m.frame(x,0,z,a,()=>{
    m.box(0,.433,0,w,.866,d,bamboo,WOOD)
    m.box(0,.917,0,w+.146,.105,d+.123,silver,STEEL)
    m.box(0,.994,0,w,.058,d-.067,0x585d5d,STEEL)
    const step=(w-.11)/n
    for(let j=0;j<n;j++){
      const u=step*(j-(n-1)/2)
      for(const k of [-1,1]){
        const b=(d-.13)*.25*k
        m.box(u,1.037,b,step-.045,.051,d*.5-.083,silver,STEEL)
        m.box(u,1.072,b,step-.101,.026,d*.5-.152,trays[(j+(k===1?3:0))%trays.length])
        for(let s=0;s<5;s++){
          const col=trays[(j+s+(k===1?3:0))%trays.length]
          m.post(u+.127*(s-2),1.079,b+.079*Math.cos(j+s),.041,.086,col,6,.038)
        }
        if(j%3===0)m.tube([u-.241,1.094,b-.011],[u-.329,1.184,b+.137],.013,.014,iron,6,STEEL)
      }
      m.box(u,.459,front,step-.043,.371,.084,0x3d3936,SLATS)
      m.box(u,.726,front+.051,.326,.071,.126,iron)
      m.face(u,.726,front+.119,.242,.047,cream)
    }
    for(let i=0;i<=3;i++){
      const u=(i/3-.5)*(w-.162)
      m.box(u,1.361,0,.049,.781,.051,trim,STEEL)
      m.box(u,1.739,0,.038,.043,d-.073,trim,STEEL)
    }
    for(const k of [-1,1]){
      m.box(0,1.698,k*(front-.095),w,.054,.053,silver,STEEL)
      if(k===1||!hot)m.box(0,.919,(front+.184)*k,w,.061,.294,cream,STONE)
    }
    m.box(0,1.724,0,w,.056,.226,cream,STEEL)
    m.box(0,1.668,0,w-.154,.048,.128,0xffefcd,LIGHT)
    if(hot)for(let i=-2;i<=2;i++){
      const u=1.329*i
      m.post(u,2.165,.089,r.h-2.165,.014,iron,6)
      m.post(u,2.168,.089,.146,.049,0x962922,8)
      m.post(u,1.956,.089,.219,.187,0xc93c31,12,.077,STEEL)
      m.post(u,1.945,.089,.018,.158,0xffc082,12,.154,LIGHT)
    }
  })
  for(const k of [-1,1]){
    const at=(u:number,y:number,v:number)=>m.world(...localV(x,z,a,u,y,k*v))
    r.glass.quad(at(-w/2,1.699,front),at(w/2,1.699,front),at(w/2,1.429,front+.047),at(-w/2,1.429,front+.047),0xbbd0cf,0)
  }
  r.block(x,z,w+.125,d+.39,a,1.797)
}
function localV(x:number,z:number,a:number,u:number,y:number,v:number):[number,number,number]{
  const p=local(x,z,a,u,v)
  return [p[0],y,p[1]]
}

function drinks(r:Room){
  const {m}=r,x=-21.036,z=8.941
  m.frame(x,0,z,0,()=>{
    m.box(0,.479,0,5.639,.958,1.083,bamboo,WOOD)
    m.box(0,.982,0,5.777,.086,1.164,stone,STONE)
    m.box(0,2.417,-.362,5.494,.616,.27,earth,WOOD)
    r.label('BEVERAGES',0,2.438,-.222,3.688,.38,0,earth,cream)
    for(const side of [-1,1]){
      const u=1.266*side
      m.box(u,1.517,-.166,2.137,1.01,.594,iron)
      m.box(u,1.858,.211,2.177,.478,.567,trim,STEEL)
      m.box(u,1.099,.213,2.141,.159,.609,0x555655,SLATS)
      for(let j=-2;j<=2;j++){
        const t=u+j*.399
        m.box(t,1.855,.503,.347,.346,.051,[0x982d2b,0x467555,0x4a4a44,0xe09a35,0x24679b][j+2])
        m.box(t,1.582,.349,.078,.134,.087,iron)
        m.box(t,1.377,.271,.038,.361,.048,trim,STEEL)
      }
    }
  })
  r.block(x,z,5.834,1.211,0,2.094)
  r.counter(words('west-renison-pantry.counter.fill-a-cup'),x,z+.781,'drink')
}

const ceramic=new T.MeshStandardMaterial({vertexColors:true,roughness:.644})
function microwave(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,1.203,-.174,.773,.459,.128,silver,STEEL)
    for(const k of [-1,1])m.box(0,1.203+k*.191,.043,.763,.068,.454,trim,STEEL)
    for(const k of [-1,1])m.box(-.084+k*.269,1.205,.079,.054,.357,.417,iron)
    m.box(.271,1.202,.041,.19,.425,.451,iron)
    m.box(.262,1.337,.279,.151,.064,.049,0x283320)
    m.box(.244,1.271,.276,.112,.051,.038,0x7d9153)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
      m.box(.259+.043*i,1.133+.043*j,.278,.037,.034,.021,silver)
    m.box(.129,1.202,.314,.025,.296,.035,trim,STEEL)
    for(const k of [-1,1])m.box(.129,1.201+k*.131,.292,.031,.046,.091,trim,STEEL)
  })
  const [u,v]=local(x,z,a,-.082,.288)
  r.glass.face(u,1.205,v,.462,.287,0x829a9c,0,a)
  const mesh=new Batch()
  mesh.post(0,0,0,.016,.169,0x8d8e87,11,.169)
  mesh.post(.027,.016,0,.091,.093,cream,9,.142)
  mesh.post(.027,.107,0,.011,.135,0xc99351,9)
  mesh.post(.082,.121,.023,.027,.054,0x768630,7,.049)
  const bowl=mesh.mesh(ceramic,false)
  const [bx,bz]=local(x,z,a,-.083,.075)
  bowl.position.set(bx,1.056,bz)
  bowl.name='My Pantry turntable'
  const lamp=new T.Mesh(new T.BoxGeometry(.493,.334,.014),new T.MeshBasicMaterial({color:0xffc064}))
  const [lx,lz]=local(x,z,a,-.083,-.102)
  lamp.name='My Pantry light'
  lamp.position.set(lx,1.199,lz);lamp.rotation.y=a;lamp.visible=false
  const button=new T.Mesh(new T.BoxGeometry(.114,.054,.021),new T.MeshBasicMaterial({color:0xb1f78f}))
  const [qx,qz]=local(x,z,a,.244,.2845)
  button.position.set(qx,1.271,qz);button.rotation.y=a;button.visible=false
  r.group.add(lamp,bowl,button)
  r.cleanup.push(()=>{lamp.material.dispose();button.material.dispose()})
  const done=4.397+2*.226+.193 // End of the third completion beep.
  let time=-1,lastElapsed:number|undefined
  const available=()=>time<0
  const [px,pz]=r.world(...local(x,z,a,.244-.28,.305+.49))
  function start(note:PlayNote,age:number){
    if(!available())return false
    time=age
    lamp.visible=button.visible=age===.25
    note(1272,.046,.116,.257-age)
    for(let i=0;i<3;i++)note(1196,.037,.193,4.397+i*.226-age)
    return true
  }
  const point=r.activity.interact(px,r.y,pz,words('west-renison-pantry.action.start-the-microwave'),
    note=>start(note,0),1.48,'push',r.yaw+a+pi)
  point.available=available
  const [cx,cz]=r.world(...local(x,z,a,.244,.295))
  const center=new T.Vector3(cx,r.y+1.271,cz)
  const terminal=r.barriers.grid.at(cx,cz)?.find(w=>w.partition?.w===9.489&&w.partition.d===1.173&&
    Math.hypot(w.a[0]-w.b[0],w.a[1]-w.b[1])>9&&Math.abs((cx-w.a[0])*Math.sin(r.yaw+a)+(cz-w.a[1])*Math.cos(r.yaw+a))<.1)
  parts.set(point,{room:r,point,center,terminal,yaw:r.yaw+a,width:.112,height:.051,revision:1,
    reset:()=>{time=-1;lamp.visible=button.visible=false;bowl.rotation.y=0},
    guard:()=>parts.has(point)&&available(),effect:note=>start(note,.25)})
  r.cleanup.push(()=>parts.delete(point))
  r.activity.animate((dt,p)=>{
    // Elapsed gameplay includes the current tick and any time outside the room.
    const elapsed=p?.elapsed,previous=lastElapsed
    lastElapsed=elapsed
    if(available())return
    time+=elapsed!==undefined&&previous!==undefined?Math.max(dt,elapsed-previous):dt
    lamp.visible=time>=.25&&time<4.367-1e-9
    button.visible=lamp.visible
    bowl.rotation.y+=dt*1.647*smooth(.25,.439,time)*(1-smooth(4.113,4.346,time))
    if(time>=done-1e-9)time=-1
  })
}
function pantry(r:Room){
  const {m}=r
  const z=20.838
  r.zone('My Pantry',-22.59,19.561,10.381,3.894)
  m.box(-22.714,.456,z,9.328,.904,1.101,trim,STEEL)
  m.box(-22.714,.939,z,9.473,.085,1.218,silver,STEEL)
  r.block(-22.714,z,9.489,1.173,0,1.428)
  for(const x of [-25.388,-24.563]){
    m.box(x,1.013,z,.768,.078,.686,iron)
    for(const k of [-1,1])for(const j of [-1,1])m.post(x+.176*k,1.049,z+.155*j,.034,.137,0x535655,9)
  }
  for(const x of [-25.521,-24.178,-26.864])m.box(x,1.677,21.419,1.346,1.624,.066,silver,STEEL)
  m.box(-25.468,2.394,z+.181,4.074,.329,.846,trim,STEEL)
  m.box(-25.468,2.212,z+.171,3.894,.05,.761,iron,SLATS)
  m.box(-21.147,2.324,21.447,3.313,.53,.086,earth,WOOD)
  r.label('MY PANTRY',-21.147,2.321,21.396,2.523,.352,pi,earth)
  for(const x of [-21.253,-19.828])microwave(r,x,z-.217,pi)
  m.box(-23.326,1.111,z,.384,.251,.401,iron)
  m.post(-23.326,1.234,z,.347,.121,silver,8,.149)
  m.post(-23.326,1.574,z,.054,.159,iron,8)
  r.counter(words('west-renison-pantry.counter.get-a-bowl'),-25.06,z-.732,'bowl')
  for(const x of [-28.309,-17.118]){
    const z=19.634
    m.box(x,1.116,z,1.131,2.232,1.366,silver,STEEL)
    m.box(x,1.142,z-.691,1.042,1.954,.08,0x393f3d)
    m.box(x-.388,1.161,z-.746,.037,1.081,.078,trim,STEEL)
    for(let i=0;i<5;i++)for(let k=-1;k<=1;k++)
      m.box(x+.239*k,.476+i*.331,z-.749,.187,.187,.048,trays[i+1])
    r.block(x,z,1.139,1.447,0,2.258)
  }
}

export function servery(r:Room){
  const {m}=r
  partition(r,[-34.221,8.253],[-16.132,8.253],cream,TILE)
  partition(r,[-29.741,8.253],[-29.741,26.139],cream,TILE)
  partition(r,[-29.741,21.577],[-16.132,21.577],cream,TILE)
  partition(r,[-34.221,26.139],[-16.132,26.139],cream,TILE)
  partition(r,[-16.132,26.139],[-16.132,29.198])
  for(const y of [.432,1.146,1.921]){
    m.box(-22.958,y,8.372,13.447,.175,.042,green,TILE)
    m.box(-22.958,y,21.473,13.447,.135,.042,green,TILE)
    m.box(-29.631,y,14.939,.042,.175,13.335,green,TILE)
  }
  m.horizontal(-22.984,.011,14.953,13.61,13.261,0xe2ded3,TILE)
  locked(r,-29.623,19.88,half,'FOOD SERVICES',earth)
  island(r,-27.451,14.043,7.112,1.442,8,true)
  island(r,-22.392,14.124,4.182,1.284,5)
  r.label('ENTRÉES',-27.549,2.504,14.152,3.267,.492,half,earth)
  m.box(-27.648,2.513,14.152,.181,.657,3.728,earth)
  for(const v of [11.718,15.387]){
    r.patron('counter',-28.779,v,half)
    r.block(-28.779,v,.515,.441,0,1.73,false)
  }
  r.block(-17.45,13.43,.58,1.5,0,.951,false)
  r.counter(words('west-renison-pantry.counter.get-lunch'),-26.265,14.242,'meal').renisonLunch=true
  r.counter(words('west-renison-pantry.counter.make-a-salad'),-21.397,14.371,'bowl')
  drinks(r)
  pantry(r)
  r.zone('Renison Cafeteria',-22.843,14.978,13.633,13.298)
  panelLights(r,-22.932,14.866,4,4,3.211,3.272)
}
