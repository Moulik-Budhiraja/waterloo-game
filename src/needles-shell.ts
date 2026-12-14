import {aperture} from './aperture.ts'
import {buildingPlate} from './building-plates.ts'
import {universityGlass} from './eng-court.ts'
import {earthLocal} from './eng-east-plan.ts'
import {distSq,type Pt} from './geo.ts'
import type {Signs} from './graphics.ts'
import {openings} from './joints.ts'
import {edgeFrame,type Layout,type Plan,type Edge} from './layout.ts'
import {Batch,BRICK,GLASS,PLASTER,ROOF,SLATS,STEEL,STONE} from './mesh.ts'
import {bridgeRise,needles,needlesTurn,nhBridge,nhChamber,nhMain,nhPatio,nhThird,senate,senateLocal} from './needles-plan.ts'

const black=0x393d3c,cap=0x99958e,cream=0xd2ccbf,old=0xa78369,fresh=0xac7154
const floors=needles.stops.map(y=>y+needles.base)

function elevation(m:Batch,g:Batch,l:Layout,n:number,e:Edge,i:number,near:boolean){
  const {x,z,length:w,yaw}=e
  const source=m.indices.length,second=g.indices.length
  const entries=openings(l,n).filter(t=>distSq(...earthLocal(t.x,t.z),e.a,e.b)<.003)
  const [u,v]=senateLocal(x,z)
  const north=v<34.731&&u>-.1&&u<33.77
  const glazed=n!==0&&(i===2||i===3||n===1&&(i===4||i===5)||i===4&&n>1)
  const west=n!==0&&i===0,short=n!==0&&i===1
  const color=n===0?0xaba497:north?fresh:old
  const bottom=floors[n]-.185,top=floors[n+1]-(n===3?0:.185)
  const bands:Pt[]=[]
  if(west){
    if(n===3)bands.push([.977,21.168])
    else for(const a of [1.18,8.485,15.791,23.096])bands.push([a,a+4.893])
  }else if(short&&n<3)bands.push([.76,2.723])
  else if(glazed)bands.push([0,i===3?Math.min(w,4.685):w])
  else if(entries.length&&w<4.54)bands.push([0,w])
  else if(north&&v<.106&&n===3){
    if(u<21.42)bands.push([.594,w-.725])
    else if(w>6.18)bands.push([.751,5.929])
  }else if(north&&w>6.531){
    const count=Math.round(w/6.919),span=w/count
    for(let j=0;j<count;j++)bands.push([.968+span*j,span*(j+1)-.968])
  }else if(n>0&&w>4.66){
    const count=Math.max(1,Math.round(w/13.729)),span=w/count
    for(let j=0;j<count;j++)bands.push([.411+span*j,span*(j+1)-.411])
  }
  m.frame(x,0,z,yaw,()=>{
    function wall(a:number,b:number,y:number,h:number,c=color,kind=n===0?STONE:BRICK,offset=.078){
      if(b-a<.006||h-y<.006)return
      const mid=(a+b-w)*.5
      m.face(mid,(y+h)/2,offset,b-a+.009,h-y+.005,c,kind)
      if(near){
        m.face(mid,(y+h)/2,-.138,b-a+.006,h-y+.005,n===0?0xb9b2ac:0xe2ddd3,PLASTER,Math.PI)
        for(const s of [a,b])m.face(s-w*.5,(y+h)*.5,(offset-.138)*.5,offset+.139,h-y,c,kind,(s===b?1:-1)*Math.PI/2)
      }
    }
    let t=0
    for(const [a,b] of bands){
      wall(t,a,bottom,top)
      const mid=(a+b-w)*.5,d=b-a
      const sill=glazed?.088:north?.746:1.119
      const lo=floors[n]+sill,hi=top-(glazed?.18:north?.406:.998)
      const spandrel=glazed||west&&n!==3||short
      const trim=spandrel?0x879699:color
      wall(a,b,bottom,lo,trim,spandrel?STEEL:BRICK,spandrel?-.011:.078)
      wall(a,b,hi,top,trim,spandrel?STEEL:BRICK,spandrel?-.011:.078)
      const count=Math.max(1,Math.round(d/(glazed?1.384:north?1.537:.972)))
      const step=d/count
      if(near)g.face(...m.world(mid,(lo+hi)*.5,-.023),d+.013,hi-lo+.005,north?0x9cbabb:0xb4c0bb,universityGlass,l.yaw+yaw)
      else m.face(mid,(lo+hi)*.5,-.023,d+.017,hi-lo+.007,north?0x3e6666:0x3f4748,GLASS)
      if(near){
        const y=spandrel?bottom:lo,h=spandrel?top:hi
        for(let k=0;k<=count;k++)m.box(a-w*.5+k*step,(y+h)/2,.022,.049,h-y+.018,.134,black,STEEL)
        for(const Y of north?[lo,hi-.839,hi]:[lo,hi])m.box(mid,Y,.018,d+.048,.06,.14,black,STEEL)
        if(spandrel)m.box(mid,bottom,.021,d+.04,.055,.134,black,STEEL)
        if(west||short){
          const A=west&&n===3
          if(n!==1)m.box(mid,hi+.069,.083,d+.316,.146,.205,cream,STONE)
          if(n!==2)m.box(mid,lo-.066,.085,d+.316,.133,.205,cream,STONE)
          for(const s of [-1,1])m.box(mid+(d*.5+.075)*s,(h+y)*.5,.086,.15,h-y,.216,cream,STONE)
          if(A){
            m.box(mid,hi-.094,.673,d,.073,1.372,0x587875,STEEL)
            for(let k=0;k<=count;k++)m.box(a-w*.5+k*step,hi-.15,.704,.068,.121,1.392,black,STEEL)
          }
        }
      }
      t=b
    }
    wall(t,w,bottom,top)
    if(n===1&&!glazed)m.box(0,bottom,.041,w+.06,.235,.191,cream,STONE)
    if(n===3){
      const h=north?14.843:14.076
      wall(0,w,top,h,glazed?0xb0bbc0:color,glazed?STEEL:BRICK)
      m.box(0,h,.059,w+.116,.119,.266,cap,STEEL)
    }
    if(n===1&&(i===4||i===5)){
      const y=floors[1]+3.006
      m.box(0,y,1.289,w+.342,.126,2.722,0x92afac,GLASS)
      for(const a of [0,1,2,3,4,5,6])m.box((a/6-.5)*w,y-.123,1.313,.067,.172,2.683,black,STEEL)
      m.box(0,y-.059,2.603,w+.413,.187,.118,black,STEEL)
    }
  })
  for(const gate of entries){
    aperture(m,source,gate,.58,2.833)
    aperture(g,second,gate,.58,2.833)
  }
}

// The expansion tops out in three stages, the high senate room,
// the L-shaped mechanical gallery and the low stair enclosure.
function crown(m:Batch,near:boolean){
  m.slab(nhMain,13.494,0xa5a49b,ROOF,[nhPatio,nhChamber])
  const [x,z]=senate(0,0)
  m.frame(x,0,z,needlesTurn,()=>{
    function block(a:number,b:number,c:number,d:number,height:number,kind:number,tone:number,start=13.491){
      const p=(a+c)*.5,q=(b+d)*.5
      m.box(p,(start+height)*.5,q,c-a,height-start,d-b,tone,kind)
      m.box(p,height,q,c-a+.152,.128,d-b+.152,0xa49f95,ROOF)
      if(near&&kind===STEEL){
        for(let u=a+.022;u<c;u+=1.977)m.box(u,(start+height)*.5,d+.01,.027,height-start,.028,cap,STEEL)
        for(let y=start+1.159;y<height;y+=1.211)m.box(p,y,d+.01,c-a,.025,.028,cap,STEEL)
      }
    }
    block(.039,.015,21.444,21.282,18.28,BRICK,fresh,15.823)
    for(const x of [.117,21.338])m.box(x,14.66,10.621,.207,2.358,21.25,fresh,BRICK)
    for(const z of [.108,21.16])m.box(10.721,14.66,z,21.438,2.358,.195,fresh,BRICK)
    block(.026,21.29,3.861,28.897,14.78,BRICK,fresh)
    block(21.455,.109,33.57,8.184,14.83,STEEL,cream)
    block(21.453,8.19,33.61,23.81,20.817,SLATS,0xaaa9a6)
    block(3.838,20.69,21.446,34.623,20.813,STEEL,0xc0c7ca)
    block(21.454,23.819,23.403,29.776,20.79,SLATS,0xafaead)
    if(near){
      for(const u of [1.233,6.086,10.939,15.792,20.645])m.box(u,18.366,10.882,.056,.083,20.979,cap,STEEL)
      for(const v of [10.158,13.822,17.491,21.15])m.box(27.67,20.947,v,10.606,.193,1.114,0xbebdb4,STEEL)
    }
  })
  // The old wing has a sunken open terrace over the second floor.
  for(const e of edgeFrame(nhPatio))m.frame(e.x,0,e.z,e.yaw,()=>{
    m.box(0,13.66,0,e.length,.491,.213,old,BRICK)
    m.box(0,13.941,0,e.length+.064,.076,.263,cream,STEEL)
  })
  for(const [x,z,w,d,h] of [[-230.06,190.319,5.421,5.11,15.363],[-198.201,225.151,6.017,2.921,15.773]]){
    m.box(x,(h+13.492)*.5,z,w,h-13.492,d,cap,SLATS)
    m.box(x,h,z,w+.144,.149,d+.144,cream,STEEL)
  }
}

function walkway(m:Batch,g:Batch,l:Layout,near:boolean){
  m.slab(nhBridge,15.458,0xa7a8a1,ROOF)
  m.slab(nhBridge,15.311,0xdadcd9,STEEL,[],true)
  for(const [i,e] of edgeFrame(nhBridge).entries()){
    if(i===2||i===5)continue
    const w=e.length,yaw=e.yaw
    const bays=Math.max(1,Math.round(w/1.447)),step=w/bays
    const y=(t:number)=>nhThird+bridgeRise(e.a[0]+t*(e.b[0]-e.a[0]),e.a[1]+t*(e.b[1]-e.a[1]))-.416
    m.frame(e.x,0,e.z,yaw,()=>{
      m.box(0,15.503,0,w+.153,.411,.229,0x999b99,STEEL)
      for(let k=0;k<bays;k++){
        const a=-w*.5+step*k,b=a+step,u=(a+b)*.5,y0=y(k/bays),y1=y((k+1)/bays),bottom=11.469,top=15.303
        m.quad([a,y0,0],[b,y1,0],[b,bottom,0],[a,bottom,0],0x9dabae,STEEL)
        m.quad([b,y1,-.087],[a,y0,-.087],[a,bottom,-.087],[b,bottom,-.087],0xd2d4d0,STEEL)
        if(near)g.face(...m.world(u,(bottom+top)/2,-.031),step+.007,top-bottom,0xafc5ce,universityGlass,l.yaw+yaw)
        else m.face(u,(bottom+top)*.5,-.034,step+.007,top-bottom+.016,0x567581,GLASS)
        if(near){
          m.box(a,(top+y0)/2,0,.081,top-y0,.228,cream,STEEL)
          m.box(u,bottom,0,step+.027,.087,.178,black,STEEL)
        }
      }
    })
  }
  const [a,b,c,d,e,f]=nhBridge
  const y=(p:Pt):[number,number,number]=>[p[0],nhThird+bridgeRise(...p)-.378,p[1]]
  m.quad(y(a),y(f),y(e),y(b),0xb5b0a7,STONE)
  m.slab([b,c,d,e],nhThird+bridgeRise(...c)-.378,0xb5b0a7,STONE,[],true)
}

export function needlesSkin(m:Batch,g:Batch,l:Layout,plan:Plan,near:boolean,signs?:Signs){
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(let n=0;n<=3;n++)edgeFrame(needles.outline(n)).forEach((e,i)=>{
      if(n!==3||i<nhMain.length||i===nhMain.length+5)elevation(m,g,l,n,e,i,near)
    })
    crown(m,near)
    walkway(m,g,l,near)
    if(near&&signs)for(const [x,z] of [[-243.628,177.855],[-238.397,213.424],[-195.721,233.29]])
      buildingPlate(m,signs,l,needles.grade,x,z)
  })
}
