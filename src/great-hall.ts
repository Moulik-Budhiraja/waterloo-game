import type {Room} from './room.ts'
import {Batch,BRICK,CARPET,WOOD,STEEL,STONE,PAINT,PANEL,LIGHT,PLASTER,UPHOLSTERY} from './mesh.ts'
import {half,pi,silver,oak,ink,ivory,book,cup} from './furniture.ts'
import {desk,hanging} from './library.ts'
import {local} from './geo.ts'
import {upper} from './union-plan.ts'

const slate=0x25282c,stone=0xaba496,wall=0xc2bdad
const X=-55.531,Z=1.627
export function bulletin(r:Room,x:number,z:number,w:number,a=0,alt=0){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.616,0,w,1.37,.124,0x3a3833)
    m.box(0,1.613,.063,w-.081,1.283,.061,0x956d44,WOOD)
    r.label('Campus posters '+(alt%3),0,1.613,.094,w-.084,1.271,0,ink,ivory,'art')
  })
}
function chair(m:Batch){
  for(const d of [-1,1])for(const s of [-1,1])m.post(d*.353,.012,s*.297,.169,.032,slate,7)
  const weave=58
  m.box(0,.282,0,.934,.337,.791,0x233246,weave)
  m.box(0,.444,.102,.738,.145,.631,0x35465b,weave)
  m.box(0,.561,-.318,.918,.724,.203,0x273c54,weave)
  m.box(0,.685,-.189,.749,.394,.157,0x42596c,weave)
  for(const d of [-1,1]){
    m.box(d*.405,.504,.041,.137,.397,.776,0x273f56,weave)
    m.box(d*.405,.703,.041,.13,.039,.766,0x405468,weave)
  }
}
function sofaRows(r:Room){
  const m=r.m
  for(const side of [-1,1])for(const row of [0,1])for(let j=-4;j<=4;j++){
    const x=X+1.016*j,z=Z+side*(row?3.625:.492)
    const a=(row?side:-side)===1?pi:0
    m.frame(x,0,z,a,()=>chair(m))
    r.block(x,z,.921,.846,0,.953,false)
    if(r.rnd()<.177)r.patron('seated',x,z+.118*Math.cos(a),a)
  }
  for(let side of [-1,1])for(let j=-2;j<=2;j++){
    const x=X+j*2.21,z=Z+side*2.081
    m.frame(x,0,z,0,()=>{
      m.box(0,.448,0,1.145,.06,.693,0xc6c4b9,PLASTER)
      for(const v of [-1,1]){
        m.box(v*.487,.236,0,.041,.431,.049,slate)
        m.box(v*.487,.039,0,.038,.044,.607,slate)
        m.box(0,.049,v*.293,.987,.038,.031,slate)
      }
    })
    if(j===1||j===-2)cup(m,x-.252,.481,z+.116)
    if(j===0&&side>0)book(m,x,.485,z,.19,0x77362d)
    r.block(x,z,1.168,.69,0,.5,false)
  }
  for(const side of [-1,1])for(const j of [-8,-7,-6,-5,5,6,7,8]){
    const x=X+j*.974,z=Z+side*9.342
    r.prop('seat-black',x,z,side>0?pi:0)
    r.block(x,z,.951,.847,0,.952,false)
  }
}
function canopy(r:Room){
  const {m}=r
  // Four coffered bays around the lanterns, with the smaller cylinders on
  // the longitudinal beams outside the bank of sixteen dark drums.
  m.box(X,10.278,Z,20.497,.298,19.056,0xadaca1,PLASTER)
  for(const i of [-1,1]){
    m.box(X+5.912*i,9.403,Z,.453,1.598,18.779,0x82796d,STONE)
    m.box(X,9.403,Z+5.085*i,20.147,1.591,.436,0x82796d,STONE)
  }
  m.box(X,9.483,Z,11.529,1.349,9.789,0x534f48,PLASTER)
  for(let j=-1.5;j<2;j++)for(let k=-1.5;k<2;k++){
    const x=X+j*2.227,z=Z+k*2.17
    m.post(x,7.336,z,1.621,.753,0x161a20,30,.754,STEEL)
    m.post(x,7.304,z,.055,.712,0xffd598,30,.714,LIGHT)
    if(j!==1.5)m.post(x+1.116,7.841,z,.966,.12,ink,12)
  }
  for(const side of [-1,1])for(const j of [-1,0,1]){
    const x=X+5.51*j,z=Z+side*6.927
    m.post(x,7.496,z,2.788,.019,slate,6)
    m.post(x,6.501,z,.995,.217,silver,16,.218,STEEL)
    m.post(x,6.475,z,.029,.195,0xffedcf,16,.195,LIGHT)
  }
  for(const s of [-1,1])for(const j of [-1,1]){
    const x=X+s*5.868,z=Z+j*4.876
    m.box(x,8.442,z,.623,.289,.622,0xc0bdad)
    m.box(x,8.391,z-j*.326,.243,.151,.096,ink)
  }
}
export function greatHall(r:Room){
  const {m,level}=r
  // The walls of the clerestory also form the inner sides of the upper gallery.
  for(let side=0;side<4;side++){
    const angle=side*half,wide=side%2===0?19.939:18.569
    const [x,z]=local(X,Z,angle,0,-(side%2===0?9.2845:9.9695))
    const w=wide*.5
    if(level===2){
      r.wall(local(x,z,angle,-w,0),local(x,z,angle,w,0),.147,4.371)
      continue
    }
    m.frame(x,0,z,angle,()=>{
      const col=0x63483a
      m.box(0,8.911,0,wide,2.579,.192,0x835943,BRICK)
      m.box(0,6.132,-.173,wide,3.748,.15,0xd7ccaf,PLASTER)
      m.box(0,3.749,0,wide,.249,.413,0xc6c0ac,STONE)
      for(const s of [-1,1]){
        const sx=(w-1.917)*s*.5+1.456*s
        const span=w-2.098
        for(let j=0;j<6;j++){
          const dx=(j-2.5)*span/6
          m.box(sx+dx,6.611,.053,span/6-.014,3.091,.167,col,BRICK)
          m.box(sx+dx,6.667,.172,.379,2.98,.181,0xdce1da,STEEL)
          m.face(sx+dx,6.661,.266,.316,2.914,0xfff8e5,LIGHT)
          m.box(sx+dx+.218,6.629,.173,.087,3.042,.319,0x957151,BRICK)
        }
        m.box(sx,4.512,.115,span,1.21,.141,0x8e8672)
        r.label('Great Hall relief '+(side%2),sx,4.525,.191,span-.046,1.129,0,ink,ivory,'art')
        for(const j of [-1,1])m.box(sx,4.523+j*.614,.204,span,.068,.083,slate)
      }
      m.box(0,6.507,.117,2.953,5.337,.143,side%2?0x222631:col,side%2?PLASTER:BRICK)
      if(side%2)for(let j=-3;j<=3;j++)m.box(j*.398,6.575,.248,.062,5.467,.173,j%2?0x956244:0xb17e5c,WOOD)
      for(const u of [-w+.018,-1.513,1.513,w-.014]){
        m.box(u,1.825,0,.444,3.66,.448,stone,STONE)
        m.box(u,.117,0,.472,.186,.475,0x4e4944)
        m.box(u,6.292,.078,.431,5.316,.379,stone,STONE)
        r.block(...local(x,z,angle,u,0),.427,.427,angle,3.94)
      }
      m.box(0,3.618,-1.002,wide,.239,2.037,0xcdccc2,PLASTER)
      m.box(0,3.474,-.243,wide,.052,.083,0xfff3db,LIGHT)
    })
  }
  if(level!==1)return
  r.zone('SLC Great Hall',X,Z,24.25,22.196)
  r.carpet(X,Z,24.233,21.502,0xd0c7b5,0,57)
  canopy(r);sofaRows(r)
  r.divider(-68.579,-4.802,7.632,half,wall)
  r.divider(-68.579,8.472,7.225,half,wall)
  for(const z of [-5.392,8.271])bulletin(r,-68.411,z,5.434,half,z>0?2:0)
  for(const x of [-62.132,-56.316,-50.129])bulletin(r,x,12.122,4.717,pi,1)
  for(let j=0;j<3;j++)r.bench('sofa-grey',-67.932,7.284+j*1.723,half)
  r.patron('browse',-66.898,-4.867,-1.432)
  r.patron('talk',-48.734,-2.415,.031)
  r.patron('talk',-48.898,-1.547,3.099)
}
export function multiplex(r:Room){
  const {m}=r
  const x=-38.351,z=1.863
  r.zone('Multipurpose Room',x,z,10.582,20.921)
  r.carpet(x,z,10.683,21.071,0xcdc5b2,0,57)
  for(const s of [-1,1])r.divider(x,z+s*10.457,10.708,s>0?0:pi,0xd2cbb9,3.228,false,r.h,'SLC 112'+(s>0?'0':'1'))
  r.divider(-43.685,z,20.899,-half,0xaeada4,NaN)
  for(let i=0;i<2;i++){
    const p=z+(i-.5)*10.428
    r.divider(-33.014,p,10.491,half,0xc5c3b8,0,false,r.h)
    m.frame(-32.896,0,p,half,()=>{
      for(const side of [-1,1]){
        m.box(side*2.042,1.806,0,2.446,3.614,.101,0xcf9d65,WOOD)
        m.box(side*.882,1.456,.085,.111,2.936,.216,0x313839)
        m.box(side*1.177,1.137,.111,.094,.446,.055,silver,STEEL)
      }
      m.box(0,2.893,0,1.839,.172,.187,ink)
      m.box(-3.814,1.714,0,1.09,1.849,.115,ink)
      r.label('Campus posters '+i,-3.801,1.723,.081,.982,1.747,0,ink,ivory,'art')
      for(let j=-3;j<=3;j++)m.post(j*1.532,3.686,.66,.097,.123,0xffeac7,12,.135,LIGHT)
    })
    for(const side of [-1,1]){
      m.box(x+side*3.645,3.463,p,2.929,.173,10.491,0xdeddd6,PLASTER)
      m.box(x+side*2.113,3.487,p,.286,.338,10.498,0x5b5450)
      for(let j=-2;j<=2;j++)m.post(x+side*3.004,3.29,p+2.089*j,.224,.084,ink,10)
    }
    m.box(x,3.724,p,4.156,.227,10.489,0xdedbd3,PLASTER)
    for(const j of [-3,0,3])m.box(x,3.589,p+j,3.163,.072,.163,0xfff4dc,LIGHT)
  }
  for(let j=-3;j<=3;j++){
    m.box(-43.582,1.727,z+2.836*j,.178,3.49,2.791,0xc9995a,WOOD)
    m.box(-43.444,1.137,z+2.836*j-.918,.114,.438,.039,silver,STEEL)
  }
}
