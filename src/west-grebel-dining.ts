import {tableGroup} from './things/restaurant-seating/groups.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,LIGHT,PANEL,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {local} from './geo.ts'
import {cup} from './furniture.ts'
import {locked,partition} from './west-college.ts'
import {panelLights,commonRoom,softSeat} from './west-furnish.ts'
import {kitchenette,hanging} from './west-grebel-lobby.ts'
import type {Room} from './room.ts'

const oak=0x9d6641,pearl=0xece6dc,teal=0x63879a,red=0xa64f39,slate=0x535657
export function roundTable(r:Room,x:number,z:number,top=pearl){
  const finishGroup=tableGroup(r,'roundTable',x,z,0,1.398,1.398,.771)
  const {m}=r
  m.post(x,.68,z,.077,.696,iron,18,.696)
  m.post(x,.752,z,.019,.699,top,18,.693)
  m.post(x,.04,z,.662,.061,slate,8,.061,STEEL)
  for(const j of [-1,1])m.box(x,.032,z,.859,.054,.036,slate,STEEL,j*pi*.25)
  r.block(x,z,1.218,1.212,0,.765,false)
  const yaw=r.rnd()*.293-.147
  for(let i=0;i<6;i++){
    const a=i*pi/3+yaw
    const p=local(x,z,a,0,-.946)
    r.prop('chair-banquet',...p,a,.011)
    r.block(...p,.447,.473,a,.929,false)
    if(r.rnd()<.161){
      r.patron('dining',...p,a)
      const [u,v]=local(x,z,a,0,-.461)
      m.post(u,.772,v,.027,.137,cream,10,.154)
      m.post(u,.796,v,.042,.103,i%2?0xb55f36:0x698149,8,.066)
      const [qx,qz]=local(x,z,a,.203,-.398)
      cup(m,qx,.773,qz)
    }else r.seat(...p,a)
  }
  finishGroup()
}

function hall(r:Room){
  const {m}=r
  // Six at each round table, fifty tables at the college's full
  // meal capacity. The west and east terrace doors keep their aisles.
  m.horizontal(-11.736,.009,.42,40.068,14.039,oak,WOOD)
  m.horizontal(-14.312,.009,-9.049,27.868,5.039,oak,WOOD)
  m.horizontal(4.036,.009,-8.174,8.837,3.271,oak,WOOD)
  for(let j=0;j<5;j++){
    const v=[-9.781,-6.532,-3.297,1.018,4.229][j]
    for(let i=j>=2?-1:0;i<(j===0?6:10);i++)roundTable(r,-21.224+i*3.103,v)
  }
  roundTable(r,-27.433,4.229)
  for(const x of [-19.677,-13.466,-7.261,-1.059,5.146]){
    for(const z of [-4.967,2.607]){
      r.column(x,z,teal,.372)
      m.box(x,r.h-.118,z,.529,.243,3.481,pearl)
    }
    m.box(x,r.h-.091,.483,.474,.201,14.123,cream)
    for(const z of [-6.279,-3.547,-.767,1.941,4.596]){
      m.post(x,r.h-.258,z,.083,.057,trim,8,.058,STEEL)
      m.post(x,r.h-.348,z,.113,.086,pearl,8,.066)
      m.post(x,r.h-.356,z,.014,.076,0xfff4de,8,.086,LIGHT)
    }
  }
  m.box(-23.764,1.491,7.483,15.114,2.999,.079,cream,PLASTER)
  m.box(-23.764,.923,7.421,15.115,.124,.046,0x765338,WOOD)
  m.box(-23.764,.087,7.425,15.115,.177,.058,slate)
  for(const x of [-22.718,-2.389])m.box(x,r.h-.237,-11.314,1.172,.127,.194,0x226b43)
  r.zone('Dining Room',-8.706,-1.213,33.962,20.128)
  panelLights(r,-8.89,-2.116,11,5,3.106,3.504)
  panelLights(r,-28.696,3.104,2,2,3.136,3.443)
}

function mobile(r:Room,x:number,z:number){
  const {m}=r
  m.box(x,r.h-.108,z,3.202,.078,.129,iron,STEEL)
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.22})
  r.cleanup.push(()=>material.dispose())
  for(const k of [-1,0,1]){
    const bundle=new Batch()
    const a=k*.977+x,y=2.183+k*.153
    m.post(a,y,z,r.h-y-.093,.009,iron,5,.009,STEEL)
    for(let i=0;i<8;i++){
      const t=i*pi*.25,u=.411*Math.sin(t),v=.411*Math.cos(t)
      const p=.411*Math.sin(t+pi*.25),q=.411*Math.cos(t+pi*.25)
      bundle.tube([0,0,0],[u,v,0],.007,.007,iron,5)
      bundle.tube([u,v,0],[p,q,0],.009,.008,iron,5)
      bundle.tri([u*.176,v*.176,.011],[u*.856,v*.856,.011],[p*.679,q*.679,.011],
        [0xba482e,0xd9a621,0xa8542c,0x238272][(i+k+3)%4])
    }
    const windmill=bundle.mesh(material,false)
    windmill.position.set(a,y,z)
    windmill.name='Fireplace lounge mobile'
    r.group.add(windmill)
    r.activity.animate(dt=>{windmill.rotation.z+=dt*(k===0?-.282:.271+.114*k)})
  }
}

function fireplace(r:Room){
  const {m}=r
  m.horizontal(-38.165,.01,-18.239,16.501,9.902,oak,WOOD)
  r.zone('Fireplace Lounge',-38.162,-17.711,16.471,12.225)
  m.box(-37.782,1.506,-24.976,4.537,3.014,.846,0x967558,STONE)
  m.box(-37.782,.614,-24.511,2.971,.981,.172,iron)
  m.box(-37.782,.189,-24.362,3.732,.289,.461,0x77695e,STONE)
  m.box(-37.782,1.306,-24.402,3.628,.117,.558,0x69422e,WOOD)
  for(let i=0;i<5;i++)m.tube([-38.922+.421*i,.351,-24.318],[-38.621+.313*i,.426,-24.394],.091,.096,0x593c30)
  r.block(-37.782,-24.724,4.624,1.172,0,2.972)
  commonRoom(r,-38.128,-21.223,pi,0x985332)
  for(const k of [-1,1]){
    const x=-38.064+5.467*k
    commonRoom(r,x,-18.268,-half*k,0x52372e)
    r.plant(-38.128+7.547*k,-21.758,true,1.251)
    softSeat(r,x,-14.241,pi,0x92372f)
  }
  mobile(r,-37.783,-24.261)
  hanging(r,[-34.321,-9.422],pi,1.088,1.431,0x882c33)
  noticeWall(r)
  panelLights(r,-38.12,-17.945,5,3,3.128,3.297)
  panelLights(r,-36.624,-10.578,4,1,3.477,0)
}

function noticeWall(r:Room){
  r.label('GAMES LOUNGE',-33.069,2.526,-2.072,2.149,.291,0,0x7f503b)
  r.label('CHAPEL',-35.191,2.462,-4.979,.924,.289,-half,0x7f503b)
  r.divider(-25.921,-7.381,8.439,-half,pearl,-2.153,false,r.h,'Dining Room')
  partition(r,[-25.921,-3.172],[-25.921,-2.479],pearl)
  r.label('DINING ROOM',-25.749,2.628,-9.591,1.289,.208,half,0x804632)
  r.label('STUDENT SERVICES',-25.741,2.624,-5.213,2.172,.262,half,0x774231)
  r.m.box(-25.916,2.661,-5.232,.201,.511,2.277,cream)
  hanging(r,[-26.047,-7.234],-half,1.879,1.362,0x1e7467)
}

export function trays(r:Room,x:number,z:number,a:number,w:number,kind:'main'|'salad'|'dessert'){
  const {m}=r,salad=kind==='salad',d=salad?1.451:1.034
  m.frame(x,0,z,a,()=>{
    m.box(0,.442,0,w,.893,d,0xcac7c0,PANEL)
    m.box(0,.901,0,w+.062,.079,d+.096,pearl,STONE)
    const n=Math.round(w/.624)
    for(const k of salad?[-1,1]:[1]){
      for(let i=0;i<n;i++){
        const u=((i+.5)/n-.5)*w
        m.box(u,.49,k*d*.5,w/n-.012,.746,.021,0xdfdcd6,PANEL)
        m.box(u,.94,k*.212,w/n-.047,.039,.409,trim,STEEL)
        m.box(u,.959,k*.212,w/n-.086,.027,.364,0x645e57,STEEL)
        m.box(u,.976,k*.212,w/n-.116,.021,.331,
          (salad?[0x7ba13a,0xcc4d2d,0xd57e32,0x669d54,0xa5ab52]:
          kind==='main'?[0xac5123,0x899449,0xedbb4c,0x775139,0xbe8b47]:
          [0xa85e39,0xffe2b2,0x915135,0xc39365,0x893c1d])[i%5])
        m.box(u+.041,1.007,k*.332,.31,.024,.046,trim,STEEL,.461*k)
      }
    }
    m.box(0,1.544,-.172,w+.078,.054,.74,trim,STEEL)
    m.box(0,1.501,.101,w,.041,.052,0xfff3d5,LIGHT)
    for(const u of [-w*.473,w*.473]){
      m.post(u,.937,-.249,.624,.024,trim,8,.024,STEEL)
      m.tube([u,1.538,.191],[u,1.298,.384],.024,.024,iron,7)
    }
    r.glass.face(...m.world(0,1.396,.226),w,.285,0xc5dace,0,a)
  })
  r.block(x,z,w,d,a,1.572)
  r.counter(salad?boardText('city.counter.make-a-salad'):kind==='main'?boardText('city.counter.pick-up-lunch'):boardText('city.counter.take-a-dessert'),
    ...local(x,z,a,.211,d*.5+.281),kind==='dessert'?'snack':'meal')
}

function servery(r:Room){
  const {m}=r
  r.zone('Servery',-3.742,11.351,13.497,7.046)
  r.zone('Kitchenette',-13.273,11.221,4.729,6.591)
  const wall=0xbd6249
  partition(r,[-10.661,7.621],[-10.661,15.542],wall)
  partition(r,[-16.047,7.621],[-14.769,7.621],pearl)
  partition(r,[-12.174,7.621],[-8.874,7.621],pearl)
  partition(r,[-6.714,7.621],[-2.884,7.621],wall)
  partition(r,[-.956,7.621],[2.875,7.621],wall)
  partition(r,[4.739,7.621],[6.052,7.621],pearl)
  r.label('KITCHENETTE',-13.492,2.574,7.472,1.786,.287,pi,0x6e432f)
  r.label('GREBEL DINING',-4.721,1.82,7.484,2.514,.347,pi,wall)
  r.label('DISH RETURN',.427,1.937,7.487,2.029,.283,pi,wall)
  m.box(-13.492,2.588,7.621,2.808,.869,.271,cream)
  kitchenette(r,-13.392,14.918,pi,4.28)
  kitchenette(r,-15.497,11.528,half,4.817)
  r.counter(words('west-grebel-dining.counter.heat-a-snack'),-12.219,14.136,'snack')
  m.box(-11.344,.993,10.626,.884,1.991,1.267,0xd1d2cc)
  m.box(-11.823,1.691,10.626,.074,.592,1.197,pearl)
  m.box(-11.823,.731,10.626,.074,1.297,1.197,pearl)
  m.box(-11.876,1.263,11.084,.093,.509,.044,iron)
  r.block(-11.366,10.626,1.007,1.293,0,2)
  panelLights(r,-13.384,11.268,2,2,2.485,3.175)
  trays(r,-9.844,11.591,half,6.776,'dessert')
  trays(r,-5.983,11.496,half,4.489,'salad')
  trays(r,-2.876,15.374,pi,10.775,'main')
  partition(r,[2.875,7.627],[2.875,15.383],pearl)
  partition(r,[2.875,15.383],[6.782,15.383],pearl)
  partition(r,[-10.681,15.383],[-8.292,15.383],pearl)
  partition(r,[2.545,15.383],[2.895,15.383],pearl)
  locked(r,4.861,15.273,pi,'Kitchen')
  m.box(5.315,.428,11.407,1.144,.859,6.735,trim,STEEL)
  m.box(5.315,.879,11.407,1.198,.072,6.842,0x949797,STEEL)
  for(let j=0;j<5;j++)m.box(5.312,1.018+j*.092,10.995,.483,.091,.586,slate)
  r.block(5.315,11.407,1.223,6.844,0,1.488)
  // Work surfaces continue into the kitchen behind the servery.
  for(let j=0;j<4;j++){
    const x=-7.938+3.619*j
    m.box(x,.421,19.758,1.422,.851,3.821,trim,STEEL)
    m.box(x,.838,19.758,1.67,.094,3.999,0xb8bab4,STEEL)
    for(let k=0;k<5;k++)m.post(x,.884,18.341+k*.638,.179,.261,0x626665,9,.263,STEEL)
  }
  m.box(-3.029,2.567,17.013,6.351,.677,1.985,0xaeadab,STEEL)
  m.box(-3.029,2.246,17.013,6.249,.033,1.826,slate)
  r.patron('counter',-1.632,16.324,pi)
  r.patron('counter',-5.774,16.737,pi)
  panelLights(r,-1.924,18.841,5,2,3.29,3.431)
  panelLights(r,4.183,11.417,1,2,0,3.136)
  for(let j=0;j<5;j++)m.box(-9.147+2.554*j,r.h-.067,11.487,.107,.064,6.583,0xfff3d7,LIGHT)
}

export function grebelDining(r:Room){
  hall(r);servery(r);fireplace(r)
}
