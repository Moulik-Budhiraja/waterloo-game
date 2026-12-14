import {segments,type Ring} from './geo.ts'
import {addressPlate} from './city-entries.ts'
import type {Batch} from './mesh.ts'
import {BRICK,GLASS,PANEL,PLASTER,ROOF,SLATS,STEEL} from './mesh.ts'
import type {Layout} from './layout.ts'
import type {Graphics} from './graphics.ts'
import {officeCentre,accessX,gateZ,officeSill,officeLocal,officeYaw,officeMain,officeHouse,officePlant,officeRoof,officeLow,officeLift,
  officeWindow as w,roofLip,roofRear,glassLine,brickRoof,terraceTop,plantTop,floorHouse,houseCap,
  lobbyMin,lobbyMax} from './west-office-plan.ts'

const blue=0x387083,white=0xd4d9dc,seam=0xa5adb3,iron=0x303c45
const sand=0xa7a198,chrome=0xc6cdd0,steel=0x838a8f,gravel=0x7b7874
const cobalt=161

function band(m:Batch,detail:number,a:number,b:number,y:number,h:number,panes:number,j=0){
  m.face((a+b)*.5,(y+h)*.5,.019,b-a,h-y,blue,cobalt,0,[j,y,j+panes,h])
  if(!detail)return
  for(const level of [9.021,13.907,18.793])for(let i=0;i<=3;i++){
    const k=level+.544*i
    if(k<y-.03||k>h+.03)continue
    m.box((a+b)*.5,k,.065,b-a+.115,.061,.157,chrome,STEEL)
  }
  if(detail<2)return
  for(let i=0;i<=panes;i++){
    const x=a+i*(b-a)/panes
    m.face(x,(h+y)*.5,.039,.053,h-y,iron)
    if(h<=9.029||y<8.955){
      const cap=Math.min(h,9.021)
      m.box(x,(cap+y)*.5,.072,.052,cap-y,.115,iron,STEEL)
    }
  }
}

function panels(m:Batch,a:number,b:number,y:number,h:number,detail:number,depth=0){
  m.face((a+b)*.5,(y+h)*.5,depth,b-a,h-y,white,PLASTER)
  if(detail<2)return
  const n=Math.max(1,Math.round((b-a)/1.539))
  for(let i=1;i<n;i++)m.face(a+i*(b-a)/n,(h+y)*.5,depth+.015,.021,h-y,seam)
  for(let top=1.569;top<h;top+=2.443)if(top>y)m.face((a+b)*.5,top,depth+.021,b-a,.022,seam)
}

function curtain(m:Batch,detail:number){
  // Four floors. The two blue strips cross the stair core on the side
  // but the lower corner is white and wraps around to the front.
  m.frame(0,0,glassLine,0,()=>{
    panels(m,-30.66,-21.728,-1.45,9.052,detail)
    panels(m,21.728,30.882,-1.45,9.052,detail)
    band(m,detail,-21.728,lobbyMin,-1.37,3.882,12)
    band(m,detail,lobbyMax,21.728,-1.37,3.882,3,25)
    band(m,detail,-21.728,21.728,3.262,9.051,28)
    for(const h of [2.62,4.061,4.626,5.189,5.723]){
      if(h<3.868){
        for(const [a,b] of [[-21.728,lobbyMin],[lobbyMax,21.728]])m.box((a+b)/2,h,.04,b-a,.069,.096,iron)
      }else m.box(0,h,.04,43.524,.069,.096,iron)
    }
  })
  m.horizontal(0,9.021,glassLine*.5,2*w,-glassLine+.051,iron)
  m.box(0,9.018,glassLine*.5,2*w,.074,-glassLine+.071,iron)
  band(m,detail,-w,w,9.021,roofLip,40)
  for(const s of [-1,1]){
    const a=s>0?-38.554:0,b=a+38.554
    m.frame(s*w,0,0,s*Math.PI/2,()=>{
      // x in this frame increases towards the rear on the east wall.
      band(m,detail,-b,-a,9.021,roofLip,25)
      const l=s>0?38.554:roofRear,r=s>0?-roofRear:-38.554
      panels(m,l,r,-1.54,roofLip,detail)
      const f=s>0?0:-38.554
      panels(m,f,f+38.554,-1.54,9.03,detail,-.071)
      if(s>0)band(m,detail,9.302,18.507,5.927,8.963,6,4)
    })
    m.box(s*(w-.148),3.795,-.179,.32,10.534,.381,white,PLASTER)
  }
}

function roofEdge(m:Batch,p:Ring,y:number,lip:number,detail:number,c=gravel){
  m.slab(p,y,c,ROOF)
  for(const [a,b,len,yaw] of segments(p,true)){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    m.box(x,(y+lip)*.5,z,len+.053,lip-y+.047,.138,white,PLASTER,yaw)
    if(detail)m.box(x,lip,z,len+.124,.074,.219,chrome,STEEL,yaw)
  }
}

function boxWalls(m:Batch,p:Ring,lo:number,hi:number,skip:number[],detail:number){
  let index=-1
  for(const [a,b,len,yaw] of segments(p,true)){
    index++
    if(skip.includes(index))continue
    m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,yaw,()=>panels(m,-len*.5,len*.5,lo,hi,detail))
  }
}

function air(m:Batch,x:number,z:number,y:number,w:number,d:number,h:number,detail:number){
  m.box(x,y+h*.505,z,w,h,d,0xadafac,PANEL)
  if(!detail)return
  const n=Math.min(3,Math.max(1,Math.round(w/d)))
  for(let i=0;i<n;i++){
    const u=x+((i+.5)/n-.5)*w,r=Math.min(w/n,d)*.349
    m.post(u,y+h,z,.127,r,iron,10,r,STEEL)
    if(detail===2)for(let j=0;j<3;j++)m.box(u,y+h+.148,z,2*r,.034,.06,steel,STEEL,j*Math.PI/3)
  }
  m.face(x,y+h*.49,z+d/2+.017,w*.821,h*.621,steel,SLATS)
}

function highRoof(m:Batch,detail:number){
  // The low part of the return hides a chiller behind silver louvres.
  boxWalls(m,officeMain,brickRoof-.11,officeRoof,[0,1,7],detail)
  boxWalls(m,officeLift,brickRoof-.11,terraceTop,[0],detail)
  boxWalls(m,officePlant,brickRoof-.18,plantTop,[0,3],detail)
  boxWalls(m,officeHouse,brickRoof-.13,floorHouse,[3,4,5,6,7,8,9,10],detail)
  roofEdge(m,officeMain,officeRoof,roofLip,detail,sand)
  roofEdge(m,officeLift,terraceTop,terraceTop+.214,detail)
  roofEdge(m,officeHouse,floorHouse,houseCap,detail,0x54585c)
  m.slab(officePlant,plantTop,gravel,ROOF)
  for(const i of [1,2]){
    const a=officePlant[i],b=officePlant[i+1]
    const d=Math.hypot(a[0]-b[0],a[1]-b[1])
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,i===1?Math.PI*.5:Math.PI,()=>{
      m.face(0,12.996,0,d,5.04,0xa5aeb4,SLATS)
      m.face(0,12.996,-.075,d,5.04,0x9da5aa,SLATS,Math.PI)
      for(let j=-3;j<=3;j++)m.box(d*j/6,12.969,0,.068,5.155,.107,seam,STEEL)
    })
  }
  for(let i=3;i<11;i++){
    const a=officeHouse[i],b=officeHouse[i+1]
    const len=Math.hypot(a[0]-b[0],a[1]-b[1])
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),
      ()=>band(m,detail,-len/2,len/2,brickRoof-.027,houseCap,1,i))
  }
  if(!detail)return
  air(m,25.69,-52.71,plantTop,6.158,3.602,2.744,detail)
  for(const [x,z] of [[-22.604,-8.641],[20.914,-38.138],[8.074,-44.774]]){
    for(const dx of [-1.72,-.548,.651,1.761]){
      m.box(x+dx,20.594,z,.896,.791,.478,0xc3c5bf,STEEL)
      m.face(x+dx,20.595,z+.253,.676,.617,steel,SLATS)
    }
  }
  m.post(4.977,officeRoof,-39.534,.679,.397,chrome)
  m.post(4.977,officeRoof+.669,-39.534,.414,.664,chrome,11,.431,STEEL)
  m.box(4.881,23.819,-53.911,2.023,.47,1.751,white)
  m.face(-1.75,21.335,-45.657,.805,2.206,iron)
  m.face(4.021,21.652,-45.657,.897,1.406,steel,SLATS)
}

function serviceRoof(m:Batch,l:Layout,detail:number){
  const p=l.b.p.map(q=>officeLocal(...q))
  const east=[p[0],[p[3][0],-89.742],...p.slice(3,8),...p.slice(10)] as Ring
  const west=[east[1],p[1],p[2],p[3]]
  roofEdge(m,east,brickRoof,brickRoof+.26,detail)
  roofEdge(m,west,officeLow,officeLow+.273,detail)
  let i=-1
  for(const [a,b,len,yaw] of segments(p,true)){
    i++
    if(i>=7&&i<10)continue
    const h=i===1||i===2?officeLow:brickRoof
    m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,yaw,()=>{
      m.face(0,(h-2)*.5,0,len,h+2,0x99695a,BRICK)
      if(i===0&&detail){
        m.box(0,3.988,.103,len,.187,.316,steel,STEEL)
        for(const u of [-38.655,-8.271,20.446,47.24]){
          m.box(u,.571,.063,1.219,2.388,.123,0x626971,STEEL)
          m.box(u+.397,.584,.165,.158,.041,.133,chrome)
        }
        for(let j=1;j<17;j++)m.box(len*(j/17-.5),1.32,.075,.149,5.249,.16,0x966758,BRICK)
      }
    })
  }
  // The skylight spans the full inner mall. Its hip is visible between
  // the mechanical rooms from above and in the eastern approach.
  const a=-36.38,b=24.17,z=-63.531,r=1.178
  m.box((a+b)/2,4.846,z,b-a,.706,2*r,white)
  for(const s of [-1,1]){
    m.quad([a,5.191,z+s*r],[b,5.191,z+s*r],[b,5.825,z],[a,5.825,z],0x759097,GLASS)
    if(detail)for(let i=0;i<=40;i++){
      const u=a+(b-a)*i/40
      m.tube([u,5.193,z+s*r],[u,5.85,z],.036,.036,chrome,5,STEEL,false)
    }
  }
  if(!detail)return
  for(const u of [-16.613,33.325])air(m,u,-74.324,brickRoof,8.343,2.675,2.096,detail)
}

export function officeTower(m:Batch,l:Layout,detail:number,gfx?:Graphics){
  m.frame(officeCentre[0],0,officeCentre[1],officeYaw,()=>{
    serviceRoof(m,l,detail)
    highRoof(m,detail)
    curtain(m,detail)
    if(detail===2&&gfx&&l.b.city?.number){
      const text=l.b.city.number
      m.frame(accessX,officeSill,gateZ-.107,0,()=>addressPlate(m,gfx,text,true))
    }
  })
}
