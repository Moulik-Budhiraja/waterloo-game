import {pasGarden} from './psychology-court.ts'
import {pasPlate,pasCourtDoors,pasOrigin,pasYaw,pasY,pasWell,pasCourt,pasLocal} from './psychology-plan.ts'
import {along,boxRing,distSq,local,segments,type Pt,type Ring} from './geo.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {openings} from './joints.ts'
import {marker} from './arts-skin.ts'
import {Batch,BRICK,GLASS,ROOF,SLATS,STEEL,STONE,tint,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'

const concrete=0xb6a995,ribbon=0xb49e86,pale=0xc7c0ad,brick=0x895641,bronze=0x443b33,lead=0x625f59
const sideAt=(u:number,v:number)=>v>27&&u>-.17||u>53||u>34&&u+v>64
const roof=17.789
// The returns across the east and south faces separate into inclined
// concrete over the windows and a much narrower upright ribbon below.
const profiles:[number,number,number][][]=[
  [[0,.02,.31],[.66,.02,.31],[.67,-.12,.2],[1.88,-.12,.2],[1.93,.56,.58],[3.9,-.33,.32],[4.06,-.33,.32]],
  [[0,.29,.68],[.551,.29,.64],[.574,.13,.55],[1.826,.13,.55],[1.857,.63,.831],[3.881,-.241,.487]],
  [[0,.302,.65],[.528,.302,.65],[.576,-.064,.28],[1.84,-.064,.28],[1.843,-.006,.42],[3.866,-.937,.393]],
  [[0,.317,.65],[.593,.317,.65],[.596,.036,.22],[2.099,.036,.22],[2.104,.227,.45],[4.12,.227,.45]]
]

// One section is swept across each panel. Short mitres close the sloping
// reveals at the two 45 degree transitions without filling the ribbon glass.
function battered(m:Batch,g:Batch,n:number,w:number,near:boolean){
  const p=profiles[n-1],count=Math.max(1,Math.round(w/6.097)),step=w/count
  for(let i=1;i<p.length;i++){
    const [y,z,d]=p[i-1],[Y,Z,D]=p[i]
    const pane=i===3,kind=pane?GLASS:STONE
    const l=-w/2- (pane?.011:.077),r=-l
    const f=pane&&near?g:m
    const col=pane?near?0x777f76:0x484649:n===4?ribbon:concrete
    const a:V=[l,y,z],b:V=[r,y,z],c:V=[r,Y,Z],k:V=[l,Y,Z]
    const a2:V=[l,y,z-d],b2:V=[r,y,z-d],c2:V=[r,Y,Z-D],k2:V=[l,Y,Z-D]
    f.quad(a,b,c,k,col,kind)
    if(!pane){
      m.quad(b2,a2,k2,c2,0xcac1b2,STONE)
      m.quad(a,k,k2,a2,col,STONE)
      m.quad(b2,c2,c,b,col,STONE)
      if(i===2)m.quad(k,c,c2,k2,lead,STEEL)
      if(i===4)m.quad(a2,b2,b,a,0x897f70,STONE)
      if(near&&Y-y>.32)for(let j=1;j<count*4;j++){
        const x=l+j*step*.25
        if(j%4)m.quad([x,y,z+.002],[x+.012,y,z+.002],[x+.012,Y,Z+.002],[x,Y,Z+.002],0x887967)
      }
    }else{
      for(let j=0;j<=count*4;j++)m.box(l+j*step*.25,(y+Y)*.5,z-.017,.056,Y-y+.05,.101,bronze,STEEL)
      m.box(0,y+.044,z+.014,w,.062,.146,bronze,STEEL)
    }
  }
  const [y,z]=p[0],[Y,Z]=p[5]
  for(let i=0;i<=count;i++){
    const x=-w/2+i*step
    if(n===4){
      m.box(x,1.865,.379,.277,3.868,.632,concrete,STONE)
    }else{
      const h=Y-y,offset=Math.max(z,p[4][1]),end=Z+.116
      for(const dx of [-.143,.143]){
        const u=dx+.001
        m.quad([x+u,y-.137,offset-.21],[x+u,y-.137,offset+.112],
          [x+u,Y,end+.139],[x+u,Y,end-.21],tint(concrete,.854),STONE)
      }
      m.quad([x-.144,y-.137,offset+.112],[x+.144,y-.137,offset+.112],[x+.144,Y,end+.139],[x-.144,Y,end+.139],pale,STONE)
      m.box(x,.68,z+.045,.288,1.697,.289,concrete,STONE)
    }
  }
}

function courses(m:Batch,g:Batch,w:number,h:number,wing:boolean,n:number,near:boolean,solid=false){
  if(solid||w<1.576){
    m.box(0,h/2,0,w+.056,h+.04,.262,brick,BRICK)
    return
  }
  const sill=n===1&&wing?1.263:.948,head=n===1&&wing?1.964:2.412
  const count=Math.max(1,Math.round(w/(wing?3.045:4.478))),step=w/count
  m.box(0,sill/2-.043,0,w+.042,sill+.123,.327,brick,BRICK)
  m.box(0,(head+h)/2,0,w+.053,h-head+.042,.326,brick,BRICK)
  const pier=wing&&n===2?.091:n===1&&wing?1.977:.712
  for(let i=0;i<count;i++){
    const x=-w/2+(i+.5)*step,width=step-Math.min(pier,step*.61)
    for(const s of [-1,1])m.box(x+s*(width+step)*.25,(head+sill)/2,.003,(step-width)*.5+.025,head-sill+.027,.319,brick,BRICK)
    const p=near?g:m
    p.box(x,(head+sill)/2,.019,width,head-sill,.067,near?0x8d9498:0x465055,GLASS)
    if(near){
      for(let j=0;j<=3;j++)m.box(x+width*(j/3-.5),(head+sill)/2,.04,.041,head-sill,.095,bronze,STEEL)
      m.box(x,head-.347,.035,width,.058,.106,bronze,STEEL)
      m.box(x,sill-.025,.115,width+.137,.062,.256,pale,STONE)
    }
  }
  m.box(0,h-.089,.079,w+.179,.184,.287,0xbca891,STONE)
}

function rim(m:Batch,p:Ring,y:number,lip:number,holes:Ring[]=[],color=concrete){
  m.slab(p,y,0x716c64,ROOF,holes)
  for(const curve of [p,...holes])for(const [a,b,w,t] of segments(curve,true)){
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    m.box(x,y+(lip-.25)/2,z,w+.14,lip+.25,.183,color,STONE,t)
    m.box(x,y+lip,z,w+.21,.054,.256,0xbbb9ad,STEEL,t)
  }
}
function penthouses(m:Batch,near:boolean){
  const boxes:Ring[]=[
    [[6.456,16.483],[6.456,24.647],[25.139,24.647],[25.139,16.483]],
    [[42.472,-18.959],[42.472,-6.199],[50.498,-6.199],[50.498,-18.959]],
    [[2.436,-12.858],[2.436,-5.816],[14.06,-5.816],[20.127,-11.018],[20.127,-23.411],[12.983,-23.411]]
  ]
  for(const [i,p] of boxes.entries()){
    const y=i<2?21.958:21.93
    rim(m,p,y,.239)
    for(const [a,b,w,t] of segments(p,true)){
      m.frame((a[0]+b[0])/2,roof,(a[1]+b[1])/2,t,()=>{
        const h=y-roof
        m.box(0,h/2,0,w+.04,h+.047,.14,i<2?concrete:brick,i<2?STONE:BRICK)
        if(near){
          if(i<2)for(let u=-w*.5+.956;u<w*.5;u+=.959)m.box(u,h/2,.073,.017,h,.014,0x887b68)
          if(i===2||w>8){
            const length=w>15?4.518:3.747,x=w*.5-length*.708
            m.box(x,1.631,.112,length,1.388,.086,0x4a4843,STEEL)
            for(let j=0;j<11;j++)m.box(x,1.017+j*.124,.199,length-.065,.042,.125,0x7c7872,STEEL)
          }
          if(w<9)m.box(-w*.234,1.19,.091,.99,2.337,.113,0x655949,STEEL)
        }
      })
    }
  }
  for(const [x,z] of [[7,26.66],[8.56,26.61],[8.56,28.014],[24.265,27.25],[23.116,26.81],[45.1,-5.2],[47.53,-5.32],[48.77,-5.23],[3.016,-18.819]]){
    m.post(x,roof,z,.33,.287,0xbcb6ac,8,.177,STEEL)
    m.post(x,roof+.297,z,.38,.103,0xa6a69f,8,.104,STEEL)
    m.post(x,roof+.611,z,.095,.234,0xa8a298,8,.182,STEEL)
  }
}
function coping(m:Batch,near:boolean){
  // The low roofs remain independent. Only the side annex has the row
  // of glazed monitors. Its return joins the brick face below level 3.
  const annex:Ring=[[-59.043,-15.276],[-59.043,9.271],[-10.19,9.271],[-6.388,10.104],[-4.858,9.847],[-4.862,-10.171],[-9.835,-10.431],[-9.837,-15.276]]
  m.slab([[35.215,-29.856],[37.8,-26.39],[37.8,-20.826],[40.733,-20.826],[42.165,-24.097],[45.787,-24.097],[45.787,-19.154],[52.379,-19.154],[52.379,-17.274],[57.837,-17.274],[57.837,-39.57],[47.085,-39.57],[47.085,-35.021],[42.67,-35.021],[42.67,-30.047]],6.147,0xafa698,STONE)
  rim(m,annex,10.231,.561)
  m.slab(annex,10.009,0xb6ae9c,STONE,[],true)
  m.box(-50.38,11.459,-.484,6.192,2.456,4.719,0xc4c3be,SLATS)
  m.box(-50.38,12.741,-.484,6.224,.175,4.868,0x989896,STEEL)
  for(let k=0;k<3;k++){
    const x=-41.374+k*12.185
    m.box(x,10.535,-2.131,6.609,.626,3.27,0x8a8478,STEEL)
    for(let j=0;j<6;j++){
      const u=x+(j-2.5)*1.066
      m.quad([u-.491,10.846,-.473],[u+.491,10.846,-.473],[u+.491,11.742,-1.586],[u-.491,11.742,-1.586],0x738589,GLASS)
      m.quad([u-.516,11.741,-1.586],[u+.516,11.741,-1.586],[u+.516,10.813,-3.78],[u-.516,10.813,-3.78],0x5b5d59,ROOF)
    }
  }
  const wing:Ring=[[-27.136,15.792],[-27.136,21.112],[-30.184,21.112],[-30.184,33.183],[-16.336,33.183],[-16.336,35.262],[-4.348,35.262],[-4.348,33.08],[12.612,33.08],[12.612,31.458],[-5.513,31.46],[-5.513,18.244],[-.669,18.244],[-.669,15.792]]
  rim(m,wing,6.185,.39)
  rim(m,boxRing(-6.377,36.052,38.152,5.945,0),5.392,.332)
  for(let n=2;n<4;n++){
    const p=pasPlate(n),above=pasPlate(n+1),y=pasY(n+1)-.121
    // Model the undersides and narrow strips where the battered
    // concrete steps in. Avoid filling the centre through the stairs.
    for(const [a,b,w,t] of segments(p,true)){
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
      if(x< -9.59||!sideAt(x,z))continue
      const gap=Math.sqrt(Math.min(...Array.from(segments(above,true),([c,d])=>distSq(x,z,c,d))))
      const [u,v]=local(x,z,t,0,-gap/2)
      m.box(u,y,v,w+.233,.166,gap+.344,concrete,STONE,t)
    }
  }
  // The parapet follows the returns at 18.0 m. Its battered edge
  // projects past the glazing on two facets and is recessed on the third.
  const curb:Ring=[[15.079,-9.527],[42.386,-9.527],[42.386,4.853],[30.468,16.771],
    [12.259,16.771],[12.259,12.925],[15.079,12.925]]
  rim(m,pasPlate(4),roof,.283,[curb])
  for(let i=0;i<4;i++){
    const p=(a:Pt,h:number):V=>[a[0],h,a[1]]
    m.quad(p(pasWell[i],roof-.373),p(pasWell[i+1],roof-.373),
      p(curb[i+1],roof-.116),p(curb[i],roof-.116),pale,STONE)
  }
  penthouses(m,near)
  for(let n=1;n<4;n++){
    const front=(k:number)=>pasPlate(k).filter(([u,v])=>u>41&&u<49&&v>18&&v<25.8&&u+v>65.33-(k-1)*2)
    const a=front(n),b=front(n+1)
    if(a.length>=5&&b.length>=5)m.slab([...a.slice(1,5),...b.slice(1,5).reverse()],pasY(n+1)-.116,0x78756f,ROOF)
  }
}

function facade(m:Batch,g:Batch,n:number,l:Layout,near:boolean){
  const apron=pasPlate(n),gates=openings(l,n),y=pasY(n)
  for(const e of edgeFrame(apron)){
    const w=e.length,a=e.yaw,x=e.x,z=e.z,wing=x< -9&&z> -17&&z<14
    const low=n===1&&(x< -5&&z>15.81||x<12.67&&z>33.106)
    const top=low?(z>35.24?5.388:6.186):n===4?18.086:pasY(n+1)
    const h=top-y,under=n===1&&!wing&&z< -21
    m.frame(x,y,z,a,()=>g.frame(x,y,z,a,()=>{
      if(n===1)m.box(0,-.432,0,w+.119,.884,.311,concrete,STONE)
      const cuts=gates.flatMap(d=>{
        const p=pasLocal(d.x,d.z)
        if(distSq(...p,e.a,e.b)>.0025)return []
        const u=along(...p,e.a,e.b)*w
        return [{u,w:d.w,h:d.height??2.344,link:'owner' in d&&d.label==='EV2'}]
      }).sort((p,q)=>p.u-q.u)
      const strip=(u:number,v:number)=>{
        const at=(u+v-w)/2,d=v-u
        if(d<.004)return
        m.frame(at,0,0,0,()=>g.frame(at,0,0,0,()=>{
          if(sideAt(x,z)&&x>=-.146&&!low&&!under&&d>1.88&&!cuts.length){
            battered(m,g,n,d,near)
          }else if(under){
            m.box(0,h/2,0,d+.054,h+.024,.25,concrete,STONE)
          }else{
            const blind=x< -3.337&&z< -26||x>36&&z< -19&&x<46.9
            courses(m,g,d,h,wing,n,near,blind||w<2.082)
          }
        }))
      }
      let p=0
      for(const door of cuts){
        strip(p,door.u-door.w/2)
        p=door.u+door.w/2
        const px=door.u-w/2
        m.box(px,(door.h+h)/2,0,door.w+.106,h-door.h+.015,.303,brick,BRICK)
        if(door.link){
          for(const s of [-1,1])m.box(px+s*(door.w/2+.039),door.h/2,0,.121,door.h,.25,bronze,STEEL)
          m.box(px,door.h,.018,door.w+.184,.136,.275,bronze,STEEL)
        }else{
          m.box(px,door.h+.229,.618,door.w+.55,.129,1.391,0xbfb7a5,STONE)
          m.box(px,door.h+.136,.644,door.w+.4,.042,1.116,lead,STEEL)
        }
      }
      strip(p,w)
    }))
  }
}
function court(m:Batch,g:Batch,n:number,near:boolean){
  const ring=n===3?pasCourt:pasWell,y=pasY(n),h=pasY(n+1)-y
  for(const e of edgeFrame(ring)){
    const w=e.length,t=e.yaw
    const door=n===3?pasCourtDoors.find(p=>distSq(...p,e.a,e.b)<.001):undefined
    m.frame(e.x,y,e.z,t,()=>g.frame(e.x,y,e.z,t,()=>{
      const x=door?(along(...door,e.a,e.b)-.5)*w:0,half=door?.637:0
            const band=(a:number,b:number)=>{
        if(b-a<.015)return
        const center=(a+b)/2
        if(n===4&&e.z< -8||n===3&&e.x<23&&e.z<3){
          m.box(center,h/2,0,b-a+.055,h+.16,.138,brick,BRICK)
        }else m.frame(center,0,0,0,()=>g.frame(center,0,0,0,()=>courses(m,g,b-a,h,true,n,near)))
      }
      if(!half)band(-w/2,w/2)
      else{
        // This opening meets the deck steps at the edge of the light well.
        const at=x
        band(-w/2,at-half)
        band(at+half,w/2)
        for(const s of [-1,1])m.box(at+s*half,1.276,0,.112,2.55,.232,bronze,STEEL)
        m.box(at,3.133,0,2*half,1.52,.187,brick,BRICK)
      }
    }))
  }
}

export function psychologySkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  m.frame(pasOrigin[0],0,pasOrigin[1],pasYaw,()=>g.frame(pasOrigin[0],0,pasOrigin[1],pasYaw,()=>{
    for(let n=1;n<=4;n++)facade(m,g,n,l,near)
    coping(m,near)
    for(const n of [3,4])court(m,g,n,near)
    pasGarden(m,near)
    if(near){
      marker(m,gfx,'PAS','Psychology',-11.421,2.956,15.241,-Math.PI/2)
      marker(m,gfx,'PAS','Arts',-59.214,6.982,.037,-Math.PI/2)
      marker(m,gfx,'PAS','Psychology',38.225,7.021,-24.638,Math.PI)
    }
  }))
}
