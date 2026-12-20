import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {bookcase} from './field-guides.ts'
import {amber,half,ink,ivory,pi,silver} from './furniture.ts'
import {CARPET,STEEL,WOOD} from './mesh.ts'

// Room 2037 is an L, with the book room extending past the door
// on the window side. The public library is confirmed by CTE. The
// reading table, bookcases and display are fitted to the plan.
export function teachingLibrary(r:Room){
  const m=r.m
  r.zone('2037 · CTE Library',.102,-15.018,6.202,5.908)
  r.carpet(.149,-16.046,5.883,3.58,0x4e6b6b,0,CARPET)
  r.carpet(-.895,-13.056,3.82,2.209,0x4e6b6b,0,CARPET)
  r.label('2037     /     CTE LIBRARY',2.524,2.564,-14.036,1.764,.307,0,ink,ivory)
  const shelf=(x:number,z:number,n:number,a:number)=>{
    r.shelf(x,z,n,a)
    bookcase(r,x,z,a,n*1.2,.603,[1])
    m.frame(x,0,z,a,()=>{
      m.box(0,2.31,0,n*1.2+.04,.107,.647,0xaf8359,WOOD)
      m.box(0,2.191,.32,n*1.2,.097,.023,ink,STEEL)
      for(let j=0;j<n;j++){
        const u=(j-(n-1)/2)*1.2
        m.box(u,2.189,.336,.253,.057,.011,ivory)
        m.box(u-.171,2.189,.337,.056,.057,.012,amber)
      }
    })
  }
  shelf(.504,-17.58,4,0)
  shelf(-2.457,-15.26,3,half)
  r.label('TEACHING    +    LEARNING',.508,2.746,-17.878,3.215,.349,0,0x204a49,ivory)
  const x=-.188,z=-14.716
  m.box(x,.742,z,1.669,.067,.858,0xd6ad84,WOOD)
  m.box(x,.682,z,1.63,.063,.811,0x8a7358,WOOD)
  for(const s of [-1,1]){
    m.box(x+s*.709,.345,z,.086,.701,.675,0x98734e,WOOD)
    m.box(x+s*.709,.033,z,.112,.048,.725,ink,STEEL)
    for(const u of [-.418,.418])r.prop(s<0?'chair-blue':'chair-cream',x+u,z+s*.793,s<0?0:pi)
  }
  r.block(x,z,1.664,.853,0,.778)
  for(let k=0;k<4;k++){
    const c=[0x2e6a5c,0xb39e87,0x505b76,0xb5703c][k]
    const u=x-.37+k*.016
    m.box(u,.798+k*.039,z-.06,.249,.039,.299,c)
    m.box(u,.8+k*.039,z-.061,.224,.026,.306,0xe6dfce)
  }
  for(let k=0;k<2;k++){
    m.box(x+.28+k*.192,.789,z+.049,.194,.024,.261,0xf2ecda,0,(k-.5)*.093)
    for(let j=0;j<9;j++)m.box(x+.282+k*.191,.802,z-.05+j*.019,.137,.003,.004,0x706960)
  }
  r.plant(-2.317,-12.48,true,.814)
  r.lamp(x,z,0xffe9ce,.421,2.669)
  // A small collection notice is readable from the aisle.
  m.box(-.682,1.654,-12.018,2.268,1.007,.065,ink,STEEL)
  m.box(-.682,1.654,-12.059,2.2,.942,.023,ivory)
  r.label('CTE LIBRARY',-.682,1.921,-12.075,1.966,.231,pi,0x204a49,ivory)
  r.label('Teaching and learning collection',-.682,1.646,-12.076,1.937,.162,pi,ivory,ink)
  r.label('Browse the shelves',-.682,1.419,-12.076,1.432,.146,pi,ivory,ink)
  m.box(-.682,1.246,-12.079,2.2,.048,.017,amber)
  const [u,v]=r.world(-.682,-12.767),[X,Z]=r.world(-.682,-12.085)
  const note=r.activity.interact(u,r.y,v,words('ec-three-library.action.read-the-library-notice'),sound=>sound(490,.019,.108,0),1.119)
  note.inspect={x:X,y:r.y+1.654,z:Z,yaw:r.yaw+pi,width:2.34,height:1.079,seconds:8,dismiss:'Step back'}
  m.box(1.23,1.45,-13.382,.06,.859,.909,silver,STEEL)
  m.box(1.263,1.45,-13.382,.032,.793,.846,ivory)
  r.label('2037',1.286,1.551,-13.382,.673,.29,half,ink,0xffcc37)
  r.label('Library',1.286,1.282,-13.382,.672,.172,half,ivory,ink)
}
