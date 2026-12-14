import {shelters} from './west-lawn-plan.ts'
import {local} from './geo.ts'
import {ROOF,STEEL,STONE,WOOD,SOIL,type Batch,type V} from './mesh.ts'
import {bench,fixture,picnicTable} from './park-kit.ts'
import type {CampusProps} from './site.ts'
import {villageYaw,vPoint} from './west-luther-plan.ts'

const ivory=0xede4d0,umber=0x785439,black=0x444338

function gable(m:Batch,w:number,d:number,h:number,pitch:number,paint:number,roof:number){
  const p=(x:number,z:number):V=>[x,h+pitch*(w/2-Math.abs(x)),z]
  for(const side of [-1,1]){
    const u=side*(w/2+.123),v=side*(d/2+.121)
    m.quad(p(0,-v),p(0,v),p(u,v),p(u,-v),roof,ROOF)
    m.quad(p(0,v),p(0,-v),p(u,-v),p(u,v),umber,WOOD)
    m.box(u,h-.084,0,.079,.115,d+.252,ivory,WOOD)
    m.tri(p(-u,v),p(u,v),p(0,v),paint,WOOD)
    for(const s of [-1,1])m.tube(p(0,v),p(u*s,v),.049,.049,ivory,6,WOOD)
  }
  m.box(0,h+pitch*w*.5,0,.119,.061,d+.293,roof,STEEL)
}

function shed(site:CampusProps,u:number,v:number,turn:number,w:number,d:number,paint:number,roof:number){
  const p=vPoint(u,v),yaw=villageYaw+turn
  const h=fixture(site,p,yaw,m=>{
    const height=2.116
    m.box(0,.975,0,w,height+.166,d,paint,WOOD)
    m.box(0,.034,0,w+.139,.188,d+.159,0xafa497,STONE)
    for(const side of [-1,1]){
      for(const s of [-1,1])m.box(side*w*.5,1.053,s*d*.5,.079,2.146,.079,ivory,WOOD)
      for(let j=1;j<d/.169;j++)m.box(side*w*.5,1.071,j*.169-d*.5,.033,2.046,.034,paint,WOOD)
      for(let j=1;j<w/.169;j++)m.box(j*.169-w*.5,1.071,side*d*.5,.034,2.046,.033,paint,WOOD)
      m.box(side*.781,1.078,d*.5+.048,.083,2.011,.058,ivory,WOOD)
      m.box(side*.366,1.067,d*.5+.038,.71,1.93,.047,umber,WOOD)
      for(const z of [.22,1.897])m.box(side*.371,z,d*.5+.081,.703,.076,.051,ivory,WOOD)
      m.tube([side*.068,.24,d*.5+.085],[side*.686,1.919,d*.5+.085],.044,.044,ivory,4,WOOD)
      m.box(side*.076,1.058,d*.5+.088,.038,.143,.073,black,STEEL)
    }
    m.box(0,2.059,d*.5+.046,1.643,.108,.112,ivory,WOOD)
    gable(m,w,d,height,.257,paint,roof)
  })
  site.physics.outdoor.box(...p,w+.081,d+.103,yaw,h-.173,2.573)
}

// Open benches sit between the two lanes, tucked underneath square
// canopies at bocce and narrower lattice shelters at shuffleboard.
function canopy(site:CampusProps,u:number,v:number,a:number,h:number,wide:boolean){
  const w=wide?2.526:1.779,d=wide?2.38:.998
  const p=vPoint(u,v),yaw=villageYaw+a,bars=site.physics.outdoor
  const y=fixture(site,p,yaw,m=>{
    m.box(0,-.015,0,w-.043,.157,d-.056,0xa39c8e,STONE)
    const color=wide?0x806c50:0xe1d4b1
    for(const s of [-1,1])for(const r of [-1,1]){
      const x=s*(w/2-.161),z=r*(d/2-.158)
      m.box(x,h*.5-.13,z,.094,h+.049,.094,color,WOOD)
      m.box(x,.073,z,.138,.304,.138,black,STEEL)
      m.tube([x,h-.693,z],[x-s*.345,h-.234,z],.045,.045,color,4,WOOD)
    }
    for(const s of [-1,1]){
      m.box(0,h-.204,s*(d/2-.158),w-.139,.151,.097,color,WOOD)
      m.box(s*(w/2-.161),h-.204,0,.089,.151,d-.116,color,WOOD)
    }
    // Diagonal battens screen the rear without closing the sides.
    const span=w*.5-.175,base=.139,top=h-.288
    for(let i=-5;i<=5;i++)for(const s of [-1,1]){
      const z=-d*.5+.141+.023*s,mid=(base+top)*.5+.292*i
      const lo=Math.max(base,mid-span),hi=Math.min(top,mid+span)
      if(hi-lo>.069)m.tube([s*(lo-mid),lo,z],[s*(hi-mid),hi,z],.016,.016,color,4,WOOD,false)
    }
    gable(m,w,d,h-.107,.141,ivory,wide?0x706963:0xb9ad99)
  })
  bars.box(...p,w+.124,d+.16,yaw,y+h-.285,.341)
  bars.box(...local(...p,yaw,0,-d*.5+.15),w-.211,.094,yaw,y-.061,h)
  for(const s of [-1,1])for(const r of [-1,1]){
    bars.box(...local(...p,yaw,s*(w/2-.161),r*(d/2-.158)),.094,.094,yaw,y-.081,h)
  }
  bench(site,local(...p,yaw,0,wide?-.46:.11),yaw,w-.582,false)
}

function horseshoes(site:CampusProps){
  // Three pairs of sand squares, with the opposing stakes 40 feet apart.
  const yaw=villageYaw-.073
  for(let i=0;i<3;i++){
    const center=vPoint(1.19+3.624*i,87.638-.257*i)
    for(const s of [-1,1]){
      const p=local(...center,yaw,0,s*6.096)
      const y=fixture(site,p,yaw,m=>{
        m.box(0,-.051,0,1.712,.185,1.667,0xc4ab8b,SOIL)
        for(const r of [-1,1]){
          m.box(.859*r,.042,0,.06,.132,1.714,umber,WOOD)
          m.box(0,s===r?.117:.03,.837*r,1.729,s===r?.259:.094,.056,umber,WOOD)
        }
        m.tube([0,0,0],[0,.402,-.061*s],.018,.018,black,9,STEEL)
        m.tube([0,.32,-.049*s],[0,.404,-.062*s],.019,.019,ivory,9,STEEL)
      })
      site.physics.outdoor.circle(...p,.044,y-.076,.463)
    }
  }
}

export function lawnYard(site:CampusProps){
  for(const [u,v,a] of [[-49.09,81.773,.673],[-44.167,81.874,-.462],[-44.12,97.638,-.368],[-41.46,120.445,-.262]])
    picnicTable(site,vPoint(u,v),villageYaw+a,false,1.71)
  for(const [u,v,a,h,wide] of shelters)canopy(site,u,v,a,h,wide)
  bench(site,vPoint(-36.339,86.408),villageYaw+1.521,1.533)
  bench(site,vPoint(-9.684,87.395),villageYaw+1.521+Math.PI,1.531)
  shed(site,-13.141,94.608,Math.PI,3.566,2.281,0x917d65,0x59595d)
  shed(site,11.901,98.437,Math.PI,4.718,3.808,0x977657,0x8e6550)
  shed(site,-50.289,126.836,.226,6.361,4.688,0x847059,0x815e4c)
  horseshoes(site)
}
