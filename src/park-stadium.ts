import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import type {CampusProps} from './site.ts'
import {Batch,LIGHT,STEEL,STONE,PAINT,tint,type V} from './mesh.ts'
import {seagram as s,seagramGrade as level,seagramRing,seagramSides,stepRise,turf,turfCorners} from './park-plan.ts'
import {Netting} from './park-fence.ts'
import {insideWorld,clamp,local,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {pi,iron,alum} from './park-club-kit.ts'

const purple=0x4a1769,gold=0xf9ae24,white=0xf1eee3
const green=0x386c3a,silver=0xabb2b6,pole=0xecc729
const half=pi*.5,end=50.292,edge=29.718,yard=.9144

function paint(m:Batch,gfx:Graphics,title:string,x:number,y:number,z:number,w:number,d:number,yaw:number,paper:number,ink:number){
  const label=gfx.poster
  if(!label.tile){
    label.sign(m,title,0,0,0,w,d,0,paper,ink,'yard')
    return
  }
  m.horizontal(x,y,z,w,d,paper,52,yaw,label.tile(title,paper,ink,'yard'))
}

// The summer pitch has the Laurier shield at centre, ochre lines for
// soccer, a lettered end zone at each end and no surrounding track.
function shield(m:Batch,gfx:Graphics){
  const outline:Ring=[[-5.739,-5.282],[-2.551,-6.041],[0,-6.278],[2.551,-6.041],[5.739,-5.282],
    [5.367,-.397],[4.82,1.538],[3.757,3.238],[2.019,4.879],[0,6.287],[-2.019,4.879],[-3.757,3.238],[-4.82,1.538],[-5.367,-.397]]
  const crown=(k:number,y:number,c:number)=>m.slab(outline.map(([u,v])=>[u*k,v*k]),y,c,50)
  crown(1,.019,gold)
  crown(.954,.0215,purple)
  paint(m,gfx,'LAURIER',0,.026,-3.797,9.214,1.736,0,purple,gold)
  m.slab([[-4.72,-2.218],[0,-2.681],[4.72,-2.218],[0,-2.44]],.025,gold,50)
  m.slab([[-4.951,-.413],[-2.917,-1.051],[-.435,-1.337],[.085,-1.186],[1.754,-1.054],[2.843,-.666],
    [3.699,.287],[3.748,.773],[3.316,.551],[2.843,.414],[1.796,.557],[.536,1.133],[-.527,2.049],
    [-1.938,4.214],[-1.578,2.626],[-.783,.997],[-1.782,.827],[-2.685,.904],[-1.732,.296],
    [-3.194,.058],[-4.083,.099],[-2.953,-.234]],.027,gold,50)
  m.slab([[-3.438,-.526],[-.977,-.915],[.984,-.645],[2.678,-.191],[1.331,-.205],[.091,.638],[-.586,1.613],
    [-.154,.095],[-1.918,-.493]],.03,purple,50)
  m.slab([[.584,-.315],[1.824,-.215],[1.079,-.012]],.032,gold,50)
}

function markings(m:Batch,gfx:Graphics){
  const line=(x:number,z:number,w:number,d:number,a=0,c=white,h=.016)=>m.horizontal(x,h,z,w,d,c,50,a)
  const brass=(x:number,z:number,w:number,d:number,a=0)=>line(x,z,w,d,a,0xd9a32b,.022)
  m.horizontal(0,.003,0,2*end,2*edge,green,50)
  for(const dir of [-1,1]){
    const u=dir*(end+10*yard)
    line(u,0,20*yard,2*edge,0,purple,.004)
    paint(m,gfx,'GOLDEN HAWKS',u,.009,0,55.623,6.217,-dir*half,purple,gold)
    line(dir*(end+20.5*yard),0,yard,2*(edge+yard))
    line(0,dir*(edge+yard*.5),152*yard,yard)
    line(dir*end,0,.213,2*edge)
    for(let i=0;i<=110;i++){
      const u=(i-55)*yard
      if(dir===1&&i&&i<110&&i%5===0){
        if(Math.abs(u)<6.1)for(const k of [-1,1])line(u,k*17.973,.108,23.604)
        else line(u,0,.108,edge*2)
      }
      line(u,dir*29.289,.087,.81)
      line(u,dir*7.445,.094,.818)
      if(i%5===0)line(u,dir*7.45,.365,.083)
    }
    for(const k of [-1,1])for(let n=10;n<=50;n+=10){
      const x=k*(55-n)*yard,z=dir*18.372
      paint(m,gfx,String(n),x,.019,z,3.483,2.183,dir===1?0:pi,green,white)
      for(const t of [-1,1])line(x+k*2.023,z+t*.18,.616,.118,t*k*.592)
    }
    paint(m,gfx,'C',0,.02,dir*18.372,1.674,2.161,dir===1?0:pi,green,white)
    // The second sport uses a slightly wider field than the football carpet.
    brass(0,dir*33.69,100.584,.083)
    brass(dir*end,0,.085,67.38)
    brass(dir*(end-16.5),0,.078,40.318)
    brass(dir*(end-5.5),0,.081,18.321)
    brass(dir*(end-11),0,.262,.228)
    for(const t of [-1,1]){
      brass(dir*(end-8.25),t*20.159,16.5,.079)
      brass(dir*(end-2.75),t*9.16,5.5,.079)
      m.post(dir*end,.026,t*(edge+.159),.454,.083,0xe0732c,4,.082)
    }
  }
  for(const dir of [-1,0,1]){
    const angle=dir?.926:pi,n=dir?29:94
    for(let j=0;j<n;j++){
      const a=((j+.5)*2/n-1)*angle-dir*half
      brass((end-11)*dir+9.15*Math.sin(a),9.15*Math.cos(a),18.32*angle/n,.077,a)
    }
  }
  shield(m,gfx)
}

function uprights(m:Batch){
  m.post(.772,0,0,1.939,.225,purple,14)
  for(const h of [.139,1.802])m.post(.772,h,0,.063,.233,gold,14)
  m.post(.772,1.931,0,.643,.11,pole,12)
  for(let j=0;j<7;j++){
    const at=(i:number):V=>[.772*Math.cos(i*half/7),2.574+.479*Math.sin(i*half/7),0]
    m.tube(at(j),at(j+1),.109,.109,pole,9,PAINT,false)
  }
  m.tube([0,3.051,-2.817],[0,3.051,2.817],.082,.082,pole,10)
  for(const k of [-1,1]){
    m.post(0,3.045,2.787*k,9.173,.066,pole,9,.06)
    m.post(0,12.202,2.787*k,.139,.064,0xe15a2f,9)
    m.tri([0,12.332,2.787*k],[0,12.243,2.787*k],[.581,12.103,2.787*k+.174],0xf66e25)
    m.tri([0,12.243,2.787*k],[0,12.332,2.787*k],[.581,12.103,2.787*k+.174],0xf66e25)
  }
}

function homeAndVisitor(site:CampusProps){
  const fence=site.physics.outdoor
  for(const side of seagramSides){
    const {u0,u1,front,pitch,rows,sign,aisles}=side
    const home=sign<0,mid=(u0+u1)*.5,width=u1-u0
    const at=(d:number)=>front+sign*d
    const back=at(rows*pitch),h=stepRise*rows
    const facing=home?0:pi
    // The solid rear wall stops both walkers and the camera. The thin
    // handrail above it lets the lens follow a player in the top row.
    fence.line(s.at(u0,back),s.at(u1,back),.061,level-.21,level+h-.042)
    fence.line(s.at(u0,back),s.at(u1,back),.062,level+h-.044,level+h+1.137,false)
    for(const u of [u0,u1])fence.line(s.at(u,front),s.at(u,back),.052,level-.21,level+h+1.137)
    site.add(...s.at(mid,(front+back)*.5),m=>m.frame(s.x,level,s.z,s.yaw,()=>{
      const rail=0x747e86
      for(let r=0;r<rows;r++){
        const y=stepRise*(r+1),v=at((r+.5)*pitch)
        m.box(mid,y*.5-.097,v,width,y+.194,pitch+.002,0x929b9d,STEEL)
        m.horizontal(mid,y+.003,v,width,pitch,0xc3cac8,STEEL)
        m.box(mid,y-.029,at(r*pitch),width,.066,.067,alum)
        for(const u of aisles)m.horizontal(u,y+.008,at((r+.069)*pitch),1.128,.094,0xe5b546,PAINT)
      }
      for(const y of [.272,.619,1.039])m.box(mid,h+y,back,width,.061,.063,rail)
      const n=Math.ceil(width/2.101)
      for(let j=0;j<=n;j++)m.box(u0+width*j/n,h+.522,back,.084,1.055,.077,rail)
      for(const u of [...aisles,u0,u1]){
        const outer=u===u0||u===u1
        const a=outer?0:1,last=outer?rows:rows-1
        const x=outer?u:u-.527
        const p=(r:number,y:number):V=>[x,stepRise*r+y,at(pitch*r)]
        for(const y of outer?[.41,.837,1.171]:[1.012])m.tube(p(a,y),p(last,y),.031,.031,rail,6,STEEL)
        for(let r=a;r<=last;r+=3)m.post(x,r*stepRise,at(pitch*r),outer?1.171:1.015,.037,rail,5)
        m.post(x,last*stepRise,at(pitch*last),outer?1.171:1.015,.037,rail,5)
      }
      if(home){
        m.face(mid,h*.5,back-.049,width,h*.954,0x3c3642,0,pi)
        for(let j=0;j<=24;j++)m.box(u0+j*width/24,h*.5,back-.064,.141,h,.146,iron)
        site.gfx.poster.sign(m,'UNIVERSITY STADIUM',-35.68,2.124,back-.167,24.66,1.59,pi,0x34243c,gold)
      }
    }))
    for(const u of aisles){
      fence.line(s.at(u-.527,at(pitch)),s.at(u-.527,at((rows-1)*pitch)),.034,level,level+h+1.013,false)
    }
    for(let j=0;j<aisles.length-1;j++){
      const a=aisles[j]+.789,b=aisles[j+1]-.789,centre=(a+b)/2
      const n=Math.floor((b-a)/.557),dx=(b-a)/n
      const shell=home?Math.abs(centre-1.02)>39.284?0:Math.abs(centre-1.02)<20.338?gold:purple:
        Math.abs(centre-.43)<12.126?gold:0x322d61
      const rowCount=home?rows:Math.abs(centre-.43)<12.126?9:rows
      for(let r=0;r<rowCount;r++){
        const y=stepRise*(r+1),v=at((r+.741)*pitch)
        fence.line(s.at(a,v),s.at(b,v),.089,level+y-.064,level+y+(shell?.875:.467),false)
        for(let k=1;k<n;k+=3){
          const [x,z]=s.at(a+(k+.5)*dx,v)
          if(insideWorld(x,z,.447))site.seat(x,level+y,z,s.yaw+facing)
        }
      }
      site.add(...s.at(centre,front),m=>m.frame(s.x,level,s.z,s.yaw,()=>{
        for(let r=0;r<rowCount;r++){
          const y=stepRise*(r+1),v=at((r+.741)*pitch)
          const w=b-a
          m.box(centre,y+.276,v,w,.196,.196,0x616a77,STEEL)
          if(!shell){
            m.box(centre,y+.413,v,w,.074,.397,0xd1d6d6,STEEL)
            continue
          }
          // Lip, pressed seat pan and double-sided backs. Keep the gaps
          // between the individual moulded seats visible along the row.
          for(let k=0;k<n;k++){
            const x=a+(k+.5)*dx
            const c=tint(shell,.93+((k*13+r*7)%11)*.011)
            const l=x-dx*.422,rgt=x+dx*.422
            const front=v-sign*.221,rear=v+sign*.179,top=v+sign*.254
            const A:V=[l,y+.392,rear],B:V=[rgt,y+.392,rear],C:V=[rgt-.019,y+.851,top],D:V=[l+.019,y+.851,top]
            m.horizontal(x,y+.433,v,dx*.839,.421,c)
            m.face(x,y+.394,front,dx*.843,.082,c,0,facing)
            m.quad(A,B,C,D,c)
            m.quad(B,A,D,C,c)
          }
        }
      }))
    }
  }
}

function pressBox(site:CampusProps){
  const post=site.physics.outdoor
  const u=1.126,v=-57.217,[x,z]=s.at(u,v)
  for(let i=-2;i<=2;i++){
    const p=s.at(u+i*5.703,v)
    post.box(...p,.315,.316,s.yaw,level-.179,6.081)
  }
  // The view from the top rows can hit the underside of the press
  // booth. Span the floor too, so the camera cannot enter from below.
  for(let i=-4;i<=4;i++){
    const edge=v+i*.435
    post.line(s.at(u-17.615,edge),s.at(u+17.615,edge),.229,level+5.632,level+8.773)
  }
  site.add(x,z,m=>m.frame(x,level+.947,z,s.yaw,()=>{
    for(let i=-2;i<=2;i++){
      const x=i*5.703
      m.box(x,2.019,0,.312,6.224,.322,iron)
      for(const dir of [-1,1])m.tube([x,3.114,0],[x+dir*1.717,4.875,0],.091,.091,iron,5)
    }
    m.box(0,4.891,0,35.653,.413,3.933,iron,STEEL)
    m.box(0,6.247,0,24.303,2.881,3.193,0xaf8c6f,STEEL)
    m.box(0,7.696,0,24.796,.241,3.581,0xb6957b,STEEL)
    m.box(0,6.349,1.591,24.114,1.523,.114,0x314555)
    for(let i=-8;i<=8;i++)m.box(i*1.492,6.36,1.663,.071,1.62,.062,iron)
    for(const dir of [-1,1]){
      m.box(dir*12.16,6.369,.091,.081,1.46,2.632,0x364758)
      m.box(dir*14.861,5.71,1.778,4.947,.074,.059,silver)
      m.box(dir*17.301,5.71,0,.077,.068,3.497,silver)
      for(let i=0;i<=6;i++)m.box(dir*(12.314+i*.84),5.317,1.778,.064,.803,.064,silver)
    }
    site.gfx.poster.sign(m,'LAURIER GOLDEN HAWKS',0,5.257,1.671,14.514,.576,0,purple,gold)
  }))
}

function lights(site:CampusProps){
  for(const x of [-62.025,64.385])for(const z of [-44.704,42.28]){
    const [u,v]=s.at(x,z)
    site.physics.outdoor.circle(u,v,.355,level-.44,26.11)
    site.add(u,v,m=>m.frame(u,level,v,Math.atan2(s.x-u,s.z-v),()=>{
      m.post(0,-.143,0,.713,.424,0xbcbab3,10,.383,STONE)
      m.post(0,.51,0,25.687,.257,alum,10,.148,STEEL)
      m.box(0,1.673,.274,.531,1.04,.231,0x878c8c,STEEL)
      for(const a of [-1,1]){
        m.box(a*1.639,25.094,-.12,.074,2.698,.062,silver)
        m.tube([0,22.315,0],[a*1.64,23.995,-.101],.057,.057,silver)
      }
      for(let k=0;k<3;k++){
        const h=23.987+.997*k
        m.box(0,h,-.076,5.014,.14,.151,silver)
        for(let j=-2;j<=2;j++){
          const x=j*.983
          m.tube([x,h+.13,-.135],[x,h-.123,.298],.217,.411,0x575b5d,8,STEEL)
          m.tube([x,h-.119,.294],[x,h-.164,.389],.395,.395,0xe0e1db,8,STEEL)
          m.tube([x,h-.159,.383],[x,h-.171,.411],.358,.358,0xeae6db,8)
        }
      }
    }))
  }
}

// Modular video board behind the western uprights. Rebuild only the few
// illuminated segments when the practice score changes.
function scoreboard(site:CampusProps){
  const [x,z]=s.at(-78.241,-4.273)
  const yaw=s.yaw+half
  for(const u of [-5.617,0,5.617]){
    const p=local(x,z,yaw,u,0)
    site.physics.outdoor.box(...p,.471,.468,yaw,level-.71,6.436)
  }
  site.add(x,z,m=>m.frame(x,level,z,yaw,()=>{
    for(const u of [-5.617,0,5.617]){
      m.box(u,3.93,0,.472,9.082,.468,iron,STEEL)
      m.box(u,.32,0,.814,.887,.842,0xbcb8af,STONE)
    }
    m.box(0,7.801,0,16.435,8.116,.864,iron,STEEL)
    m.box(0,7.886,.443,16.168,7.605,.055,0x141723)
    m.face(0,11.062,.475,16.074,1.239,purple)
    m.face(0,4.754,.475,16.074,1.029,purple)
    const sign=(text:string,u:number,y:number,w:number,h:number,c:number,paper:number)=>site.gfx.poster.sign(m,text,u,y,.49,w,h,0,paper,c)
    sign('LAURIER GOLDEN HAWKS',0,11.062,12.73,1.161,gold,purple)
    sign('KNIGHT-NEWBROUGH FIELD',0,4.754,10.669,.726,white,purple)
    sign('HAWKS',-5.62,9.646,4.166,.919,white,iron)
    sign('VISITOR',5.62,9.646,4.166,.919,white,iron)
    sign('15:00',0,8.938,5.026,1.675,gold,iron)
    sign('QTR     1',0,6.671,3.287,.901,white,iron)
    for(const dir of [-1,1]){
      m.box(dir*3.238,7.89,.473,.056,4.466,.039,0xd3c199)
      m.box(dir*7.233,7.882,-.518,1.528,8.047,.258,iron,STEEL)
    }
  }))
  const digits=new T.Mesh(new T.BufferGeometry(),site.gfx.walls)
  digits.position.set(x,level,z);digits.rotation.y=yaw
  digits.name='Laurier practice score'
  site.group.add(digits)
  function update(score:number){
    const m=new Batch()
    const masks=[63,6,91,79,102,109,125,7,127,111]
    const digit=(x:number,n:number)=>{
      for(const [i,[u,y]] of [[0,1.019],[.514,.507],[.514,-.508],[0,-1.019],[-.514,-.508],[-.514,.507],[0,0]].entries()){
        const lit=masks[n]&(1<<i)
        m.face(x+u,7.28+y,.509,u?.146:.917,u?.879:.15,lit?0xffae36:0x372a27,lit?LIGHT:0)
      }
    }
    // A third digit fits between the edge and the divider. The practice ends at 999.
    const home=String(Math.min(999,score)).padStart(2,'0'),middle=home.length>2?-5.66:-5.589
    for(const [i,n] of [...home].entries())digit(middle+(i-(home.length-1)*.5)*1.64,Number(n))
    digit(4.769,0);digit(6.409,0)
    digits.geometry.dispose();digits.geometry=m.geometry()
    digits.userData.score=score
  }
  update(0)
  return update
}

function football(){
  const mesh=new Batch(),leather=0x844330
  const h=.146
  const shape=(t:number)=>.083*Math.pow(Math.max(0,1-t*t),.726)
  for(let j=-14;j<14;j++){
    const a=j/14,b=(j+1)/14
    mesh.tube([0,h*a,0],[0,h*b,0],shape(a),shape(b),Math.abs(j+.5)>8&&Math.abs(j+.5)<10?white:leather,14,0,false)
    if(Math.abs(j)<6){
      const r=shape(a)
      mesh.tube([-.016,a*h,r-.001],[.016,a*h,r-.001],.0018,.0018,white,4,0,false)
    }
  }
  for(let j=-5;j<5;j++)mesh.tube([0,j*h/14,shape(j/14)],[0,(j+1)*h/14,shape((j+1)/14)],.0025,.0025,white,4,0,false)
  return mesh
}
export const tee=turf.at(-18.358,0)
export const kickYaw=turf.yaw-half
const release=.25,startV=.389,gravity=9.81,vx=18.294,vy=12.757
export const scoringTime=release+(end-18.358-startV)/vx
export function fieldKick(time:number){
  const t=clamp(time-release,0,5)
  const flight=2*vy/gravity,rest=Math.max(0,t-flight)
  const edgeSpeed=vx*.363
  let v=startV+vx*Math.min(flight,t),height=.173,spin=t*12.217
  if(t<flight)height+=vy*t-.5*gravity*t*t
  else{
    v+=edgeSpeed*(1-Math.exp(-1.565*rest))/1.565
    const first=vy*.278,second=first*.443
    const impact=2*first/gravity,last=impact+2*second/gravity
    const settle=clamp((rest-last)*3.171,0,1)
    if(rest<impact)height+=rest*(first-.5*gravity*rest)
    else if(rest<last)height+=(rest-impact)*(second-.5*gravity*(rest-impact))
    height-=.049*settle
    spin=(1-settle)*spin+settle*(15*pi+half)
  }
  const [x,z]=local(...tee,kickYaw,0,v)
  return {x,y:level+height,z,spin}
}

function fieldGoal(site:CampusProps){
  const display=scoreboard(site)
  const ball=football().mesh(site.gfx.walls)
  ball.name='Canadian football'
  site.group.add(ball)
  const place=(time:number)=>{
    const p=fieldKick(time)
    ball.position.set(p.x,p.y,p.z)
    ball.rotation.set(p.spin,kickYaw,0,'YXZ')
  }
  let t=-1,score=0
  place(t)
  const available=()=>t<0||t>=scoringTime
  const point=site.interact(tee[0],level,tee[1],words('park-stadium.action.kick-a-field-goal'),note=>{
    if(!available())return
    t=0
    place(0)
    if(note){
      note(233,.054,.118,scoringTime)
      note(349,.064,.137,scoringTime+.11)
      note(466,.044,.274,scoringTime+.218)
    }
  },2.31,'kick',kickYaw)
  point.available=available
  site.animate(dt=>{
    if(t<0)return
    if(t<scoringTime&&t+dt>=scoringTime)display(score+=3)
    t+=dt
    if(t>5.522)t=-1
    place(t)
  })
  const [x,z]=local(...tee,kickYaw,0,startV)
  site.add(x,z,m=>m.post(x,level+.027,z,.043,.079,iron,9,.059))
}

function utilities(site:CampusProps){
  const net=new Netting()
  // Northern gates connect to the lot and the field house. The fence
  // returns behind the visitors' side, just outside the mechanical yard.
  for(const p of [
    [[-75.19,50.167],[-79.595,50.167],[-79.79,-60.327],[-51.928,-60.327]],
    [[-46.614,-60.327],[-40.094,-65.47],[-40.094,-80.136],[-14.747,-80.136]],
    [[-69.98,50.167],[71,50.167],[84.02,38.776],[95.493,2.45],[94.272,-33.773],[79.441,-60.404],[60.953,-60.404]],
    [[-40.29,46.035],[-40.29,49.849],[-57.842,49.849],[-57.842,41.494],[-40.29,41.494],[-40.29,43.834]]
  ])net.run(site,seagramRing(p as Ring),2.241,0x393e3b)
  net.finish(site)
  for(const x of [-52.17,-44.457]){
    const [a,b]=s.at(x,45.876)
    site.physics.outdoor.box(a,b,5.365,4.396,s.yaw,level-.067,2.511)
    site.add(a,b,m=>m.frame(a,level,b,s.yaw,()=>{
      m.box(0,1.241,0,5.36,2.477,4.396,0x878e8e,STEEL)
      m.box(0,2.537,0,5.543,.246,4.496,alum,STEEL)
      m.box(0,1.253,-2.218,4.461,1.732,.063,iron)
      for(let i=0;i<12;i++)m.box(0,.469+i*.141,-2.273,4.542,.065,.076,alum)
      for(const k of [-1,1]){
        m.post(k*1.183,2.655,0,.086,.851,iron,16)
        m.post(k*1.183,2.712,0,.17,.226,alum,11)
        for(let j=0;j<7;j++)m.frame(k*1.183,2.741,0,j*2*pi/7,()=>m.box(.447,0,0,.677,.057,.149,silver,STEEL,.26))
      }
    }))
  }
  for(const [u,v,a,d] of [[-45.04,-74.299,6.068,2.516],[-20.311,-78.551,5.82,2.551],[-77.086,-55.022,6.364,2.687],[80.794,18.394,11.85,2.863]]){
    const yaw=s.yaw+(u< -26?half:0),[x,z]=s.at(u,v),y=site.plan.terrain.at(x,z)
    site.physics.outdoor.box(x,z,a,d,yaw,y-.137,2.547)
    site.add(x,z,m=>m.frame(x,y,z,yaw,()=>{
      m.box(0,1.261,0,a,2.546,d,0xd4d2c7,STEEL)
      m.box(0,2.571,0,a+.072,.128,d+.085,silver,STEEL)
      m.box(0,1.129,d*.5,2.837,2.286,.111,iron)
      m.box(0,1.141,d*.5,2.682,2.146,.146,0x959a9a,STEEL)
      for(const k of [-1,1])m.box(k*.119,1.14,d*.5+.083,.046,2.218,.042,iron)
    }))
  }
}

export function universityStadium(site:CampusProps){
  site.add(turf.x,turf.z,m=>{
    m.slab(seagramRing(turfCorners),level+.026,0x2f633c,50)
    m.frame(turf.x,level+.026,turf.z,turf.yaw,()=>markings(m,site.gfx))
  })
  for(const dir of [-1,1]){
    const [x,z]=turf.at(dir*end,0)
    site.physics.outdoor.circle(...turf.at(dir*(end+.772),0),.223,level-.17,2.901)
    site.add(x,z,m=>m.frame(x,level,z,turf.yaw+(dir<0?pi:0),()=>uprights(m)))
  }
  homeAndVisitor(site)
  pressBox(site)
  lights(site)
  fieldGoal(site)
  utilities(site)
}
