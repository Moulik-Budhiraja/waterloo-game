import {mastodonExhibit} from './eng-earth-mastodon.ts'
import type {Room} from './room.ts'
import {BRICK,LIGHT,STEEL,STONE,WOOD} from './mesh.ts'
import {half,ink,silver,ivory} from './furniture.ts'
import {plaque,wallLight} from './eng-earth-foyer.ts'
import {galleryCase,specimen} from './eng-earth-cases.ts'
import {local,random,type Pt} from './geo.ts'

const stone=0xc8c5bb,walnut=0x754629,cream=0xe9daba,metal=0x5a5453

// East wall, opposite the geological timeline. The 10 by 15 foot picture
// hangs across two floors. Recess the three mineral cases into the wall
// so the labels below the picture are visible from the landing.
export function museumWall(r:Room){
  const {m}=r
  m.box(-23.831,1.876,93.528,.325,3.739,7.811,stone,STONE)
  r.block(-23.831,93.528,.325,7.811,0,r.h)
  for(const [i,z] of [90.811,92.459].entries()){
    const w=[1.327,1.859][i]
    galleryCase(r,-24.713,z,w,-half,1810+i,false,true)
  }
  galleryCase(r,-24.713,94.657,2.409,-half,1812,true,true)
  for(const [z,w] of [[89.902,.495],[91.503,.099],[93.414,.064],[96.618,1.482]]){
    m.box(-24.473,1.289,z,.949,2.578,w,cream,BRICK)
    r.block(-24.473,z,.949,w,0,2.589)
  }
  m.box(-24.469,5.137,93.507,.959,5.098,7.683,cream,BRICK)
  m.box(-24.794,.107,96.621,.348,.213,1.482,ink,STEEL)
  m.box(-24.991,1.632,96.643,.077,1.641,1.136,ink,STEEL)
  plaque(r,'Mastodon discovery',-25.035,1.632,96.643,1.082,1.575,-half)
  m.box(-25.058,1.281,96.254,.044,.131,.166,0x303239,STEEL)
  m.tube([-25.077,1.281,96.254],[-25.108,1.281,96.254],.044,.039,0xd8a345,9)
  mastodonExhibit(r)
  m.box(-24.995,5.091,95.014,.092,3.129,4.658,0x3b281e,WOOD)
  plaque(r,'Mastodon forest',-25.047,5.091,95.014,4.572,3.048,-half)
  m.box(-24.968,4.137,91.281,.042,.387,2.484,0x8f7453,WOOD)
  plaque(r,'Mastodon discovery',-24.996,4.137,91.281,2.424,.327,-half)
  for(const z of [90.734,93.936,96.848])wallLight(r,-24.953,z,7.048,-half)
  m.box(-23.931,1.837,100.077,.184,3.676,5.481,0x18476b)
  plaque(r,'Beneath the lake',-24.031,1.819,100.079,5.468,3.619,-half)
  r.block(-23.931,100.077,.186,5.481,0,3.786)
  m.box(-24.28,.844,99.514,.482,.703,2.014,0x633627,WOOD)
  m.box(-24.28,1.262,99.514,.474,.126,2.019,0x422e21,WOOD)
  m.box(-24.28,1.19,99.514,.313,.017,1.966,0xffcc8b,LIGHT)
  r.glass.face(-24.534,.86,99.514,1.898,.65,0xbfcad7,0,-half)
  r.block(-24.282,99.514,.501,2.034,0,1.317)
  const rng=random(1820)
  for(let i=0;i<7;i++){
    const z=98.74+i*.255
    m.box(-24.536,.663,z,.028,.25,.251,0xe4b176,WOOD)
    specimen(m,rng,-24.451,.795,z,.173,.143,.217,i%3?0xc7bb94:0x715247)
  }
}

export function galleryGlazing(r:Room,p:Pt,q:Pt){
  const {m}=r,[x,z]=p,[u,v]=q,w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x)
  const n=Math.ceil(w/1.419)
  m.frame((x+u)*.5,0,(z+v)*.5,a,()=>{
    m.box(0,-.111,0,w+.066,.261,.179,stone,STONE)
    m.box(0,1.064,0,w+.053,.053,.092,walnut,WOOD)
    m.box(0,.031,0,w+.032,.024,.077,metal,STEEL)
    for(let j=0;j<=n;j++){
      const s=(j/n-.5)*w
      m.box(s,.551,0,.031,1.057,.059,metal,STEEL)
      for(const h of [.162,.925])m.box(s,h,0,.097,.031,.063,silver,STEEL)
    }
  })
  r.glass.face((x+u)*.5,.535,(z+v)*.5,w-.035,.971,0xa8bac5,0,a)
  r.wall(p,q,.057,1.098)
}

// The display cabinet on floor two is inset in the alcove between the
// red doors and the narrow glazed office. The fan of the handrail keeps
// the cases clear of the main circulation line.
export function galleryBridge(r:Room){
  const {m}=r
  for(const z of [99.502,100.59,101.683])galleryCase(r,-21.173,z,1.084,-half,2900+Math.floor(z),false,true)
  m.box(-21.518,1.438,98.062,.075,1.087,1.324,0x453926,WOOD)
  plaque(r,'Great Lakes',-21.561,1.438,98.062,1.283,1.039,-half)
  for(const z of [95.285,96.661]){
    m.box(-21.42,1.589,z+.203,.012,.078,.222,ivory)
    r.label(z<96?'2024':'2023',-21.432,1.589,z+.203,.188,.068,-half,ivory,ink)
  }
  m.box(-23.846,.401,101.032,.172,1.331,2.43,0xa4a7ad,67,-.059)
  wallLight(r,-23.972,101.51,.467,-half)
  wallLight(r,-23.972,101.51,.121,-half)
  m.box(-23.879,.397,97.185,.642,1.369,.226,walnut,WOOD)
  // Timber-edged tables and stools running along the upper balustrade.
  for(const [x,z,a]of [[-29.294,89.935,half],[-29.747,93.935,half-.298]]){
    const count=z<92?4:3
    m.frame(x,0,z,a,()=>{
      m.box(0,.737,0,count*.918,.073,.592,0xb48559,WOOD)
      for(const s of [-1,1])m.box(s*(count*.459-.096),.355,0,.072,.71,.497,metal,STEEL)
    })
    r.block(x,z,count*.918,.589,a,.77)
    for(let j=0;j<count;j++){
      const u=(j+.5-count*.5)*.918
      const [X,Z]=local(x,z,a,u,-.576)
      r.bench('chair-grey',X,Z,a)
      const [U,V]=local(x,z,a,u,.058)
      if(j===0||j===2){
        m.box(U,1.09,V,.511,.314,.034,ink,STEEL,a)
        const [S,T]=local(U,V,a,0,-.021)
        m.box(S,1.091,T,.483,.278,.009,0x57779c,23,a)
        const [K,L]=local(U,V,a,0,-.214)
        m.box(K,.791,L,.342,.019,.127,ink,STEEL,a)
        m.box(U,.865,V,.053,.182,.062,metal,STEEL,a)
        m.box(U,.779,V,.272,.017,.137,silver,STEEL,a)
      }
    }
  }
}
