import {CARPET,LIGHT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {local} from './geo.ts'
import {half,ink,ivory,pi} from './furniture.ts'
import {bookcase} from './field-guides.ts'
import {copier} from './office-print.ts'
import type {Room} from './room.ts'

const white=0xf0eee9,oak=0xc09a6f,alum=0x9c9fa0
// The gold terrazzo continues beneath the glass. Thin opal bands on the
// panes are broken off at each door in the teaching-space panorama.
function partition(r:Room,x:number,z:number,w:number,a:number,door=NaN){
  const m=r.m,gap=.726,h=2.716
  m.frame(x,0,z,a,()=>{
    const strips=Number.isNaN(door)?[[-w/2,w/2]]:[[-w/2,door-gap],[door+gap,w/2]]
    for(const [l,t] of strips){
      if(t-l<.02)continue
      const c=(l+t)/2,d=t-l,n=Math.ceil(d/1.444)
      for(let k=0;k<=n;k++)m.box(l+k*d/n,h/2,0,.032,h,.047,alum,STEEL)
      for(const y of [.041,h-.036])m.box(c,y,0,d,.076,.065,alum,STEEL)
      for(let k=0;k<6;k++)m.box(c,.751+.14*k,0,d,.044+.012*k,.012,white)
      r.glass.face(...m.world(c,h/2,0),d,h,0x9ebdc3,0,a)
      r.wall(local(x,z,a,l,0),local(x,z,a,t,0),.049,h)
    }
    m.box(0,(h+r.h)/2,0,w,r.h-h,.125,white,PLASTER)
    if(!Number.isNaN(door))m.box(door,h-.034,0,2*gap,.067,.076,alum,STEEL)
  })
}
function cafe(r:Room){
  const {m}=r
  m.frame(14.051,0,27.582,0,()=>{
    m.box(0,.49,0,5.318,.98,.787,oak,WOOD)
    m.box(0,.063,0,5.33,.126,.806,ink)
    m.box(0,1.018,0,5.406,.078,.863,white,STONE)
    m.box(0,.548,-1.463,5.422,1.096,.428,0x4e4b49,STEEL)
    m.box(0,2.386,-1.605,5.402,.726,.088,ink)
    r.label('EYE OPENER CAFÉ',0,2.409,-1.552,3.827,.444,0,ink,ivory)
    for(let k=0;k<4;k++){
      const x=k*1.379-2.069
      m.post(x,2.511,0,4.756,.016,ink,6)
      m.post(x,2.329,0,.196,.134,0xffeed6,14,.121,LIGHT)
      m.post(x,2.52,0,.026,.127,ink,14)
      for(let j=0;j<3;j++)m.post(x+j*.086-.088,1.097,-1.39,.194,.031,white,12,.047)
    }
  })
  r.patron('stand',14.321,26.764,0)
  r.block(14.051,26.928,5.335,2.101,0,1.043)
  r.prop('espresso',12.839,27.571,0,1.054,.829)
  r.prop('display',15.49,27.537,0,1.047,.817)
  r.counter('Get an Eye Opener coffee',12.761,28.469,'coffee')
  r.counter('Pick up a snack',15.526,28.469,'snack')
  for(const [i,x] of [4.418,7.003,11.174,13.858,16.613].entries()){
    const z=31.126
    m.post(x,0,z,.049,.252,ink,16)
    m.post(x,.049,z,.678,.045,alum,12,.045,STEEL)
    m.post(x,.726,z,.048,.451,white,18,.451,STONE)
    r.block(x,z,.814,.814,0,.775)
    for(const s of [-1,1])r.prop('chair-'+['blue','yellow','red','cream'][(i+s+2)%4],x+s*.783,z,-s*half)
  }
  r.plant(17.588,26.418)
  r.plant(3.387,26.431)
  r.label('1129     /     Lecture theatre',-32.541,2.453,25.926,2.823,.294)
}
function library(r:Room){
  const {m}=r
  r.zone('Witer Learning Resource Centre',14.144,41.992,22.886,19.718)
  r.carpet(14.108,42.326,22.36,18.743,0x5b5b5b,0,CARPET)
  // Entry and three group study rooms, 2111 through 2109.
  partition(r,2.822,34.204,4.636,half,-.091)
  r.label('Witer Learning Resource Centre',2.732,2.96,34.212,4.182,.374,-half,ink,white)
  r.label('2101',2.743,1.726,32.664,.677,.219,-half,white,ink)
  r.divider(1.573,43.915,14.89,half)
  for(const z of [36.479,39.661,42.807,45.941])r.divider(3.879,z,4.596)
  for(let i=0;i<3;i++){
    const z=[38.071,41.234,44.375][i],name=String(2111-i)
    partition(r,6.17,z,3.134,half,-.608)
    r.label(name,6.213,1.753,z-.548,.557,.189,half,white,ink)
    r.zone('Study room '+name,3.861,z,4.339,3.044)
    m.box(3.541,.725,z,1.405,.066,.762,white,WOOD)
    for(const a of [-1,1]){
      m.box(3.54+a*.56,.349,z,.074,.701,.621,alum,STEEL)
      for(const b of [-1,1])r.prop('chair-black',3.542+.364*a,z+.719*b,b>0?pi:0)
    }
    r.block(3.541,z,1.4,.762,0,.744)
    m.box(1.681,1.391,z,.065,1.056,2.23,white)
  }
  // The staff workspace stays behind the public reference desk.
  r.divider(14.249,42.105,11.236,half)
  r.divider(15.949,36.487,3.405)
  r.divider(17.703,43.525,14.106,half)
  r.divider(15.949,47.728,3.405)
  r.divider(18.176,34.437,4.091,half)
  r.divider(21.968,36.48,7.543)
  r.block(15.978,42.111,3.453,11.163,0,r.h)
  r.block(21.918,34.615,7.38,3.615,0,r.h)
  r.divider(3.868,48.792,5.635,half)
  r.divider(5.034,48.449,4.921,half)
  r.divider(4.44,50.873,1.199)
  copier(r,5.197,32.804,'Print an Optometry map')
  m.box(10.176,.473,34.003,.766,.946,3.052,oak,WOOD)
  m.box(10.176,.967,34.003,.849,.065,3.147,white,STONE)
  r.block(10.176,34.003,.822,3.116)
  r.patron('stand',10.987,33.819,-half)
  r.label('REFERENCE',9.728,.73,34.012,1.373,.201,-half)
  for(const x of [8.541,10.662,12.759]){
    const z=41.914
    r.shelf(x,z,6,half)
    bookcase(r,x,z,half,7.2,.603)
  }
  for(let j=0;j<6;j++){
    r.bench('carrel',24.798,38.148+j*2.06,-half)
    r.bench('workstation',18.655,38.43+j*2.046,half)
  }
  for(let j=0;j<7;j++)r.bench('carrel',6.696+j*1.399,50.61,pi)
  r.plant(24.033,50.478)
  r.plant(13.544,32.986)
}
function foyer(r:Room){
  const {m}=r
  r.zone('Optometry atrium',15.205,11.112,26.33,9.917)
  for(const x of [6.07,13.8,21.515]){
    for(const s of [-1,1])r.bench('sofa-'+(x<10?'black':'red'),x,11.287+s*.517,s>0?0:pi)
    for(const s of [-1,1])r.plant(x+1.445*s,11.276,true,.862)
  }
  for(const x of [9.914,17.643,25.357]){
    m.box(x,1.344,6.121,5.378,2.424,.157,oak,WOOD)
    for(let i=0;i<4;i++){
      const u=x-1.875+i*1.247
      m.box(u,1.48,6.226,1.109,1.785,.063,0x453832)
      m.box(u,1.48,6.274,1.061,1.718,.037,white)
      for(const s of [-1,1]){
        m.post(u+s*.242,1.071,6.381,.622,.08,0x33393f,12,.084,STEEL)
        m.post(u+s*.242,1.667,6.381,.153,.142,alum,12,.127,STEEL)
      }
    }
    r.block(x,6.291,5.446,.429,0,2.564)
  }
  m.box(27.909,2.995,18.037,4.224,.639,.145,ink)
  m.box(27.909,2.665,18.037,4.202,.017,.122,0xffedd5,LIGHT)
  for(const s of [-1,1])m.post(27.909+s*1.742,3.309,18.037,r.h-3.306,.015,ink,6)
  r.label('←     1129      /      EYE OPENER CAFÉ',27.909,3.102,18.123,3.761,.253)
  r.label('↑      309       347       401',27.909,2.832,18.123,3.081,.21)
  r.label('←     MAIN EXIT',27.909,2.986,17.951,2.54,.292,pi)
  r.plant(34.989,18.978)
  r.plant(33.846,11.112)
}
// Class composites in two groups, as described by the museum. Portraits
// are suggested by a printed grid under the matte, with no personal data.
function alumni(r:Room,x:number,z:number,w:number,a:number,rows:number){
  const m=r.m,n=Math.floor(w/.869),pitch=w/n
  m.frame(x,0,z,a,()=>{
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const u=(i+.5)*pitch-w/2,v=1.554+(j-(rows-1)*.5)*.69
      m.box(u,v,0,.788,.615,.061,0x382c26,WOOD)
      m.box(u,v,.033,.712,.537,.009,white)
      m.box(u,v,.04,.621,.433,.01,0x9b9381)
      for(let k=-3;k<=3;k++)m.box(u+k*.086,v,.046,.011,.437,.002,white)
      for(let k=-2;k<=2;k++)m.box(u,v+k*.093,.046,.623,.011,.002,white)
      m.box(u,v,.05,.231,.088,.01,white)
      m.box(u,v,.056,.162,.023,.002,ink)
    }
  })
}
function archive(r:Room){
  const m=r.m
  if(r.level===2){
    m.box(-13.092,r.h*.5,43.255,4.402,r.h,13.588,white,PLASTER)
    r.block(-13.092,43.255,4.402,13.588,0,r.h)
    for(let i=0;i<4;i++){
      const z=38.101+i*3.357
      m.box(-15.304,1.136,z,.14,2.274,1.088,oak,WOOD)
      m.box(-15.392,1.598,z,.065,.719,.367,0x354651)
      r.label(String(2112+i),-15.387,1.548,z+.862,.479,.175,-half)
    }
    r.label('←   1129      /      WITER   →',-13.094,2.685,36.435,2.961,.286,pi)
    return
  }
  if(r.level===3){
    r.zone('Alumni Hall',17.533,12.64,8.443,3.006)
    // The inclined side walls of 347 face the surrounding promenade.
    for(const s of [-1,1]){
      alumni(r,17.689+s*6.023,-5.002,10.02,pi-s*pi/4,2)
      alumni(r,17.689+s*8.172,4.361,3.474,s*pi/4,2)
    }
    r.label('ALUMNI HALL     /     1919 – 1967',17.688,2.293,10.599,3.225,.316)
    return
  }
  if(r.level!==1)return
  // Museum and washroom blocks in the south addition. The middle of
  // corridor 1806 follows the windows rather than cutting through them.
  for(const [x,z,w,d] of [[-17.681,43.628,5.416,12.922],[-13.219,41.268,3.624,9.172],
    [-9.061,40.468,4.512,7.529],[-9.224,48.376,4.678,3.447]]){
    m.box(x,r.h*.5,z,w,r.h+.016,d,white,PLASTER)
    r.block(x,z,w,d,0,r.h)
  }
  r.zone('Museum of Vision Science',-1.926,43.417,9.281,13.327)
  r.label('MUSEUM OF VISION SCIENCE',-6.721,2.665,40.693,4.772,.362,half,ink,white)
  for(const z of [37.942,40.541,43.077]){
    const x=-6.409
    m.box(x,1.027,z,.659,.425,2.311,oak,WOOD)
    m.box(x,.468,z,.527,.701,2.022,0x323434,STEEL)
    m.box(x,2.213,z,.666,.046,2.282,0xf9f7e2,LIGHT)
    for(const s of [-1,1])m.box(x,1.72,z+s*1.127,.64,.977,.049,alum,STEEL)
    for(let i=0;i<3;i++){
      const q=z+(i-1)*.69,c=i===1?0x9e7847:0x464548
      m.post(x,1.222,q,.049,.194,c,12,.171,STEEL)
      m.post(x,1.268,q,.217,.043,ink,8)
      for(const s of [-1,1]){
        const p=q+s*.109
        m.tube([x-.026,1.514,p],[x+.113,1.543,p],.094,.096,c,14,STEEL)
        m.tube([x+.113,1.543,p],[x+.125,1.548,p],.077,.073,0x9cb8bb,14)
      }
      m.box(x,1.492,q,.068,.037,.208,c,STEEL)
    }
    r.glass.face(x+.313,1.722,z,2.238,.929,0x92a5ae,0,half)
    r.block(x,z,.654,2.3,0,2.23)
  }
  alumni(r,2.673,43.073,14.121,-half,2)
  alumni(r,-35.192,37.494,8.081,pi,2)
  alumni(r,-24.984,37.494,8.511,pi,2)
  r.label('ALUMNI HALL     /     1968 +',2.666,2.615,43.354,3.234,.294,-half)
  r.plant(-5.178,49.509)
  r.plant(1.222,49.512)
}
export function optCommons(r:Room){
  archive(r)
  if(r.level===1){cafe(r);foyer(r)}
  if(r.level===2)library(r)
}
