import {needlesSkin} from './needles-shell.ts'
import {Batch,BRICK,GLASS,PLASTER,ROOF,SLATS,STEEL,STONE,tint} from './mesh.ts'
import {distSq,random,type Pt} from './geo.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'
import {aperture} from './aperture.ts'
import {openings} from './joints.ts'
import {facadeOpenings} from './eng-windows.ts'
import {earthLocal} from './eng-east-plan.ts'
import {biology1,biology2,chemistry,scienceSection} from './science-plan.ts'
import {buildingPlate} from './building-plates.ts'
import {stcSkin} from './stc-shell.ts'
import {plantHouse} from './greenhouse.ts'
import {universityGlass} from './eng-court.ts'
import type {Signs} from './graphics.ts'

const cement=0xbeb5a5,steel=0x777b79,trim=0xd4d2c9,drip=0x9e9b8e
type Section=typeof biology1

function wall(m:Batch,g:Batch,l:Layout,plan:Plan,s:Section,n:number,e:Edge,near:boolean){
  const {length:w,x,z}=e,one=s===biology1,two=s===biology2,chem=s===chemistry
  if(one&&n===2&&z>165.54)return
  const party=one&&x< -145.8&&z>=87.93&&z<=110.754||two&&x> -154.79&&z>87.94&&z<=110.752
  const entry=openings(l,n).filter(t=>distSq(...earthLocal(t.x,t.z),e.a,e.b)<.002)
  const door=entry.find(t=>!('peer'in t))
  const base=s.base+s.stops[n-s.first],sill=door?door.y-.025:base
  const bottom=n===1?-1.351:base-.161
  const top=n===3?s.roof:s.base+s.stops[n+1-s.first]-.158
  const col=chem?0xab755b:one?0xaa846a:0xb29472
  const first=m.indices.length,second=g.indices.length
  const rng=random(3011+n*3541+Math.round(x*141+z*123))
  let bays:Pt[]=party||w<1.22?[]:facadeOpenings(plan.data.assembly?.[s.ref+'-'+n],e,chem?.317:two&&z>110.74?.421:.093,.653)
  if(door&&w<4)bays=[[.101,w-.101]]
  if(one&&n===1&&z>166.12)bays=[]
  // The solid end of 366A/B and the return above the loading lane
  // have continuous contoured masonry behind a setback in the hatch.
  if(one&&n===3&&x> -122.091)bays=bays.filter(([a,b])=>e.a[1]-(a+b)*.5>87.88)
  if(chem&&n>1&&z< -12.64&&x> -39.384)bays=[]
  if(two&&Math.abs(x+158.239)<.03)bays=[]
  if(chem&&n===1&&x>=-33.112)bays=[]
  m.frame(x,0,z,e.yaw,()=>{
    function skin(u:number,v:number,a:number,b:number,c:number,kind=BRICK,depth=.056){
      if(v-u<.003||b-a<.003)return
      const middle=(u+v-w)*.5
      m.face(middle,(b+a)*.5,depth,v-u+.007,b-a+.006,c,kind)
      if(near)m.face(middle,(b+a)*.5,-.142,v-u+.01,b-a+.008,kind===BRICK?0xd2bda3:0xd4d1cc,PLASTER,Math.PI)
    }
    let at=0
    for(const [u,v] of bays){
      const d=v-u,mid=(u+v-w)*.5
      skin(at,u,bottom,top,col)
      const doorway=door&&door.t>=u-.2&&door.t<=v+.2
      const height=top-base
      const a=doorway?sill+.103:base+(chem?.905:.756),b=Math.min(top-.218,doorway?sill+2.998:base+Math.min(height-.41,chem?2.875:2.883))
      skin(u,v,bottom,a,chem?col:cement,chem?BRICK:STONE,-.013)
      skin(u,v,b,top,chem?col:cement,chem?BRICK:STONE,-.013)
      const count=chem||doorway?Math.max(1,Math.round(d/1.011)):d<1.177?1:2*Math.round(d/1.569)
      const pitch=d/count
      for(let j=0;j<count;j++){
        const t=u-w*.5+(j+.5)*pitch
        if(near)g.face(...m.world(t,(a+b)*.5,-.072),pitch+.005,b-a+.006,0xc1cecd,universityGlass,l.yaw+e.yaw)
        else m.face(t,(a+b)*.5,-.058,pitch+.008,b-a+.006,tint(0x546975,.73+.64*rng()),GLASS)
        if(near&&j)m.box(t-pitch*.5,(a+b)*.5,-.038,!chem&&j%2===0?.093:.056,b-a+.086,.099,trim,STEEL)
      }
      if(near){
        const cross=doorway?b-.361:base+(chem?2.223:1.951)
        for(const sign of [-1,1]){
          m.box(mid+sign*d*.5,(a+b)*.5,-.044,.079,b-a+.097,.166,trim,STEEL)
          m.box(mid+sign*(d*.5+.032),(top+bottom)*.5,.021,.063,top-bottom,.198,col,BRICK)
        }
        for(const y of [a,cross,b])m.box(mid,y,-.041,d+.044,.061,.127,trim,STEEL)
        if(!doorway){
          m.box(mid,a-.055,.014,d+.077,.103,.256,drip,STONE)
          if(!chem)m.box(mid,base-.144,.019,d+.028,.07,.148,drip,STONE)
        }
      }
      at=v
    }
    skin(at,w,bottom,top,col)
    if(n===1)m.box(0,sill-.283,.041,w+.024,.491,.138,0x948a7c,STONE)
    if(n===3)m.box(0,top,.014,w+.114,.142,.222,steel,STEEL)
  })
  for(const gate of entry){
    aperture(m,first,gate,.58,2.833)
    aperture(g,second,gate,.58,2.833)
  }
}

// Main air handling units, exhaust stacks and the low roof over the
// loading lane. Heights use the same datum as the public entrances.
function roof(m:Batch,s:Section,near:boolean){
  const y=s.roof
  m.slab(s.outline(3),y-.026,0xa4a199,ROOF)
  function enclosure(x:number,z:number,u:number,v:number,h:number){
    m.box((x+u)/2,(y+h)/2,(z+v)/2,u-x,h-y,v-z,0x979691,SLATS)
    m.box((x+u)/2,h,(z+v)/2,u-x+.211,.173,v-z+.211,0xbab5a9,ROOF)
    if(near)for(const a of [x,u])for(const b of [z,v])m.box(a,(y+h)/2,b,.144,h-y,.144,steel,STEEL)
  }
  function fan(x:number,z:number,r:number,y:number){
    m.post(x,y,z,.78,r,0xa4a69d,12,r*.918,STEEL)
    m.post(x,y+.755,z,.099,r*.809,0x373c3f,12,r*.753,STEEL)
    if(near)for(let i=0;i<4;i++)m.box(x,y+.878,z,.051,.038,r*1.608,steel,STEEL,i*.7854)
  }
  if(s===chemistry){
    enclosure(-74.35,-1.82,-39.86,11.37,19.338)
    enclosure(-60.441,-5.163,-54.571,16.864,17.961)
    enclosure(-80.23,-17.15,-73.71,-11.76,15.616)
    m.box(-31.442,5.333,-.824,4.45,.171,23.654,0xa9a6a0,ROOF)
    m.box(-65.132,5.333,18.57,10.267,.171,3.593,0xaea99d,ROOF)
    m.box(-96.652,9.093,4.621,4.224,.195,12.588,0xa5a39f,ROOF)
    m.box(-97.486,9.093,15.744,3.943,.195,9.675,0xa5a39f,ROOF)
    for(const x of [-73.202,-60.686,-46.331,-43.866])fan(x,8.892,.662,19.322)
    for(let i=0;i<4;i++)m.box(-51.912+i*.808,19.694,.42,.583,.652,4.59,trim,STEEL,-.391)
  }else if(s===biology2){
    enclosure(-217.9,95.703,-156.977,100.356,15.11)
    for(const z of [94.51,101.511]){
      m.box(-187.521,13.755,z,58.21,.94,1.411,0xbdbbb4,STEEL)
      for(let j=0;j<7;j++){
        const x=-213.038+j*8.769
        m.box(x,14.422,z,2.001,2.331,2.132,steel,SLATS)
        fan(x,z,.828,15.531)
      }
    }
  }else{
    enclosure(-138.93,91.315,-127.2,112.67,17.521)
    enclosure(-136.143,120.322,-131.236,148.28,14.642)
    for(const z of [95.785,103.698,108.593])fan(-132.852,z,1.533,17.49)
    for(const x of [-138.711,-129.611])m.box(x,13.557,133.36,1.381,.974,32.721,trim,STEEL)
    m.box(-134.535,9.246,160.65,13.12,.173,11.17,0xaca79e,ROOF)
    m.box(-120.722,5.327,175.121,1.605,.158,5.159,steel,ROOF)
  }
}

export function scienceSkin(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean,signs?:Signs){
  const s=scienceSection(l.b)!
  if(s.ref==='STC')return stcSkin(m,g,l,plan,near,signs)
  if(s.ref==='NH')return needlesSkin(m,g,l,plan,near,signs)
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(let n=1;n<=3;n++)for(const e of edgeFrame(s.outline(n)))wall(m,g,l,plan,s,n,e,near)
    roof(m,s,near)
    if(s===biology1)plantHouse(m,g,near)
    if(!near||!signs)return
    const blades=s===biology2?[[-220.58,95.867],[-154.32,87.934]]:s===biology1?[[-122.08,87.469],[-122.08,111.285],[-129.132,155.119]]:
      [[-87.062,20.425],[-48.665,-17.267],[-89.291,-15.79]]
    for(const [x,z] of blades)buildingPlate(m,signs,l,s.grade,x,z)
  })
}
