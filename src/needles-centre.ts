import {machine} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {Batch,CARPET,LIGHT,PAINT,STEEL,STONE,UPHOLSTERY,WOOD} from './mesh.ts'
import {Group,MeshBasicMaterial} from 'three'
import {local} from './geo.ts'
import {half,pi} from './furniture.ts'
import {needlesTurn,senate} from './needles-plan.ts'
import type {Room} from './room.ts'

const yaw=-pi*.25,black=0x272a2c,white=0xe8e8e4,stone=0xb7b3aa,gold=0xedbc2b
const p=(u:number,v:number)=>local(-221.121,212.482,yaw,u,v)
const deskPitch=1.369
const desk=(index:number)=>(index-3.5)*deskPitch
const digits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']

function queue(r:Room){
  const {m}=r
  const material=new MeshBasicMaterial({vertexColors:true,toneMapped:false})
  r.cleanup.push(()=>material.dispose())
  const panel=new Group(),indicator=new Group()
  r.group.add(panel,indicator)
  indicator.name='The Centre • serving'
  for(const [u,v] of [[5.731,.415]]){
    const [x,z]=p(u,v),a=yaw-.345
    panel.position.set(x,1.719,z)
    panel.rotation.y=a
    m.frame(x,0,z,a,()=>{
      m.box(0,.082,0,1.438,.131,.608,black,STEEL)
      m.box(0,.716,0,.213,1.303,.185,black,STEEL)
      m.box(0,1.719,0,1.577,.942,.109,black,STEEL)
      m.face(0,1.719,.061,1.509,.869,0x1e4449)
      r.label('NOW SERVING',-.236,2.013,.068,.781,.11,0,0x1e4449,gold)
      r.label('DESK',.435,2.013,.068,.308,.11,0,0x1e4449,gold)
      m.box(.137,1.719,.061,.015,.744,.012,white)
      m.box(0,1.878,.062,1.416,.013,.012,white)
    })
    r.block(x,z,1.512,.402,a,2.174)
  }
  const lamp=new Batch()
  lamp.box(0,0,0,.414,.077,.133,0x88ffbf,LIGHT)
  const beacon=lamp.mesh(material,false)
  indicator.add(beacon)
  const symbols=[-.453,-.196,.442].map(x=>{
    const sets=[]
    for(const [u,v,w,h] of [[0,.179,.171,.023],[.091,.091,.024,.156],[.091,-.09,.024,.156],[0,-.177,.171,.023],
      [-.09,-.09,.024,.156],[-.09,.091,.024,.156],[0,0,.171,.025]]){
      const batch=new Batch()
      batch.face(x+u,-.078+v,.081,w,h,x>0?0xffd554:0xefffde,LIGHT)
      const segment=batch.mesh(material,false)
      panel.add(segment)
      sets.push(segment)
    }
    return sets
  })
  let number=35,time=0
  function select(){
    const station=number%8
    const [x,z]=p(desk(station),.326)
    indicator.position.set(x,1.827,z);indicator.rotation.y=yaw
    indicator.userData.desk=station+1
    panel.userData.number=number
    const row=[Math.floor(number/10),number%10,station+1]
    symbols.forEach((set,k)=>set.forEach((s,i)=>s.visible=digits[row[k]].includes('abcdefg'[i])))
  }
  select()
  for(const [u,v,turn] of [[-6.093,1.194,-.422],[6.574,2.738,.251]]){
    const [x,z]=p(u,v),a=yaw+turn
    m.frame(x,0,z,a,()=>{
      m.box(0,.068,0,.585,.113,.524,black,STEEL)
      m.box(0,.709,0,.379,1.325,.363,black,STEEL)
      m.box(0,1.308,0,.699,.601,.366,black,STEEL)
      m.face(0,1.319,.189,.632,.493,0x35806d)
      r.label('Welcome',0,1.401,.194,.491,.106,0,0x35806d,white)
      r.label('CHECK IN',0,1.212,.194,.339,.081,0,white,black)
      m.box(0,.921,.18,.25,.034,.092,0x151818,STEEL)
    })
    r.block(x,z,.599,.365,a,1.606)
    const [X,Z]=r.world(...local(x,z,a,0,.344))
    const control=r.activity.interact(X,r.y,Z,words('needles-centre.action.check-in-at-the-centre'),play=>{
      number=number%99+1
      select()
      time=4.48
      play(661,.026,.15,0)
      play(884,.029,.37,.184)
    },1.473,'push',r.yaw+a+pi)
    machine(r,control,x,z,a,0,1.212,.194,.339,.081)
  }
  r.activity.animate(dt=>{
    if(time<=0)return
    time=Math.max(0,time-dt)
    beacon.visible=time<=0||Math.floor(time*4)%2===0
  })
}

function island(r:Room,u:number,v:number,n:number,color:number){
  const {m}=r
  const [x,z]=p(u,v)
  const pitch=.711
  r.block(x,z,n*pitch,1.225,yaw,.743,false)
  m.frame(x,0,z,yaw,()=>{
    m.box(0,.21,0,n*pitch,.386,1.364,black,UPHOLSTERY)
    for(let j=0;j<n;j++)for(const s of [-1,1]){
      const q=(j-(n-1)/2)*pitch
      m.box(q,.405,.336*s,pitch-.014,.138,.669,j===n-1||j===0?color:0xb9b4ab,UPHOLSTERY)
      if(j!==0&&j!==n-1)m.box(q,.657,.061*s,pitch-.013,.411,.134,stone,UPHOLSTERY)
      r.seat(...p(u+q,v+s*.407),yaw+(s<0?pi:0))
    }
  })
}

// Office 1020 has a diagonal row of eight stations. Several counters
// have lower, projecting writing shelves in the public photographs.
export function studentCentre(r:Room){
  const {m}=r
  const [x,z]=p(0,0)
  r.zone('The Centre',...p(-.311,2.492),16.744,10.583,yaw)
  r.carpet(...p(0,2.144),12.056,8.213,0x88796d,yaw,CARPET)
  r.block(x,z,deskPitch*8,.748,yaw,1.202,false)
  m.frame(x,0,z,yaw,()=>{
    for(const v of [-.52,3.588,6.011]){
      m.tube([-6.341,r.h-.261,v],[6.337,r.h-.261,v],.208,.208,0x969690,12,STEEL)
      for(let i=-2;i<=2;i++)m.box(i*2.532,r.h-.258,v,.037,.477,.476,0xb9b8b1,STEEL)
    }
    for(const v of [.214,2.817,5.581])for(let i=-2;i<=2;i++){
      const q=i*2.504
      m.box(q,r.h-.616,v,2.351,.076,.162,white,STEEL)
      m.box(q,r.h-.656,v,2.308,.058,.156,0xfffaed,LIGHT)
      for(const end of [-1,1])m.box(q+end*.861,r.h-.301,v,.013,.609,.014,black,STEEL)
    }
    m.box(0,.101,-.031,deskPitch*8,.191,.711,black,STEEL)
    for(let i=0;i<8;i++){
      const u=desk(i),low=i===0||i===5||i===6
      m.box(u,.677,0,deskPitch-.008,.963,.643,white,PAINT)
      m.box(u,1.177,0,deskPitch-.005,.046,.735,0xf6f5ef,PAINT)
      r.label(String(i+1),u+.507,1.041,.326,.126,.151,0,white,black)
      if(i>0)m.box(u-deskPitch*.5,1.415,-.019,.027,.484,.645,0xb9c6c6,PAINT)
      if(low){
        m.box(u,.819,.457,deskPitch,.048,.354,white)
        m.box(u,.656,.374,deskPitch,.276,.095,white)
      }
      m.box(u-.108,1.343,-.148,.058,.267,.069,0x444843,STEEL)
      m.box(u-.108,1.476,-.141,.543,.352,.044,black,STEEL)
      m.box(u-.108,1.473,-.113,.096,.119,.04,0x77746e,STEEL)
      for(const j of [-1,1])m.box(u-.108+j*.18,1.44,-.112,.018,.209,.009,0x454744,STEEL)
      m.box(u,1.761,.315,.451,.058,.113,black,STEEL)
    }
    m.box(1.753,1.702,-2.61,2.312,3.381,.108,white)
    m.post(2.067,2.164,-2.487,.154,.211,gold,14,.217,PAINT)
    r.label('the Centre',1.753,1.956,-2.529,1.727,.417,0,white,black)
    r.label('STUDENT SERVICE CENTRE',1.753,1.585,-2.529,1.723,.125,0,white,black)
    for(const q of [-4.464,-1.96,.602,3.594])m.horizontal(q,.019,1.625,.492,.034,gold,PAINT)
  })
  r.block(...p(1.753,-2.61),2.311,.123,yaw,3.38)
  for(const i of [0,1,3,4,6,7])r.patron('standing',...p(desk(i),-.733),yaw)
  for(const i of [1,4])r.patron('standing',...p(desk(i),1.158),yaw+pi)
  island(r,-2.713,3.757,4,black)
  island(r,1.455,4.663,4,gold)
  r.plant(...p(-5.463,4.794))
  queue(r)
}

export function accessLobby(r:Room){
  const {m}=r
  const [x,z]=senate(19.631,25.609)
  r.zone('AccessAbility Services  •  1401',...senate(19.623,25.227),5.833,4.813,needlesTurn)
  r.block(...senate(18.707,24.455),2.576,.741,needlesTurn,.957)
  m.frame(x,0,z,needlesTurn,()=>{
    m.box(-.924,.475,-1.154,2.561,.952,.677,0xa87f55,WOOD)
    m.box(-.924,.954,-1.154,2.639,.067,.784,stone,STONE)
    m.box(-.998,1.168,-1.154,.483,.323,.042,black,STEEL)
    m.box(-.957,1.113,-1.115,.102,.286,.083,0x797973,STEEL)
    m.box(-.083,1.659,1.995,2.208,.513,.053,black)
    r.label('AccessAbility Services',-.083,1.659,2.027,2.086,.242,0,black,white)
  })
  for(const v of [24.852,25.618,26.384])r.prop('chair-green',...senate(22.207,v),needlesTurn-half)
  r.patron('standing',...senate(18.957,23.675),needlesTurn)
}
