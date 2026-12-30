import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,STEEL,PAINT,WOOD,LIGHT,SLATS,STONE} from './mesh.ts'
import {ink,ivory,pi,half,silver,oak} from './furniture.ts'
import type {Room} from './room.ts'
import {longLight} from './eng-atrium.ts'

// 1401 is the assembly area, with the project shop behind the double doors.
// The equipment list is published. Its arrangement is approximate.
const enamel=0x797f74,blue=0x2576a4,rail=0x484e50,safety=0xcc4834
function column(m:Batch,mill:boolean){
  const tone=mill?enamel:rail,factor=mill?1:.77
  m.box(0,.079,0,.73*factor,.158,.944,tone,PAINT)
  m.post(0,.151,-.242,1.631,mill?.218:.083,mill?tone:silver,12,mill?.129:.083,STEEL)
  m.box(0,1.702,-.03,.44*factor,.363,.88,tone,PAINT)
  m.post(0,1.422,.25,.464,.163,tone,12,.162,STEEL)
  m.post(0,1.325,.25,.105,.079,silver,12,.079,STEEL)
  m.post(0,1.841,-.097,.268,.146,rail,12,.129,STEEL)
  m.box(0,1.971,.18,.326,.179,.595,tone,PAINT)
  m.post(0,.14,.012,.68,.169,tone,12,.142)
  m.box(0,.85,.17,1.101*factor,.171,.475,tone,STEEL)
  for(let i=-2;i<=2;i++)m.box(0,.958,.166+i*.094,1.231*factor,.046,.086,silver,STEEL)
  if(mill){
    m.box(-.093,1.034,.164,.486,.111,.249,blue,PAINT)
    for(const x of [-.273,.096])m.box(x,1.115,.159,.088,.102,.265,steel)
    m.tube([.071,1.562,-.24],[.643,1.625,.112],.029,.029,rail,8,STEEL)
    m.box(.651,1.644,.136,.452,.278,.135,rail,PAINT)
    m.box(.599,1.644,.205,.286,.187,.011,ink)
    for(const y of [1.588,1.638,1.686])m.box(.606,y,.212,.144,.014,.005,0x61caa6,LIGHT)
  }
  m.tube([0,.846,.343],[0,.846,.593],.044,.039,silver,8,STEEL)
  m.tube([0,.846,.584],[.127,.913,.592],.019,.019,rail,8)
  m.tube([.127,.913,.592],[.127,.913,.703],.028,.028,ink,8)
  m.box(-.183,1.594,.338,.096,.131,.101,0xf0b933)
  m.tube([-.183,1.594,.385],[-.183,1.594,.421],.038,.035,safety)
}
const steel=0x68747b
function bench(r:Room,x:number,z:number,w:number,a:number,tools=false){
  const m=r.m
  r.block(x,z,w,.922,a,1,false)
  m.frame(x,0,z,a,()=>{
    m.box(0,.882,0,w,.078,.895,oak,WOOD)
    m.box(0,.801,0,w-.04,.094,.848,steel,STEEL)
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        m.box(s*(w/2-.109),.415,.342*k,.07,.837,.072,steel,STEEL)
        m.post(s*(w/2-.109),.001,.342*k,.067,.064,ink)
      }
    }
    m.box(0,.196,0,w-.135,.041,.726,rail,PAINT)
    if(!tools)return
    m.box(0,1.382,-.402,w-.09,.921,.069,0xb7b6ac,SLATS)
    for(const side of [-1,1]){
      const X=side*(w/2-.423)
      m.box(X,.517,0,.68,.648,.732,rail,STEEL)
      for(let i=0;i<5;i++){
        m.box(X,.307+.103*i,.38,.621,.098,.06,blue,PAINT)
        m.box(X,.344+.103*i,.427,.576,.014,.028,silver,STEEL)
      }
    }
    for(let j=0;j<Math.floor(w/.36)-1;j++){
      const X=-w/2+.317+j*.36
      m.box(X,1.119,-.307,.316,.185,.214,j%3?blue:0xdeac3a,PAINT)
      m.box(X,1.145,-.197,.173,.066,.012,ivory)
    }
    m.box(0,1.884,-.192,w,.079,.468,rail)
    m.box(0,1.833,-.106,w-.115,.037,.198,0xffedcf,LIGHT)
  })
}

function lathe(m:Batch){
  for(const x of [-.797,.797])m.box(x,.43,0,.51,.86,.87,enamel,STEEL)
  m.box(0,.85,0,2.336,.166,.96,enamel,PAINT)
  for(const s of [-1,1])m.box(0,.981,s*.215,2.228,.09,.106,silver,STEEL)
  m.box(-.82,1.224,0,.608,.678,.873,steel,STEEL)
  m.tube([-.536,1.327,0],[-.363,1.327,0],.211,.211,silver,16,STEEL)
  m.box(.931,1.18,0,.417,.362,.582,enamel,PAINT)
  m.tube([.794,1.327,0],[.552,1.327,0],.074,.021,silver,9,STEEL)
  m.box(.231,1.056,.013,.401,.113,.761,rail,STEEL)
  m.box(-.82,1.277,.44,.48,.232,.048,ink)
  for(let j=0;j<4;j++)m.tube([-.98+.102*j,1.279,.469],[-.98+.102*j,1.279,.494],.032,.031,j===0?safety:ivory)
}

const wheelMaterial=new T.MeshStandardMaterial({vertexColors:true,metalness:.21,roughness:.56})
// A rolling wheel on a stand. Keep the axle fixed in the local bench frame.
function truingStand(r:Room,x:number,z:number){
  const m=r.m
  m.box(x,.952,z,.644,.061,.478,blue,STEEL)
  for(const s of [-1,1]){
    m.tube([x-.173,.976,z+s*.172],[x,1.421,z+s*.094],.019,.019,steel,7,STEEL)
    m.tube([x+.096,.976,z+s*.154],[x,1.421,z+s*.094],.019,.019,steel,7,STEEL)
  }
  m.tube([x,1.421,z-.136],[x,1.421,z+.136],.024,.024,silver,8,STEEL)
  const b=new Batch()
  for(let j=0;j<36;j++){
    const a=j*pi/18,c=a+pi/18,dx=Math.cos(a),dy=Math.sin(a)
    b.tube([dx*.327,dy*.327,0],[Math.cos(c)*.327,Math.sin(c)*.327,0],.026,.026,ink,6,0,false)
    b.tube([dx*.302,dy*.302,0],[Math.cos(c)*.302,Math.sin(c)*.302,0],.013,.013,silver,6,0,false)
    b.tube([0,0,j%2?.076:-.076],[dx*.301,dy*.301,0],.0024,.0024,silver,4,0,false)
    if(!(j%18))b.box(dx*.237,0,0,.028,.104,.013,0xffac35)
  }
  b.tube([0,0,-.078],[0,0,.078],.047,.047,rail,12,STEEL)
  const hub=b.mesh(wheelMaterial)
  hub.name='Truing stand'
  hub.position.set(x,1.421,z)
  r.group.add(hub)
  let speed=0
  const [u,v]=r.world(x,z+.362)
  r.activity.interact(u,r.y,v,words('project-shop.action.spin-the-wheel'),note=>{
    speed=Math.min(15,speed+9.438)
    for(let j=0;j<9;j++)note(1016-34*j,.009,.017,.023*j+.0025*j*j)
  },1.813,'push',r.yaw)
  r.activity.animate(dt=>{
    if(speed<=0)return
    hub.rotation.z-=speed*dt
    speed=Math.max(0,speed-(.799+speed*.184)*dt)
  })
}

export function projectShop(r:Room){
  const m=r.m
  r.zone('E7 1401 · Assembly Area',13.655,-3.743,16.912,7.204)
  r.zone('E7 Project Shop',35.317,-3.745,20.743,7.211)
  r.label('1401   PROJECT SHOP',16.529,2.637,.034,2.277,.342,0,rail,ivory)
  r.label('1401C',24.66,2.47,-1.185,.816,.29,-half,rail,ivory)
  for(const x of [10.25,13.32,17.72,20.62,26.58,30.1,36.5,39.6,43.32])longLight(r,x,-4.06,3.11,3.679,half)
  bench(r,12.571,-5.994,4.921,0,true)
  bench(r,19.229,-5.994,3.944,0,true)
  bench(r,13.562,-3.13,3.326,0)
  bench(r,19.713,-3.13,2.95,0)
  truingStand(r,13.512,-3.121)
  r.prop('laptop',19.481,-3.04,pi,.925)
  r.prop('bin',21.554,-3.17)
  for(const x of [27.233,30.293,33.544]){
    m.frame(x,0,-5.965,0,()=>column(m,x<33))
    r.block(x,-5.911,1.721,1.327,0,2.159)
  }
  m.frame(37.423,0,-6.091,0,()=>lathe(m))
  r.block(37.423,-6.091,2.334,1.004,0,1.58)
  bench(r,41.667,-6.216,3.949,0,true)
  bench(r,32.616,-1.278,4.385,pi,true)
  m.box(41.129,3.696,-1.213,8.637,.301,2.464,0xbabcb5,STONE)
}
