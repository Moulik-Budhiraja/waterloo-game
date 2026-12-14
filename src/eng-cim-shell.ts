import {GLASS,LIGHT,PAINT,PLASTER,ROOF,SLATS,STEEL,STONE,type Batch,type V} from './mesh.ts'
import {distSq} from './geo.ts'
import {edgeFrame,type Edge,type Layout} from './layout.ts'
import {openings} from './joints.ts'
import {aperture} from './aperture.ts'
import {earthLocal} from './eng-east-plan.ts'
import {cim,cimEntry,cimUpper} from './eng-three-plan.ts'
import {half,pi} from './furniture.ts'

const west=17.414,east=15.128,plant=20.41
const edge=0x414c4d,frame=0x648e8d,metal=0xa59c87,teal=0x3e8085,shaded=0x706759
const north=57.837,south=89.476,length=south-north
const eastWall=42.615,centre=38.313,radius=eastWall-centre,spring=15.342
const curve=(t:number,z:number,r=radius):V=>[centre+r*Math.cos(t),spring+r*Math.sin(t),z]

// A laser cross-section through the CIM wing has three roof elevations.
// The vaulted glazing curves only to the east. Two exposed ducts turn
// over its top and descend onto the lower, east-facing office roof.
function barrel(m:Batch,g:Batch,detail:boolean){
  const count=12,bays=23
  const truss=(z:number,r:number,tube:number,c:number,finish=STEEL)=>{
    for(let j=0;j<count;j++)m.tube(curve(j*half/count,z,r),curve((j+1)*half/count,z,r),tube,tube,c,detail?8:5,finish)
  }
  const glass=(a:V,b:V,c:V,d:V)=>{
    if(detail)g.quad(m.world(...a),m.world(...b),m.world(...c),m.world(...d),0x80a8ab,64)
    else m.quad(a,b,c,d,0x50747b,GLASS)
  }
  for(let i=0;i<count;i++){
    const a=i*half/count,b=(i+1)*half/count
    glass(curve(a,north),curve(b,north),curve(b,south),curve(a,south))
    if(detail)m.tube(curve(a,north),curve(a,south),.036,.036,frame,5,STEEL)
  }
  const crown=curve(half,0)[1]
  glass([35.787,crown,south],[centre,crown,south],[centre,crown,north],[35.787,crown,north])
  m.box((centre+35.776)/2,crown,.5*(north+south),centre-35.776,.038,length,0x67777a,STEEL)
  m.box(eastWall,(spring+east)/2,(north+south)/2,.133,spring-east+.018,length,frame,STEEL)
  for(let j=0;j<=bays;j++){
    if(!detail&&j%3&&j!==bays)continue
    const z=north+length*j/bays
    truss(z,radius+.061,.067,frame)
    m.box(37.092,crown-.119,z,2.443,.295,.119,frame,STEEL)
  }
  for(const z of [60.952,85.981]){
    const pipe=.509,r=radius+.974
    truss(z,r,pipe,teal,PAINT)
    m.tube([centre,spring+r,z],[30.266,spring+r,z],pipe,pipe,teal,14,PAINT)
    m.tube([30.266,spring+r,z],[30.266,17.386,z],pipe,pipe,teal,14,PAINT)
    m.post(centre+r,east-.013,z,spring-east+.365,pipe,teal,12,pipe,PAINT)
    for(const x of [31.186,36.434,38.162])m.tube([x-.089,spring+r,z],[x+.089,spring+r,z],pipe+.051,pipe+.051,edge,12)
    m.post(30.266,17.376,z,.361,.595,edge,12)
  }
  for(const sign of [-1,1]){
    const z=sign===1?south:north
    for(let j=0;j<count;j++){
      const p=curve(j*half/count,z),q=curve((j+1)*half/count,z)
      const a:V=[p[0],east-.033,z],b:V=[q[0],east-.033,z]
      if(sign>0)glass(a,p,q,b)
      else glass(b,q,p,a)
      if(j%2===0)m.tube(a,p,.052,.052,frame,5)
    }
    const mid=(35.779+centre)/2
    m.box(mid,(crown+east)/2,z,centre-35.779,crown-east,.122,metal,63)
  }
}

// East and west are horizontal bands of reflective bronze glass with
// narrow brushed-metal panels. The south garage door is double height.
function side(m:Batch,g:Batch,l:Layout,e:Edge,n:number,detail:boolean){
  const {x,z,yaw:a,length:w}=e
  const y=cim.base+cim.stops[n-1],next=cim.base+cim.stops[n]
  const end=z===north||z===south
  const link=x>55.015
  const long=w>11,carBay=n===1&&(z===north||z===south)
  const bottom=n===1?cimEntry-2.371:y-.081
  const high=link?7.954:n===3?east:next-.081
  const edging=w<1.946
  m.frame(x,0,z,a,()=>{
    const panel=(left:number,right:number,b:number,t:number,c=metal,k=63)=>{
      if(left<=-w/2+.001)left-=.051
      if(right>=w/2-.001)right+=.051
      const u=(left+right)/2,width=right-left
      if(width<.009||t-b<.01)return
      m.face(u,(t+b)*.5,.078,width+.015,t-b+.014,c,k)
      if(detail)m.face(u,(t+b)*.5,-.091,width+.016,t-b+.017,0xe2e0db,PLASTER,pi)
      if(detail&&width>2.73&&t-b>.617)for(let j=1;j<Math.ceil(width/2.781);j++){
        m.face(left+j*width/Math.ceil(width/2.781),(t+b)/2,.081,.017,t-b,shaded,STEEL)
      }
    }
    const window=(left:number,right:number,sill:number,lintel:number,spacing:number,full=false)=>{
      const u=(left+right)/2,height=lintel-sill,width=right-left
      const n=Math.max(1,Math.round(width/spacing))
      if(detail)g.face(...m.world(u,(lintel+sill)*.5,.014),width,height,full?0x6e9fa3:0x716852,64,a+l.yaw)
      else m.face(u,(lintel+sill)*.5,.014,width,height,full?0x416970:0x48493f,GLASS)
      for(let j=0;j<=n;j++){
        if(!detail&&j%n)continue
        const t=left+j*width/n
        m.box(t,(sill+lintel)*.5,.017,full?.076:.039,height,.151,full?frame:edge,STEEL)
      }
      for(const h of [sill,lintel])m.box(u,h,.056,width+.036,.083,.134,full?frame:edge,STEEL)
      if(full)for(let h=sill+1.524;h<lintel-.093;h+=1.524)m.box(u,h,.054,width,.072,.134,frame,STEEL)
    }
    const band=(left:number,right:number)=>{
      if(right-left<.021)return
      if(edging||link||n===1){
        panel(left,right,bottom,high)
        return
      }
      const sill=y+.761,head=y+2.462
      panel(left,right,bottom,sill)
      window(left,right,sill,head,1.246)
      panel(left,right,head,high)
    }
    if(end&&long){
      const direction=Math.sign(Math.cos(a))
      const edges=[-w/2,...[26.19,31.19,35.797,eastWall].map(q=>direction*(q-x))].sort((a,b)=>a-b)
      edges.push(w/2)
      for(let j=1;j<edges.length;j++){
        const left=edges[j-1],right=edges[j],mid=x+direction*(left+right)/2
        if(mid>35.799&&mid<eastWall){
          if(n===1)panel(left,right,bottom,y+.198,0xaba699,STONE)
          window(left,right,n===1?y+.198:bottom,high,1.373,true)
        }else if(mid>26.193&&mid<31.19&&carBay){
          panel(left,right,bottom,y,0x90928e,STONE)
          panel(left,right,y,y+1.123,0x858e8d,SLATS)
          window(left,right,y+1.123,y+2.174,1.247)
          panel(left,right,y+2.174,high,0x858e8d,SLATS)
          for(const u of [left,right])m.box(u,(y+high)/2,.095,.109,high-y,.184,edge,STEEL)
        }else if(n===2&&z===south&&mid>31.19&&mid<35.797)panel(left,right,bottom,high)
        else band(left,right)
      }
    }else if(n===1&&x<21.077&&long){
      panel(-w/2,-4.962,bottom,high)
      panel(-4.962,.018,bottom,y+.919)
      window(-4.962,.018,y+.919,y+2.632,1.249)
      panel(-4.962,.018,y+2.632,high)
      panel(.018,w/2,bottom,high)
    }else band(-w/2,w/2)
    if(n===1&&long&&x!==55.014)m.box(0,cimEntry-.224,.061,w+.056,.453,.151,0x8a8782,STONE)
    if(n===3)m.box(0,east-.069,.017,w+.048,.189,.232,edge,STEEL)
  })
}

function roofs(m:Batch,g:Batch,detail:boolean){
  const z=(north+south)*.5
  m.horizontal(48.838,east,z,12.519,length,0x7b7973,ROOF)
  m.horizontal(26.51,west,z,10.899,length,0x73706b,ROOF)
  m.horizontal(33.861,east,z,4.278,length,0x81817a,ROOF)
  m.horizontal(58.816,7.954,87.451,7.633,2.661,0x6a6c69,ROOF)
  const box=(x:number,z:number,w:number,d:number,y:number,u:number)=>{
    const top=(y+u)*.5,h=u-y
    for(const s of [-1,1]){
      m.box(x+s*w*.5,top,z,.141,h,d,metal,63)
      m.box(x+s*w*.5,u,z,.204,.092,d+.187,edge,STEEL)
      m.box(x,top,z+s*d*.5,w,h,.141,metal,63)
      m.box(x,u,z+s*d*.5,w+.132,.092,.207,edge,STEEL)
    }
  }
  box(26.498,z,10.753,length-.114,east-.13,west)
  box(33.366,73.486,6.091,23.715,east,plant)
  m.horizontal(33.366,plant,73.486,6.091,23.715,0x7b7c75,ROOF)
  for(const s of [-1,1])m.box(33.39,18.943,73.486+s*11.871,5.754,.914,.083,edge,SLATS)
  if(detail)for(let j=0;j<14;j++){
    const x=32.839+(j%2)*.973,Z=63.786+Math.floor(j*.5)*3.118
    m.box(x,plant+.048,Z,.804,.093,1.591,shaded,STEEL)
  }
  barrel(m,g,detail)
}

export function cimSkin(m:Batch,g:Batch,l:Layout,detail:boolean){
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(const n of [1,2,3]){
      const gates=openings(l,n)
      for(const e of edgeFrame(cim.outline(n))){
        const a=m.indices.length,b=g.indices.length
        side(m,g,l,e,n,detail)
        for(const p of gates){
          if(distSq(...earthLocal(p.x,p.z),e.a,e.b)>.012)continue
          aperture(m,a,p,.471,2.804)
          aperture(g,b,p,.471,2.804)
        }
      }
    }
    roofs(m,g,detail)
    // South doorway, looking toward the 1830 corridor.
    m.box(39.162,6.941,89.882,2.581,.223,1.136,edge,STEEL)
    if(detail)m.box(39.162,6.815,89.927,.939,.046,.111,0xfff6d6,LIGHT)
    for(const x of [34.897,39.711])m.box(x,cimUpper+.04,north-.089,.112,.119,.311,frame,STEEL)
  })
}
