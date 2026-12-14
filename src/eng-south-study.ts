import {book,cup,half,ink,ivory,laptop,pi,tableTop} from './furniture.ts'
import {local} from './geo.ts'
import {WHITEBOARD,PLASTER} from './mesh.ts'
import type {Room} from './room.ts'

// UW Engineering lists the current functions and room numbers at
// uwaterloo.ca/engineering/studyspaces. Tables are estimated within the
// measured interior walls and leave the entry and window returns clear.
function group(r:Room,x:number,z:number,count=2,a=0){
  const m=r.m,pitch=.924,width=count*pitch
  m.frame(x,0,z,a,()=>{
    tableTop(m,width,1.026,0xbda47a)
    m.box(.089,.762,0,.33,.011,.133,ink)
    for(const u of [-.015,.083,.197])m.box(u,.771,0,.071,.012,.067,0xbcb9b2)
    if(Math.floor(4*x)%2){
      m.frame(-.44,.759,.225,.073,()=>laptop(m))
      cup(m,-.746,.76,.1)
    }else book(m,-.402,.76,.214,-.116,0x374857)
    book(m,.537,.76,-.222,.14,0x9e5939)
  })
  r.block(x,z,width,1.026,a,.759)
  for(const s of [-1,1])r.row(()=>{
    for(let i=0;i<count;i++)r.prop('chair-blue',...local(x,z,a,pitch*(i-(count-1)/2),s*.71),a+(s===1?pi:0))
  })
}
function writing(r:Room,x:number,z:number,a:number,w:number){
  r.m.frame(x,1.306,z,a,()=>{
    r.m.box(0,0,0,w,1.15,.044,0x615d56)
    r.m.box(0,0,.026,w-.052,1.093,.015,0xe5e6df,WHITEBOARD)
    r.m.box(0,-.569,.062,w,.024,.076,0xa7aaa4)
    for(const [i,c] of [0x1d2d3a,0x246497,0xa83d3a].entries())r.m.box(.192*i,-.551,.063,.151,.018,.019,c)
  })
}
function quiet(r:Room,num:string,x:number,z:number,w:number,d:number,dx:number,dz:number,a:number){
  const dim=num==='2374C'
  r.zone(num+(dim?' · Low intensity study':' · Quiet study'),x,z,w,d)
  r.label(num,dx,1.632,dz,.358,.143,a,0x292d31,ivory)
  const count=dim?1:2
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*1.037
    if(i===0){
      // Keep one seat available even in the smallest quiet rooms.
      const v=z+d/2-.468
      r.items.add('carrel',u,0,v,pi,1)
      r.block(u,v,1.03,1.17,pi,1.29)
      r.seat(u,v-.575,0)
    }else r.bench('carrel',u,z+d/2-.468,pi)
    if(dim){
      r.prop('deskLight',u+.319,z+d/2-.387,pi,.759)
      r.bench('seat-green',u-.625,z-d/2+.775,.547)
      r.m.box(u,.003,z,w,.005,d,0x57665e,PLASTER)
    }
  }
}

export function southStudy(r:Room){
  const {level:n,l:{b:{ref}}}=r
  if(ref==='DWE'&&n===3){
    quiet(r,'3520B',78.644,345.472,3.141,2.8,78.441,343.816,pi)
    quiet(r,'3520C',75.239,345.472,3.13,2.8,75.428,343.816,pi)
    quiet(r,'3520D',72.259,345.284,2.296,3.14,73.567,343.903,half)
  }
  if(ref==='CPH'&&n===2){
    quiet(r,'2374C',133.916,205.608,2.642,3.571,133.747,203.529,-half)
    quiet(r,'2374D',130.731,205.996,3.318,2.85,132.61,203.641,half)
    quiet(r,'2374E',130.087,202.317,1.987,4.345,132.621,200.986,half)
    r.label('QUIET STUDY',138.733,2.356,199.146,1.682,.223,half,0x312a27,0xffdf66)
  }
  if(ref==='CPH'&&n===1){
    r.zone('1324 · Group study',146.974,223.53,9.473,9.814)
    r.zone('1326 · Quiet study',146.978,215.444,9.417,5.759)
    r.label('1324',142.247,2.425,220.952,.436,.186,-half)
    r.label('1326',142.017,2.271,217.701,.436,.186,-half)
    writing(r,142.609,225.548,half,3.014)
    writing(r,151.587,224.164,-half,3.204)
    group(r,144.579,223.676)
    group(r,144.579,226.67)
    group(r,149.174,222.979,3)
    group(r,149.174,226.481,3)
    for(let i=0;i<7;i++)r.bench('carrel',143.828+1.056*i,213.112)
    for(let i=1;i<5;i++)r.bench('carrel',143.341+1.056*i,217.894,pi)
    r.plant(151.056,215.894,false)
  }
  if(ref==='E2'&&n===1){
    r.zone('1784 · First-year study',108.948,220.44,3.421,7.61)
    r.zone('1719 · First-year study',116.344,218.564,11.068,3.906)
    r.label('1784',109.166,2.278,216.086,.511,.186,pi)
    r.label('1719',120.455,2.278,216.065,.511,.186,pi)
    writing(r,115.744,220.429,pi,2.88)
    writing(r,107.348,220.205,half,3.183)
    group(r,108.98,219.439)
    group(r,108.98,222.596)
    group(r,112.51,218.649)
    group(r,115.997,218.649,3)
    group(r,118.932,218.649)
  }
}
