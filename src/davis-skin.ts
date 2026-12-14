import type {Layout,Edge} from './layout.ts'
import {strips} from './layout.ts'
import {hallRoof,entryColumns,cladding,davisObstacles} from './davis-front.ts'
import {dcWorld,dcYaw,dcOrigin,dcLocal,dcElevations,gallerySides,vaultHeight,davisWorld,davisOrigin,davisLocal,davisEntry,ventZ} from './davis-plan.ts'
import {eastSection} from './eng-east-plan.ts'
import {Batch,GLASS,PLASTER,ROOF,SLATS,STEEL,STONE,LIGHT,PAINT,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {pi,half,ink,ivory,silver} from './furniture.ts'
import {aperture} from './aperture.ts'
import {boxRing,local,type Pt,type Ring} from './geo.ts'
import type {Physics} from './physics.ts'

const frame=0x667d83,steel=0xadb7b8,glassTint=0x456e72,coral=0xb51927
const sand=0xc1b394,slate=0x4b585a,flute=0xc4b7a0,silvered=0xd3c4ab,fascia=0x394244
const radius=4.061,spring=vaultHeight-radius
const body=11.139
const ground=dcElevations[2]
const pCurve=(u:number,a:number,r=radius):V=>[u,spring+r*Math.sin(a),-radius+r*Math.cos(a)]
const capBlue=0x365c62

function truss(m:Batch,x:number,end:number,near:boolean,cut=false){
  if(near){
    const y=cut?2.826:0
    m.post(x,.03+y,.096,spring-y,.052,frame,7)
    for(let i=0;i<9;i++){
      m.tube(pCurve(x,i*pi/18,radius+.053),pCurve(x,(i+1)*pi/18,radius+.053),.055,.055,steel,5)
    }
    m.box(x,(spring+y)*.5,-.165,.075,spring-y,.391,frame)
    m.box(x,(spring+y)*.5,.027,.063,spring-y,.059,steel)
  }
  if(end<.01)return
  const c=0x9cbfc1
  m.post(x,.018,.759,spring-.011,.494,c,16,.494,PAINT)
  m.post(x,.011,.757,.74,.543,capBlue,16,.546,STEEL)
  for(const y of [.831,3.818,7.276,10.281]){
    m.post(x,y,.758,.096,.525,0x394343,16,.525,STEEL)
    m.box(x,y+.038,.361,.415,.207,.661,frame)
  }
  for(let j=0;j<13;j++){
    m.tube(pCurve(x,j*pi/26,radius+.757),pCurve(x,(j+1)*pi/26,radius+.757),.493,.493,c,14,PAINT)
  }
  m.tube([x,vaultHeight+.761,-radius],[x,vaultHeight+.761,-7.521],.493,.493,c,14,PAINT)
  m.tube([x,vaultHeight+.761,-7.516],[x,vaultHeight-.736,-7.517],.486,.486,capBlue,14)
  for(const z of [-4.218,-6.212])m.tube([x,vaultHeight+.761,z],[x,vaultHeight+.761,z-.116],.561,.561,slate,14)
}

// Two continuous glazed streets. The lower wings partly conceal the vertical
// glazing. Its rolled edge and exposed ducts run the full length of the roof.
function vaulted(m:Batch,glass:Batch,near:boolean,side:number,cim:boolean,base:number,vents:number[]){
  const start=cim?58.924:-87.391,last=cim?90.369:33.295
  const z=(start+last)*.5,w=last-start
  const x=side<0?.661:43.074,a=dcYaw+side*half,pos=(cim?dcWorld:davisWorld)(x,z)
  const place=(target:Batch,draw:()=>void)=>target.frame(pos[0],base,pos[1],a,draw)
  const opening=davisEntry.z
  const low=(v:number)=>cim?(v<82?body:body):v< -74.851?body:v< -32.873?0:v< -17.631?3.886:v< -6.645?7.735:body
  const localU=(v:number)=>side*(z-v)
  const count=Math.round(w/1.643)
  const marks=[start,last]
  if(cim)for(let i=1;i<count;i++)marks.push(start+i*w/count)
  else for(let i=-39;i<=47;i++){
    const at=opening+1.651*i
    if(at>start+.21&&at<last-.21)marks.push(at)
  }
  if(!cim)marks.push(-74.851,-32.873,-17.631,-6.645)
  marks.sort((a,b)=>a-b)
  const entranceU=localU(opening)
  function fill(b:Batch){
    for(let i=0;i<marks.length-1;i++){
      const z1=marks[i],z2=marks[i+1]
      const x1=localU(z1),x2=localU(z2)
      const u=(x1+x2)*.5
      const bottom=low((z1+z2)/2)
      const style=near?(cim?64:165):GLASS
      if(z2-z1<.004)continue
      b.face(u,(spring+bottom)*.5,0,z2-z1,spring-bottom,glassTint,style)
      for(let j=0;j<9;j++){
        const A=j*pi/18,B=(j+1)*pi/18
        const l=Math.min(x1,x2),r=Math.max(x1,x2)
        b.quad(pCurve(l,A),pCurve(r,A),pCurve(r,B),pCurve(l,B),glassTint,style)
      }
    }
  }
  const target=near?glass:m,idx=target.indices.length
  place(target,()=>fill(target))
  if(!cim){
    const p=davisWorld(x,opening)
    aperture(target,idx,{x:p[0],z:p[1],w:davisEntry.w+.03,y:base,yaw:a},.26,davisEntry.h+.027)
    for(const h of [0,2.801]){
      const [qx,qz]=davisWorld(x,-59.618)
      aperture(target,idx,{x:qx,z:qz,w:21.532,y:base+h,yaw:a})
    }
  }
  place(m,()=>{
    for(const [j,v] of marks.entries()){
      if(!near&&j%3!==0)continue
      const x=localU(v)
      const y=low(v)
      if(y===0)truss(m,x,0,near,Math.abs(x-entranceU)<1.48||v>-70.35&&v<-48.875)
      else{
        m.box(x,(y+spring)*.5,0,.077,spring-y,.146,frame)
        for(let i=0;i<9;i++)m.tube(pCurve(x,i*pi/18,radius+.028),pCurve(x,(i+1)*pi/18,radius+.028),.05,.05,frame,5)
      }
    }
    if(!cim&&near)for(const v of [-73.32,-66.99,-60.15,-53.933,-47.94,-44.174,-37.667,-33.146]){
      const base=v>-70.35&&v<-48.875?5.621:0
      m.box(localU(v),6.116+base*.5,-.236,.144,12.232-base,.231,steel)
    }
    m.box(0,spring,.042,w,.089,.112,steel)
    if(near)for(let j=1;j<9;j++){
      const p=pCurve(0,j*pi/18,radius+.021)
      m.box(0,p[1],p[2],w,.051,.069,frame)
    }
    if(!cim)for(const [j,y] of [1.331,2.167,3.526,4.397,5.782,7.192,8.064,9.449,10.833].entries()){
      if(y>5.61)m.box(localU(-53.861),y,0,41.998,.085,.174,steel)
      else if(y>2.53)m.box(localU(-40.876),y,0,15.987,.085,.174,steel)
      else for(const end of [-48.883,-32.873]){
        const nail=entranceU+Math.sign(localU(end)-entranceU)*(davisEntry.w*.5)
        m.box((localU(end)+nail)*.5,y,0,Math.abs(localU(end)-nail),.081,.177,steel)
      }
      if(j>=3&&near){
        const col=j%3?0x477d78:0x355d61
        m.box(localU(-53.861),y-.092,-.104,42.017,.079,.027,col)
      }
    }
    for(const v of vents)truss(m,localU(v),1,false)
    m.box(0,vaultHeight-.12,-4.171,w,.243,.291,frame,STEEL)
    m.box(0,vaultHeight-.142,-7.085,w,.308,6.176,0x777570,ROOF)
    m.box(0,vaultHeight-.079,-9.982,w,.393,.136,slate,STEEL)
    m.box(0,(body+vaultHeight)/2,-9.962,w,vaultHeight-body,.146,0x837c6c,SLATS)
    if(near){
      for(let i=0;i<Math.round(w/2.491);i++){
        const u=(i+.5)*2.491-w/2
        m.box(u,14.67,-7.075,.221,2.662,6.046,0x8d8b81)
        m.box(u,13.364,-7.423,.283,.365,5.271,0x525757)
      }
    }
  })
}
// Aluminium strip cladding and recessed bands of bronze glass.
function stripFacade(m:Batch,g:Batch,e:Edge,bottom:number,h:number,near:boolean,pass=false){
  const w=e.length
  for(const [from,to] of strips(e)){
    const s=to-from,x=(from+to-w)/2
    if(s<=.011)continue
    const low=pass?0:bottom
    const column=(u:number,y1:number,y2:number,offset:number,w:number,d:number,col:number,kind=0)=>m.box(u,(y2+y1)*.5,offset,w,y2-y1,d,col,kind)
    let current=low
    const tiers=[ground,7.539,body].filter(v=>v>low+.2&&h>=v-.253)
    for(const [j,cap] of tiers.entries()){
      const base=current
      const winLo=base+(base<.1?.334:.879),winHi=base<.1?2.757:base+2.368
      if(base<.1&&h<=4.34){
        const count=Math.ceil(s/3.85)
        for(let k=0;k<count;k++){
          const width=s/count,u=x+(k-(count-1)/2)*width
          column(u,0,2.593,0,width+.009,.221,sand,PLASTER)
          column(u+.061,.055,2.413,.131,width*.358,.05,0x514e3b,GLASS)
          column(u+.062,.055,2.421,.171,.045,.06,fascia)
        }
        current=2.584
        break
      }
      column(x,base,winLo,.028,s,.254,flute,63)
      if(near)g.face(...m.world(x,(winLo+winHi)*.5,-.003),s,winHi-winLo,glassTint,165,e.yaw)
      else m.face(x,(winLo+winHi)*.5,0,s,winHi-winLo,0x5b6461,GLASS)
      const count=Math.max(1,Math.round(s/1.387))
      if(near)for(let u=0;u<=count;u++)column(x-s*.5+s*u/count,winLo,winHi,.076,.056,.113,steel)
      column(x,winHi,cap,.048,s,.188,silvered,63)
      for(const y of [winLo,winHi])m.box(x,y,.124,s,.061,.162,fascia,STEEL)
      current=cap
    }
    if(h>current)column(x,current,h,.039,s,.217,silvered,63)
    m.box(x,h,.039,s+.048,.159,.346,fascia,STEEL)
  }
  if(e.door){
    const x=e.door.t-w/2
    m.box(x,(h+2.791)/2,.03,e.door.w,h-2.792,.176,flute,63)
  }
}

function cap(m:Batch,glass:Batch,base:number,near:boolean,cim:boolean,back:boolean) {
  const v=cim?(back?58.921:90.427):back?-87.391:33.294
  const pos=(cim?dcWorld:davisWorld)(0,v),a=dcYaw+(back?pi:0),s=back?-1:1
  const push=(b:Batch,x:number,y:number,w:number,h:number)=>{
    if(near)glass.face(...b.world(x,y,0),w,h,glassTint,64,a)
    else b.face(x,y,0,w,h,glassTint,GLASS)
  }
  const start=m.indices.length,clear=glass.indices.length
  m.frame(pos[0],base,pos[1],a,()=>{
    const left=cim?21.646:.687,right=43.099
    const x=(left+right)*.5*s,width=right-left
    if(!(back&&!cim)){
      push(m,x,body*.5,width,body)
      const n=Math.round(width/1.315)
      for(let i=0;i<=n;i++)m.box(x+width*(i/n-.5),body*.5,.042,.071,body,.177,frame,STEEL)
      for(let j=0;j<8;j++)m.box(x,.217+j*1.451,.046,width,.093,.153,steel,STEEL)
    }
    for(const i of cim?[1]:[0,1]){
      const x=gallerySides[i]*s,dir=i===0?s:-s
      const y=body-.113
      for(let j=0;j<9;j++){
        const l=radius*(1-Math.cos(j*pi/18)),r=radius*(1-Math.cos((j+1)*pi/18))
        const h=spring+radius*Math.sin(j*pi/18),k=spring+radius*Math.sin((j+1)*pi/18)
        const a:V=[x+l*dir,y,0],b:V=[x+r*dir,y,0],c:V=[x+r*dir,k,0],d:V=[x+l*dir,h,0]
        m.quad(a,b,c,d,flute,63);m.quad(b,a,d,c,slate,STEEL)
        m.tube(c,d,.114,.114,frame,6)
      }
      m.box(x+dir*7.035,(y+vaultHeight)/2,0,5.993,vaultHeight-y,.229,flute,63)
      m.box(x+dir*7.024,14.933,.139,5.898,.891,.083,slate,SLATS)
    }
  })
  return [start,clear]
}
function detailRoof(m:Batch,outer:Ring,cim:boolean,near:boolean){
  if(!cim){
    for(const s of [-1,1])hallRoof(m,near,s)
    m.horizontal(21.881,15.751,-41.914,27.072,17.985,0x817d76,ROOF)
    for(const z of [-50.822,-32.915])m.box(21.822,13.464,z,24.235,4.689,.237,silvered,63)
    const roof=[...outer.slice(12,24)]
    m.slab(roof,body,0x636662,ROOF)
    for(const side of [-1,1]){
      const x=side<0?-5.252:49.249
      for(const [z,d,h] of [[-25.238,15.31,3.881],[-12.138,10.988,7.723],[13.38,40.084,body]]){
        m.horizontal(x,h,z,12.193,d,0x615f57,ROOF)
        if(z<0)m.box(x,h+1.324,z+d*.5,12.176,2.693,.142,0x8b8878,63)
      }
    }
  }else{
    for(const [x,w] of [[27.981,12.634],[49.106,12.237]])m.horizontal(x,body,74.647,w,31.479,0x77736b,ROOF)
    m.horizontal(59.271,7.579,88.279,8.562,2.044,slate,ROOF)
  }
  for(const [z,d] of cim?[[74.652,31.518]]:[[-67.339,38.927],[.01,66.567]]){
    m.horizontal(cim?27.848:21.926,body,z,cim?12.218:24.232,d,0x6f6d68,ROOF)
  }
}
export function davisSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {b}=l,cim=b.ref==='CIM',base=b.base
  const start=m.indices.length,clear=g.indices.length
  const outer=b.p.map(q=>(cim?dcLocal:davisLocal)(...q))
  const origin=cim?dcOrigin:davisOrigin
  const top=cim?[60.789,82.281,89.739]:ventZ
  vaulted(m,g,near,1,cim,base,top)
  if(!cim)vaulted(m,g,near,-1,false,base,top)
  cap(m,g,base,near,cim,true)
  cap(m,g,base,near,cim,false)
  m.frame(origin[0],base,origin[1],dcYaw,()=>detailRoof(m,outer,cim,near))
  for(const [i,e] of l.edges.entries()){
    const w=e.length
    m.frame(e.x,base,e.z,e.yaw,()=>{
      m.face(0,-2.996,-.03,w+.02,6.021,0x838a87,STONE)
      if(cim){
        if([0,9].includes(i))return
        if(i===2||i===8){
          const space=w-21.448
          const at=(i===2?1:-1)*(w-space)/2
          m.box(at,5.549,0,space,11.093,.21,flute,63)
          for(const y of [2.081,5.622,9.165])m.box(at,y,.131,space,1.441,.047,glassTint,GLASS)
          return
        }
        if(i===5){
          m.box(0,5.179,0,w,4.846,.136,flute,63)
          for(const s of [-1,1])m.box(s*(w/2-.051),1.42,0,.131,2.869,.193,ink)
          return
        }
        stripFacade(m,g,e,0,i===4||i===6?7.599:body,near)
        return
      }
      if(i===3||i===31){
        const x=e.door!.t-w/2
        m.frame(x,0,0,0,()=>entryColumns(m,near,i===3?1:-1))
        return
      }
      if([4,5,6,7,8,9,10,24,25,26,27,28,29,30].includes(i)){
        cladding(m,e,i,near);return
      }
      if(i===11||i===23||i===37)return
      if(i===1||i===35){
        const overlaps=i===1
        const draw=(z0:number,z1:number,h:number)=>{
          const z=(z0+z1)/2,s=z1-z0
          const u=overlaps?.20148-z:z-10.43745
          m.frame(u,0,0,0,()=>stripFacade(m,g,{...e,length:s},0,h,near))
        }
        if(overlaps)draw(-32.931,-17.631,3.882)
        draw(overlaps?-17.631:-12.462,-6.645,7.721)
        draw(-6.645,33.28,body)
        return
      }
      if(i===36||i===0){
        const span=i===36?11.83:12.56
        m.frame((i===36?-1:1)*(w-span)/2,0,0,0,()=>stripFacade(m,g,{...e,length:span},0,body,near))
        return
      }
      stripFacade(m,g,e,0,i===2||i===32||i===33?3.884:i===34?7.721:body,near)
    })
  }
  // Window panels on the south ends run across both links. Only cut
  // triangles close to that wall so the atrium on the far side stays intact.
  for(const e of l.edges)for(const portal of [e.link,e.upperLink])if(portal){
    aperture(m,start,portal,1.077)
    aperture(g,clear,portal,1.077)
  }
}
export function davisPosts(phy:Physics,l:Layout) {
  const cim=l.b.ref==='CIM'
  if(cim&&eastSection(l.b))return
  if(!cim)davisObstacles(phy,l)
  for(const s of cim?[1]:[-1,1])for(const v of cim?[60.789,82.281,89.739]:ventZ){
    if(!cim&&(v>=-32.861||v< -72))continue
    const p=(cim?dcWorld:davisWorld)((s<0?.661:43.074)+.752*s,v)
    phy.outdoor.circle(...p,.504,l.b.base-.3,12.648)
  }
}
