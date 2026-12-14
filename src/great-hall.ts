import type {Room} from './room.ts'
import {Batch,BRICK,CARPET,WOOD,STEEL,STONE,PAINT,PANEL,LIGHT,PLASTER,UPHOLSTERY} from './mesh.ts'
import {half,pi,silver,oak,ink,ivory,book,cup} from './furniture.ts'
import {desk,hanging} from './library.ts'
import {local} from './geo.ts'
import {hallX as X,hallZ as Z} from './life-centre-plan.ts'

const slate=0x25282c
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
  m.box(0,.444,.102,.738,.145,.631,0x283849,UPHOLSTERY)
  m.box(0,.209,.404,.924,.234,.042,0x243347,UPHOLSTERY)
  m.box(0,.561,-.318,.918,.724,.203,0x273c54,weave)
  m.box(0,.685,-.189,.749,.394,.157,0x2c4057,UPHOLSTERY)
  for(const d of [-1,1]){
    m.box(d*.405,.504,.041,.137,.397,.776,0x1c2b45,UPHOLSTERY)
    m.box(d*.405,.703,.041,.13,.039,.766,0x304054,UPHOLSTERY)
  }
}
function loungeGroups(r:Room){
  const m=r.m
  const seat=(u:number,v:number,a:number)=>{
    const x=X+u,z=Z+v
    m.frame(x,0,z,a,()=>chair(m))
    r.block(x,z,.932,.843,a,.958,false)
    const p=local(x,z,a,0,.098)
    if(r.rnd()<.277)r.patron('seated',...p,a)
    else r.seat(...p,a)
  }
  // Locations of the café tables come from intersecting the walking
  // camera rays with the table tops. Keep the diagonal aisle to Ring Road.
  for(const [x,z,angles] of [
    [2.757,-1.466,[-2.98,-2.061,-1.129,-.215,.78,1.689,2.58]],
    [-3.667,3.664,[-.06,.952,1.866]],
    [-6.829,-1.801,[-1.351,-.367,.739,1.718,2.786]],
    [-8.174,6.314,[-2.854,-1.693]],
    [-1.711,-7.291,[-1.612,-.482,.611,2.917]],
    [5.93,6.147,[-2.93,-1.549,-.533,.456,1.781]]
  ] as [number,number,number[]][]){
    const u=X+x,v=Z+z
    const top=.638
    m.post(u,.421,v,.055,top,0xb6b2a6,26,top,STEEL)
    m.post(u,.437,v,.042,top-.011,0xd6cdc3,26,top-.011,PLASTER)
    for(const s of [-1,1]){
      m.box(u+s*.344,.041,v,.038,.046,.752,slate,STEEL)
      for(const j of [-1,1])m.box(u+s*.344,.212,v+j*.369,.035,.408,.035,slate,STEEL)
    }
    r.barriers.circle(...r.world(u,v),top,r.y-.07,.559,false)
    if(x>1)cup(m,u-.233,.481,v-.157)
    if(x===-3.667)book(m,u+.072,.482,v,.186,0x674638)
    for(const a of angles)seat(x+Math.sin(a)*1.434,z+Math.cos(a)*1.434,a+pi)
  }
  for(const x of [-5.871,-4.734,-3.413,-2.374,2.518,3.647,4.677,5.846])seat(x,9.079,pi)
  for(const z of [-5.73,-4.577,-3.369,-2.198,2.318,3.469,4.621,5.735])seat(8.63,z,-half)
  for(const x of [2.571,3.614,4.704,5.84])seat(x,-9.079,0)
}
function canopy(r:Room){
  const {m}=r
  m.box(X,7.886,Z,18.737,.199,20.114,0x9e9687,PLASTER)
  // A suspended square of sixteen acoustic cylinders surrounds the
  // central loudspeakers, with smaller pendants in the outside aisles.
  for(const i of [-1,1]){
    m.box(X+3.747*i,7.219,Z,.217,1.196,19.973,0x8f8479,STONE)
    m.box(X,7.219,Z+3.747*i,18.734,1.196,.223,0x8f8479,STONE)
    for(const j of [-1,1]){
      m.box(X+i*7.016,7.311,Z+j*6.875,.143,.986,6.215,0x81776c,STONE)
      m.box(X+i*6.437,7.311,Z+j*7.748,5.806,.986,.141,0x81776c,STONE)
    }
  }
  m.box(X,7.283,Z,7.601,.92,7.603,0x383436,PLASTER)
  for(let j=-1.5;j<2;j++)for(let k=-1.5;k<2;k++){
    const x=X+j*1.801,z=Z+k*1.801
    m.post(x,5.844,z,1.088,.757,0x171922,26,.757,STEEL)
    m.post(x,5.825,z,.059,.687,0xffd4a4,26,.687,LIGHT)
  }
  for(const s of [-1,1])for(const j of [-1,0,1])for(const d of [-1,1]){
    const x=X+(s<0?4.987*j:d*6.848),z=Z+(s<0?d*7.126:4.987*j)
    m.post(x,5.235,z,2.617,.013,slate,6)
    m.post(x,4.406,z,.862,.213,silver,14,.213,STEEL)
    m.post(x,4.399,z,.033,.192,0xffefcf,14,.192,LIGHT)
  }
  m.post(X,5.367,Z,1.485,.047,slate,8)
  m.post(X,5.291,Z,.196,.347,0x37383a,12)
  for(let j=0;j<6;j++){
    const a=j*pi/3
    m.frame(X,0,Z,a,()=>{
      m.box(0,5.242,.423,.421,.546,.211,silver,STEEL)
      m.box(0,5.231,.537,.391,.503,.073,slate,STEEL)
    })
  }
}
export function greatHall(r:Room){
  if(r.level!==1)return
  const {m}=r
  r.zone('SLC Great Hall',X,Z,21.981,22.196)
  r.carpet(X,Z,19.977,20.772,0x9e9991,0,57)
  const stone=0xc3bfb5,brick=0x734f3b,wood=0x92643f
  // Each pair of tall bays sits between three structural piers.
  // The clerestory steps in at each corner above a luminous entry panel.
  for(let side=0;side<4;side++){
    const a=side*half,short=side%2===0
    const [x,z]=local(X,Z,a,0,-(short?9.963:9.298))
    const edge=short?7.014:7.748,axis=short?1.423:1.364
    const lead=short?1.541:1.528,depth=short?2.215:2.284
    const w=short?9.298:9.963
    m.frame(x,0,z,a,()=>{
      m.box(0,5.268,-.091,edge*2,5.184,.127,brick,BRICK)
      m.box(0,2.532,-.675,2*edge,.144,1.371,wood,WOOD)
      m.box(0,5.177,.202,axis*2,5.089,.119,0x19181b,PANEL)
      m.box(0,3.781,.401,axis*2,.062,.119,0xb4a992,STEEL)
      m.box(0,2.512,.141,axis*2,.089,.372,stone,PLASTER)
      for(let j=-3;j<=3;j++)for(const offset of [-.056,.056])
        m.box(j*.39+offset,5.173,.317,.056,5.103,.168,j%2?wood:0x724d39,WOOD)
      for(const s of [-1,1]){
        const span=edge-lead,center=s*(edge+lead)*.5
        m.box(center,3.142,.057,span,1.32,.154,stone,PLASTER)
        m.box(center,2.591,.019,span,.216,.284,stone,PLASTER)
        m.box(center,2.739,.162,span,.073,.093,slate)
        r.label('Great Hall relief '+(side%2),center,3.229,.147,span-.033,.892,0,ink,ivory,'art')
        m.box(center,3.764,.092,span,.076,.228,stone,PLASTER)
        for(let j=0;j<5;j++){
          const u=s*(lead+(j+.5)*span/5)
          m.box(u,5.315,.169,.661,3.025,.133,0x554738,BRICK)
          m.box(u,5.348,.249,.537,3.056,.067,0xe2dbc7,STONE)
          m.face(u,5.341,.284,.48,2.992,0xfff9ea,LIGHT)
          m.box(u-s*.386,5.338,.372,.185,3.152,.452,brick,BRICK)
        }
        for(const u of [s*(axis-.132),s*(edge-.132)]){
          m.box(u,1.242,-.222,.264,2.483,.444,stone,PLASTER)
          m.box(u,.081,-.222,.274,.151,.453,0x494542)
          m.box(u,5.107,.058,.264,5.248,.252,stone,PLASTER)
          r.block(...local(x,z,a,u,-.222),.276,.458,a,3.94)
        }
        const corner=s*(edge+w)*.5
        m.box(corner,5.233,.083,w-edge,5.019,.139,brick,BRICK)
        m.box(s*edge,5.232,depth*.5,.134,5.046,depth,brick,BRICK)
        m.box(s*edge,2.615,depth*.5,.163,.263,depth,stone,PLASTER)
        m.post(center,2.374,-.808,.112,.111,0xffcd87,12,.111,LIGHT)
      }
    })
  }
  for(const u of [-1,1])for(const v of [-1,1]){
    const x=X+u*8.156,z=Z+v*8.855
    m.box(x,2.633,z,2.227,.098,2.168,0xfff6ed,LIGHT)
    r.carpet(x,z,2.189,2.174,0x635d57,0,STONE,.018)
    r.carpet(x,z,1.476,1.515,0xa65d3f,0,STONE,.023)
  }
  // Low cedar soffits continue from the notice boards to the stair.
  for(const s of [-1,1]){
    for(const j of [-1,1]){
      const cx=X+s*4.502,cz=Z+j*12.259
      m.box(cx,2.599,cz,8.992,.136,4.376,0x966947,WOOD)
      for(let k=0;k<3;k++)m.post(cx-2.419+k*2.489,2.494,cz+.222,.054,.086,0xffc985,10,.086,LIGHT)
    }
    m.box(X+s*11.277,2.607,Z,3.836,.119,19.817,0x946744,WOOD)
    for(let k=0;k<7;k++)m.post(X+s*11.251,2.496,Z+2.706*(k-3),.059,.093,0xffcd7e,10,.093,LIGHT)
  }
  canopy(r)
  loungeGroups(r)
  for(const u of [-63.272,-52.289]){
    m.box(u,1.283,16.619,4.617,2.574,.11,0x674835,WOOD)
    r.block(u,16.619,4.617,.116,0,2.574)
    m.frame(u,0,16.521,pi,()=>{
      m.box(0,1.529,0,4.493,1.681,.125,0x292623)
      for(const s of [-1,1]){
        m.box(s*1.106,1.529,.057,2.166,1.582,.046,s<0?0x262221:0xbe8134)
        m.box(s*1.106,2.378,.151,2.236,.071,.229,0x614b30,WOOD)
        m.box(s*1.106,2.336,.215,2.203,.022,.06,0xffd690,LIGHT)
      }
      for(let j=0;j<4;j++)for(let i=0;i<3;i++){
        const dx=.312+j*.446+Math.sin(i*3+j)*.063,y=1.103+i*.432+Math.sin(i*5-j)*.037
        const w=.296+.049*Math.cos(i*23),h=.388+.03*Math.sin(j*7)
        m.box(dx,y,.093,w,h,.019,[0xd2ac4d,0xebe2d1,0xc3715b,0xb9c4c2][(i+j)%4])
        m.box(dx,y+h*.32,.104,w*.75,.027,.009,ink)
        m.box(dx,y+.009,.104,w*.74,.123,.009,j%2?0x496075:0x8b6742)
        for(let k=0;k<3;k++)m.box(dx,y-.084-k*.019,.104,w*.732,.007,.009,ink)
      }
      r.label('WUSA',-1.111,2.151,.092,.517,.229,0,0x252424,ivory,'shop')
      r.label('STUDENT NEWS',-1.042,1.521,.092,1.431,.306,0,0x252424,ivory)
    })
  }
  bulletin(r,-71.127,-4.433,5.217,half)
  m.box(-71.234,1.304,-4.433,.126,2.617,5.463,0x956444,WOOD)
  r.block(-71.234,-4.433,.137,5.476,0,2.617)
  r.patron('browse',-70.235,-4.851,-1.436)
  r.patron('talk',-47.475,-2.415,.031)
  r.patron('talk',-47.498,-1.547,3.099)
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
