import type {Layout,Edge} from './layout.ts'
import {strips} from './layout.ts'
import {dcWorld,dcYaw,dcOrigin,dcLocal,dcElevations,gallerySides,vaultHeight} from './davis-plan.ts'
import {eastSection} from './eng-east-plan.ts'
import {Batch,GLASS,PLASTER,ROOF,SLATS,STEEL,STONE,LIGHT,PAINT,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {pi,half,ink,ivory,silver} from './furniture.ts'
import {aperture} from './aperture.ts'
import {boxRing,local,type Pt,type Ring} from './geo.ts'
import type {Physics} from './physics.ts'

const frame=0x619390,steel=0xadbdb8,glassTint=0x456e72,coral=0xb51927
const sand=0xc1b394,slate=0x4b585a,flute=0x918a75,silvered=0xa69f89,fascia=0x394244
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
  const c=0x347981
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
  const x=side<0?.661:43.074,a=dcYaw+side*half,pos=dcWorld(x,z)
  const place=(target:Batch,draw:()=>void)=>target.frame(pos[0],base,pos[1],a,draw)
  const opening=side>0?-40.792:-39.602
  const low=(v:number)=>cim?(v<82?body:body):v< -74.851?body:v< -32.873?0:v< -17.631?3.886:v< -6.645?7.735:body
  const localU=(v:number)=>side*(z-v)
  const count=Math.round(w/1.386)
  const marks=[start,last,...Array.from({length:count-1},(_,i)=>start+(i+1)*w/count)]
  if(!cim)marks.push(-74.851,-32.873,-17.631,-6.645)
  marks.sort((a,b)=>a-b)
  const entranceU=localU(opening)
  function fill(b:Batch){
    for(let i=0;i<marks.length-1;i++){
      const z1=marks[i],z2=marks[i+1]
      const x1=localU(z1),x2=localU(z2)
      const u=(x1+x2)*.5
      const bottom=low((z1+z2)/2)
      const style=near?64:GLASS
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
    const p=dcWorld(x,opening)
    aperture(target,idx,{x:p[0],z:p[1],w:3.292,y:base,yaw:a})
    for(const h of [0,2.801]){
      const [qx,qz]=dcWorld(x,-59.618)
      aperture(target,idx,{x:qx,z:qz,w:21.532,y:base+h,yaw:a})
    }
  }
  place(m,()=>{
    for(const [j,v] of marks.entries()){
      if(!near&&j%3!==0)continue
      const x=localU(v)
      const y=low(v)
      if(y===0)truss(m,x,0,near,Math.abs(x-entranceU)<1.655||v>-70.35&&v<-48.875)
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
    if(!cim)for(let j=0;j<8;j++){
      const y=1.42+j*1.398
      if(y>5.61)m.box(localU(-53.861),y,0,41.998,.085,.174,steel)
      else if(y>2.53)m.box(localU(-40.876),y,0,15.987,.085,.174,steel)
      else for(const end of [-48.883,-32.873]){
        const nail=entranceU+Math.sign(localU(end)-entranceU)*1.631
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
      if(near)g.face(...m.world(x,(winLo+winHi)*.5,-.003),s,winHi-winLo,glassTint,64,e.yaw)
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

function awning(m:Batch,near:boolean){
  const h=3.453
  for(const s of [-1,1]){
    const x=2.231*s
    for(const [y,v] of [[7.975,.491],[3.721,3.895]]){
      m.post(x,0,v,y,.107,coral,10,.106,PAINT)
      m.post(x,0,v,.223,.171,steel,10,.163,STEEL)
      if(near)for(const a of [h-.154,h+.143,y-.071])m.post(x,a,v,.047,.138,0x922232,10)
    }
    m.tube([x,5.671,.481],[x,h+.043,3.924],.047,.047,coral,8,PAINT)
    m.tube([x,h,.277],[x,h,4.027],.131,.131,coral,9,PAINT)
    m.tube([x,5.717,.466],[x,5.717,1.094],.101,.101,coral,8)
    m.box(x,5.664,.399,.489,.097,.721,coral,PAINT)
    m.box(x,6.511,.441,1.993,.081,.073,coral,PAINT)
    if(near)for(let j=0;j<2;j++){
      const u=s*(2.99+1.263*j)
      m.box(u,1.362,.055,.103,2.724,.26,fascia)
      m.box(u-.625*s,1.137,.044,1.257,.067,.078,steel)
      m.box(u-.625*s,.139,.041,1.274,.291,.188,slate)
    }
  }
  m.box(0,h-.011,2.057,4.491,.173,4.034,0x2a3335,STEEL)
  m.box(0,h+.131,2.134,4.512,.069,3.799,0x7e8c8e,ROOF)
  m.tube([-2.472,h,3.939],[2.472,h,3.939],.151,.151,coral,11,PAINT)
  if(near)for(let j=-3;j<=3;j++)m.box(j*.639,h-.151,2.044,.08,.11,3.831,0x65665c)
  if(near)for(const s of [-1,1])m.post(s*1.527,h-.198,1.818,.047,.149,0xfff1da,12,.143,LIGHT)
  m.box(0,.045,1.917,4.955,.093,4.416,0x908b81,STONE)
}
function lectureRoof(m:Batch,near:boolean,s:number){
  const x=s>0?46.361:-2.327
  m.frame(x,0,-59.547,s*half,()=>{
    const section=(u:number,v:number,offset=0):V=>[u*(12.138-v*.218),6.457-.041*v+offset,v]
    for(let j=0;j<4;j++){
      const v=j*4.902,end=v+4.914
      m.quad(section(-1,v),section(-1,end),section(1,end),section(1,v),0x94c1ba,STEEL)
      m.quad(section(-1,v,-.186),section(1,v,-.186),section(1,end,-.186),section(-1,end,-.186),0xd8d8d3,PLASTER)
      if(!near)continue
      for(let k=0;k<4;k++){
        const d=v+k*1.208
        m.tube(section(-1,d,.022),section(1,d,.022),.027,.027,0x80a095,4)
      }
      for(let i=-9;i<=9;i++)m.tube(section(i/10,v,.02),section(i/10,end,.02),.033,.033,0x819d9a,4)
    }
    for(let j=0;j<=4;j++){
      const v=j*4.902,len=12.934-v*.217,top=6.457-.041*v
      m.box(0,top+.053,v,len*2,.292,.322,j===0?slate:0xaf3a3b,STEEL)
      for(const side of [-1,1]){
        const u=side*(len-.214)
        m.post(u,-.213,v,top+.536,.139,coral,10,.139,PAINT)
        m.post(u,-.082,v,.478,.216,slate,10)
        m.post(u,top-.347,v,.101,.164,0x801628,10)
        m.tube([u,top-.982,v],[u-side*1.035,top-.092,v],.077,.078,coral,7)
      }
    }
  })
}
function hallWall(m:Batch,e:Edge,id:number,near:boolean){
  const w=e.length
  m.box(0,2.988,0,w+.026,5.989,.169,0x9c947f,63)
  m.box(0,.138,0,w+.018,.294,.266,0x8b8579,STONE)
  m.box(0,5.886,.037,w+.076,.195,.214,frame,STEEL)
  if(id===7||id===27){
    m.box(0,2.617,.084,w-.077,4.692,.193,0xc5bca3,PLASTER)
    if(near)for(const s of [-1,1]){
      const x=s*(w/2-1.779)
      m.box(x,1.302,.132,2.107,2.593,.28,slate)
      m.box(x,1.473,.291,1.852,1.799,.044,glassTint,GLASS)
      m.box(x,1.317,.356,.074,2.616,.07,steel)
    }
  }
  if(near&&w>5)for(let i=0;i<w;i+=1.68)m.box(i-w/2,2.834,.103,.016,5.638,.024,0x554f48)
}
function cap(m:Batch,glass:Batch,base:number,near:boolean,cim:boolean,back:boolean) {
  const v=cim?(back?58.921:90.427):back?-87.391:33.294
  const pos=dcWorld(0,v),a=dcYaw+(back?pi:0),s=back?-1:1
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
    for(const s of [-1,1])lectureRoof(m,near,s)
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
  const outer=b.p.map(q=>dcLocal(...q))
  const top=cim?[60.789,82.281,89.739]:[-85.896,-56.221,-26.563,-6.478,13.301,32.887]
  vaulted(m,g,near,1,cim,base,top)
  if(!cim)vaulted(m,g,near,-1,false,base,top)
  cap(m,g,base,near,cim,true)
  cap(m,g,base,near,cim,false)
  m.frame(dcOrigin[0],base,dcOrigin[1],dcYaw,()=>detailRoof(m,outer,cim,near))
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
        m.frame(x,0,0,0,()=>awning(m,near))
        if(near)gfx.poster.sign(m,'DC',x+2.956,1.779,.326,.441,.595,0,slate,ivory)
        return
      }
      if([4,5,6,7,8,9,10,24,25,26,27,28,29,30].includes(i)){
        hallWall(m,e,i,near);return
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
  if(!cim)for(const i of [3,31]){
    const d=l.edges[i].door!
    for(const s of [-1,1])for(const v of [.491,3.895]){
      const p=local(d.x,d.z,d.yaw,2.231*s,v)
      phy.outdoor.circle(...p,.115,l.b.base-.3,4.141,true)
    }
    const [x,z]=local(d.x,d.z,d.yaw,0,2.143)
    phy.headers.box(x,z,4.573,3.872,d.yaw,l.b.base+3.094,.634,true)
  }
  for(const s of cim?[1]:[-1,1])for(const v of cim?[60.789,82.281,89.739]:[-85.896,-56.221,-26.563,-6.478,13.301,32.887]){
    if(!cim&&(v>=-32.861||v< -72))continue
    const p=dcWorld((s<0?.661:43.074)+.752*s,v)
    phy.outdoor.circle(...p,.504,l.b.base-.3,12.648)
  }
}
